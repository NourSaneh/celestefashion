import type {Settings} from '@/lib/types'
import Logo from './Logo'

export default function Footer({settings}: {settings: Settings}) {
  return (
    <footer id="contact" className="bg-navy text-sm text-[#cfe0ea]">
      <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-x-8 gap-y-3 px-5 py-9 sm:flex-row sm:flex-wrap sm:items-center sm:py-8">
        <Logo light />
        {settings.footerNote && <span>{settings.footerNote}</span>}
        <span className="flex gap-4">
          <a href="/#faq" className="transition-opacity hover:opacity-70">
            FAQ
          </a>
          {settings.instagram && (
            <a href={settings.instagram} className="transition-opacity hover:opacity-70">
              Instagram
            </a>
          )}
          {settings.tiktok && (
            <a href={settings.tiktok} className="transition-opacity hover:opacity-70">
              TikTok
            </a>
          )}
        </span>
        {/* plain link (not <Link>) so the page reloads and the intro plays again */}
        <a
          href="/?intro=1"
          className="pill mt-2 min-h-11 border border-white/40 text-sm tracking-normal text-ivory hover:border-rose hover:bg-rose sm:ml-auto sm:mt-0"
        >
          Replay the window intro
        </a>
      </div>
    </footer>
  )
}
