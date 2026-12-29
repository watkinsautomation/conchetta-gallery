// An outlined "Add…" box for an empty optional field. Only rendered in Draft Mode.
export function AddTarget({ label, attr, className = '' }: { label?: string | null; attr?: string; className?: string }) {
  if (!attr) return null
  return (
    <div
      data-sanity={attr}
      data-add-target
      className={`rounded border border-dashed border-current/50 px-3 py-2 text-sm opacity-70 ${className}`}
    >
      {label}
    </div>
  )
}
