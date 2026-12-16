import {whatsappLink} from '@/lib/format'
import type {Settings} from '@/lib/types'

/** How to order: a short explanation on the left, WhatsApp and Instagram on the right. */
export default function OrderBand({settings}: {settings: Settings}) {
  const wa = whatsappLink(settings.whatsapp, settings.whatsappGreeting)
  return (
    <section className="border-t border-line bg-card">
      <div className="mx-auto grid max-w-[1240px] items-center gap-x-12 gap-y-6 px-5 py-[clamp(40px,5vw,64px)] md:grid-cols-[1fr_auto]">
        <div>
          <h2 className="text-[clamp(26px,3vw,36px)]">{settings.orderTitle}</h2>
          <p className="mt-3 max-w-[36em] text-muted">{settings.orderText}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="pill bg-[#1f9d55] text-white hover:bg-[#178246]">
              WhatsApp us
            </a>
          )}
          {settings.instagram && (
            <a href={settings.instagram} className="pill border border-line hover:border-rose">
              Instagram
            </a>
          )}
          {!wa && !settings.instagram && (
            <p className="rounded-lg border border-dashed border-line p-4 text-sm text-muted">
              Add your WhatsApp number and Instagram link in the dashboard (Site settings) to show the buttons here.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
