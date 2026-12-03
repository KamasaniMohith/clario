# Clario

Clario turns client messages into editable project briefs. The React frontend runs on GitHub Pages, and a Cloudflare Worker calls Groq. History and agency settings are saved in the browser.

## Local setup

1. Install Node.js 22 and run `npm ci` in the project root.
2. Copy [`.env.example`](.env.example) to `.env.local`. Set `VITE_API_URL=http://127.0.0.1:8787/api/generate`. This full endpoint URL is public and compiled into the frontend.
3. Copy [`worker/.dev.vars.example`](worker/.dev.vars.example) to `worker/.dev.vars` and replace the placeholder with a Groq API key. Keep the key in that ignored Worker file for local development.
4. Run the Worker from the project root.

   ```sh
   npx wrangler@4 dev --config worker/wrangler.toml --port 8787
   ```

5. Run `npm run dev` in another terminal and open `http://localhost:5173`. To use the app without a key, select **Demo mode (local mock)** in Settings.

[Worker configuration](worker/wrangler.toml) sets `GROQ_MODEL=openai/gpt-oss-20b` by default. Set it to another Groq model that supports JSON Object Mode if needed. `ALLOWED_ORIGINS` is a comma-separated list of exact browser origins, including the scheme and port where applicable. [Groq JSON Object Mode](https://console.groq.com/docs/structured-outputs#json-object-mode)

## Deploy when ready

1. In `worker/wrangler.toml`, set `ALLOWED_ORIGINS` to your frontend origin, for example `https://YOUR-USER.github.io`. A GitHub Pages repository path is part of its URL and is omitted from the origin. Choose a unique rate-limit namespace ID within your account if `1010` is already in use.
2. Authenticate and deploy the Worker with its encrypted secret. The example uses the ignored local secrets file to upload the key with the first deployment.

   ```sh
   npx wrangler@4 login
   npx wrangler@4 deploy --config worker/wrangler.toml --secrets-file worker/.dev.vars
   ```

   For later key rotation, run `npx wrangler@4 secret put GROQ_API_KEY --config worker/wrangler.toml` and enter the replacement key at the prompt. [Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
3. In the GitHub repository, create an Actions **variable** named `VITE_API_URL` with the Worker URL plus `/api/generate`, for example `https://clario-api.YOUR-SUBDOMAIN.workers.dev/api/generate`.
4. Set **Settings → Pages → Source** to **GitHub Actions**, then push to `main` or rerun the deployment after setting the variable. Vite uses relative asset paths for repository subpaths.

The public endpoint accepts JSON requests with an 8,000-character message limit and a 64 KiB body cap. Cloudflare applies an approximate limit of five requests per minute per IP and Cloudflare location. The allowlist controls browser CORS and the endpoint remains accessible to direct HTTP clients. [Cloudflare rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)

## Troubleshoot live generation

After changing `GROQ_API_KEY` in `worker/.dev.vars`, restart Wrangler. The presence of the binding confirms that the file loaded. A successful upstream completion confirms that Groq accepted the credential. Keep the Worker secret file out of frontend configuration.

When a generation error includes a reference, search for it in the Wrangler terminal. The `clario_generation` diagnostics contain request IDs, upstream statuses, allowlisted provider codes and finish reasons, or names of fields that failed validation. They omit credentials, prompts, client messages and model output. The Worker rejects upstream redirects without following them.

## Verification

```sh
npm run typecheck
npm test
npm run build
```

The integration tests stub Groq and exercise the Worker and frontend client without credentials. To verify live model behavior, start both local servers with a valid key and generate briefs from a detailed message, a short request with missing details, and a message containing tentative budget or timing.
