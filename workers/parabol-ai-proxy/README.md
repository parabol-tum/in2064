# Parabol AI Proxy (Cloudflare Worker)

Experimental proxy for local tests. Do not connect a live checkout. The sample webhook assumes
a custom shared header and never validates a Polar order, refund, product or duplicate event.
KV read-modify-write cannot reliably meter concurrent requests. Usage is deducted before
upstream success and model costs are uncapped. Chat requires a configured PASS_KV binding.
The separate offline ML Pairs product uses hosted file fulfilment and does not use this Worker.

## Prototype configuration
```bash
cd workers/parabol-ai-proxy
npx wrangler login
npx wrangler kv namespace create PASS_KV
# Paste the returned KV ID into wrangler.toml
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put DEEPSEEK_API_KEY
npx wrangler dev
```

## Connect to Parabol Frontend
In Parabol's **AI Tutor → Settings → Custom / Parabol Proxy**:
- **Endpoint URL**: `https://parabol-ai-proxy.<your-subdomain>.workers.dev/v1/chat/completions`
- **Model ID**: `gemini-2.5-flash` (supports both text + 📷 Snap & Grade handwriting photos!) or `deepseek-chat`
- **API Key**: Student's issued `PRB-...` Parabol Pass key.
