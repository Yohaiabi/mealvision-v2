import { Check, TriangleAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ApiError, sendContact } from '../lib/api'
import { button, field } from '../lib/ui'

type State = { status: 'idle' | 'sending' | 'sent' | 'error'; message?: string }

export default function Contact() {
  const [state, setState] = useState<State>({ status: 'idle' })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setState({ status: 'sending' })
    try {
      await sendContact(String(data.get('name')), String(data.get('email')), String(data.get('message')))
      form.reset()
      setState({ status: 'sent' })
    } catch (error) {
      const unavailable = error instanceof ApiError && error.status === 503
      setState({
        status: 'error',
        message: unavailable
          ? 'The contact form is not switched on at the moment. Please use LinkedIn instead.'
          : error instanceof ApiError
            ? error.message
            : 'The message could not be sent. Try again.',
      })
    }
  }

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
          <p className="mt-6 text-lg">
            You can also find me on{' '}
            <a className="font-semibold underline hover:text-vermilion-deep" href="https://www.linkedin.com/in/yohaii/">
              LinkedIn
            </a>{' '}
            and{' '}
            <a className="font-semibold underline hover:text-vermilion-deep" href="https://github.com/Yohaiabi">
              GitHub
            </a>
            .
          </p>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="name" className="mb-1.5 block font-bold">
              Your name
            </label>
            <input id="name" name="name" required maxLength={80} autoComplete="name" className={field} />
          </div>
          <div>
            <label htmlFor="email" className="mb-1.5 block font-bold">
              Email
            </label>
            <input id="email" name="email" type="email" required autoComplete="email" className={field} />
          </div>
          <div>
            <label htmlFor="message" className="mb-1.5 block font-bold">
              Message
            </label>
            <textarea id="message" name="message" required maxLength={2000} rows={6} className={field} />
          </div>

          <button type="submit" className={`${button.primary} px-7`} disabled={state.status === 'sending'}>
            {state.status === 'sending' ? 'Sending…' : 'Send message'}
          </button>

          <div aria-live="polite">
            {state.status === 'sent' && (
              <p className="flex items-start gap-2 font-semibold">
                <Check className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                Sent. Thank you, I will reply by email.
              </p>
            )}
            {state.status === 'error' && (
              <p className="flex items-start gap-2 font-semibold text-vermilion-deep">
                <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                {state.message}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
