import { Camera, ImagePlus, LoaderCircle, Plus, TriangleAlert, Video, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import sampleSrc from '../assets/sample-ingredients.jpg'
import { DetectionImage, percent } from '../components/DetectionImage'
import { MealCard } from '../components/MealCard'
import {
  ApiError,
  cleanIngredient,
  detectImage,
  detectVideo,
  DIETS,
  MEAL_TYPES,
  mealImageUrl,
  suggestMeals,
  type Detection,
  type Diet,
  type Ingredient,
  type Meal,
  type MealType,
} from '../lib/api'
import { CLASSES } from '../lib/classes'
import { button, field } from '../lib/ui'

type Media = {
  id: number
  name: string
  kind: 'image' | 'video'
  /** Object URL for a photo; the API's thumbnail for a video once analysed. */
  src: string | null
  status: 'working' | 'done' | 'error'
  detections: Detection[]
  ingredients: Ingredient[]
  frames?: number
  error?: string
}

type Row = { label: string; confidence: number | null; count: number }

const MAX_IMAGE = 10 * 1024 * 1024
const MAX_VIDEO = 30 * 1024 * 1024
let nextId = 1

export default function Identify() {
  const [media, setMedia] = useState<Media[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [manual, setManual] = useState<string[]>([])
  const [removed, setRemoved] = useState<Set<string>>(new Set())
  const [draft, setDraft] = useState('')
  const [hovered, setHovered] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const [diets, setDiets] = useState<Set<Diet>>(new Set())
  const [mealType, setMealType] = useState<MealType | null>(null)
  const [meals, setMeals] = useState<{
    status: 'idle' | 'loading' | 'done' | 'error'
    items: Meal[]
    error?: string
    /** The ingredient list the current results were written for. */
    basis?: string
  }>({ status: 'idle', items: [] })

  const [camera, setCamera] = useState<{ status: 'off' | 'starting' | 'on'; error?: string }>({
    status: 'off',
  })
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLElement>(null)
  const urlsRef = useRef<string[]>([])

  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    },
    [],
  )

  const selected = media.find((item) => item.id === selectedId) ?? media[media.length - 1] ?? null
  const busy = media.some((item) => item.status === 'working')

  const rows = useMemo<Row[]>(() => {
    const detected = new Map<string, Row>()
    for (const item of media) {
      for (const ingredient of item.ingredients) {
        const row = detected.get(ingredient.label)
        if (row) {
          row.confidence = Math.max(row.confidence ?? 0, ingredient.confidence)
          row.count += ingredient.count
        } else {
          detected.set(ingredient.label, { ...ingredient })
        }
      }
    }
    const kept = [...detected.values()].filter((row) => !removed.has(row.label))
    const byHand = manual
      .filter((label) => !kept.some((row) => row.label === label))
      .map((label) => ({ label, confidence: null, count: 0 }))
    return [...kept, ...byHand]
  }, [media, manual, removed])

  const basis = rows.map((row) => row.label).join('|') + `#${[...diets].sort().join(',')}#${mealType ?? ''}`
  const stale = meals.status === 'done' && meals.basis !== basis

  function patch(id: number, changes: Partial<Media>) {
    setMedia((items) => items.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  }

  async function addFiles(files: File[]) {
    for (const file of files) {
      const kind = file.type.startsWith('video/') ? 'video' : 'image'
      const id = nextId++
      const src = kind === 'image' ? URL.createObjectURL(file) : null
      if (src) urlsRef.current.push(src)
      const item: Media = { id, name: file.name, kind, src, status: 'working', detections: [], ingredients: [] }
      setMedia((items) => [...items, item])
      setSelectedId(id)

      if (!file.type.startsWith('image/') && kind !== 'video') {
        patch(id, { status: 'error', error: 'This file type is not supported. Use a photo or a short video.' })
        continue
      }
      if (file.size > (kind === 'video' ? MAX_VIDEO : MAX_IMAGE)) {
        patch(id, {
          status: 'error',
          error: kind === 'video' ? 'Videos can be up to 30 MB.' : 'Photos can be up to 10 MB.',
        })
        continue
      }

      try {
        if (kind === 'image') {
          const result = await detectImage(file, file.name)
          patch(id, { status: 'done', detections: result.detections, ingredients: result.ingredients })
        } else {
          const result = await detectVideo(file, file.name)
          patch(id, {
            status: 'done',
            src: result.thumbnail,
            detections: result.thumbnail_detections,
            ingredients: result.ingredients,
            frames: result.frames_analyzed,
          })
        }
      } catch (error) {
        patch(id, {
          status: 'error',
          error: error instanceof ApiError ? error.message : 'This file could not be analysed.',
        })
      }
    }
  }

  async function trySample() {
    const blob = await (await fetch(sampleSrc)).blob()
    await addFiles([new File([blob], 'sample-photo.jpg', { type: 'image/jpeg' })])
  }

  function removeMedia(id: number) {
    setMedia((items) => items.filter((item) => item.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  function addIngredient(raw: string) {
    const label = cleanIngredient(raw)
    if (!label) return
    setRemoved((current) => {
      const next = new Set(current)
      next.delete(label)
      return next
    })
    setManual((current) => (current.includes(label) ? current : [...current, label]))
    setDraft('')
  }

  function removeIngredient(label: string) {
    setManual((current) => current.filter((item) => item !== label))
    setRemoved((current) => new Set(current).add(label))
    setHovered(null)
  }

  async function startCamera() {
    setCamera({ status: 'starting' })
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
      })
      streamRef.current = stream
      setCamera({ status: 'on' })
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream
      })
    } catch (error) {
      const blocked = error instanceof DOMException && error.name === 'NotAllowedError'
      setCamera({
        status: 'off',
        error: blocked
          ? 'Camera access is blocked. Allow it in your browser’s site settings, or choose a file instead.'
          : 'No camera could be started on this device. Choose a file instead.',
      })
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCamera({ status: 'off' })
  }

  function capture() {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d')!.drawImage(video, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        stopCamera()
        void addFiles([new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' })])
      },
      'image/jpeg',
      0.9,
    )
  }

  async function suggest() {
    setMeals({ status: 'loading', items: [] })
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    try {
      const result = await suggestMeals(
        rows.map((row) => row.label),
        [...diets],
        mealType,
      )
      setMeals({ status: 'done', items: result.meals, basis })
    } catch (error) {
      setMeals({
        status: 'error',
        items: [],
        error: error instanceof ApiError ? error.message : 'The recipes could not be written. Try again.',
      })
    }
  }

  const picker = (
    <input
      ref={fileRef}
      type="file"
      accept="image/*,video/mp4,video/webm,video/quicktime"
      multiple
      className="sr-only"
      tabIndex={-1}
      onChange={(event) => {
        const files = [...(event.target.files ?? [])]
        event.target.value = ''
        void addFiles(files)
      }}
    />
  )

  return (
    <div className="on-plate mx-auto max-w-[84rem] px-3 pb-16 sm:px-8 lg:px-14">
      <div className="rounded-xl bg-plate px-4 py-8 text-ink sm:p-8 lg:p-10" style={{ colorScheme: 'light' }}>
        <h1 className="display text-4xl sm:text-5xl">Identify your ingredients</h1>
        <p className="mt-3 max-w-[62ch] text-lg text-ink-soft">
          Add a photo or a short video. The model marks what it recognises, you correct the list,
          and three meals come back.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10">
          {/* ---------- Photos ---------- */}
          <section aria-label="Photos and videos">
            {picker}

            {camera.status === 'on' ? (
              <div className="overflow-hidden rounded-md bg-forest-950">
                <video ref={videoRef} autoPlay playsInline muted className="aspect-[4/3] w-full object-cover" />
                <div className="flex flex-wrap items-center justify-center gap-3 p-4">
                  <button type="button" className={button.primary} onClick={capture}>
                    <Camera className="size-5" aria-hidden="true" />
                    Take photo
                  </button>
                  <button type="button" className={button.onForest} onClick={stopCamera}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : selected ? (
              <figure>
                <div className="relative">
                  {selected.src ? (
                    <DetectionImage
                      src={selected.src}
                      alt={`Uploaded ${selected.kind}: ${selected.name}`}
                      detections={selected.status === 'done' ? selected.detections : []}
                      activeLabel={hovered}
                    />
                  ) : (
                    <div className="grid aspect-video place-items-center rounded-md bg-plate-dark text-ink-soft">
                      <Video className="size-10" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                  )}
                  {selected.status === 'working' && (
                    <p
                      role="status"
                      className="absolute inset-x-0 bottom-0 flex items-center gap-2 rounded-b-md bg-forest-950/85 px-4 py-3 font-medium text-plate-light"
                    >
                      <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
                      {selected.kind === 'video' ? 'Reading the video frame by frame…' : 'Identifying ingredients…'}
                    </p>
                  )}
                </div>
                <figcaption className="figures mt-3 text-ink-soft" aria-live="polite">
                  {selected.status === 'error' && (
                    <span className="flex items-start gap-2 font-medium text-vermilion-deep">
                      <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                      {selected.error}
                    </span>
                  )}
                  {selected.status === 'done' &&
                    (selected.ingredients.length === 0
                      ? 'Nothing recognised here. The model knows 36 foods; add anything else by hand.'
                      : selected.kind === 'video'
                        ? `${selected.frames} frames read. Showing the frame with the most ingredients.`
                        : `${selected.detections.length} ${selected.detections.length === 1 ? 'item' : 'items'} marked in this photo.`)}
                </figcaption>
              </figure>
            ) : (
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setDragging(false)
                  void addFiles([...event.dataTransfer.files])
                }}
                className={`grid min-h-[22rem] place-items-center rounded-md border-2 border-dashed p-6 text-center transition-colors duration-200 ${
                  dragging ? 'border-ink bg-plate-dark' : 'border-ink-soft bg-plate-light'
                }`}
              >
                <div>
                  <ImagePlus className="mx-auto size-12 text-ink-soft" strokeWidth={1.5} aria-hidden="true" />
                  <p className="mt-4 text-xl font-bold">Add a photo</p>
                  <p className="mt-1 text-ink-soft">Choose one or drop it here. A photo up to 10 MB, or a video up to 30 MB.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button type="button" className={button.primary} onClick={() => fileRef.current?.click()}>
                      Choose a file
                    </button>
                    <button
                      type="button"
                      className={button.onPlate}
                      onClick={startCamera}
                      disabled={camera.status === 'starting'}
                    >
                      <Camera className="size-5" aria-hidden="true" />
                      {camera.status === 'starting' ? 'Starting camera…' : 'Use the camera'}
                    </button>
                  </div>
                  <button type="button" className={`${button.quiet} mt-3`} onClick={trySample}>
                    No photo to hand? Try the sample
                  </button>
                </div>
              </div>
            )}

            {camera.error && (
              <p role="alert" className="mt-3 flex items-start gap-2 font-medium text-vermilion-deep">
                <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                {camera.error}
              </p>
            )}

            {media.length > 0 && camera.status !== 'on' && (
              <ul className="mt-5 flex flex-wrap gap-3">
                {media.map((item) => (
                  <li key={item.id} className="relative">
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      aria-label={`Show ${item.name}`}
                      aria-pressed={selected?.id === item.id}
                      className={`block size-20 overflow-hidden rounded-md border-2 bg-plate-dark ${
                        selected?.id === item.id ? 'border-ink' : 'border-transparent hover:border-ink-soft'
                      }`}
                    >
                      {item.src ? (
                        <img src={item.src} alt="" className="size-full object-cover" />
                      ) : (
                        <Video className="m-auto size-7 text-ink-soft" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMedia(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-ink text-plate-light hover:bg-vermilion-deep"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="grid size-20 place-items-center rounded-md border-2 border-dashed border-ink-soft text-ink-soft hover:border-ink hover:text-ink"
                    aria-label="Add another photo or video"
                  >
                    <Plus className="size-7" aria-hidden="true" />
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="grid size-20 place-items-center rounded-md border-2 border-dashed border-ink-soft text-ink-soft hover:border-ink hover:text-ink"
                    aria-label="Take another photo with the camera"
                  >
                    <Camera className="size-7" aria-hidden="true" />
                  </button>
                </li>
              </ul>
            )}
          </section>

          {/* ---------- Ingredient list ---------- */}
          <section aria-labelledby="ingredients-heading">
            <h2 id="ingredients-heading" className="text-2xl font-bold tracking-tight">
              Ingredients <span className="figures font-medium text-ink-soft">{rows.length}</span>
            </h2>

            {rows.length === 0 ? (
              <p className="mt-3 text-ink-soft">
                {busy
                  ? 'Looking at your photo…'
                  : 'Nothing here yet. Add a photo, or type what you have below.'}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-plate-dark border-y border-plate-dark">
                {rows.map((row) => (
                  <li
                    key={row.label}
                    onMouseEnter={() => row.confidence != null && setHovered(row.label)}
                    onMouseLeave={() => setHovered(null)}
                    className="flex items-center gap-3 py-2 pl-1 transition-colors duration-150 hover:bg-plate-light"
                  >
                    <span className="min-w-0 flex-1 truncate text-lg font-semibold">{row.label}</span>
                    <span className="figures shrink-0 text-sm font-medium text-ink-soft">
                      {row.confidence == null
                        ? 'added by hand'
                        : `${percent(row.confidence)}${row.count > 1 ? ` · seen ${row.count}×` : ''}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeIngredient(row.label)}
                      aria-label={`Remove ${row.label}`}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-plate-dark hover:text-vermilion-deep"
                    >
                      <X className="size-5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form
              className="mt-4 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                addIngredient(draft)
              }}
            >
              <label htmlFor="add-ingredient" className="sr-only">
                Add an ingredient
              </label>
              <input
                id="add-ingredient"
                list="known-ingredients"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Add an ingredient, e.g. onion"
                maxLength={40}
                autoComplete="off"
                className={field}
              />
              <datalist id="known-ingredients">
                {CLASSES.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              <button type="submit" className={button.onPlate} disabled={!cleanIngredient(draft)}>
                Add
              </button>
            </form>

            <fieldset className="mt-8">
              <legend className="font-bold">Meal</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {MEAL_TYPES.map((type) => (
                  <Toggle
                    key={type}
                    label={type}
                    pressed={mealType === type}
                    onClick={() => setMealType(mealType === type ? null : type)}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className="font-bold">Diet</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {DIETS.map((diet) => (
                  <Toggle
                    key={diet}
                    label={diet}
                    pressed={diets.has(diet)}
                    onClick={() =>
                      setDiets((current) => {
                        const next = new Set(current)
                        if (!next.delete(diet)) next.add(diet)
                        return next
                      })
                    }
                  />
                ))}
              </div>
            </fieldset>

            <button
              type="button"
              className={`${button.primary} mt-8 w-full text-lg`}
              disabled={rows.length === 0 || busy || meals.status === 'loading'}
              onClick={suggest}
            >
              {meals.status === 'loading' ? 'Writing recipes…' : stale ? 'Suggest meals again' : 'Suggest meals'}
            </button>
            {rows.length === 0 && !busy && (
              <p className="mt-2 text-center text-sm text-ink-soft">Add at least one ingredient first.</p>
            )}
          </section>
        </div>

        {/* ---------- Meals ---------- */}
        <section
          ref={resultsRef}
          aria-labelledby="meals-heading"
          aria-live="polite"
          className={`scroll-mt-6 ${meals.status === 'idle' ? 'hidden' : 'mt-14 border-t border-plate-dark pt-10'}`}
        >
          <h2 id="meals-heading" className="display text-3xl sm:text-4xl">
            Meals you can make
          </h2>

          {meals.status === 'loading' && (
            <div className="mt-6 space-y-5" aria-label="Writing recipes">
              {[0, 1, 2].map((index) => (
                <div key={index} className="shimmer h-44 rounded-lg bg-plate-light" />
              ))}
            </div>
          )}

          {meals.status === 'error' && (
            <div role="alert" className="mt-5 rounded-lg bg-plate-light p-5">
              <p className="flex items-start gap-2 font-semibold text-vermilion-deep">
                <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                {meals.error}
              </p>
              <button type="button" className={`${button.onPlate} mt-4`} onClick={suggest}>
                Try again
              </button>
            </div>
          )}

          {meals.status === 'done' && (
            <>
              {stale && (
                <p className="mt-3 font-medium text-ink-soft">
                  Your list or preferences changed since these were written.
                </p>
              )}
              <div className="mt-6 space-y-5">
                {meals.items.map((meal) => (
                  <MealCard key={meal.name} meal={meal} imageUrl={mealImageUrl(meal.name)} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

function Toggle({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`rounded-full border-2 px-3.5 py-1.5 font-medium capitalize transition-colors duration-150 ${
        pressed
          ? 'border-ink bg-ink text-plate-light'
          : 'border-ink-soft/60 text-ink hover:border-ink'
      }`}
    >
      {label}
    </button>
  )
}
