import * as THREE from 'three/webgpu'

// 개발 서버에서 import('/tests/temporal.integration.js').then(m => m.checkTemporal())
export async function checkTemporal({ forceWebGL = false } = {}) {
  const { createInkFeedback } = await import('../src/lessons/shared/ink-feedback.js')
  const renderer = new THREE.WebGPURenderer({ forceWebGL })
  await renderer.init()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 2
  const feedback = createInkFeedback(renderer, camera)
  const target = new THREE.RenderTarget(32, 32, { type: THREE.HalfFloatType, depthBuffer: false })
  const u = feedback.uniforms, checks = []
  feedback.resize(32, 32)
  async function capture() {
    renderer.setRenderTarget(target)
    renderer.render(feedback.displayScene, camera)
    const pixels = await renderer.readRenderTargetPixelsAsync(target, 0, 0, 32, 32)
    renderer.setRenderTarget(null)
    return [...pixels].map(THREE.DataUtils.fromHalfFloat)
  }
  const rgbSum = a => a.reduce((sum, v, i) => sum + (i % 4 === 3 ? 0 : v), 0)
  const difference = (a, b) => a.reduce((sum, v, i) => sum + (i % 4 === 3 ? 0 : Math.abs(v - b[i])), 0)
  const expect = (condition, name) => { if (!condition) throw Error(name); checks.push(name) }
  function stamp() {
    u.mouse.value.set(.7, .6); u.radius.value = .12; u.drawing.value = 1
    feedback.render(1 / 60); u.drawing.value = 0
  }
  try {
    expect(rgbSum(await capture()) === 0, 'both buffers start black')
    stamp()
    const first = await capture()
    expect(rgbSum(first) > 1, 'pointer brush injects ink')
    feedback.render(1 / 60)
    const faded = await capture()
    expect(Math.abs(rgbSum(faded) / rgbSum(first) - .98) < .002, 'previous frame decays by .98')
    expect(difference(faded, first.map((v, i) => i % 4 === 3 ? v : v * .98)) / rgbSum(first) < .002, 'decay preserves ink position without vertical flipping')
    feedback.reset(); stamp(); feedback.render(1 / 30)
    const coarse = await capture()
    feedback.reset(); stamp(); feedback.render(1 / 60); feedback.render(1 / 60)
    const fine = await capture()
    expect(difference(coarse, fine) / rgbSum(coarse) < .002, 'decay uses elapsed time across frame rates')
    feedback.reset(); stamp(); u.offsetY.value = .125; feedback.render(1 / 60)
    expect(difference(faded, await capture()) > 1, 'UV offset moves previous ink')
    u.offsetY.value = 0; feedback.reset(); stamp(); u.rotation.value = .5; feedback.render(1 / 60)
    expect(difference(faded, await capture()) > 1, 'UV rotation moves previous ink')
    u.rotation.value = 0
    const before = await capture(); feedback.render(0)
    expect(difference(before, await capture()) === 0, 'zero elapsed time preserves state')
    feedback.reset(); feedback.render(1 / 60); feedback.render(1 / 60)
    expect(rgbSum(await capture()) === 0, 'clear removes ink from both ping-pong buffers')
    stamp(); feedback.resize(16, 16); feedback.render(1 / 60)
    expect(rgbSum(await capture()) === 0, 'resize clears feedback history')
    return { backend: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL', checks }
  } finally {
    renderer.setRenderTarget(null); feedback.dispose(); target.dispose(); renderer.dispose()
  }
}

export async function checkTemporalGLSL() {
  const { WebGLRenderer, WebGLRenderTarget, ShaderMaterial, DataTexture } = await import('three')
  const vertex = await import('../src/lessons/day43-temporal-feedback/vertex.glsl?raw')
  const fragment = await import('../src/lessons/day43-temporal-feedback/fragment.glsl?raw')
  const renderer = new WebGLRenderer()
  const target = new WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false })
  const previous = new DataTexture(new Uint8Array([64, 128, 255, 255]), 1, 1)
  previous.needsUpdate = true
  const uniforms = {
    uPrevious: { value: previous }, uMouse: { value: new THREE.Vector2(.5, .5) },
    uDrawing: { value: 0 }, uDecay: { value: .98 }, uRadius: { value: .4 },
    uOffsetY: { value: 0 }, uRotation: { value: 0 }, uFrameScale: { value: 1 },
  }
  const material = new ShaderMaterial({ uniforms, vertexShader: vertex.default, fragmentShader: fragment.default })
  const geometry = new THREE.PlaneGeometry(2, 2), scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 2; scene.add(new THREE.Mesh(geometry, material))
  let shaderError = false
  renderer.debug.onShaderError = () => { shaderError = true }
  function sample() {
    renderer.setRenderTarget(target); renderer.render(scene, camera)
    const pixels = new Uint16Array(4)
    renderer.readRenderTargetPixels(target, 4, 4, 1, 1, pixels)
    return [...pixels].map(THREE.DataUtils.fromHalfFloat)
  }
  try {
    const faded = sample()
    const expected = [64 / 255 * .98, 128 / 255 * .98, .98]
    if (shaderError || expected.some((v, i) => Math.abs(v - faded[i]) > .002)) throw Error('GLSL: previous texture decay failed')
    uniforms.uDrawing.value = 1
    const ink = sample()
    if (ink[2] < faded[2] + .5) throw Error('GLSL: brush injection failed')
    return ['GLSL: compiled and decayed previous texture', 'GLSL: brush injects ink']
  } finally {
    renderer.setRenderTarget(null); target.dispose(); previous.dispose(); geometry.dispose(); material.dispose(); renderer.dispose()
  }
}
