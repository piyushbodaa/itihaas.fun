// Embedded browsers can expose the Gamepad API while denying access to it.
let blocked = false
export function gamepad() {
  if (blocked) return null
  try {
    const pads = navigator.getGamepads?.()
    if (!pads) return null
    for (let i = 0; i < pads.length; i++) if (pads[i]) return pads[i]
  } catch (error) {
    blocked = error?.name === 'SecurityError'
  }
  return null
}
