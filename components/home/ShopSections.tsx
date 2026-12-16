import SectionPanels, {type Panel} from './SectionPanels'

/** Women / Men / Kids / Accessories as tall photo panels. */
export default function ShopSections({title, panels}: {title: string; panels: Panel[]}) {
  return (
    <section id="shop" className="py-[clamp(40px,6vw,80px)]">
      <h2 className="mx-auto mb-6 max-w-[1240px] px-5 text-center text-[clamp(28px,3.2vw,40px)] sm:mb-8">{title}</h2>
      <SectionPanels panels={panels} />
    </section>
  )
}
