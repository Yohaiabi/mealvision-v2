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
- Environment variable: `VITE_API_BASE=https://<API_DOMAIN>`
