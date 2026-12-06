import type { CSSProperties } from 'react'

export function retraso(i: number, paso = 0.05, max = 12) {
  return { '--delay': `${Math.min(i, max) * paso}s` } as CSSProperties
}