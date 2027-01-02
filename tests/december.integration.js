import * as THREE from 'three/webgpu'
import { catalog } from '../src/lessons/december/catalog.js'
import { createExperiment } from '../src/lessons/december/index.js'

// Run inside Vite. A 128-pixel RGBA8 row fits WebGPU's 256-byte row alignment.
export async function checkDecember({ forceWebGL = false } = {}) {
  const renderer = new THREE.WebGPURenderer({ forceWebGL })
  await renderer.init()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 2
  const target = new THREE.RenderTarget(128, 128, { depthBuffer: false })
  const checks = []
  const difference = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0)
  try {
    for (const [id] of catalog) {
      const modes = new Map(), controls = new Map(), buttons = new Map()
      const experiment = await createExperiment(id, {
        renderer, camera, button(label, action) { buttons.set(label, action) },
        slider(label, node) { controls.set(label, node) },
        select(label, options, change) { modes.set(label, change) },
      })
      const { lesson, display, mouse, time } = experiment
      async function capture() {
        renderer.setRenderTarget(target)
        renderer.render(display, camera)
        const pixels = new Uint8Array(await renderer.readRenderTargetPixelsAsync(target, 0, 0, 128, 128))
        return pixels.filter((_, i) => i % 4 !== 3)
      }
      try {
        lesson.reset?.()
        time.value = 1.25
        const baseline = await capture()
        if (Math.max(...baseline) - Math.min(...baseline) < 30) throw Error(id + ': low contrast')
        mouse.value.set(.67, .41)
        lesson.press?.()
        lesson.tick?.(1 / 6)
        time.value += .2
        if (difference(baseline, await capture()) < 100) throw Error(id + ': no change')
        if (id === 'mobius-remap') {
          const strength = controls.get('왜곡 강도')
          strength.value = 0
          const identity = await capture()
          mouse.value.set(.5, .5)
          strength.value = .65
          if (difference(identity, await capture())) throw Error('Centered coefficient must be identity')
          modes.get('패턴')(1)
          if (difference(identity, await capture()) < 10000) throw Error('Missing concentric rings')
          modes.get('계수')(1)
          const rings = await capture()
          time.value += .5
          if (difference(rings, await capture()) < 10000) throw Error('Coefficient did not rotate')
          modes.get('패턴')(2)
          const clamped = await capture()
          modes.get('이미지 경계')(1)
          if (difference(clamped, await capture()) < 10000) throw Error('Texture wrapping unchanged')
        }
        if (id === 'day62-barycentric') {
          modes.get('표시')(1)
          const rgb = await capture()
          for (let i = 0; i < rgb.length; i += 3) {
            if (Math.abs(rgb[i] + rgb[i+1] + rgb[i+2] - 255) > 2) throw Error('Barycentric sum')
          }
          modes.get('표시')(0)
          modes.get('두께 기준')(1)
          modes.get('맥동')(1)
          const first = await capture()
          time.value += 1
          if (difference(first, await capture()) < 1000) throw Error('Wire pulse')
        }
        if (id === 'organic-superellipse') {
          modes.get('형태')(1)
          const area = async () => (await capture()).filter((v, i) => i % 3 === 2 && v > 50).length
          let previous = 0
          for (const n of [.5, 1, 2, 4, 8]) {
            controls.get('공통 / X 지수').value = n
            const next = await area()
            if (next <= previous) throw Error('Lamé area at n=' + n)
            previous = next
          }
          modes.get('형태')(2)
          if (await area() >= previous) throw Error('Independent Y exponent')
          const raw = await capture()
          modes.get('경계')(1)
          if (difference(raw, await capture()) < 1000) throw Error('Pixel boundary')
        }
        if (id === 'jacobian') {
          mouse.value.set(.5, .5)
          const mode = modes.get('표시')
          mode(2)
          const area = await capture()
          const center = (64 * 128 + 64) * 3
          if (area[center + 2] < 240 || area[center + 36 * 3] < 60) throw Error('Missing compression or expansion')
          modes.get('행렬식')(1)
          if (difference(area, await capture()) / area.length > 1) throw Error('Jacobian estimate mismatch')
          mode(4)
          const fine = await capture()
          controls.get('차분 간격').value = .05
          const coarse = await capture()
          if (fine[center] >= coarse[center] || coarse[center] < 100) throw Error('Unexpected difference error')
          mode(3)
          const separated = await capture()
          controls.get('RGB 강도 차').value = 0
          if (difference(separated, await capture()) < 5000) throw Error('No chromatic separation')
          controls.get('압축 강도').value = 0
          mode(2)
          const flat = await capture()
          if (!flat.every((v, i) => v === flat[i % 3])) throw Error('Identity warp changed area')
        }
        if (id.startsWith('day47')) {
          buttons.get('글라이더')()
          const live = pixels => Array.from(pixels).flatMap((v, i) => i % 3 === 1 && v > 100 ? [(i - 1) / 3] : [])
          const before = live(await capture())
          for (let i = 0; i < 4; i++) buttons.get('한 세대')()
          const after = live(await capture())
          const shift = renderer.backend.isWebGPUBackend ? 129 : -127
          if (before.length !== 5 || after.length !== 5 || !before.every((v, i) => v + shift === after[i])) {
            throw Error('Glider did not move one cell diagonally')
          }
        }
        if (id.startsWith('day61')) {
          modes.get('발원지')(1)
          const constructive = await capture()
          controls.get('위상차 (°)').value = 180
          const cancelled = await capture()
          if (Math.max(...cancelled) > 18 || Math.max(...constructive) < 100) throw Error('Interference failed')
        }
        checks.push(id)
      } finally {
        renderer.setRenderTarget(null)
        experiment.releaseGPU()
      }
    }
    return { backend: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL', checks }
  } finally {
    target.dispose()
    renderer.dispose()
  }
}

export async function checkDecemberGLSL() {
  const { default: source } = await import('../src/lessons/december/reference.glsl?raw')
  const gl = document.createElement('canvas').getContext('webgl2')
  const shader = gl.createShader(gl.FRAGMENT_SHADER)
  try {
    gl.shaderSource(shader, `#version 300 es
precision highp float;
${source}
out vec4 result;
void main() {
  vec2 p = gl_FragCoord.xy / 128.;
  result = vec4(directional(p, vec2(.5), .785398, 7., 18., .65), 1.);
}`)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    return 'GLSL ES 3.00 compiled'
  } finally {
    gl.deleteShader(shader)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
