import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { button } from '../lib/ui'

const SERVICES = [
  { name: 'YOLOv10s', role: 'Finds the ingredients', where: 'Runs inside the API, on CPU' },
  { name: 'Gemini', role: 'Writes three recipes', where: 'Google AI, structured JSON output' },
  { name: 'FLUX.1 schnell', role: 'Pictures each meal', where: 'Cloudflare Workers AI' },
]

export default function About() {
  return (
    <div className="on-plate mx-auto max-w-[84rem] px-3 pb-16 sm:px-8 lg:px-14">
      <article
        className="rounded-xl bg-plate-light px-5 py-10 text-ink sm:px-10 sm:py-14 lg:px-16"
        style={{ colorScheme: 'light' }}
      >
        <h1 className="display max-w-[16ch] text-5xl sm:text-6xl">How MealVision works</h1>
        <p className="mt-6 max-w-[62ch] text-xl leading-relaxed text-ink-soft">
          MealVision looks at a photo of food, names the ingredients it recognises and suggests
          meals you can cook with them. This page explains what happens between the photo and the
          recipe.
        </p>

        <h2 className="mt-14 text-3xl font-bold tracking-tight">Where it came from</h2>
        <div className="mt-4 max-w-[68ch] space-y-4 text-lg leading-relaxed">
          <p>
            It started as a Data Science final project at the Max Stern Yezreel Valley College,
            built by Yohai Abramovitz and Jeries Qanaza. We collected and labelled the photos,
            trained the detector and put a first version online.
          </p>
          <p>
            This version is a rebuild by Yohai. The detector is the same trained model. The service
            around it and this site were rewritten from scratch.
          </p>
        </div>

        <h2 className="mt-14 text-3xl font-bold tracking-tight">What happens to a photo</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1.4fr)] lg:items-start">
          <Node title="Your browser" detail="React and TypeScript. Sends the photo, shows the boxes." />
          <Arrow />
          <Node title="The API" detail="FastAPI. Checks the upload, limits the rate, calls the models." />
          <Arrow />
          <ul className="space-y-3">
            {SERVICES.map((service) => (
              <li key={service.name} className="rounded-lg bg-forest-900 px-5 py-4 text-plate-light">
                <p className="text-xl font-bold tracking-tight">{service.name}</p>
                <p className="text-moss">
                  {service.role}. {service.where}.
                </p>
              </li>
            ))}
          </ul>
        </div>

        <ol className="mt-8 max-w-[68ch] list-decimal space-y-3 pl-5 text-lg leading-relaxed marker:font-bold marker:text-vermilion-deep">
          <li className="pl-1">
            The photo goes to the API, which rotates it the way your phone meant it and hands it to
            the detector. A video is sampled at about one frame a second.
          </li>
          <li className="pl-1">
            The detector returns a box, a label and a confidence for each item above a threshold of
            35%. The site draws those boxes on your photo and fills the ingredient list.
          </li>
          <li className="pl-1">
            You edit the list. Only then are the ingredients, your diet and the kind of meal sent to
            Gemini, which must answer in a fixed schema.
          </li>
          <li className="pl-1">
            The recipes appear at once. Each meal picture is requested separately, so a picture that
            is slow or fails never blocks a recipe.
          </li>
        </ol>

        <h2 className="mt-14 text-3xl font-bold tracking-tight">Choices worth explaining</h2>
        <dl className="mt-4 max-w-[68ch] space-y-5 text-lg leading-relaxed">
          <div>
            <dt className="font-bold">The list is always editable</dt>
            <dd className="text-ink-soft">
              A detector makes mistakes. Showing its boxes and letting you fix the list is more
              useful than pretending it is always right.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Only plain ingredient names reach the language model</dt>
            <dd className="text-ink-soft">
              Anything typed into the list is restricted to letters and a few separators before it
              is placed in a prompt, so the list cannot be used to smuggle in instructions.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Every outside service has a free quota</dt>
            <dd className="text-ink-soft">
              Requests are rate limited per visitor, uploads are capped at 10 MB for a photo and 30
              MB for a video, and generated pictures are cached.
            </dd>
          </div>
        </dl>

        <h2 className="mt-14 text-3xl font-bold tracking-tight">What it cannot do</h2>
        <ul className="mt-4 max-w-[68ch] list-disc space-y-2 pl-5 text-lg leading-relaxed marker:text-vermilion-deep">
          <li className="pl-1">It recognises 36 foods. Everything else has to be added by hand.</li>
          <li className="pl-1">
            In a crowded photo it can miss items or confuse similar ones, which is why the
            confidence is shown next to every label.
          </li>
          <li className="pl-1">Recipes are written by a language model. Read them with a cook’s judgement.</li>
        </ul>

        <h2 className="mt-14 text-3xl font-bold tracking-tight">People and sources</h2>
        <ul className="mt-4 space-y-2 text-lg">
          <li>
            <a className="font-semibold underline hover:text-vermilion-deep" href="https://www.linkedin.com/in/yohaii/">
              Yohai Abramovitz
            </a>
            <span className="text-ink-soft">, original project and this rebuild</span>
          </li>
          <li>
            <a
              className="font-semibold underline hover:text-vermilion-deep"
              href="https://www.linkedin.com/in/jeries-qanaza-36b14620a/"
            >
              Jeries Qanaza
            </a>
            <span className="text-ink-soft">, original project</span>
          </li>
          <li>
            <a
              className="font-semibold underline hover:text-vermilion-deep"
              href="https://universe.roboflow.com/food-updated/food3proj-pf2xc"
            >
              The training dataset on Roboflow
            </a>
          </li>
        </ul>

        <Link to="/identify" className={`${button.primary} mt-12 px-7 py-4 text-lg`}>
          Try it on a photo
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </article>
    </div>
  )
}

function Node({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-lg border-2 border-ink px-5 py-4">
      <p className="text-xl font-bold tracking-tight">{title}</p>
      <p className="text-ink-soft">{detail}</p>
    </div>
  )
}

function Arrow() {
  return (
    <ArrowRight
      className="mx-auto size-7 rotate-90 text-vermilion-deep lg:mt-6 lg:rotate-0"
      strokeWidth={2.5}
      aria-hidden="true"
    />
  )
}
