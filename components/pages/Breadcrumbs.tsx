import Link from 'next/link'

/** "Home / Current page" above a page title. */
export default function Breadcrumbs({title}: {title: string}) {
  return (
    <p className="mb-4 text-sm text-muted">
      <Link href="/" className="text-blue underline decoration-blue/30 underline-offset-4 hover:decoration-blue">
        Home
      </Link>{' '}
      / {title}
    </p>
  )
}
