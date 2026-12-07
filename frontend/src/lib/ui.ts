/** Shared control styles, so every button on the site is the same object. */
const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,color,translate,box-shadow] duration-200 ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50'

export const button = {
  primary: `${base} bg-saffron px-6 py-3 text-ink shadow-[0_10px_24px_-12px_rgb(0_0_0/0.6)] hover:bg-[#f6d468] disabled:hover:bg-saffron`,
  onPlate: `${base} border-2 border-ink px-5 py-2.5 text-ink hover:bg-ink hover:text-plate-light disabled:hover:bg-transparent disabled:hover:text-ink`,
  onForest: `${base} border-2 border-moss px-5 py-2.5 text-plate-light hover:border-plate-light hover:bg-forest-800`,
  quiet: `${base} px-3 py-2 text-ink-soft underline hover:text-ink`,
}

export const field =
  'w-full rounded-md border-2 border-ink-soft bg-plate-light px-3.5 py-2.5 text-ink placeholder:text-ink-soft/80 focus:border-ink focus:outline-none focus-visible:outline-none focus:ring-3 focus:ring-saffron'
