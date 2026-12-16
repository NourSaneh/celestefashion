import Link from 'next/link'
import SectionPanels, {type Panel} from './SectionPanels'

/** Women / Men / Kids / Accessories as tall photo panels. */
export default function ShopSections({panels}: {panels: Panel[]}) {
  return (
    <section id="shop" className="py-[clamp(40px,6vw,80px)]">
      <div className="mx-auto mb-6 flex max-w-[1240px] flex-col items-center px-5 text-center sm:mb-8">
        <h2 className="text-[clamp(28px,3.2vw,40px)]">Shop</h2>
        <Link
          href="/#collections"
          className="group mt-2 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-blue transition-colors hover:text-rose-ink"
        >
          See full collection
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
      <SectionPanels panels={panels} />
    </section>
  )
}
