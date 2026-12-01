import * as THREE from 'three/webgpu'
import { Fn, Loop, If, Break, uv, vec2, vec3, float, uniform, length, normalize, abs, min, max, clamp, mix, sin, cos, floor, dot, exp } from 'three/tsl'

export function createRaymarchMaterial(day) {
  const uniforms = {
    center: uniform(new THREE.Vector2()), radius: uniform(1),
    separation: uniform(1.3), smoothness: uniform(.4), operation: uniform(0),
    twist: uniform(1.5), bend: uniform(0), order: uniform(0), animate: uniform(0),
    spacing: uniform(2.5), fog: uniform(.08), repetition: uniform(0), variation: uniform(0),
    time: uniform(0), speed: uniform(1.5), steps: uniform(day === 34 ? 64 : 128),
    lighting: uniform(1),
    shadowHardness: uniform(8), shadowEnabled: uniform(1), aoEnabled: uniform(1),
    lightDirection: uniform(new THREE.Vector3(-.6, .8, .4)),
  }
  const u = uniforms
  const sphere = (p, radius) => length(p).sub(radius)
  const box = Fn(([p, size]) => {
    const q = abs(p).sub(size)
    return length(max(q, vec3(0))).add(min(max(max(q.x, q.y), q.z), 0))
  })
  const smoothMin = Fn(([a, b]) => {
    const k = max(u.smoothness, .0001)
    const h = clamp(b.sub(a).div(k).mul(.5).add(.5), 0, 1)
    return mix(b, a, h).sub(k.mul(h).mul(h.oneMinus()))
  })
  const bend = p => vec3(p.x.sub(u.bend.mul(p.y.mul(p.y))), p.y, p.z)
  const twist = Fn(([p]) => {
    const k = mix(u.twist, sin(u.time.mul(.8)).mul(u.twist), u.animate)
    const a = p.y.mul(k), c = cos(a), s = sin(a)
    return vec3(c.mul(p.x).sub(s.mul(p.z)), p.y, s.mul(p.x).add(c.mul(p.z)))
  })
  const repeat = (p, spacing) => p.sub(floor(p.div(spacing).add(.5)).mul(spacing))
  const sceneSDF = Fn(([p]) => {
    if (day === 34) return sphere(p.sub(vec3(u.center, 0)), u.radius)
    if (day === 35) {
      const a = sphere(p.add(vec3(u.separation.mul(.5), 0, 0)), .6)
      const b = sphere(p.sub(vec3(u.separation.mul(.5), 0, 0)), .6)
      const d = smoothMin(a, b).toVar()
      If(u.operation.equal(1), () => { d.assign(min(a, b)) })
      If(u.operation.equal(2), () => { d.assign(max(a, b)) })
      If(u.operation.equal(3), () => { d.assign(max(a, b.negate())) })
      return d
    }
    if (day === 36) {
      const q = twist(bend(p)).toVar()
      If(u.order.greaterThan(.5), () => { q.assign(bend(twist(p))) })
      // 단면 반지름·높이에 따른 보수적인 Jacobian bound로 이동량을 줄인다.
      const bound = float(1).add(abs(u.twist).mul(.57)).mul(float(1).add(abs(u.bend).mul(2.4)))
      return box(q, vec3(.4, 1.2, .4)).div(bound)
    }
    const xz = repeat(p.xz, u.spacing)
    const q = vec3(xz.x, p.y, xz.y)
    const id = floor(p.xz.div(u.spacing).add(.5))
    const random = sin(dot(id, vec2(12.9898, 78.233))).mul(43758.5453).fract()
    const height = mix(float(2), random.mul(1.3).add(.7), u.variation)
    const d = min(box(q.sub(vec3(0, height.sub(2), 0)), vec3(.25, height, .25)), p.y.add(2)).toVar()
    If(u.repetition.greaterThan(.5), () => {
      d.assign(sphere(repeat(p, u.spacing), .4))
    })
    return d
  })
  const getNormal = Fn(([p]) => normalize(vec3(
    sceneSDF(p.add(vec3(.001, 0, 0))).sub(sceneSDF(p.sub(vec3(.001, 0, 0)))),
    sceneSDF(p.add(vec3(0, .001, 0))).sub(sceneSDF(p.sub(vec3(0, .001, 0)))),
    sceneSDF(p.add(vec3(0, 0, .001))).sub(sceneSDF(p.sub(vec3(0, 0, .001)))),
  )))
  const softShadow = Fn(([origin, direction]) => {
    const visibility = float(1).toVar(), travel = float(.02).toVar()
    Loop(32, () => {
      const h = sceneSDF(origin.add(direction.mul(travel))).toVar()
      If(h.lessThan(.001), () => { visibility.assign(0); Break() })
      visibility.assign(min(visibility, u.shadowHardness.mul(h).div(travel)))
      travel.addAssign(clamp(h, .01, .5))
      If(travel.greaterThan(10), () => { Break() })
    })
    return clamp(visibility, 0, 1)
  })
  const ambientOcclusion = Fn(([p, n]) => {
    const loss = float(0).toVar(), weight = float(1).toVar()
    Loop(5, ({ i }) => {
      const h = float(i).add(1).mul(.05)
      loss.addAssign(max(h.sub(sceneSDF(p.add(n.mul(h)))), 0).mul(weight))
      weight.mulAssign(.6)
    })
    return clamp(loss.mul(3).oneMinus(), 0, 1)
  })
  const material = new THREE.MeshBasicNodeMaterial()
  material.colorNode = Fn(() => {
    const screen = uv().mul(2).sub(1)
    const ro = day >= 37 ? vec3(u.spacing.mul(.5), 0, u.time.mul(u.speed).negate()) : vec3(0, 0, 3.5)
    const rd = normalize(vec3(screen, day >= 37 ? -1 : -2))
    const t = float(0).toVar(), hit = float(0).toVar()
    const limit = day >= 37 ? 50 : 20
    Loop(128, ({ i }) => {
      If(float(i).greaterThanEqual(u.steps), () => { Break() })
      const p = ro.add(rd.mul(t))
      const d = sceneSDF(p).toVar()
      If(d.lessThan(.001), () => { hit.assign(1); Break() })
      t.addAssign(d.mul(day === 35 ? .8 : 1))
      If(t.greaterThan(limit), () => { Break() })
    })
    const background = vec3(.03, .04, .06)
    const color = vec3(background).toVar()
    If(hit.greaterThan(.5), () => {
      const p = ro.add(rd.mul(t))
      const normal = getNormal(p)
      const light = day === 38 ? normalize(u.lightDirection) : normalize(vec3(-.5, .8, 1))
      const diffuse = max(dot(normal, light), 0)
      const tint = vec3(.16, .68, .82).toVar()
      if (day === 37) {
        const id = floor(p.xz.div(u.spacing).add(.5))
        const cell = sin(dot(id, vec2(1.7, 9.2))).mul(.5).add(.5)
        tint.assign(mix(tint, mix(vec3(.7, .25, .5), vec3(.15, .75, .65), cell), u.variation))
      }
      const illumination = diffuse.mul(.8).add(.2).toVar()
      if (day === 38) {
        const shadow = float(1).toVar(), ao = float(1).toVar()
        If(u.shadowEnabled.greaterThan(.5), () => { shadow.assign(softShadow(p.add(normal.mul(.01)), light)) })
        If(u.aoEnabled.greaterThan(.5), () => { ao.assign(ambientOcclusion(p, normal)) })
        illumination.assign(diffuse.mul(shadow).add(ao.mul(.15)))
      }
      const surface = mix(vec3(1), tint.mul(illumination), u.lighting)
      color.assign(day >= 37 ? mix(surface, background, exp(t.mul(u.fog).negate()).oneMinus()) : surface)
    })
    return color
  })()
  return { material, uniforms, dispose() { material.dispose() } }
}
