/** Messages from Site settings → Announcement bar, scrolling across the top of every page. */
export default function AnnouncementBar({messages}: {messages: string[]}) {
  if (!messages.length) return null
  // repeated so the loop never shows a gap on wide screens
  const loop = [...messages, ...messages, ...messages, ...messages]
  return (
    <div className="overflow-hidden whitespace-nowrap bg-navy text-[13px] tracking-[.06em] text-[#e9f1f6]" aria-label="Announcements">
      <div className="inline-flex animate-marquee gap-12 py-2.5">
        {loop.map((m, i) => (
          <span key={i} className="after:ml-12 after:text-lemon after:content-['✦']">
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}
