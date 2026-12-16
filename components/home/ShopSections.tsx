import Reveal from '@/components/ui/Reveal'
import SectionPanels, {type Panel} from './SectionPanels'

/** "Dress for the summer": the Women / Men / Kids / Accessories photo panels. */
export default function ShopSections({panels}: {panels: Panel[]}) {
  return (
    <section id="shop" className="py-[clamp(44px,7vw,88px)]">
      <Reveal className="mx-auto mb-10 flex max-w-[1240px] flex-wrap items-end justify-between gap-x-10 gap-y-2 px-5">
        <h2 className="text-[clamp(34px,4.8vw,58px)]">Dress for the summer</h2>
        <p className="max-w-[26em] text-muted">Women, men and little ones in the same Italian prints, plus handmade accessories.</p>
      </Reveal>
      <SectionPanels panels={panels} />
    </section>
  )
}
