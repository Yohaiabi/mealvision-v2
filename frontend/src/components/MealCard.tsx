import { Clock, Gauge, UtensilsCrossed } from 'lucide-react'
import { useState } from 'react'
import type { Meal } from '../lib/api'

type Props = {
  meal: Meal
  /** Null when no photo can be requested for this meal. */
  imageUrl: string | null
}

export function MealCard({ meal, imageUrl }: Props) {
  const [photo, setPhoto] = useState<'loading' | 'ready' | 'missing'>(imageUrl ? 'loading' : 'missing')

  return (
    <article className="grid gap-6 rounded-lg bg-plate-light p-4 sm:p-6 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:gap-8">
      <div className="relative aspect-square overflow-hidden rounded-md bg-plate-dark">
        {photo !== 'missing' && imageUrl && (
          <img
            src={imageUrl}
            alt={`Generated picture of ${meal.name}`}
            loading="lazy"
            onLoad={() => setPhoto('ready')}
            onError={() => setPhoto('missing')}
            className={`size-full object-cover transition-opacity duration-500 ${
              photo === 'ready' ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
        {photo === 'loading' && (
          <p className="shimmer absolute inset-0 grid place-items-center text-sm font-medium text-ink-soft">
            Painting the dish…
          </p>
        )}
        {photo === 'missing' && (
          <div className="absolute inset-0 grid place-items-center text-ink-soft">
            <div className="text-center">
              <UtensilsCrossed className="mx-auto size-9" strokeWidth={1.5} aria-hidden="true" />
              <p className="mt-2 text-sm font-medium">No picture this time</p>
            </div>
          </div>
        )}
      </div>

      <div className="min-w-0">
        <h3 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{meal.name}</h3>
        <p className="mt-2 max-w-[60ch] text-ink-soft">{meal.description}</p>

        <dl className="figures mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-ink">
          <div className="flex items-center gap-2">
            <Clock className="size-5" aria-hidden="true" />
            <dt className="sr-only">Time</dt>
            <dd>{meal.minutes} min</dd>
          </div>
          <div className="flex items-center gap-2">
            <Gauge className="size-5" aria-hidden="true" />
            <dt className="sr-only">Difficulty</dt>
            <dd className="capitalize">{meal.difficulty}</dd>
          </div>
        </dl>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <h4 className="font-bold text-ink">From your list</h4>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {meal.ingredients_used.map((item) => (
                <li key={item} className="rounded-full bg-forest-900 px-3 py-1 text-sm font-medium text-plate-light">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          {meal.extra_ingredients.length > 0 && (
            <div>
              <h4 className="font-bold text-ink">You will also need</h4>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {meal.extra_ingredients.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-ink-soft px-3 py-1 text-sm font-medium text-ink"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <h4 className="mt-6 font-bold text-ink">Method</h4>
        <ol className="mt-2 max-w-[65ch] list-decimal space-y-1.5 pl-5 text-ink marker:font-semibold marker:text-vermilion-deep">
          {meal.steps.map((step, index) => (
            <li key={index} className="pl-1">
              {step}
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}
