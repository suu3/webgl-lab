// 개발 서버에서 import('/tests/advanced.integration.js').then(m => m.checkAdvanced())
import * as THREE from 'three/webgpu'
import { createParallaxMaterial } from '../src/lessons/shared/parallax-material.js'
import { createVolumeMaterial } from '../src/lessons/shared/volume-material.js'
import { createRaymarchMaterial } from '../src/lessons/shared/raymarch-material.js'

export async function checkAdvanced({ forceWebGL = false } = {}) {
  const renderer = new THREE.WebGPURenderer({ forceWebGL })
  await renderer.init()
  const target = new THREE.RenderTarget(64, 64, { depthBuffer: false })
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 2
  const geometry = new THREE.PlaneGeometry(2, 2)
  const scene = new THREE.Scene()
  const mesh = new THREE.Mesh(geometry)
  scene.add(mesh)
  const checks = []
  async function capture() {
    renderer.setRenderTarget(target)
    await renderer.renderAsync(scene, camera)
    return new Uint8Array(await renderer.readRenderTargetPixelsAsync(target, 0, 0, 64, 64))
  }
  const difference = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0)
  function expect(condition, name) {
    if (!condition) throw Error(name)
    checks.push(name)
  }
  try {
    for (const day of [32, 33]) {
      const lesson = createParallaxMaterial(day)
      mesh.material = lesson.material
      const u = lesson.uniforms
      u.localView.value.set(.6, .2, 1)
      u.strength.value = 0
      const flat = await capture()
      u.strength.value = .15
      const shifted = await capture()
      expect(difference(flat, shifted) > 1000, `Day ${day}: oblique parallax changes pixels`)
      u.localView.value.set(0, 0, 1)
      const front = await capture()
      expect(difference(flat, front) < 100, `Day ${day}: frontal view has zero offset`)
      if (day === 33) {
        u.localView.value.set(.6, .2, 1)
        u.mode.value = 1
        const steep = await capture()
        u.mode.value = 2
        expect(difference(steep, await capture()) > 10, 'Day 33: interpolation changes steep sampling')
      }
      lesson.dispose()
    }
    for (const day of [34, 35, 36, 37]) {
      const lesson = createRaymarchMaterial(day)
      mesh.material = lesson.material
      const first = await capture()
      const center = (32 * 64 + 32) * 4
      if (day === 34) {
        expect(first[center + 1] > 60, 'Day 34: center ray hits sphere')
        expect(first[1] < 60, 'Day 34: corner ray misses sphere')
        lesson.uniforms.center.value.set(4, 0)
      }
      if (day === 35) lesson.uniforms.operation.value = 2
      if (day === 36) lesson.uniforms.twist.value = 0
      if (day === 37) lesson.uniforms.spacing.value = 1.2
      expect(difference(first, await capture()) > 1000, `Day ${day}: scene control changes pixels`)
      lesson.dispose()
    }
    return { backend: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL', checks }
  } finally {
    renderer.setRenderTarget(null)
    target.dispose(); geometry.dispose(); renderer.dispose()
  }
}

