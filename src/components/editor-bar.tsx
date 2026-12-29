'use client'

import { useVisualEditingEnvironment } from 'next-sanity/hooks'
import { useMotion } from './motion'

type Props = {
  previewLabel?: string | null
  calmLabel?: string | null
  exitLabel?: string | null
  previewAttr?: string
  calmAttr?: string
  exitAttr?: string
}

// Shown only in Draft Mode. Never rendered for visitors.
export function EditorBar({ previewLabel, calmLabel, exitLabel, previewAttr, calmAttr, exitAttr }: Props) {
  const { fullExperience, setFullExperience } = useMotion()
  const environment = useVisualEditingEnvironment()
  const outsideStudio = environment !== 'presentation-iframe' && environment !== 'presentation-window'
  return (
    <div className="fixed right-4 bottom-4 z-50 flex gap-2 text-sm" data-editor-only>
      <button
        type="button"
        className="rounded-full bg-black/80 px-4 py-2 text-white"
        aria-pressed={fullExperience}
        onClick={() => setFullExperience(!fullExperience)}
        data-sanity={fullExperience ? calmAttr : previewAttr}
      >
        {fullExperience ? calmLabel : previewLabel}
      </button>
      {outsideStudio && (
        // eslint-disable-next-line @next/next/no-html-link-for-pages -- an API route that must be a full page load
        <a href="/api/draft-mode/disable" className="rounded-full bg-black/80 px-4 py-2 text-white" data-sanity={exitAttr}>
          {exitLabel}
        </a>
      )}
    </div>
  )
}
