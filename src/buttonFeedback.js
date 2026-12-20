const buttonSelector = '.site :is(button, a.btn, a.studio-button)'
const axes = ['growth', 'x', 'y']
const stiffness = 540
const damping = 33

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

function springFrame(state, elapsed) {
  for (const axis of axes) {
    const acceleration = stiffness * (state.target[axis] - state.value[axis]) - damping * state.speed[axis]
    state.speed[axis] += acceleration * elapsed
    state.value[axis] += state.speed[axis] * elapsed
  }
}

function applyShape(state) {
  const { button, bounds, pointer, strength } = state
  const { growth, x, y } = state.value
  const distance = Math.hypot(x, y)
  const directionX = distance ? x / distance : 1
  const directionY = distance ? y / distance : 0

  const base = 1 + 0.055 * growth * strength
  const along = base + 0.045 * distance * strength
  const across = base - 0.085 * distance * strength
  const difference = along - across
  const a = across + difference * directionX ** 2
  const b = difference * directionX * directionY
  const d = across + difference * directionY ** 2
  const offsetX = 2 * x * strength
  const offsetY = 2 * y * strength

  const offset = (value) => value.toFixed(4)
  button.style.setProperty('--feedback-transform', `matrix(${[a, b, b, d, offsetX, offsetY].map(offset).join(', ')})`)

  // Keep the highlight under the pointer as the shape stretches.
  const centerX = bounds.width / 2
  const centerY = bounds.height / 2
  const localX = pointer.x - bounds.left - centerX - offsetX
  const localY = pointer.y - bounds.top - centerY - offsetY
  const determinant = a * d - b * b
  const lightX = centerX + (d * localX - b * localY) / determinant
  const lightY = centerY + (a * localY - b * localX) / determinant
  button.style.setProperty('--feedback-light-x', `${clamp(lightX, 0, bounds.width)}px`)
  button.style.setProperty('--feedback-light-y', `${clamp(lightY, 0, bounds.height)}px`)
}

export default function bindButtonFeedback(root) {
  const controller = new AbortController()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const options = { signal: controller.signal, passive: true }
  let animation
  let frameId
  let lastFrame

  function clearAnimation() {
    if (frameId !== undefined) window.cancelAnimationFrame(frameId)
    frameId = undefined
    lastFrame = undefined
    if (!animation) return

    const { button } = animation
    button.removeAttribute('data-feedback-active')
    button.style.removeProperty('--feedback-transform')
    button.style.removeProperty('--feedback-light-x')
    button.style.removeProperty('--feedback-light-y')
    animation = undefined
  }

  function tick(now) {
    frameId = undefined
    if (!animation?.button.isConnected) {
      clearAnimation()
      return
    }

    const elapsed = lastFrame === undefined ? 1 / 60 : Math.min((now - lastFrame) / 1000, 1 / 30)
    lastFrame = now
    const steps = Math.max(1, Math.ceil(elapsed * 120))
    for (let step = 0; step < steps; step += 1) springFrame(animation, elapsed / steps)

    const atRest = axes.every((axis) => (
      Math.abs(animation.target[axis] - animation.value[axis]) < 0.002
      && Math.abs(animation.speed[axis]) < 0.02
    ))
    if (atRest && animation.pointerId === undefined) {
      clearAnimation()
      return
    }

    applyShape(animation)
    if (atRest) lastFrame = undefined
    else wake()
  }

  function wake() {
    if (frameId === undefined) frameId = window.requestAnimationFrame(tick)
  }

  function press(event) {
    if (animation?.pointerId !== undefined || reducedMotion.matches || !event.isPrimary || event.button !== 0) return

    const button = event.target.closest(buttonSelector)
    if (!button || button.matches(':disabled, .disabled, [aria-disabled="true"]')) return

    if (animation?.button !== button) {
      clearAnimation()
      const strength = Number.parseFloat(window.getComputedStyle(button).getPropertyValue('--feedback-strength'))
      animation = {
        button,
        bounds: button.getBoundingClientRect(),
        strength: Number.isFinite(strength) ? strength : 1,
        value: { growth: 0, x: 0, y: 0 },
        speed: { growth: 0, x: 0, y: 0 },
      }
    }

    animation.pointerId = event.pointerId
    animation.start = { x: event.clientX, y: event.clientY }
    animation.pointer = animation.start
    animation.target = { growth: 1, x: 0, y: 0 }
    applyShape(animation)
    button.setAttribute('data-feedback-active', '')
    wake()
  }

  function move(event) {
    if (!animation || event.pointerId !== animation.pointerId) return

    const dx = event.clientX - animation.start.x
    const dy = event.clientY - animation.start.y
    const distance = Math.hypot(dx, dy)
    const amount = distance ? Math.tanh(distance / 42) / distance : 0
    animation.pointer = { x: event.clientX, y: event.clientY }
    animation.target.x = dx * amount
    animation.target.y = dy * amount
    wake()
  }

  function release() {
    if (animation?.pointerId === undefined) return

    animation.pointerId = undefined
    animation.target = { growth: 0, x: 0, y: 0 }
    animation.button.removeAttribute('data-feedback-active')
    wake()
  }

  function end(event) {
    if (event.pointerId === animation?.pointerId) release()
  }

  function preventLinkDrag(event) {
    if (event.target.closest('.site :is(a.btn, a.studio-button)')) event.preventDefault()
  }

  root.addEventListener('pointerdown', press, options)
  root.addEventListener('dragstart', preventLinkDrag, { signal: controller.signal })
  window.addEventListener('pointermove', move, options)
  window.addEventListener('pointerup', end, options)
  window.addEventListener('pointercancel', end, options)
  window.addEventListener('blur', release, options)
  reducedMotion.addEventListener('change', clearAnimation, options)

  return () => {
    clearAnimation()
    controller.abort()
  }
}
