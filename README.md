# MealVision

**Live site: [mealvision-iota.vercel.app](https://mealvision-iota.vercel.app)**

[![CI](https://github.com/Yohaiabi/mealvision-v2/actions/workflows/ci.yml/badge.svg)](https://github.com/Yohaiabi/mealvision-v2/actions/workflows/ci.yml)

Photograph the ingredients you have and get three meals you can cook with them.

[![The MealVision home page: a photo of ingredients with each one marked and named by the model](frontend/public/og.png)](https://mealvision-iota.vercel.app)

A custom-trained YOLOv10s model finds the ingredients in a photo or short
video. You correct the list, Gemini turns it into three recipes, and FLUX
(on Cloudflare Workers AI) draws a picture of each meal.

## How it works

```mermaid
flowchart LR
    U[Browser] -->|photo or video| V[React app on Vercel]
    V -->|/api proxy| C[Caddy, HTTPS]
    C --> A[FastAPI in Docker]
    A --> Y[YOLOv10s detector<br/>36 food classes, CPU]
    A -->|ingredient list| G[Gemini<br/>structured recipes]
    A -->|meal name| F[FLUX.1 schnell<br/>meal picture]
```

1. **Detect.** The photo goes to the API, where the model returns a box, a
   label and a confidence figure for every ingredient it recognises. For a
   video, frames are sampled and the results are merged.
2. **Correct.** The list is editable: remove a wrong guess or add what the
   model missed, with autocomplete over the known ingredients.
3. **Cook.** The list, with optional diet and meal type, goes to Gemini, which
   answers in a fixed schema: name, time, difficulty, ingredients used,
   ingredients still needed, and steps. Words that are not food are left out.
4. **Illustrate.** Each meal gets a generated picture, cached by the API.

## Stack

| Part | Built with |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| API | Python 3.10, FastAPI, Pydantic, slowapi rate limiting |
| Detection | YOLOv10s (Ultralytics, PyTorch on CPU), trained on 36 food classes |
| Recipes | Gemini with structured output |
| Meal pictures | FLUX.1 schnell on Cloudflare Workers AI |
| Tests and CI | pytest, GitHub Actions |
| Hosting | Vercel (site), Docker Compose and Caddy on an Oracle Cloud VM (API) |

Everything runs on free tiers. The API, model included, runs on a server with
1 GB of memory and a single shared CPU core.

## Structure

```
backend/    FastAPI service: detection, recipes, meal pictures
deploy/     Docker Compose and Caddy setup for the API server
frontend/   React + Vite + TypeScript + Tailwind app
```

## Run it locally

### Backend

Requires Python 3.10.

```
cd backend
python -m venv .venv
.venv\Scripts\activate          # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # then fill in the keys
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: http://localhost:8000/docs

| Endpoint | Purpose |
|---|---|
| `POST /api/detect` | Photo in, bounding boxes and ingredient list out |
| `POST /api/detect-video` | Video in, ingredients across sampled frames out |
| `POST /api/meals` | Ingredients and preferences in, recipes out |
| `GET /api/meal-image?name=` | Generated picture for a meal |
| `POST /api/contact` | Contact email (not used by the site) |
| `GET /health`, `GET /health/deep` | Liveness and full dependency check |

Run the tests with `pytest`. Detection is tested against the real model;
the recipe and picture services are replaced with fakes, so no keys are needed.

### Frontend

Requires Node 20 or newer.

```
cd frontend
npm install
copy .env.example .env          # points the app at http://localhost:8000
npm run dev
```

The app opens on http://localhost:5173 and expects the backend to be running.
`npm run build` type-checks and writes the static site to `frontend/dist`.

| Page | Purpose |
|---|---|
| `/` | What the project does, shown with real model output |
| `/identify` | Add a photo or video, correct the ingredient list, get meals |
| `/about` | How the system works and what it cannot do |
| `/contact` | Contact links |

The sample photo and meal picture in `frontend/src/assets` are AI-generated
(FLUX.1 schnell). The detections and recipe shown with them are the system's
real output for that photo.

## Deployment

See [deploy/README.md](deploy/README.md).

## Background

MealVision began as a Data Science final project at the Max Stern Yezreel
Valley College, built together with Jeries Qanaza. The detection model comes
from that project. This repository is a rebuild of everything around it: a new
API, a new frontend, tests, and a containerised deployment.
