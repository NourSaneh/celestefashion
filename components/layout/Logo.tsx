/**
 * The Celeste logo: the illustrated emblem (lemons, the village, bougainvillea, majolica) and the CELESTE lettering.
 * Files: public/brand/emblem.webp, wordmark.webp; the full logo (with FASHION · ITALY) is logo.webp.
 * `light` swaps the navy lettering for cream text, for dark backgrounds.
 */
export default function Logo({light = false, className = ''}: {light?: boolean; className?: string}) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/emblem.webp" alt="" width={171} height={104} className="h-9 w-auto md:h-11" />
      {light ? (
        <span className="font-serif text-2xl font-semibold tracking-[.14em] text-ivory">CELESTE</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/brand/wordmark.webp" alt="Celeste" width={376} height={64} className="h-[17px] w-auto md:h-[21px]" />
      )}
    </span>
  )
}
