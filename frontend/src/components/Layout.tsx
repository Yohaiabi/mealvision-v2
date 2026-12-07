import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LogoMark } from './Logo'

const LINKS = [
  { to: '/identify', label: 'Identify' },
  { to: '/about', label: 'How it works' },
  { to: '/contact', label: 'Contact' },
]

export function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-saffron focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>
      <header className="relative z-20">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-[84rem] items-center justify-between px-5 py-5 sm:px-8 lg:px-14"
        >
          <Link to="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
            <LogoMark className="size-7 text-plate" />
            MealVision
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 font-medium transition-colors duration-200 ${
                      isActive ? 'bg-forest-700 text-plate-light' : 'text-moss hover:text-plate-light'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="-mr-2 grid size-11 place-items-center rounded-full text-plate md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </nav>

        {open && (
          <ul
            id="mobile-menu"
            className="absolute inset-x-0 top-full border-y border-forest-700 bg-forest-950 px-5 py-3 md:hidden"
          >
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    `block py-3 text-lg font-medium ${isActive ? 'text-saffron' : 'text-plate'}`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-forest-700 bg-forest-950">
        <div className="mx-auto flex max-w-[84rem] flex-col gap-6 px-5 py-10 text-moss sm:px-8 md:flex-row md:items-end md:justify-between lg:px-14">
          <div className="max-w-md">
            <p className="flex items-center gap-2 text-lg font-bold text-plate">
              <LogoMark className="size-5 text-plate" />
              MealVision
            </p>
            <p className="mt-3 leading-relaxed">
              Built by Yohai Abramovitz. It began as a Data Science final project at the Max Stern
              Yezreel Valley College, made together with Jeries Qanaza.
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
            <li>
              <a className="underline hover:text-plate-light" href="https://github.com/Yohaiabi">
                GitHub
              </a>
            </li>
            <li>
              <a className="underline hover:text-plate-light" href="https://www.linkedin.com/in/yohaii/">
                LinkedIn
              </a>
            </li>
            <li>
              <Link className="underline hover:text-plate-light" to="/contact">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  )
}
