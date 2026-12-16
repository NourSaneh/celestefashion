import Link from 'next/link'

/** "Home / Current page" above a page title. */
export default function Breadcrumbs({title}: {title: string}) {
  return (
    <p className="mb-4 text-sm text-muted">
      <Link href="/" className="text-blue">
        Home
      </Link>{' '}
      / {title}
    </p>
  )
}
