/**
 * Questions & answers: Site settings → FAQ in the dashboard.
 * Built on <details>, so each answer opens without any JavaScript and works with keyboards and screen readers.
 * Also tells search engines these are FAQs (schema.org FAQPage).
 */
export default function Faq({title, items}: {title: string; items: {question: string; answer: string}[]}) {
  if (!items.length) return null
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({'@type': 'Question', name: q.question, acceptedAnswer: {'@type': 'Answer', text: q.answer}})),
  }
  return (
    <section id="faq" className="border-t border-line">
      <div className="mx-auto grid max-w-[1240px] gap-x-12 gap-y-6 px-5 py-[clamp(44px,6vw,84px)] lg:grid-cols-[250px_1fr]">
        <h2 className="text-[clamp(28px,2.6vw,36px)]">{title}</h2>
        <div className="border-t border-line">
          {items.map((q, i) => (
            <details key={i} className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-medium text-blue [&::-webkit-details-marker]:hidden">
                {q.question}
                <span
                  aria-hidden="true"
                  className="grid size-8 flex-none place-items-center rounded-full border border-line text-lg leading-none transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-[46em] whitespace-pre-line pb-5 pr-12 text-muted">{q.answer}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}} />
    </section>
  )
}
