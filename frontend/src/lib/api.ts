// In production the site proxies /api to the API host (see vercel.json), so
// requests stay on the site's own origin. Some network filters block the raw
// API hostname, and same-origin calls are not affected by that.
// VITE_API_BASE only applies to local development.
const API_BASE = import.meta.env.DEV
  ? (import.meta.env.VITE_API_BASE ?? 'http://localhost:8000').replace(/\/$/, '')
  : ''

export type Box = { x1: number; y1: number; x2: number; y2: number }
export type Detection = { label: string; confidence: number; box: Box }
export type Ingredient = { label: string; confidence: number; count: number }

export type DetectResponse = {
  width: number
  height: number
  detections: Detection[]
  ingredients: Ingredient[]
}

export type VideoDetectResponse = {
  frames_analyzed: number
  ingredients: Ingredient[]
  thumbnail: string | null
  thumbnail_detections: Detection[]
}

export const DIETS = [
  'vegan',
  'vegetarian',
  'pescetarian',
  'gluten-free',
  'keto',
  'halal',
  'kosher',
] as const
export type Diet = (typeof DIETS)[number]

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const
export type MealType = (typeof MEAL_TYPES)[number]

export type Meal = {
  name: string
  description: string
  minutes: number
  difficulty: 'easy' | 'medium' | 'hard'
  ingredients_used: string[]
  extra_ingredients: string[]
  steps: string[]
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const FALLBACKS: Record<number, string> = {
  413: 'That file is too large. Images can be up to 10 MB and videos up to 30 MB.',
  415: 'That file could not be read. Try a JPEG or PNG photo, or an MP4 or WebM video.',
  429: 'Too many requests in a short time. Wait a minute and try again.',
  503: 'This part of the service is unavailable right now. Try again shortly.',
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, init)
  } catch {
    throw new ApiError(0, 'Could not reach the MealVision server. Check your connection and try again.')
  }
  if (!response.ok) {
    let message = FALLBACKS[response.status] ?? 'Something went wrong on the server. Try again.'
    try {
      const body = await response.json()
      // FastAPI sends { detail: "..." } for errors we raise on purpose.
      if (typeof body.detail === 'string' && response.status !== 429) message = body.detail
    } catch {
      /* keep the fallback */
    }
    throw new ApiError(response.status, message)
  }
  return response.json() as Promise<T>
}

export function detectImage(file: Blob, name = 'photo.jpg') {
  const form = new FormData()
  form.append('image', file, name)
  return request<DetectResponse>('/api/detect', { method: 'POST', body: form })
}

export function detectVideo(file: Blob, name = 'video.mp4') {
  const form = new FormData()
  form.append('video', file, name)
  return request<VideoDetectResponse>('/api/detect-video', { method: 'POST', body: form })
}

export function suggestMeals(ingredients: string[], diets: Diet[], mealType: MealType | null) {
  return request<{ meals: Meal[]; ignored?: string[] }>('/api/meals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients, diets, meal_type: mealType }),
  })
}

export function sendContact(name: string, email: string, message: string) {
  return request<{ status: string }>('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, message }),
  })
}

/** The API accepts only letters, spaces and a few separators in a meal name. */
export function mealImageUrl(name: string) {
  const safe = Array.from(name)
    .filter((ch) => /[\p{L} '&-]/u.test(ch))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
  return safe ? `${API_BASE}/api/meal-image?name=${encodeURIComponent(safe)}` : null
}

/** Same rule the API applies to ingredient names. */
export function cleanIngredient(raw: string) {
  const cleaned = Array.from(raw.toLowerCase())
    .filter((ch) => /[\p{L} '&-]/u.test(ch))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40)
  return cleaned
}
