import * as THREE from 'three/webgpu'
import { ShaderMaterial, WebGLRenderer, WebGLRenderTarget } from 'three'
import { createGratingMaterial } from '../src/lessons/anisotropic-diffraction-grating/material.js'
import vertexShader from '../src/lessons/anisotropic-diffraction-grating/vertex.glsl?raw'
import fragmentShader from '../src/lessons/anisotropic-diffraction-grating/fragment.glsl?raw'

export async function checkGrating({ forceWebGL = false } = {}) {
  const renderer = new THREE.WebGPURenderer({ forceWebGL })
  await renderer.init()
  const size = 128 // RGBA8 행 길이를 WebGPU의 256바이트 정렬에 맞춘다.
  const target = new THREE.RenderTarget(size, size)
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30)
  camera.position.z = 3.8
  const scene = new THREE.Scene()
  const { material, ...controls } = createGratingMaterial()
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), material)
  scene.add(mesh)
  const gl = new WebGLRenderer()
  const glTarget = new WebGLRenderTarget(size, size)
  const uniforms = Object.fromEntries(Object.entries(controls).map(([key, node]) =>
    ['u' + key[0].toUpperCase() + key.slice(1), { value: node.value }]))
  const comparison = new ShaderMaterial({ uniforms, vertexShader, fragmentShader })
  const difference = (a, b) => a.reduce((sum, v, i) => sum + (i % 4 === 3 ? 0 : Math.abs(v - b[i])), 0)
  async function capture() {
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    return new Uint8Array(await renderer.readRenderTargetPixelsAsync(target, 0, 0, size, size))
  }
  try {
    const baseline = await capture()
    for (const [key, value] of Object.entries({ angle: 90, spacing: 3200, anisotropy: 0, strength: 0, lightAngle: 90 })) {
      const previous = controls[key].value
      controls[key].value = value
      if (difference(baseline, await capture()) < 1000) throw Error(key + ' did not change the image')
      controls[key].value = previous
    }
    mesh.material = comparison
    gl.setRenderTarget(glTarget)
    gl.render(scene, camera)
    const pixels = new Uint8Array(size * size * 4)
    gl.readRenderTargetPixels(glTarget, 0, 0, size, size, pixels)
    // WebGPU는 위쪽 행부터, WebGL은 아래쪽 행부터 읽는다.
    if (renderer.backend.isWebGPUBackend) {
      const stride = size * 4
      const copy = pixels.slice()
      for (let y = 0; y < size; y++) pixels.set(copy.subarray(y * stride, (y + 1) * stride), (size - y - 1) * stride)
    }
    const meanError = difference(baseline, pixels) / (size * size * 3)
    if (!Number.isFinite(meanError) || meanError > 1) throw Error('TSL / GLSL mismatch: ' + meanError)
    return { backend: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL', meanError }
  } finally {
    renderer.setRenderTarget(null)
    gl.setRenderTarget(null)
    mesh.geometry.dispose()
    material.dispose()
    comparison.dispose()
    target.dispose()
    glTarget.dispose()
    renderer.dispose()
    gl.dispose()
  }
}
