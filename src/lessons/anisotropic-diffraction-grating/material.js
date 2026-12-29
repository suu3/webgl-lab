import * as THREE from 'three/webgpu'
import { abs, cos, cross, dot, exp, max, normalWorld, normalize, positionWorld,
  cameraPosition, pow, sin, smoothstep, uniform, vec3 } from 'three/tsl'

export function createGratingMaterial() {
  const angle = uniform(0)
  const spacing = uniform(1600)
  const anisotropy = uniform(0.85)
  const strength = uniform(1)
  const lightAngle = uniform(-25)

  // 월드 공간. N은 구면 법선, V와 L은 표면에서 카메라와 광원으로 향한다.
  const N = normalWorld
  const V = normalize(cameraPosition.sub(positionWorld))
  const azimuth = lightAngle.mul(Math.PI / 180)
  const L = normalize(vec3(sin(azimuth), 0.35, cos(azimuth)))
  const sum = L.add(V)
  const east = cross(vec3(0, 1, 0), N)
  // 극점에서 경도 방향이 정의되지 않으므로 정규화를 제한하고 회절광을 감춘다.
  const radius = east.length()
  const T = east.div(max(radius, 0.0001))
  const B = cross(N, T)
  const a = angle.mul(Math.PI / 180)
  const across = T.mul(cos(a)).add(B.mul(sin(a)))
  const along = cross(N, across)

  // 홈을 가로지르는 광로차(nm)가 각 파장의 정수배일 때 밝아진다.
  const path = abs(dot(sum, across)).mul(spacing)
  const cycles = path.div(vec3(650, 530, 460))
  const bands = pow(cos(cycles.mul(2 * Math.PI)).mul(0.5).add(0.5), 5)
  const deviation = dot(sum, along)
  const envelope = exp(deviation.mul(deviation).mul(anisotropy).mul(-12))
  const light = max(dot(N, L), 0)
  const rim = pow(dot(N, V).clamp(0, 1).oneMinus(), 3)
  const metal = vec3(0.012, 0.022, 0.045).mul(light.add(0.25)).add(vec3(0.14, 0.22, 0.32).mul(rim))
  const intensity = light.mul(envelope).mul(strength).mul(smoothstep(0, 0.08, radius))
  const material = new THREE.MeshBasicNodeMaterial()
  material.colorNode = metal.add(bands.mul(intensity))
  return { material, angle, spacing, anisotropy, strength, lightAngle }
}
