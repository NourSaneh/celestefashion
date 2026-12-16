import {preload} from 'react-dom'
import IntroScene from './IntroScene'
import {INTRO_SEEN_KEY} from './storage'

/**
 * The shutter-window entrance shown on the homepage.
 * The inline script runs before the page paints, so visitors who already saw the intro
 * this session never get a flash of it (CSS: .intro-seen #intro {display: none}).
 */
export default function Intro({tagline}: {tagline: string}) {
  // the intro's backdrop and shutter textures are CSS backgrounds, which browsers find late: ask for them up front
  for (const f of ['town-soft', 'town-blur', 'leaf-l', 'leaf-r']) preload(`/intro/${f}.webp`, {as: 'image', fetchPriority: 'high'})
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem('${INTRO_SEEN_KEY}')==='1'&&!location.search.includes('intro')){document.documentElement.classList.add('intro-seen')}}catch(e){}`,
        }}
      />
      <IntroScene tagline={tagline} />
    </>
  )
}
