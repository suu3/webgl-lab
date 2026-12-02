import * as THREE from 'three/webgpu'
import { Fn, Loop, If, Break, uv, vec3, float, uniform, length, normalize, max, min, mix, exp, dot, clamp, pow, sin, cos, abs, smoothstep, step } from 'three/tsl'
import { noise3D } from './noise.js'

// Relative HG: isotropic scattering is 1. The physical form includes 1 / (4π).
const phaseHG = Fn(([cosTheta, g]) => {
  const g2 = g.mul(g)
  const denom = max(float(1).add(g2).sub(g.mul(cosTheta).mul(2)), .0001)
  return float(1).sub(g2).div(pow(denom, 1.5))
})

export function createVolumeMaterial(day) {
  const uniforms = {
    densityScale: uniform(3), steps: uniform(100), noiseAmount: uniform(0),
    time: uniform(0), noiseSpeed: uniform(.3),
    lightDirection: uniform(new THREE.Vector3(-.6, .8, .5)),
    lightSteps: uniform(8), lightEnabled: uniform(1),
  }
  if (day === 41) Object.assign(uniforms, {
    anisotropy: uniform(.5), backwardMix: uniform(0),
    lightAngle: uniform(0), lightHeight: uniform(.2), lightOrbit: uniform(1),
    viewAngle: uniform(0),
  })
  if (day === 42) Object.assign(uniforms, {
    densityScale: uniform(.8), noiseAmount: uniform(.35),
    lightDirection: uniform(new THREE.Vector3(-.6, .35, 1)),
    anisotropy: uniform(.5), windowWidth: uniform(.3), windowHeight: uniform(.5),
    frameEnabled: uniform(0), visibilityEnabled: uniform(1),
  })
  const u = uniforms
  const densityField = Fn(([p]) => {
    const shape = day === 42
      ? smoothstep(-.1, 0, max(max(abs(p.x).sub(1.5), abs(p.y).sub(1.5)), abs(p.z).sub(1))).oneMinus()
      : max(float(1).sub(length(p)), 0)
    const density = shape.mul(u.densityScale).toVar()
    If(u.noiseAmount.greaterThan(0), () => {
      const noise = noise3D(p.mul(4).add(vec3(0, u.time.mul(u.noiseSpeed), 0))).mul(.5).add(.5)
      density.mulAssign(mix(float(1), noise, u.noiseAmount))
    })
    return density
  })
  // All fog lies behind z=1.5; L points from each sample toward the source.
  const windowVisibility = day === 42 ? Fn(([p, light]) => {
    const t = float(1.5).sub(p.z).div(max(light.z, .0001))
    const q = p.add(light.mul(t))
    const maskX = smoothstep(u.windowWidth.sub(.02), u.windowWidth, abs(q.x)).oneMinus()
    const maskY = smoothstep(u.windowHeight.sub(.02), u.windowHeight, abs(q.y)).oneMinus()
    const frame = smoothstep(.02, .03, abs(q.x)).mul(smoothstep(.02, .03, abs(q.y)))
    return maskX.mul(maskY).mul(mix(float(1), frame, u.frameEnabled))
      .mul(step(.0001, light.z)).mul(step(.0001, t))
  }) : null
  const lightMarch = Fn(([p, light]) => {
    const opticalDepth = float(0).toVar()
    // Day 42의 박스 안개는 거리 5, 기존 구름은 거리 2를 탐색한다.
    const stepSize = float(day === 42 ? 5 : 2).div(u.lightSteps)
    Loop(16, ({ i }) => {
      If(float(i).greaterThanEqual(u.lightSteps), () => { Break() })
      const travel = float(i).add(.5).mul(stepSize)
      opticalDepth.addAssign(densityField(p.add(light.mul(travel))).mul(stepSize))
    })
    return exp(opticalDepth.negate())
  })
  const material = new THREE.MeshBasicNodeMaterial()
  material.colorNode = Fn(() => {
    const screen = uv().mul(2).sub(1)
    let origin = vec3(0, 0, 3), direction = normalize(vec3(screen, -1))
    if (day === 41) {
      const yaw = u.viewAngle.mul(Math.PI / 180), c = cos(yaw), s = sin(yaw)
      origin = vec3(s.mul(3), 0, c.mul(3))
      direction = normalize(vec3(screen.x.mul(c).sub(s), screen.y, screen.x.mul(s).negate().sub(c)))
    }
    if (day === 42) {
      origin = vec3(0, 0, -3)
      direction = normalize(vec3(screen, 1))
    }
    const accumulated = vec3(0).toVar(), transmittance = float(1).toVar()
    // View Ray도 샘플 수와 무관하게 전체 거리(기존 5, Day 42는 6)를 고정한다.
    const stepSize = float(day === 42 ? 6 : 5).div(u.steps)
    let light = normalize(u.lightDirection)
    let phase
    if (day === 41) {
      const angle = u.lightAngle.add(u.time.mul(u.lightOrbit).mul(25)).mul(Math.PI / 180)
      light = normalize(vec3(sin(angle), u.lightHeight, cos(angle).negate()))
      // rd points from camera into fog; light points from sample toward the source.
      // Backlighting therefore gives dot(rd, light) ≈ +1.
      const cosTheta = clamp(dot(direction, light), -1, 1)
      phase = min(mix(phaseHG(cosTheta, u.anisotropy), phaseHG(cosTheta, float(-.3)), u.backwardMix), 5)
    }
    if (day === 42) phase = min(phaseHG(clamp(dot(direction, light), -1, 1), u.anisotropy), 5)
    Loop(200, ({ i }) => {
      If(float(i).greaterThanEqual(u.steps), () => { Break() })
      const travel = float(i).add(.5).mul(stepSize)
      const p = origin.add(direction.mul(travel))
      const rho = densityField(p).toVar()
      If(rho.greaterThan(0), () => {
        const alpha = exp(rho.mul(stepSize).negate()).oneMinus().toVar()
        const illumination = float(1).toVar()
        if (day === 40) {
          If(u.lightEnabled.greaterThan(.5), () => {
            illumination.assign(lightMarch(p, light).mul(.9).add(.1))
          })
        }
        if (day === 41) {
          const lightT = float(1).toVar()
          If(u.lightEnabled.greaterThan(.5), () => { lightT.assign(lightMarch(p, light)) })
          illumination.assign(lightT.mul(phase).mul(.5).add(.08))
        }
        if (day === 42) {
          const visibility = float(1).toVar(), lightT = float(1).toVar()
          If(u.visibilityEnabled.greaterThan(.5), () => { visibility.assign(windowVisibility(p, light)) })
          If(u.lightEnabled.greaterThan(.5), () => { lightT.assign(lightMarch(p, light)) })
          illumination.assign(lightT.mul(phase).mul(visibility).mul(.5).add(.02))
        }
        accumulated.addAssign((day === 42 ? vec3(1, .82, .55) : vec3(.3, .7, 1)).mul(illumination).mul(transmittance).mul(alpha))
        transmittance.mulAssign(alpha.oneMinus())
      })
      If(transmittance.lessThan(.01), () => { Break() })
    })
    return accumulated.add((day === 42 ? vec3(.003, .004, .008) : vec3(.01, .02, .04)).mul(transmittance))
  })()
  return { material, uniforms, dispose() { material.dispose() } }
}
