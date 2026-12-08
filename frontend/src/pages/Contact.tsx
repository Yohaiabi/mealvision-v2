import { ArrowUpRight } from 'lucide-react'

const LINKS = [
  {
    name: 'LinkedIn',
    handle: 'linkedin.com/in/yohaii',
    href: 'https://www.linkedin.com/in/yohaii/',
    note: 'The quickest way to reach me. Send a message.',
  },
  {
    name: 'GitHub',
    handle: 'github.com/Yohaiabi',
    href: 'https://github.com/Yohaiabi',
    note: 'The code behind this project and my other work.',
  },
]

export default function Contact() {
  return (
    <div className="on-plate mx-auto max-w-[84rem] px-3 pb-16 sm:px-8 lg:px-14">
      <div
        className="grid gap-10 rounded-xl bg-plate px-5 py-10 text-ink sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:px-16"
        style={{ colorScheme: 'light' }}
      >
        <div>
          <h1 className="display text-5xl sm:text-6xl">Get in touch</h1>
          <p className="mt-6 max-w-[40ch] text-xl leading-relaxed text-ink-soft">
            Questions about the project, the model or how it was built are welcome.
          </p>
        </div>

        <ul className="self-center border-t-2 border-ink">
          {LINKS.map((link) => (
            <li key={link.name} className="border-b-2 border-ink">
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-4 py-6 sm:py-7"
              >
                <span className="min-w-0">
                  <span className="display block text-3xl sm:text-4xl">{link.name}</span>
                  <span className="mt-2 block break-words font-semibold group-hover:text-vermilion-deep">
                    {link.handle}
                  </span>
                  <span className="mt-1 block text-ink-soft">{link.note}</span>
                </span>
                <ArrowUpRight
                  className="size-8 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transition-none"
                  aria-hidden="true"
                />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
