# Parabol AI Proxy (Cloudflare Worker)

Serverless OpenAI-compatible streaming & multimodal (**Snap & Grade**) proxy for launching a paid **Parabol Exam Pass** (€5.99 single course / €9.99 all 4 TUM courses) with **€0 fixed server cost** (Cloudflare Workers free tier = 100,000 requests/day).

## 5-Minute Deploy
```bash
cd workers/parabol-ai-proxy
npx wrangler login
npx wrangler kv namespace create PASS_KV
# Paste the returned KV ID into wrangler.toml
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put DEEPSEEK_API_KEY
npx wrangler deploy
```

## Connect to Parabol Frontend
In Parabol's **AI Tutor → Settings → Custom / Parabol Proxy**:
- **Endpoint URL**: `https://parabol-ai-proxy.<your-subdomain>.workers.dev/v1/chat/completions`
- **Model ID**: `gemini-2.5-flash` (supports both text + 📷 Snap & Grade handwriting photos!) or `deepseek-chat`
- **API Key**: Student's issued `PRB-...` Parabol Pass key.
