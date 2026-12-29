import { textAttr } from './text-attr'

const keys = ['formName', 'formEmail', 'formSubject', 'formWork', 'formMessage', 'formSend', 'formSending', 'formSuccess', 'formError', 'formRequired', 'formInvalidEmail'] as const

/** data-sanity attributes for every form label, pointing at "Words on buttons and messages". */
export function formAttrs(editing: boolean) {
  return Object.fromEntries(keys.map((k) => [k, textAttr(editing, k)])) as Record<(typeof keys)[number], string | undefined>
}
