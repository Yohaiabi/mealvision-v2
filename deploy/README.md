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

`CORS_ORIGINS` in `backend/.env` only matters if a browser calls the API host
directly. The site does not: it proxies `/api` through its own address (see
Frontend below).

Check it: `https://<API_DOMAIN>/health/deep`

### Updating

On a server that was set up with `git clone`:

```
cd mealvision && git pull
cd deploy && docker compose up -d --build
```

On a server where the code was copied over instead (no git), send the new
code from your own machine and rebuild. `.env` files are not in the repository,
so they are left as they are:

```
git archive --format=tar HEAD | ssh <user>@<server> "tar -xf - -C ~/mealvision"
ssh <user>@<server> "cd ~/mealvision/deploy && sudo docker compose up -d --build"
```

Only changes under `backend/` or `deploy/` need this. The frontend redeploys
on its own when `main` changes.

### Small servers (1 GB of memory)

The API runs on a 1 GB host, but the image build and the first model load need
more than that, so add swap before building:

```
sudo fallocate -l 3G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

On Oracle Linux the kernel also keeps about 450 MB aside for crash dumps.
To get it back, turn kdump off and reboot:

```
sudo grubby --update-kernel=ALL --args="crashkernel=no"
sudo systemctl disable --now kdump
sudo reboot
```

Expect a photo to take about four seconds on a single shared CPU core. Leave
`TORCH_THREADS=1` in `backend/.env`.

### Firewall

Open ports 80 and 443 both in the cloud provider's network rules and on the
host. On Oracle Linux:

```
sudo firewall-cmd --permanent --add-service=http --add-service=https
sudo firewall-cmd --reload
```

## Frontend

Import the repository in Vercel with:

- Root directory: `frontend`
- Framework preset: Vite
- No environment variables. `frontend/vercel.json` proxies `/api/*` to the API
  host, so the browser only talks to the site's own address. Put your
  `API_DOMAIN` in that rewrite. (Some ISP security filters block wildcard DNS
  hostnames such as sslip.io, which breaks direct calls from the browser.)
