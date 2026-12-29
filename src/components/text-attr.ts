import { editAttr } from '@/sanity/lib/edit'

/** data-sanity helper for a field in "Words on buttons and messages". */
export const textAttr = (editing: boolean, path: string) => editAttr(editing, { id: 'interfaceText', type: 'interfaceText', path })
