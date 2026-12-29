import { createDataAttribute, type CreateDataAttributeProps } from 'next-sanity'
import { dataset, projectId, studioUrl } from '../env'

type Target = Required<Pick<CreateDataAttributeProps, 'id' | 'type' | 'path'>>

/**
 * A data-sanity attribute for non-text content (images, numbers, presets, containers).
 * Returns undefined outside Draft Mode, so visitors never get editing markup.
 */
export function editAttr(enabled: boolean, target: Target): string | undefined {
  if (!enabled) return undefined
  return createDataAttribute({ ...target, baseUrl: studioUrl, projectId, dataset }).toString()
}
