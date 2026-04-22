# Cloudflare Workers AI backend setup

This backend uses **Cloudflare Workers AI**, so you do **not** need an OpenAI API key.

## Files
- `worker.js` - Worker code with `/health` and `/chat` endpoints
- `wrangler.toml` - Cloudflare Worker config with an AI binding

## Deploy from the Cloudflare dashboard with GitHub

1. Push the `chatbot-backend` folder to a GitHub repository.
2. In Cloudflare, go to **Workers & Pages** and create a Worker from your repository.
3. Keep the **Build command** empty.
4. Keep the **Deploy command** as:

```bash
npx wrangler deploy
```

5. After the Worker is created, open the project settings.
6. Under **Bindings**, add an **AI** binding named:

```text
AI
```

7. Under **Variables**, add this optional variable if you want to change the model:

```text
AI_MODEL = @cf/meta/llama-3.1-8b-instruct
```

8. Deploy again if Cloudflare asks for a new deployment.

## Test URLs
After deployment, test:

- `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/health`
- `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/`

The `/chat` endpoint expects a POST request with JSON like this:

```json
{ "message": "What certifications does Bozy have?" }
```

## Connect the frontend
In `index.html`, set:

```html
<script>
  window.CHATBOT_API_URL = "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/chat";
</script>
```

If that value is blank or the Worker is unavailable, the page still falls back to built-in static answers.

## Notes
- No OpenAI Platform login is needed.
- The Worker is instructed to answer only from Bozy's profile context.
- You can update the `PROFILE_CONTEXT` block in `worker.js` whenever your profile changes.
