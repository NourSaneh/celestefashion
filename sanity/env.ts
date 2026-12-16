export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || ''
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
export const apiVersion = '2025-10-01'
/** When no project is configured yet, the site shows the built-in sample catalogue instead. */
export const isSanityConfigured = Boolean(projectId)
