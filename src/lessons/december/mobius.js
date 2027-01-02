import * as THREE from 'three/webgpu'
import { abs, cos, dot, length, max, mix, pow, sin, smoothstep, texture, vec2, vec3 } from 'three/tsl'

export async function mobius({ p, mouse, time, choice, slider }) {
  const image = await new THREE.TextureLoader().loadAsync(`${import.meta.env.BASE_URL}textures/sample.svg`)
  image.colorSpace = THREE.SRGBColorSpace
  const repeated = image.clone()
  repeated.wrapS = repeated.wrapT = THREE.RepeatWrapping

  const pattern = choice('패턴', '격자', '동심원', '일러스트')
  const rotate = choice('계수', '포인터', '자동 회전')
  const strength = slider('왜곡 강도', .65, 0, 1.5)
  const density = slider('밀도', 3, 1, 12, .5)
  const wrap = choice('이미지 경계', '고정', '반복')

  const z = p.sub(.5).mul(3)
  const c = mix(mouse.sub(.5).mul(2), vec2(cos(time), sin(time)), rotate).mul(strength)
  // b = 1 + cz. Multiply by the conjugate of b to divide complex numbers.
  const b = vec2(c.x.mul(z.x).sub(c.y.mul(z.y)).add(1), c.x.mul(z.y).add(c.y.mul(z.x)))
  const norm = dot(b, b)
  const w = vec2(dot(z, b), z.y.mul(b.x).sub(z.x.mul(b.y))).div(max(norm, .0001))
  const fade = smoothstep(0, .25, norm)
  const frequency = density.mul(Math.PI)
  const lines = abs(cos(w.mul(frequency)))
  const rings = abs(cos(length(w).mul(frequency)))
  const ink = pow(pattern.equal(1).select(rings, max(lines.x, lines.y)), 18)
  const grid = vec3(.025, .035, .065).add(vec3(.44, .64, .78).mul(ink))

  // Plane UV increases upwards, while TSL image samples start at the top.
  const st = w.div(3).add(.5).flipY()
  const illustration = mix(texture(image, st).rgb, texture(repeated, st).rgb, wrap)
  return {
    color: pattern.equal(2).select(illustration, grid).mul(fade),
    reset() { mouse.value.set(.7, .5) },
    dispose() { image.dispose(); repeated.dispose() },
  }
}
