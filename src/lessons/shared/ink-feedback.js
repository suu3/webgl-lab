import * as THREE from 'three/webgpu'
import { uv, texture, uniform, vec2, vec3, distance, smoothstep, sin, cos, pow, min, step } from 'three/tsl'

// Two scenes share one orthographic camera. Feedback reads A, writes B, then swaps.
export function createInkFeedback(renderer, camera) {
  const options = { type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false }
  let read = new THREE.RenderTarget(1, 1, options)
  let write = new THREE.RenderTarget(1, 1, options)
  const uniforms = {
    mouse: uniform(new THREE.Vector2(-10, -10)), drawing: uniform(0),
    decay: uniform(.98), radius: uniform(.04), offsetY: uniform(0), rotation: uniform(0),
  }
  const u = uniforms, frameScale = uniform(1)
  const st = uv(), centered = st.sub(.5)
  const angle = u.rotation.mul(frameScale), c = cos(angle), s = sin(angle)
  const historyUV = vec2(centered.x.mul(c).sub(centered.y.mul(s)), centered.x.mul(s).add(centered.y.mul(c)))
    .add(.5).add(vec2(0, u.offsetY.mul(frameScale)))
  // Clamp-to-edge alone would stretch edge ink indefinitely while it moves out.
  const inside = step(0, historyUV.x).mul(step(historyUV.x, 1))
    .mul(step(0, historyUV.y)).mul(step(historyUV.y, 1))
  // Plane UV is bottom-up; renderer target textures use the top-down TSL convention.
  // TextureNode supplies the additional backend conversion for WebGL automatically.
  const previous = texture(read.texture, historyUV.flipY())
  const output = texture(read.texture, st.flipY())
  const brush = smoothstep(u.radius.mul(.25), u.radius, distance(st, u.mouse)).oneMinus()
  const ink = vec3(.2, .5, 1).mul(brush).mul(u.drawing).mul(frameScale)
  const result = min(previous.rgb.mul(inside).mul(pow(u.decay, frameScale)).add(ink), vec3(8))
  const feedbackMaterial = new THREE.MeshBasicNodeMaterial()
  feedbackMaterial.colorNode = result
  feedbackMaterial.toneMapped = false
  const displayMaterial = new THREE.MeshBasicNodeMaterial()
  displayMaterial.colorNode = output.rgb
  displayMaterial.toneMapped = false
  const geometry = new THREE.PlaneGeometry(2, 2)
  const feedbackScene = new THREE.Scene(), displayScene = new THREE.Scene()
  feedbackScene.add(new THREE.Mesh(geometry, feedbackMaterial))
  displayScene.add(new THREE.Mesh(geometry, displayMaterial))
  function reset() {
    const original = renderer.getRenderTarget()
    const color = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha()
    renderer.setClearColor(0, 1)
    for (const target of [read, write]) { renderer.setRenderTarget(target); renderer.clear() }
    renderer.setRenderTarget(original); renderer.setClearColor(color, alpha)
    output.value = read.texture
  }
  reset()
  return {
    uniforms, displayScene, reset,
    resize(width, height) {
      if (read.width === width && read.height === height) return
      read.setSize(width, height); write.setSize(width, height); reset()
    },
    render(dt) {
      if (dt <= 0) return
      frameScale.value = dt * 60
      const original = renderer.getRenderTarget()
      previous.value = read.texture
      renderer.setRenderTarget(write); renderer.render(feedbackScene, camera)
      output.value = write.texture
      ;[read, write] = [write, read]
      renderer.setRenderTarget(original)
    },
    dispose() {
      read.dispose(); write.dispose(); geometry.dispose()
      feedbackMaterial.dispose(); displayMaterial.dispose()
    },
  }
}
