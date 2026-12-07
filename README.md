# MealVision

Point a camera at your ingredients and get meal ideas.

A YOLO model detects the ingredients in a photo or short video, Gemini turns
them into recipes, and FLUX (on Cloudflare Workers AI) illustrates each meal.

This is a rebuild of a Data Science final project at the Max Stern Yezreel
Valley College, originally built together with Jeries Qanaza.

## Structure

```
backend/    FastAPI service: detection, recipes, meal photos
frontend/   React + Vite + TypeScript app (in progress)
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
| `POST /api/contact` | Contact form |
| `GET /health`, `GET /health/deep` | Liveness and full dependency check |

Run the tests with `pytest`.
