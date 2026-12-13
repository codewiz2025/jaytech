# JayTech Digitals website

JayTech Digitals Official Landing Page.

## Run locally

Requires Node.js 20 or newer. From this folder, run:

```powershell
npm start
```

Then open `http://127.0.0.1:3000`. The site includes Home, About, Services, Projects, Contact and Enquiry pages.

## Enable Jayden AI

Jayden AI uses the Gemini API through the included server endpoint. Set `GEMINI_API_KEY` in the server's environment. Keep the key out of HTML and browser JavaScript. If using a synced folder, prefer a local environment variable over a `.env` file.

```powershell
$env:GEMINI_API_KEY = "your-gemini-api-key"
npm start
```

To persist it for future Windows terminals, run `setx GEMINI_API_KEY "your-gemini-api-key"`. On Windows, the server also checks the current user's saved environment variable at startup, so it can find the key even when VS Code was already open.

Jayden defaults to the current stable `gemini-4-hydrogen` model; optionally set `GEMINI_MODEL` to another supported model. For hosts that require binding to all network interfaces, set `HOST=0.0.0.0` and provide the platform's `PORT`. Without a configured key, the chat widget remains visible and gives visitors a clear message to contact JayTech directly.

## Enquiry form email

The enquiry form sends submissions through the server-side Resend API to `admin.jaytech@gmail.com` and `jahswill.ayokunle@gmail.com`, then sends a receipt confirmation to the enquirer's email in the background. The form collects a phone number and project details, and only asks for a school or organisation name when that audience is selected. Configure `RESEND_API_KEY` in the server environment; on Windows, the server also reads it from the current user's saved environment. Never put the key in frontend code or a synced project file.

The default sender is `JayTech Digitals <enquiries@jaytech.online>`. Resend requires the sender domain to be verified before sending; add and verify `jaytech.online` in Resend and publish the DNS records Resend provides. If you choose a different verified sender, set `RESEND_FROM_EMAIL` in the server environment.

## Deploy to Netlify

The site is configured to run its chat and enquiry APIs as Netlify Functions. The Netlify redirects in `netlify.toml` keep the existing `/api/chat` and `/api/enquiry` frontend URLs working.

1. Push this project to a GitHub repository. Do not include your real `.env` file or API keys; `.env` is ignored by Git.
2. In Netlify, choose **Add new site → Import an existing project**, connect GitHub, and select the repository.
3. Use the build command and publish directory in `netlify.toml`. The `npm run build` command checks the JavaScript syntax; the site itself is static and is published from `.`. Do not use a Next.js build command.
4. In the Netlify site settings, open **Environment variables** and add these for the **Functions** runtime:

   | Variable | Required | Value |
   | --- | --- | --- |
   | `GEMINI_API_KEY` | Yes, for Jayden AI | Your Gemini API key |
   | `RESEND_API_KEY` | Yes, for enquiry emails | Your Resend API key |
   | `GEMINI_MODEL` | No | `gemini-4-hydrogen` |
   | `RESEND_FROM_EMAIL` | No | `JayTech Digitals <enquiries@jaytech.online>` |

   `HOST` and `PORT` in `.env.example` are only for the local Node server; do not set them on Netlify. Netlify does not load a checked-in `.env` file, so add production secrets through its environment-variable settings. Redeploy after adding or changing variables.
5. Deploy the site. Check the Netlify deploy log, then test Jayden AI and the enquiry form. Verify `jaytech.online` in Resend and publish its DNS records before expecting email delivery.

The `.env.example` file lists all supported local variables without containing credentials. Copy it to `.env` for local use and fill in your own keys. API credentials previously shared in chat should be rotated before adding them to Netlify.
