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
    window.matchMedia?.('(pointer: coarse)')?.matches
  )
}
