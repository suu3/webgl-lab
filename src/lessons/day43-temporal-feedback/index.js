import * as THREE from 'three/webgpu'
import { createLabView } from '../shared/lab-view.js'
import { createInkFeedback } from '../shared/ink-feedback.js'

const view = await createLabView('Day 43 · Temporal Feedback & Ping-Pong Buffer',
  'Cₜ = Cₜ₋₁ × decay + ink · 두 GPU 텍스처를 교대로 읽고 씁니다. 마우스를 움직이거나 터치해 푸른 잉크를 남기세요. 포인터가 멈춰 있어도 잉크가 쌓입니다. UV 이동·회전은 과거 흔적에만 적용하며 확산은 다음 Day 44에서 다룹니다.')
const feedback = createInkFeedback(view.renderer, view.camera), u = feedback.uniforms
view.slider('Decay (60FPS 기준)', u.decay, .9, .995, .001)
view.slider('브러시 반지름', u.radius, .01, .12, .005)
view.slider('이전 UV Y 이동', u.offsetY, -.005, .005, .0005)
view.slider('이전 UV 회전 (rad)', u.rotation, -.02, .02, .001)
let paused = false
view.select('재생', [['play', '재생'], ['pause', '일시정지']], value => { paused = value === 'pause' })
function stopDrawing() { u.drawing.value = 0; u.mouse.value.set(-10, -10) }
view.button('잔상 지우기', () => { stopDrawing(); feedback.reset() })
view.button('중앙에 잉크', () => {
  u.mouse.value.set(.5, .5); u.drawing.value = 1
  feedback.render(1 / 60); stopDrawing()
})
view.button('초기화', () => { view.resets.forEach(fn => fn()); stopDrawing(); feedback.reset() })
function move(event) {
  if (event.pointerType !== 'mouse' && !event.buttons) return
  const rect = view.canvas.getBoundingClientRect()
  u.mouse.value.set(
    THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width, 0, 1),
    1 - THREE.MathUtils.clamp((event.clientY - rect.top) / rect.height, 0, 1))
  u.drawing.value = 1
}
function release(event) { if (event.pointerType !== 'mouse') stopDrawing() }
view.canvas.style.touchAction = 'none'
const events = { pointermove: move, pointerdown: move, pointerleave: stopDrawing, pointerup: release, pointercancel: stopDrawing }
for (const [type, handler] of Object.entries(events)) view.canvas.addEventListener(type, handler)
window.addEventListener('blur', stopDrawing)
view.resizeCallbacks.push((w, h) => { stopDrawing(); feedback.resize(w, h) })
view.resize()
view.start(dt => {
  if (!paused) feedback.render(dt)
  view.renderer.render(feedback.displayScene, view.camera)
})
import.meta.hot?.dispose(() => {
  for (const [type, handler] of Object.entries(events)) view.canvas.removeEventListener(type, handler)
  window.removeEventListener('blur', stopDrawing)
  feedback.dispose(); view.dispose()
})
