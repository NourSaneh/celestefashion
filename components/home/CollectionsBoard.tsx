import Link from 'next/link'
import Swatch from '@/components/catalog/Swatch'
import type {Collection} from '@/lib/types'

/** The collections as fabric samples: heading on the left, samples in a row. */
export default function CollectionsBoard({collections}: {collections: Collection[]}) {
  return (
    <section id="collections" className="board">
      <div className="mx-auto grid max-w-[1240px] gap-x-12 gap-y-8 px-5 py-[clamp(44px,6vw,84px)] lg:grid-cols-[250px_1fr]">
        <div>
          <h2 className="text-[clamp(28px,2.6vw,36px)]">Collections</h2>
          <p className="mt-3 max-w-[18em] text-muted">
            Each collection is one print or craft. Tap a sample to see every piece made from it.
          </p>
          <Link
            href="/women"
            className="mt-5 hidden text-[15px] text-blue underline underline-offset-4 hover:text-rose-ink lg:inline-block"
          >
            Or shop everything →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 sm:gap-x-7 xl:grid-cols-6">
          {collections.map((c) => (
            <Swatch key={c.slug} c={c} />
          ))}
        </div>
      </div>
    </section>
  )
}
