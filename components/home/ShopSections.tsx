import SectionPanels, {type Panel} from './SectionPanels'

/** Women / Men / Kids / Accessories as tall photo panels. */
export default function ShopSections({title, panels}: {title: string; panels: Panel[]}) {
  return (
    <section id="shop" className="pb-[clamp(40px,6vw,80px)]">
      {/* a thin line separating the headline above from the shop */}
      <div className="mx-auto max-w-[1240px] px-5">
        <hr className="border-0 border-t border-blue/15" />
      </div>
      <div className="h-[clamp(40px,6vw,80px)]" />
      <h2 className="mx-auto mb-6 max-w-[1240px] px-5 text-center text-[clamp(28px,3.2vw,40px)] sm:mb-8">{title}</h2>
      <SectionPanels panels={panels} />
    </section>
  )
}
