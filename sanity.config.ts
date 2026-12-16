'use client'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {apiVersion, dataset, projectId} from './sanity/env'
import {schemaTypes} from './sanity/schemaTypes'
import {structure} from './sanity/structure'

export default defineConfig({
  name: 'celeste',
  title: 'Celeste',
  basePath: '/studio',
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Site settings is a single document, not a list
    templates: (t) => t.filter(({schemaType}) => schemaType !== 'settings'),
  },
  document: {
    actions: (prev, {schemaType}) =>
      schemaType === 'settings' ? prev.filter(({action}) => action && !['unpublish', 'delete', 'duplicate'].includes(action)) : prev,
  },
  plugins: [structureTool({structure}), visionTool({defaultApiVersion: apiVersion})],
})
