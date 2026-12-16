'use client'
import {FACET_LABEL, type Facet, type Options, type Selection} from './useFacets'

/**
 * The rows of filter buttons ("COLLECTION  All · Majolica · Mare").
 * On phones each row scrolls sideways; `edge` is the side padding the row bleeds into
 * so buttons can scroll right to the screen edge.
 */
export default function FilterRows({
  options,
  selection,
  onSelect,
  edge = 'px-5',
  bleed = '',
  side = false,
}: {
  options: Options
  selection: Selection
  onSelect: (f: Facet, value: string) => void
  /** horizontal padding of the rows on phones */
  edge?: string
  /** negative margin that cancels the parent's padding on phones */
  bleed?: string
  /** in a side column on computers: label above its buttons */
  side?: boolean
}) {
  const facets = Object.keys(options) as Facet[]
  if (!facets.length) return null
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      {facets.map((f) => (
        <div
          key={f}
          className={`sm:flex sm:items-center sm:gap-2 ${bleed} sm:mx-0 ${side ? 'lg:block' : ''}`}
          role="group"
          aria-label={FACET_LABEL[f]}
        >
          <span
            className={`hidden text-xs tracking-[.14em] text-muted sm:mr-1 sm:block sm:w-[5.5rem] sm:flex-none ${side ? 'lg:mb-2 lg:w-auto' : ''}`}
          >
            {FACET_LABEL[f].toUpperCase()}
          </span>
          <div
            className={`flex items-center gap-2 overflow-x-auto [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden ${edge}`}
          >
            <span aria-hidden="true" className="flex-none pr-1 text-xs tracking-[.14em] text-muted sm:hidden">
              {FACET_LABEL[f].toUpperCase()}
            </span>
            {['All', ...options[f]!].map((x) => {
              const on = (selection[f] ?? 'All') === x
              return (
                <button
                  key={x}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onSelect(f, x)}
                  className={`min-h-10 flex-none whitespace-nowrap rounded-full border px-3.5 text-[14px] sm:min-h-11 sm:text-[15px] transition-colors sm:px-5 ${on ? 'border-blue bg-blue text-ivory' : 'border-line bg-card hover:border-blue'}`}
                >
                  {x}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
