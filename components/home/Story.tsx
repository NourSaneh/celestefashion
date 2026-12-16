import Reveal from '@/components/ui/Reveal'

/** "Our story": Site settings → Story heading / Story text (blank lines start new paragraphs). */
export default function Story({title, text}: {title?: string; text?: string}) {
  if (!title) return null
  return (
    <section id="story" className="bg-blue text-ivory">
      <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-[clamp(48px,7vw,90px)] md:grid-cols-2">
        <Reveal
          as="figure"
          className="m-0 aspect-[4/4.6] overflow-hidden rounded-[50%_50%_8px_8px/34%_34%_8px_8px] border-[10px] border-ivory/15 shadow-[0_40px_60px_-30px_rgba(0,0,0,.6)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/intro/town.webp"
            alt="Colourful houses of an Italian seaside village"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </Reveal>
        <Reveal>
          <h2 className="mb-5 text-[clamp(34px,4.6vw,54px)] text-ivory">{title}</h2>
          {text?.split(/\n\s*\n/).map((para, i) => (
            <p key={i} className="mb-3.5 max-w-[34em] text-[#dbe8f0]">
              {para}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
