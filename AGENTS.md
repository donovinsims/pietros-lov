# Agent Instructions

## Deployment

This project deploys to **Vercel** via the connected Git repository.

- **Repo**: `https://github.com/donovinsims/pietros-lov`
- **Framework**: TanStack Start (SSR via Nitro)
- **Deployment**: Automatic on push to the connected branch

### Vercel CLI

```bash
# Link to existing project
vercel link

# Pull env vars locally
vercel env pull .env.local

# Deploy manually
vercel deploy
```

### Environment Variables

Set via Vercel Dashboard → Project → Settings → Environment Variables.
Client-side vars must be prefixed with `VITE_`.
Server-side vars are available in Nitro server functions.

### Build

```bash
bun run build   # produces .output/ (Nitro build)
```
