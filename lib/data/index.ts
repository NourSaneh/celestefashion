import 'server-only'
import {cache} from 'react'
import {isSanityConfigured} from '@/sanity/env'
import {sanitySource} from './sanity'
import {seedSource} from './seed'
import type {Section} from '../types'

/**
 * The site's data functions. Pages import from '@/lib/data' only, never from a source directly,
 * so switching or adding a content source never touches the pages.
 * cache() de-duplicates identical calls made while rendering one page.
 */
const source = isSanityConfigured ? sanitySource : seedSource

export const getSettings = cache(() => source.getSettings())
export const getCollections = cache(() => source.getCollections())
export const getCollection = cache((slug: string) => source.getCollection(slug))
export const getSectionProducts = cache((section: Section) => source.getSectionProducts(section))
export const getSectionCounts = cache(() => source.getSectionCounts())
export const getFeatured = cache((limit: number = 10) => source.getFeatured(limit))
export const getProduct = cache((slug: string) => source.getProduct(slug))
export const getProductSlugs = () => source.getProductSlugs()
