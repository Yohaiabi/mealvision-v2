# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, Vite, TypeScript and Tailwind CSS for the frontend, chosen by the owner. The backend is a FastAPI service in `backend/`. The frontend deploys as a static site; the API runs on a separate host.

## Users

Primary: technical recruiters and interviewers evaluating the owner as a candidate. They arrive from a CV or GitHub link, usually on a laptop, have a few minutes, and want to see that the product works and understand how it is built.

Secondary: anyone who wants a meal idea from the ingredients they have, often on a phone in a kitchen.

## Product Purpose

MealVision turns a photo or short video of ingredients into meal suggestions. A visitor adds media, sees what was detected, corrects the ingredient list, and gets recipes with a generated photo of each meal.

It began as a Data Science final project at the Max Stern Yezreel Valley College, built with Jeries Qanaza. This rebuild is the owner's portfolio piece. Success is a visitor completing one detection and recipe run without help, and a reviewer leaving with an accurate picture of the system.

## Positioning

The detection model is the owner's own: a YOLOv10s network trained on a custom dataset of 36 food classes. The site shows the model's actual output, boxes and confidence scores included, rather than hiding it behind a text answer.

## Operating Context

- Input comes from a file upload, drag and drop, or the device camera (photo or short video).
- Detection is imperfect, so the ingredient list is always editable before recipes are requested.
- Recipes and meal photos depend on third-party APIs with free quotas and can fail or be rate limited; the interface must stay useful when they do.
- The API runs on a small CPU-only server, so detection takes about a second per image.

## Capabilities and Constraints

- `POST /api/detect`: image in; boxes (normalised 0..1), confidence, and a per-ingredient summary out.
- `POST /api/detect-video`: video in; ingredients across sampled frames and a thumbnail with boxes out.
- `POST /api/meals`: ingredients, optional diets (vegan, vegetarian, pescetarian, gluten-free, keto, halal, kosher) and meal type (breakfast, lunch, dinner, snack) in; three meals out, each with time, difficulty, used and extra ingredients, and steps.
- `GET /api/meal-image?name=`: generated JPEG for a meal; may return 503.
- `POST /api/contact`: contact form; may be unconfigured.
- Upload limits: 10 MB per image, 30 MB per video. Endpoints are rate limited per client.
- The 36 detectable classes: apple, avocado, banana, beans, beef steak, bell pepper, bread, canned tuna, carrot, cauliflower, cheese, chicken breast, chicken drumstick, chicken wing, chocolate, corn, crunch cereal, cucumber, edamame, egg, eggplant, fish, french fries, malawach, peanut butter, peas, penne pasta, potato, rice, salmon fish, spaghetti, spiral pasta, strawberry, tomato, tortilla, trix cereal.
- English only.
- Undecided: the production API host and whether the contact form will be enabled.

## Brand Commitments

The name MealVision stays. The previous logo is retired; a new, simple mark is to be made in code.

## Evidence on Hand

- Trained weights at `backend/weights/best.pt` and four sample photos in `backend/tests/assets/`.
- Measured locally: the four sample photos detected correctly with confidence between 0.63 and 0.97; a live recipe request returned in under three seconds; meal photos generated in about two seconds.
- Pipeline facts: YOLOv10s for detection, Gemini for recipes, FLUX.1 schnell on Cloudflare Workers AI for meal photos.
- Not on hand, and not to be invented: accuracy metrics such as mAP, dataset size, user counts, testimonials.

## Product Principles

1. Show the model's real output. Boxes, labels and confidence are the proof.
2. The person stays in control of the ingredient list; detection proposes, the person decides.
3. State only what is measured or true. No inflated claims about accuracy or coverage.
4. A failed recipe or photo never blocks the rest of the result.
5. The first action is available immediately, without asking for camera permission up front.
