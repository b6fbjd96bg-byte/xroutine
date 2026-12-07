# Superoutine

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

### Cloudflare Workers (static assets)

This is a static React/Vite application, not a Node server or an edge-rendered
application. `wrangler.json` deploys the built `dist` directory without a Worker
script and serves the app for unmatched navigation URLs. Prerendered marketing
pages remain real static files.

In Cloudflare Workers Builds, connect this repository and use:

- Root directory: repository root.
- Build command: leave empty; Wrangler runs `npm run build` from its configuration.
- Deploy command: `npx wrangler@4 deploy` (do not use `wrangler deploy src/main.tsx`).
- Node version: `22.23.0` (also recorded in `.node-version`).

The Worker name is `xroutine`, matching the existing Cloudflare project. The
explicit asset configuration prevents Wrangler from trying to rewrite Vite's
dynamic `plugins` array. Its configured build command also works when Cloudflare
runs only `npx wrangler deploy`, as in the reported failed deployment.

For a local deployment after installing dependencies, run
`npm run deploy:cloudflare`; Wrangler will request Cloudflare sign-in if needed.

### Cloudflare Pages

Choose the **Vite** framework preset, `npm run build` as the build command, and
`dist` as the output directory. No deploy command or server entrypoint is needed.
The Workers configuration above does not set `pages_build_output_dir` and is not
a Pages configuration. Pages automatically falls back to `index.html` for app
links because the build does not contain a top-level `404.html`.

For either service, configure these **public build-time variables** using the
values already configured for this project's backend:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`

Do not add payment secrets, Google client secrets, or service-role credentials
to the frontend host. Existing authentication, database and payment functions
remain on Lovable Cloud; this deployment moves only the frontend. Keep the
Google authorized redirect URLs and backend auth site/redirect allowlist in sync
with your final custom domain. After updating deployment settings, retry the
deployment from the latest commit.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
