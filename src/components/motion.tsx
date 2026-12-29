'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Motion = { moving: boolean; editing: boolean; fullExperience: boolean; setFullExperience: (v: boolean) => void }

const MotionContext = createContext<Motion>({ moving: false, editing: false, fullExperience: false, setFullExperience: () => {} })

/**
 * Decides whether things may move. In the editor, the site is calm by default
 * (rule 7 of the build prompt); the editor can switch on the full experience.
 * Visitors who ask for reduced motion never get movement.
 */
export function MotionProvider({ editing, children }: { editing: boolean; children: ReactNode }) {
  const [reduced, setReduced] = useState(true)
  const [fullExperience, setFullExperience] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  const moving = !reduced && (!editing || fullExperience)
  return (
    <MotionContext.Provider value={{ moving, editing, fullExperience, setFullExperience }}>{children}</MotionContext.Provider>
  )
}

export const useMotion = () => useContext(MotionContext)
