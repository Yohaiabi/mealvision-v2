import { Link } from 'react-router-dom'
import { button } from '../lib/ui'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[84rem] px-5 py-24 sm:px-8 lg:px-14">
      <h1 className="display max-w-[14ch] text-5xl sm:text-7xl">This page is not in the guide.</h1>
      <p className="mt-6 max-w-[44ch] text-xl text-moss">
        The address may be mistyped, or the page may have moved.
      </p>
      <Link to="/" className={`${button.primary} mt-9 px-7 py-4 text-lg`}>
        Back to the start
      </Link>
    </div>
  )
}
