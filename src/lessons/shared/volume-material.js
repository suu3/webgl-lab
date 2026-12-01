import * as THREE from 'three/webgpu'
import { Fn, Loop, If, Break, uv, vec3, float, uniform, length, normalize, max, mix, exp } from 'three/tsl'
import { noise3D } from './noise.js'

export function createVolumeMaterial(day) {
  const uniforms = {
    densityScale: uniform(3), steps: uniform(100), noiseAmount: uniform(0),
    time: uniform(0), noiseSpeed: uniform(.3),
    lightDirection: uniform(new THREE.Vector3(-.6, .8, .5)),
    lightSteps: uniform(8), lightEnabled: uniform(1),
  }
  const u = uniforms
  const densityField = Fn(([p]) => {
    const density = max(float(1).sub(length(p)), 0).mul(u.densityScale).toVar()
    If(u.noiseAmount.greaterThan(0), () => {
      const noise = noise3D(p.mul(4).add(vec3(0, u.time.mul(u.noiseSpeed), 0))).mul(.5).add(.5)
      density.mulAssign(mix(float(1), noise, u.noiseAmount))
    })
    return density
  })
  const lightMarch = Fn(([p, light]) => {
    const opticalDepth = float(0).toVar()
    // 샘플 수가 바뀌어도 광원 탐색 거리는 2로 유지한다.
    const stepSize = float(2).div(u.lightSteps)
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
    const origin = vec3(0, 0, 3), direction = normalize(vec3(screen, -1))
    const accumulated = vec3(0).toVar(), transmittance = float(1).toVar()
    // View Ray도 전체 거리 5를 고정한다. 표면 SDF 이동과 다르다.
    const stepSize = float(5).div(u.steps)
    const light = normalize(u.lightDirection)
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
        accumulated.addAssign(vec3(.3, .7, 1).mul(illumination).mul(transmittance).mul(alpha))
        transmittance.mulAssign(alpha.oneMinus())
      })
      If(transmittance.lessThan(.01), () => { Break() })
    })
    return accumulated.add(vec3(.01, .02, .04).mul(transmittance))
  })()
  return { material, uniforms, dispose() { material.dispose() } }
}
