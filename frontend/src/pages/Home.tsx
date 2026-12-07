import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import sampleMealSrc from '../assets/sample-meal.jpg'
import sampleSrc from '../assets/sample-ingredients.jpg'
import { DetectionImage, percent } from '../components/DetectionImage'
import { SpecimenPlate } from '../components/SpecimenPlate'
import sample from '../data/sample.json'
import type { Detection, Meal } from '../lib/api'
import { CLASSES } from '../lib/classes'
import { button } from '../lib/ui'

const detections = sample.detections as Detection[]
const meal = sample.meal as Meal

// One row per label, best confidence first, as the identifier lists them.
const found = detections.filter((d, i) => detections.findIndex((o) => o.label === d.label) === i)

// Index entries grouped by first letter, like the back of a field guide.
const index = Object.entries(
  CLASSES.reduce<Record<string, string[]>>((groups, name) => {
    ;(groups[name[0].toUpperCase()] ??= []).push(name)
    return groups
  }, {}),
)

const STACK = [
  {
    term: 'Detection',
    detail:
      'A YOLOv10s network trained on our own labelled dataset of 36 food classes. It runs on a small CPU server and answers in about a second per photo.',
  },
  {
    term: 'Recipes',
    detail:
      'Gemini, asked for structured output against a fixed schema, so every meal arrives with a time, a difficulty, what it uses and what is missing.',
  },
  {
    term: 'Meal pictures',
    detail:
      'FLUX.1 schnell on Cloudflare Workers AI. Pictures load after the recipes, so a slow or failed picture never holds up the text.',
  },
  {
    term: 'Service',
    detail:
      'A FastAPI backend with rate limits, upload limits and validated input, and this React and TypeScript front end.',
  },
]

export default function Home() {
  return (
    <>
      {/* ---------- First viewport: the identification plate ---------- */}
      <section className="mx-auto grid max-w-[84rem] items-center gap-10 px-5 pb-20 pt-6 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:px-14 lg:pb-28 lg:pt-10">
        <div>
          <h1 className="display text-[clamp(2.75rem,6.2vw,5.75rem)]">
            Name what you have. Cook what you can.
          </h1>
          <p className="mt-6 max-w-[34ch] text-xl leading-snug text-moss">
            A detector trained on 36 kinds of food identifies the ingredients in your photo, then
            turns them into three meals.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link to="/identify" className={`${button.primary} px-7 py-4 text-lg`}>
              Identify my ingredients
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link to="/about" className="font-semibold text-plate underline hover:text-saffron">
              How it works
            </Link>
          </div>
        </div>

        <figure className="rounded-xl bg-plate p-4 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)] sm:p-6">
          <SpecimenPlate
            src={sampleSrc}
            alt="Ingredients laid out on a counter, with the ones the model recognised marked"
            detections={detections}
          />
          <figcaption className="mt-4 text-sm text-ink-soft sm:text-base">
            <span className="font-bold text-ink">Plate 1.</span> A sample photo (the picture itself
            is AI-generated). The marks and confidence figures are the model’s real output.
          </figcaption>
        </figure>
      </section>

      {/* ---------- The three steps, shown with real output ---------- */}
      <section className="on-plate bg-plate-light text-ink" style={{ colorScheme: 'light' }}>
        <div className="mx-auto max-w-[84rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
          <h2 className="display max-w-[16ch] text-4xl sm:text-5xl lg:text-6xl">
            From a photo to a plate of food
          </h2>

          <ol className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-8">
            <li className="lg:col-span-5">
              <DetectionImage src={sampleSrc} alt="" detections={detections} />
              <h3 className="mt-5 text-2xl font-bold tracking-tight">It marks what it sees</h3>
              <p className="mt-2 max-w-[44ch] text-ink-soft">
                Every item the model recognises gets a box and a confidence figure, so you can see
                exactly what it found and how sure it is.
              </p>
            </li>

            <li className="lg:col-span-3">
              <ul className="divide-y divide-plate-dark rounded-lg border border-plate-dark bg-plate px-4">
                {found.map((item) => (
                  <li key={item.label} className="flex items-baseline justify-between gap-3 py-3">
                    <span className="text-lg font-semibold">{item.label}</span>
                    <span className="figures text-sm font-medium text-ink-soft">
                      {percent(item.confidence)}
                    </span>
                  </li>
                ))}
                <li className="flex items-baseline justify-between gap-3 py-3">
                  <span className="text-lg font-semibold">onion</span>
                  <span className="text-sm font-medium text-ink-soft">added by hand</span>
                </li>
              </ul>
              <h3 className="mt-5 text-2xl font-bold tracking-tight">You correct the list</h3>
              <p className="mt-2 max-w-[36ch] text-ink-soft">
                Detection proposes, you decide. Remove a wrong guess or add what the camera missed
                before any recipe is written.
              </p>
            </li>

            <li className="lg:col-span-4">
              <div className="overflow-hidden rounded-lg bg-plate">
                <img
                  src={sampleMealSrc}
                  alt={`Generated picture of ${meal.name}`}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-4">
                  <p className="text-xl font-bold tracking-tight">{meal.name}</p>
                  <p className="figures mt-1 text-sm font-medium text-ink-soft">
                    {meal.minutes} min · {meal.difficulty} · uses {meal.ingredients_used.join(', ')}. Picture is AI-generated.
                  </p>
                </div>
              </div>
              <h3 className="mt-5 text-2xl font-bold tracking-tight">It writes the meal</h3>
              <p className="mt-2 max-w-[40ch] text-ink-soft">
                Three recipes with steps, a time and a difficulty, each with a generated picture.
                This one came back for the list beside it.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* ---------- The index ---------- */}
      <section className="mx-auto max-w-[84rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <h2 className="display text-4xl sm:text-5xl">The 36 foods it knows</h2>
            <p className="mt-5 max-w-[38ch] text-lg text-moss">
              The model was trained on these and nothing else. Anything outside the index, you add
              to the list yourself and the recipes use it all the same.
            </p>
          </div>
          <ul className="columns-2 gap-8 text-lg sm:columns-3 xl:columns-4">
            {index.map(([letter, names]) => (
              <li key={letter} className="mb-5 break-inside-avoid">
                <span className="text-sm font-bold text-saffron" aria-hidden="true">
                  {letter}
                </span>
                <ul>
                  {names.map((name) => (
                    <li key={name} className="py-0.5 font-medium text-plate">
                      {name}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- How it is built ---------- */}
      <section className="bg-forest-950">
        <div className="mx-auto max-w-[84rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
          <h2 className="display text-4xl sm:text-5xl">How it is built</h2>
          <dl className="mt-10 border-t border-forest-700">
            {STACK.map((row) => (
              <div
                key={row.term}
                className="grid gap-2 border-b border-forest-700 py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10"
              >
                <dt className="text-2xl font-bold tracking-tight text-plate-light">{row.term}</dt>
                <dd className="max-w-[68ch] text-lg text-moss">{row.detail}</dd>
              </div>
            ))}
          </dl>
          <Link to="/about" className={`${button.onForest} mt-10`}>
            Read the full write-up
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ---------- Close ---------- */}
      <section className="on-plate bg-plate text-ink" style={{ colorScheme: 'light' }}>
        <div className="mx-auto flex max-w-[84rem] flex-col items-start gap-8 px-5 py-20 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-24">
          <h2 className="display max-w-[14ch] text-5xl sm:text-6xl">Open the fridge. Take a photo.</h2>
          <Link to="/identify" className={`${button.primary} px-8 py-4 text-xl`}>
            Identify my ingredients
            <ArrowRight className="size-6" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  )
}
