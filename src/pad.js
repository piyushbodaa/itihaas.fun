// Embedded browsers can expose the Gamepad API while denying access to it.
let blocked = false
export function gamepad() {
  if (blocked) return null
  try {
    return navigator.getGamepads?.().find(Boolean)
  } catch (error) {
    blocked = error.name === 'SecurityError'
    return null
  }
}
