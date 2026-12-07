import { useId, useMemo, useRef, useState } from 'react'
import { cleanIngredient } from '../lib/api'
import { CLASSES } from '../lib/classes'
import { button, field } from '../lib/ui'

// Common things the detector does not know, offered alongside the 36 it does.
const PANTRY = [
  'onion', 'garlic', 'olive oil', 'butter', 'milk', 'yogurt', 'lemon', 'flour',
  'mushroom', 'spinach', 'lettuce', 'zucchini', 'broccoli', 'ginger', 'honey',
  'cream', 'tofu', 'lentils', 'chickpeas', 'oats', 'orange', 'lime', 'parsley',
  'basil', 'chili', 'sweet potato', 'pumpkin', 'shrimp', 'ground beef', 'bacon',
  'sausage', 'feta cheese', 'mozzarella', 'parmesan', 'tahini', 'soy sauce',
  'tomato paste', 'coconut milk', 'noodles', 'quinoa', 'couscous', 'pita',
]
const KNOWN = [...new Set([...CLASSES, ...PANTRY])]
const STARTERS = ['onion', 'garlic', 'tomato', 'egg', 'cheese', 'rice']
const LIMIT = 6

type Props = {
  /** Labels already on the list; they are not suggested again. */
  exclude: string[]
  onAdd: (label: string) => void
}

/** Text field that suggests ingredients as you type; anything else can still be added. */
export function IngredientInput({ exclude, onAdd }: Props) {
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const query = cleanIngredient(draft)

  const options = useMemo(() => {
    const free = KNOWN.filter((name) => !exclude.includes(name))
    if (!query) {
      const starters = STARTERS.filter((name) => free.includes(name))
      return [...starters, ...free.filter((name) => !starters.includes(name))].slice(0, LIMIT)
    }
    const starts = free.filter((name) => name.startsWith(query))
    const words = free.filter((name) => !name.startsWith(query) && name.includes(` ${query}`))
    const inside = free.filter((name) => !starts.includes(name) && !words.includes(name) && name.includes(query))
    return [...starts, ...words, ...inside].slice(0, LIMIT)
  }, [exclude, query])

  function add(label: string) {
    const clean = cleanIngredient(label)
    if (!clean) return
    onAdd(clean)
    setDraft('')
    setActive(-1)
    inputRef.current?.focus()
  }

  const shown = open && options.length > 0

  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        add(active >= 0 && shown ? options[active] : draft)
      }}
    >
      <div className="relative min-w-0 flex-1">
        <label htmlFor={`${listId}-input`} className="sr-only">
          Add an ingredient
        </label>
        <input
          ref={inputRef}
          id={`${listId}-input`}
          role="combobox"
          aria-expanded={shown}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={shown && active >= 0 ? `${listId}-${active}` : undefined}
          value={draft}
          placeholder="Add an ingredient, e.g. onion"
          maxLength={40}
          autoComplete="off"
          className={field}
          onChange={(event) => {
            setDraft(event.target.value)
            setActive(-1)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => {
            setOpen(false)
            setActive(-1)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              if (!shown) return setOpen(true)
              const step = event.key === 'ArrowDown' ? 1 : -1
              // -1 is the text field itself, so the arrows can leave the list again.
              setActive((current) => ((current + 1 + step + options.length + 1) % (options.length + 1)) - 1)
            } else if (event.key === 'Escape' && shown) {
              event.preventDefault()
              setOpen(false)
              setActive(-1)
            }
          }}
        />
        {shown && (
          <ul
            id={listId}
            role="listbox"
            aria-label="Suggested ingredients"
            className="suggestions absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-md border-2 border-ink bg-plate-light py-1 shadow-[0_16px_32px_-16px_rgb(0_0_0/0.5)]"
          >
            {options.map((name, index) => {
              const at = query ? name.indexOf(query) : -1
              return (
                <li
                  key={name}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  className={`cursor-pointer px-3.5 py-2 ${
                    index === active ? 'bg-ink text-plate-light' : 'text-ink hover:bg-plate-dark'
                  }`}
                  // Keep focus in the field so the list stays open for the next pick.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => add(name)}
                >
                  {at < 0 ? (
                    name
                  ) : (
                    <>
                      {name.slice(0, at)}
                      <strong className="font-bold">{name.slice(at, at + query.length)}</strong>
                      {name.slice(at + query.length)}
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <button type="submit" className={button.onPlate} disabled={!query}>
        Add
      </button>
    </form>
  )
}
