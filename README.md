# MealVision

Point a camera at your ingredients and get meal ideas.

A YOLO model detects the ingredients in a photo or short video, Gemini turns
them into recipes, and FLUX (on Cloudflare Workers AI) illustrates each meal.

This is a rebuild of a Data Science final project at the Max Stern Yezreel
Valley College, originally built together with Jeries Qanaza.

## Structure

```
backend/    FastAPI service: detection, recipes, meal photos
deploy/     Docker Compose and Caddy setup for the API server
frontend/   React + Vite + TypeScript + Tailwind app
```

## Backend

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
| `GET /api/meal-image?name=` | Generated photo for a meal |
| `POST /api/contact` | Contact email (not used by the site) |
| `GET /health`, `GET /health/deep` | Liveness and full dependency check |

Run the tests with `pytest`.

## Frontend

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
