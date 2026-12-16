/**
 * "Our story": Site settings → Story heading / Story text (blank lines start new paragraphs).
 * A quiet, centred block: a small arched photo, a short rule, the heading and the text in a narrow column.
 */
export default function Story({title, text}: {title?: string; text?: string}) {
  if (!title) return null
  return (
    <section id="story" className="border-t border-line">
      <div className="mx-auto grid max-w-[880px] items-center gap-x-14 gap-y-8 px-5 py-[clamp(48px,6vw,80px)] md:grid-cols-[200px_1fr]">
        <figure className="m-0 mx-auto aspect-[3/4] w-[150px] overflow-hidden rounded-t-full md:w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/intro/town.webp"
            alt="Colourful houses of an Italian seaside village"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </figure>
        <div className="text-center md:text-left">
          <p className="text-[12px] font-medium uppercase tracking-[.24em] text-rose-ink">Our story</p>
          <h2 className="mt-3 text-[clamp(24px,2.4vw,30px)] leading-tight">{title}</h2>
          <span aria-hidden="true" className="mx-auto mt-5 block h-px w-10 bg-blue/30 md:mx-0" />
          <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-muted">
            {text?.split(/\n\s*\n/).map((para, i) => (
              <p key={i} className="mx-auto max-w-[36em] md:mx-0">
                {para}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
