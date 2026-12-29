'use client'

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { presentationTool } from 'sanity/presentation'
import { visionTool } from '@sanity/vision'
import { apiVersion, dataset, projectId, studioUrl } from './src/sanity/env'
import { schemaTypes, singletonTypes } from './src/sanity/schemaTypes'
import { structure } from './src/sanity/structure'
import { resolve } from './src/sanity/presentation/resolve'

const singletons = new Set<string>(singletonTypes)

export default defineConfig({
  name: 'conchetta',
  title: 'The Conchetta',
  basePath: studioUrl,
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Singletons can't be created twice or deleted from the "new document" menu.
    templates: (templates) => templates.filter(({ schemaType }) => !singletons.has(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      singletons.has(schemaType) ? actions.filter(({ action }) => action !== 'delete' && action !== 'duplicate') : actions,
  },
  plugins: [
    // Presentation comes first so it is the artist's default screen.
    presentationTool({
      title: 'Edit the site',
      resolve,
      previewUrl: {
        // The Studio is embedded in the same app, so the preview is this same site.
        initial: '/',
        previewMode: { enable: '/api/draft-mode/enable' },
      },
    }),
    structureTool({ title: 'All content', structure }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
})