// GLSL 비교본도 별도의 실제 WebGL ShaderMaterial로 컴파일·렌더링한다.
export async function checkGLSL() {
  const { WebGLRenderer, WebGLRenderTarget, ShaderMaterial } = await import('three')
  const renderer = new WebGLRenderer()
  const target = new WebGLRenderTarget(32, 32, { depthBuffer: false })
  const geometry = new THREE.PlaneGeometry(2, 2)
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 2
  const errors = []
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    errors.push([gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment)].join('\n'))
  }
  const shaders = import.meta.glob(['../src/lessons/day3{2,3,4,5,6,7,8,9}-*/*.glsl', '../src/lessons/day4{0,1,2}-*/*.glsl'], { query: '?raw', import: 'default' })
  const results = []
  try {
    for (const day of [32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42]) {
      const lesson = day < 34 ? createParallaxMaterial(day) : day < 39 ? createRaymarchMaterial(day) : createVolumeMaterial(day)
      const uniforms = Object.fromEntries(Object.entries(lesson.uniforms).map(([key, node]) => [
        `u${key[0].toUpperCase()}${key.slice(1)}`, { value: node.value },
      ]))
      if (lesson.maps) {
        uniforms.uHeightMap = { value: lesson.maps.heightMap }
        uniforms.uColorMap = { value: lesson.maps.colorMap }
        uniforms.uLocalView.value.set(.6, .2, 1)
      }
      const load = type => shaders[Object.keys(shaders).find(key => key.includes(`/day${day}-`) && key.endsWith(`/${type}.glsl`))]()
      const material = new ShaderMaterial({ uniforms, vertexShader: await load('vertex'), fragmentShader: await load('fragment') })
      const mesh = new THREE.Mesh(geometry, material)
      scene.add(mesh)
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      const pixels = new Uint8Array(32 * 32 * 4)
      renderer.readRenderTargetPixels(target, 0, 0, 32, 32, pixels)
      scene.remove(mesh)
      material.dispose(); lesson.dispose()
      if (errors.length || !pixels.some((value, i) => i % 4 !== 3 && value > 30)) throw Error(`Day ${day}: GLSL render failed ${errors.join('\n')}`)
      results.push(`Day ${day}: GLSL compiled and rendered`)
    }
    return results
  } finally {
    renderer.setRenderTarget(null)
    target.dispose(); geometry.dispose(); renderer.dispose()
  }
}

// 창문 차폐 누락·창틀 누락·광원 방향/시간 연결 누락을 실제 픽셀로 검사한다.
export async function checkGodRays({ forceWebGL = false } = {}) {
  const renderer = new THREE.WebGPURenderer({ forceWebGL })
  await renderer.init()
  const target = new THREE.RenderTarget(64, 64, { depthBuffer: false })
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 2
  const geometry = new THREE.PlaneGeometry(2, 2)
  const lesson = createVolumeMaterial(42), u = lesson.uniforms
  const scene = new THREE.Scene()
  scene.add(new THREE.Mesh(geometry, lesson.material))
  const checks = []
  async function capture() {
    renderer.setRenderTarget(target)
    await renderer.renderAsync(scene, camera)
    return new Uint8Array(await renderer.readRenderTargetPixelsAsync(target, 0, 0, 64, 64))
  }
  const brightness = pixels => pixels.reduce((sum, value, i) => sum + (i % 4 === 3 ? 0 : value), 0)
  const difference = (a, b) => a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0)
  function expect(condition, name) {
    if (!condition) throw Error(name)
    checks.push(name)
  }
  try {
    if (!u.windowWidth) throw Error('Day 42: window visibility controls missing')
    u.noiseAmount.value = 0
    const open = await capture()
    u.windowWidth.value = 0
    const closed = await capture()
    expect(brightness(open) > brightness(closed) + 1000, 'Day 42: closed window removes direct light')
    u.windowWidth.value = .3
    u.frameEnabled.value = 1
    const framed = await capture()
    expect(brightness(framed) < brightness(open) - 100, 'Day 42: cross frame blocks light')
    u.lightDirection.value.x = .7
    expect(difference(framed, await capture()) > 1000, 'Day 42: light direction moves shafts')
    u.noiseAmount.value = 1
    const dust = await capture()
    u.time.value = 3
    expect(difference(dust, await capture()) > 100, 'Day 42: time animates dust density')
    u.densityScale.value = 0
    const empty = await capture()
    u.time.value = 6
    expect(difference(empty, await capture()) === 0, 'Day 42: zero density removes scattering')
    return { backend: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL', checks }
  } finally {
    renderer.setRenderTarget(null)
    target.dispose(); geometry.dispose(); lesson.dispose(); renderer.dispose()
  }
}
