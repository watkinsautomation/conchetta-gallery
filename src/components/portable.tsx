import { PortableText, type PortableTextBlock } from 'next-sanity'

// Rich text from Sanity. Stega in spans is handled by PortableText.
// Generated types mark span children as optional; PortableText handles that at runtime.
export function Portable({ value, className = '' }: { value?: readonly object[] | null; className?: string }) {
  if (!value?.length) return null
  return (
    <div className={`space-y-4 leading-relaxed ${className}`}>
      <PortableText value={value as PortableTextBlock[]} />
    </div>
  )
}
