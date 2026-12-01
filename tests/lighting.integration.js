import * as THREE from 'three/webgpu'
import { createRaymarchMaterial } from '../src/lessons/shared/raymarch-material.js'
import { createVolumeMaterial } from '../src/lessons/shared/volume-material.js'

export async function checkLighting({ forceWebGL = false } = {}) {
  const renderer = new THREE.WebGPURenderer({ forceWebGL })
  await renderer.init()
  const target = new THREE.RenderTarget(64, 64, { depthBuffer: false })
  const geometry = new THREE.PlaneGeometry(2, 2)
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 2
  const mesh = new THREE.Mesh(geometry)
  scene.add(mesh)
  const lessons = [], checks = []
  const difference = (a, b) => a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0)
  const expect = (condition, name) => { if (!condition) throw Error(name); checks.push(name) }
  async function capture() {
    renderer.setRenderTarget(target)
    await renderer.renderAsync(scene, camera)
    return new Uint8Array(await renderer.readRenderTargetPixelsAsync(target, 0, 0, 64, 64))
  }
  try {
    const surface = createRaymarchMaterial(38)
    lessons.push(surface); mesh.material = surface.material
    const shaded = await capture()
    surface.uniforms.shadowEnabled.value = 0
    expect(difference(shaded, await capture()) > 500, 'Day 38: secondary rays cast shadows')
    const noShadow = await capture()
    surface.uniforms.aoEnabled.value = 0
    expect(difference(noShadow, await capture()) > 10, 'Day 38: AO darkens contact regions')
    for (const day of [39, 40]) {
      const lesson = createVolumeMaterial(day)
      lessons.push(lesson); mesh.material = lesson.material
      const u = lesson.uniforms
      u.densityScale.value = 0
      const empty = await capture()
      expect(empty.every((v, i) => i % 4 === 3 || Math.abs(v - empty[i % 4]) <= 1), `Day ${day}: zero density is uniform background`)
      u.densityScale.value = 3
      const volume = await capture()
      expect(difference(empty, volume) > 1000, `Day ${day}: density accumulates color`)
      if (day === 39) {
        u.steps.value = 50
        const coarse = await capture()
        u.steps.value = 200
        expect(difference(coarse, await capture()) / coarse.length < 1, 'Day 39: fixed path length preserves opacity across step counts')
        u.noiseAmount.value = 1
        expect(difference(volume, await capture()) > 100, 'Day 39: noise changes internal density')
      } else {
        u.lightEnabled.value = 0
        expect(difference(volume, await capture()) > 500, 'Day 40: light marching attenuates internal illumination')
        u.lightEnabled.value = 1
        u.lightDirection.value.set(.8, -.6, .5)
        expect(difference(volume, await capture()) > 500, 'Day 40: light direction changes internal shading')
      }
    }
    return { backend: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL', checks }
  } finally {
    renderer.setRenderTarget(null)
    lessons.forEach(lesson => lesson.dispose())
    target.dispose(); geometry.dispose(); renderer.dispose()
  }
}
