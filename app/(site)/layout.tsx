import {preconnect} from 'react-dom'
import AnnouncementBar from '@/components/layout/AnnouncementBar'
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import {getSettings} from '@/lib/data'

/** Every shop page: announcement bar, header, the page, footer. (The dashboard at /studio has its own layout.) */
export default async function SiteLayout({children}: {children: React.ReactNode}) {
  preconnect('https://cdn.sanity.io') // start the connection to the photo CDN early
  const settings = await getSettings()
  return (
    <>
      <AnnouncementBar messages={settings.announcements} />
      <Header />
      <main>{children}</main>
      <Footer settings={settings} />
    </>
  )
}
