import { useEffect, useState } from 'react'

export const touchInput = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  boost: false,
  drift: false,
}

export function resetTouchInput() {
  touchInput.forward = false
  touchInput.backward = false
  touchInput.left = false
  touchInput.right = false
  touchInput.boost = false
  touchInput.drift = false
}

export function isTouchDevice() {
  if (typeof window === 'undefined') return false
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    Boolean(window.matchMedia?.('(pointer: coarse)')?.matches)
  )
}

function getMobileSnapshot() {
  if (typeof window === 'undefined') {
    return { isMobile: false, isPortrait: false, isNarrow: false }
  }
  const w = window.innerWidth
  const h = window.innerHeight
  const coarse = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches)
  const touchCapable = 'ontouchstart' in window || navigator.maxTouchPoints > 0
  // Mobile/tablet touch devices or narrow mobile viewports (avoids forcing mobile UI on large desktop touch laptops with mouse)
  const isMobile =
    coarse || (touchCapable && Math.min(w, h) <= 900) || w <= 640
  return {
    isMobile,
    isPortrait: h > w,
    isNarrow: w < 620,
  }
}

export function useMobileUI() {
  const [state, setState] = useState(getMobileSnapshot)

  useEffect(() => {
    const update = () => {
      const next = getMobileSnapshot()
      setState((prev) =>
        prev.isMobile === next.isMobile &&
        prev.isPortrait === next.isPortrait &&
        prev.isNarrow === next.isNarrow
          ? prev
          : next,
      )
    }

    const mql = window.matchMedia?.('(pointer: coarse)')
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    mql?.addEventListener?.('change', update)

    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
      mql?.removeEventListener?.('change', update)
    }
  }, [])

  return state
}
