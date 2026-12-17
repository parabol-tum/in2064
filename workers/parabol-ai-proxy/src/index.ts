/**
 * Parabol AI Proxy — Cloudflare Worker for zero-config "Parabol Exam Pass"
 *
 * Keeps your Gemini / DeepSeek / Qwen API keys strictly on the server while
 * streaming OpenAI-compatible chat & multimodal Snap-and-Grade responses to
 * https://parabol-tum.github.io/* students.
 */

export interface Env {
  GEMINI_API_KEY?: string;
  DEEPSEEK_API_KEY?: string;
  QWEN_API_KEY?: string;
  DEFAULT_UPSTREAM?: string; // "gemini" | "deepseek" | "qwen"
  PASS_KV?: KVNamespace;     // Stores issued Pass keys & remaining credits
  WEBHOOK_SECRET?: string;   // Polar.sh / Lemon Squeezy webhook signing secret
}

const ALLOWED_ORIGINS = new Set([
  "https://parabol-tum.github.io",
  "http://127.0.0.1:4321",
  "http://localhost:4321",
]);

function corsHeaders(origin: string | null): Record<string, string> {
  const allow = origin && ALLOWED_ORIGINS.has(origin) ? origin : "https://parabol-tum.github.io";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin",
  };
}

function resolveUpstream(requestedModel: string, env: Env): { url: string; apiKey: string; model: string } {
  const m = (requestedModel || "").toLowerCase();
  if (m.startsWith("deepseek") && env.DEEPSEEK_API_KEY) {
    return {
      url: "https://api.deepseek.com/v1/chat/completions",
      apiKey: env.DEEPSEEK_API_KEY,
      model: requestedModel,
    };
  }
  if (m.startsWith("qwen") && env.QWEN_API_KEY) {
    return {
      url: "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
      apiKey: env.QWEN_API_KEY,
      model: requestedModel,
    };
  }
  if (env.GEMINI_API_KEY) {
    return {
      url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      apiKey: env.GEMINI_API_KEY,
      model: m.startsWith("gemini") ? requestedModel : "gemini-4-hydrogen",
    };
  }
  if (env.DEEPSEEK_API_KEY) {
    return {
      url: "https://api.deepseek.com/v1/chat/completions",
      apiKey: env.DEEPSEEK_API_KEY,
      model: "deepseek-chat",
    };
  }
  throw new Error("No upstream API key configured on Worker (set GEMINI_API_KEY or DEEPSEEK_API_KEY).");
}

interface PassRecord {
  email: string;
  tier: "single" | "all-courses";
  creditsRemaining: number;
  expiresAt: number;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    // 1. Health check
    if (url.pathname === "/health") {
      return Response.json({ ok: true, service: "parabol-ai-proxy" }, { headers: cors });
    }

    // 2. OpenAI-Compatible Streaming Chat + Multimodal Snap-and-Grade Proxy
    if (url.pathname === "/v1/chat/completions" && request.method === "POST") {
      try {
        const auth = request.headers.get("Authorization") ?? "";
        const passToken = auth.replace(/^Bearer\s+/i, "").trim();

        // A missing binding must never expose the operator's upstream budget.
        if (!env.PASS_KV) {
          return Response.json({ error: "Pass service unavailable" }, { status: 503, headers: cors });
        }
        {
          if (!passToken) {
            return Response.json(
              { error: "Missing Parabol Pass key. Paste your Pass key in AI Tutor Settings." },
              { status: 401, headers: cors }
            );
          }
          const raw = await env.PASS_KV.get(`pass:${passToken}`);
          if (!raw) {
            return Response.json(
              { error: "Invalid Parabol Pass key." },
              { status: 403, headers: cors }
            );
          }
          const rec = JSON.parse(raw) as PassRecord;
          if (!Number.isFinite(rec?.expiresAt) || !Number.isSafeInteger(rec?.creditsRemaining)) {
            return Response.json({ error: "Invalid Pass record" }, { status: 403, headers: cors });
          }
          if (Date.now() > rec.expiresAt) {
            return Response.json(
              { error: "This semester Parabol Pass has expired." },
              { status: 403, headers: cors }
            );
          }
          if (rec.creditsRemaining <= 0) {
            return Response.json(
              { error: "No remaining AI credits on this Pass." },
              { status: 429, headers: cors }
            );
          }
          rec.creditsRemaining -= 1;
          await env.PASS_KV.put(`pass:${passToken}`, JSON.stringify(rec));
        }

        const body = (await request.json()) as {
          model?: string;
          messages?: unknown[];
          stream?: boolean;
          temperature?: number;
          max_tokens?: number;
        };

        const upstream = resolveUpstream(body.model ?? "gemini-2.5-flash", env);

        const upstreamRes = await fetch(upstream.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${upstream.apiKey}`,
          },
          body: JSON.stringify({
            model: upstream.model,
            messages: body.messages ?? [],
            stream: body.stream ?? true,
            temperature: body.temperature ?? 0.3,
            max_tokens: body.max_tokens,
          }),
        });

        const resHeaders = new Headers(cors);
        resHeaders.set(
          "Content-Type",
          upstreamRes.headers.get("Content-Type") ?? "text/event-stream"
        );
        return new Response(upstreamRes.body, {
          status: upstreamRes.status,
          headers: resHeaders,
        });
      } catch (err) {
        return Response.json(
          { error: (err as Error)?.message ?? "Proxy error" },
          { status: 500, headers: cors }
        );
      }
    }

    // 3. Polar.sh / Lemon Squeezy Checkout Webhook -> Auto-Issue Parabol Pass
    if (url.pathname === "/webhooks/polar" && request.method === "POST") {
      if (!env.PASS_KV || !env.WEBHOOK_SECRET) {
        return Response.json({ error: "Webhook not configured" }, { status: 501 });
      }
      const sig = request.headers.get("x-webhook-secret") ?? "";
      if (sig !== env.WEBHOOK_SECRET) {
        return Response.json({ error: "Unauthorized webhook" }, { status: 401 });
      }
      const payload = (await request.json()) as { email?: string; tier?: "single" | "all-courses" };
      const passKey = `PRB-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
      const record: PassRecord = {
        email: payload.email ?? "student@tum.de",
        tier: payload.tier ?? "single",
        creditsRemaining: payload.tier === "all-courses" ? 600 : 250,
        expiresAt: Date.now() + 180 * 24 * 60 * 60 * 1000,
      };
      await env.PASS_KV.put(`pass:${passKey}`, JSON.stringify(record));
      return Response.json({ ok: true, passKey, record });
    }

    return Response.json({ error: "Not found" }, { status: 404, headers: cors });
  },
};
