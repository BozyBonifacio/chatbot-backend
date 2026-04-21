# Profile Chatbot Backend Setup

This folder contains a minimal Cloudflare Worker backend for Bozy Bonifacio's profile chatbot.

## What it does
- Serves `GET /health` for a quick health check
- Serves `POST /chat` for chatbot replies
- Answers common profile questions using low-cost rule-based logic first
- Optionally falls back to OpenAI for broader recruiter questions

## Cheapest hosting recommendation
Use Cloudflare Workers on the free tier for the backend and GitHub Pages for the front end.

## Files
- `worker.js` - Worker source code
- `wrangler.toml` - Worker configuration

## Prerequisites
- Cloudflare account
- Node.js 18+
- npm

## Deploy steps
1. Install Wrangler:
   ```bash
   npm install -g wrangler
   ```
2. Log in to Cloudflare:
   ```bash
   wrangler login
   ```
3. From this folder, deploy the Worker:
   ```bash
   wrangler deploy
   ```
4. Optional: add your OpenAI API key as a secret:
   ```bash
   wrangler secret put OPENAI_API_KEY
   ```
5. Test the health endpoint:
   ```bash
   curl https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/health
   ```

## Front-end connection
In `index.html`, set the Worker endpoint near the bottom of the file:

```html
window.CHATBOT_API_URL = "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/chat";
```

If you leave that value blank, the site falls back to built-in static answers.

## Test request
```bash
curl -X POST https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What certifications does Bozy have?"}'
```

## Notes
- Do not put your API key in `index.html`
- Keep secrets only in Cloudflare Worker secrets
- The Worker is designed to answer only from Bozy's profile context
