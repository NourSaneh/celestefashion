import Swatch from '@/components/catalog/Swatch'
import Reveal from '@/components/ui/Reveal'
import type {Collection} from '@/lib/types'

/** The collections as fabric swatches pinned to a board. */
export default function CollectionsBoard({collections}: {collections: Collection[]}) {
  return (
    <section id="collections" className="board">
      <div className="mx-auto max-w-[1240px] px-5 py-[clamp(48px,7vw,96px)]">
        <Reveal className="text-center">
          <h2 className="text-[clamp(32px,4.4vw,50px)]">The collections</h2>
          <p className="mb-12 mt-2 text-muted">Prints and handmade pieces, pinned from our sample book.</p>
        </Reveal>
        {/* 2 / 3 / 6 per row; an odd last swatch is centred on phones */}
        <div className="grid grid-cols-2 gap-x-[clamp(18px,3vw,40px)] gap-y-10 sm:grid-cols-3 sm:gap-y-12 lg:grid-cols-6 [&>*:last-child:nth-child(odd)]:col-span-2 [&>*:last-child:nth-child(odd)]:mx-auto [&>*:last-child:nth-child(odd)]:w-1/2 sm:[&>*:last-child:nth-child(odd)]:col-span-1 sm:[&>*:last-child:nth-child(odd)]:w-auto">
          {collections.map((c, i) => (
            <Swatch key={c.slug} c={c} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
