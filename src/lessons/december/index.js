import * as THREE from 'three/webgpu'
import { uv, uniform, texture } from 'three/tsl'
import { createLabView } from '../shared/lab-view.js'
import { catalog } from './catalog.js'
import { patterns } from './patterns.js'
import { simulation } from './simulation.js'
import { wireframe, organicSurface } from './wireframe.js'
import { mobius } from './mobius.js'
import { jacobian } from './jacobian.js'
import { flood } from './flood.js'

let dispose
import.meta.hot?.dispose(() => dispose?.())

export async function startLesson(id) {
  const [, title, note] = catalog.find(row => row[0] === id)
  const view = await createLabView(title, note)
  const { renderer, camera, canvas } = view
  const { mouse, paint, time, lesson, display, releaseGPU } = await createExperiment(id, view)
  let paused = false
  view.select('재생', [['play', '재생'], ['pause', '일시정지']], value => { paused = value === 'pause' })
  function release() { paint.value = 0 }
  function pointer(e) {
    const box = canvas.getBoundingClientRect()
    mouse.value.set((e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height).clampScalar(0, 1)
    if (e.type === 'pointerdown') {
      paint.value = 1
      lesson.press?.()
    }
  }
  canvas.style.touchAction = 'none'
  const actions = { pointerdown: pointer, pointermove: pointer, pointerleave: release, pointercancel: release, pointerup: release }
  for (const [type, fn] of Object.entries(actions)) canvas.addEventListener(type, fn)
  window.addEventListener('blur', release)
  function reset() {
    view.resets.forEach(fn => fn())
    release()
    time.value = 0
    mouse.value.set(.5, .5)
    lesson.reset?.()
  }
  view.button('초기화', reset)
  reset()
  view.resize()
  view.start(dt => {
    if (!paused) {
      time.value += dt
      lesson.tick?.(dt)
    }
    renderer.render(display, camera)
  })
  dispose = () => {
    window.removeEventListener('blur', release)
    for (const [type, fn] of Object.entries(actions)) canvas.removeEventListener(type, fn)
    releaseGPU()
    view.dispose()
  }
}

export async function createExperiment(id, view) {
  const { renderer, camera } = view
  const day = id.startsWith('day') ? Number(id.slice(3, 5)) : id
  const geometry = new THREE.PlaneGeometry(2, 2)
  const resources = [geometry]
  const mouse = uniform(new THREE.Vector2(.5, .5))
  const time = uniform(0), paint = uniform(0)
  const p = uv()
  function slider(label, initial, min, max, step = .01) {
    const node = uniform(initial)
    view.slider(label, node, min, max, step)
    return node
  }
  function choice(label, ...names) {
    const node = uniform(0)
    view.select(label, names.map((name, i) => [i, name]), v => { node.value = Number(v) })
    return node
  }
  function scene(color) {
    const material = new THREE.MeshBasicNodeMaterial()
    material.colorNode = color
    material.toneMapped = false
    resources.push(material)
    const scene = new THREE.Scene()
    scene.add(new THREE.Mesh(geometry, material))
    return scene
  }
  // State is always linear, bottom-up in lesson UV and top-down in TSL texture space.
  function buffers(size, nearest = false) {
    const filter = nearest ? THREE.NearestFilter : THREE.LinearFilter
    const make = () => new THREE.RenderTarget(size, size, {
      type: THREE.HalfFloatType, depthBuffer: false, minFilter: filter, magFilter: filter,
    })
    let read = make(), write = make()
    resources.push(read, write)
    const source = texture(read.texture)
    return {
      at: q => source.sample(q.flipY()).rgb,
      pass(color) {
        const passScene = scene(color)
        return () => {
          const original = renderer.getRenderTarget()
          renderer.setRenderTarget(write)
          renderer.render(passScene, camera)
          renderer.setRenderTarget(original)
          const old = read
          read = write
          write = old
          source.value = read.texture
        }
      },
    }
  }
  const context = { day, p, mouse, paint, time, slider, choice, buffers, button: view.button }
  const lesson = id === 'mobius-remap' ? await mobius(context)
    : id === 'jacobian' ? jacobian(context)
    : day === 62 ? wireframe(context)
    : id === 'organic-superellipse' ? organicSurface(context)
    : day === 48 || day === 49 ? flood(context)
    : day <= 47 || day === 52 || day === 53 ? simulation(context) : patterns(context)
  const display = scene(lesson.color)
  return { mouse, paint, time, lesson, display,
    releaseGPU() { lesson.dispose?.(); resources.forEach(resource => resource.dispose()) },
  }
}
