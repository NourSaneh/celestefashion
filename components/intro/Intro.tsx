import IntroScene from './IntroScene'
import {INTRO_SEEN_KEY} from './storage'

/**
 * The shutter-window entrance shown on the homepage.
 * The inline script runs before the page paints, so visitors who already saw the intro
 * this session never get a flash of it (CSS: .intro-seen #intro {display: none}).
 */
export default function Intro({tagline}: {tagline: string}) {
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
