import Reveal from '@/components/ui/Reveal'
import {whatsappLink} from '@/lib/format'
import {WHATSAPP_GREETING} from '@/lib/site'
import type {Settings} from '@/lib/types'

/** "Seen something you love?": WhatsApp and Instagram buttons from Site settings. */
export default function OrderBand({settings}: {settings: Settings}) {
  const wa = whatsappLink(settings.whatsapp, WHATSAPP_GREETING)
  return (
    <section className="border-t border-line bg-card">
      <Reveal className="mx-auto flex max-w-[900px] flex-col items-center px-5 py-[clamp(44px,6vw,76px)] text-center">
        <h2 className="text-[clamp(30px,4vw,44px)]">Seen something you love?</h2>
        <p className="mt-3 max-w-[32em] text-muted">
          Message us on WhatsApp with the piece, colour and size. We'll reply with availability and delivery across the UAE.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="pill bg-[#1f9d55] text-white hover:bg-[#178246]">
              Order on WhatsApp
            </a>
          )}
          {settings.instagram && (
            <a href={settings.instagram} className="pill border border-line hover:border-terra">
              Follow on Instagram
            </a>
          )}
          {!wa && !settings.instagram && (
            <p className="rounded-lg border border-dashed border-line p-4 text-sm text-muted">
              Add your WhatsApp number and Instagram link in the dashboard (Site settings) to show the buttons here.
            </p>
          )}
        </div>
      </Reveal>
    </section>
  )
}
