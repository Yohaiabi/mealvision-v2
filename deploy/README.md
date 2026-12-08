# Deployment

The frontend is a static site (Vercel). The API runs in Docker on a small
Linux server, behind Caddy for HTTPS.

## API server

Any Linux host with Docker works; 2 GB of memory or more is recommended.
Ports 80 and 443 must be open to the internet.

```
git clone <this repository> mealvision && cd mealvision
cp backend/.env.example backend/.env      # fill in the keys
cp deploy/.env.example deploy/.env        # set API_DOMAIN
cd deploy
docker compose up -d --build
```

In `backend/.env` set `CORS_ORIGINS` to the address of the frontend, for
example `https://mealvision.vercel.app`.

Check it: `https://<API_DOMAIN>/health/deep`

To update: `git pull && docker compose up -d --build`

## Frontend

Import the repository in Vercel with:

- Root directory: `frontend`
- Framework preset: Vite
- No environment variables. `frontend/vercel.json` proxies `/api/*` to the API
  host, so the browser only talks to the site's own address. Put your
  `API_DOMAIN` in that rewrite. (Calling the API host straight from the browser
  also works by setting `VITE_API_BASE`, but some ISP security filters block
  wildcard DNS hostnames such as sslip.io.)
