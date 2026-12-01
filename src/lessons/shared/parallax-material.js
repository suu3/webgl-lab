import * as THREE from 'three/webgpu'
import { Fn, Loop, If, Break, uv, vec2, vec3, float, uniform, texture, normalize, max, clamp, mix } from 'three/tsl'

// 높이와 색상이 일치하는 로컬 결정 패턴. 높이는 선형 데이터다.
function createMaps() {
  const size = 128
  const height = new Uint8Array(size * size * 4)
  const color = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size
    const h = Math.pow(.5 + .5 * Math.sin(u * Math.PI * 12) * Math.cos(v * Math.PI * 10), 1.8)
    const i = (y * size + x) * 4
    height.set([h * 255, h * 255, h * 255, 255], i)
    color.set([35 + h * 190, 65 + h * 170, 120 + h * 120, 255], i)
  }
  const heightMap = new THREE.DataTexture(height, size, size)
  const colorMap = new THREE.DataTexture(color, size, size)
  heightMap.colorSpace = THREE.NoColorSpace
  colorMap.colorSpace = THREE.SRGBColorSpace
  for (const map of [heightMap, colorMap]) {
    map.minFilter = map.magFilter = THREE.LinearFilter
    map.needsUpdate = true
  }
  return { heightMap, colorMap }
}

export function createParallaxMaterial(day) {
  const maps = createMaps()
  const uniforms = {
    localView: uniform(new THREE.Vector3(0, 0, 1)),
    strength: uniform(day === 32 ? .08 : .05), depth: uniform(.6),
    mode: uniform(day === 32 ? 0 : 1), steps: uniform(16), showHeight: uniform(0),
  }
  const { localView, strength, depth, mode, steps, showHeight } = uniforms
  const sampleHeight = p => texture(maps.heightMap, clamp(p, 0, 1)).level(0).r
  const sampleColor = p => texture(maps.colorMap, clamp(p, 0, 1)).level(0).rgb
  const direction = normalize(localView).xy.div(max(normalize(localView).z, .2))
  const colorNode = Fn(() => {
    if (day === 32) {
      // Plane 로컬 TBN = identity. 시선도 CPU에서 같은 공간으로 변환한다.
      const offset = direction.mul(strength)
      const a = sampleColor(uv().add(offset.mul(.2)))
      const b = sampleColor(uv().add(offset.mul(depth))).mul(vec3(.6, 1, .9))
      const c = sampleColor(uv().add(offset)).mul(vec3(1, .55, .9))
      return mix(sampleColor(uv().add(offset.mul(depth))), mix(mix(a, b, .4), c, .25), mode)
    }
    const p = uv().toVar()
    If(mode.lessThan(.5), () => {
      p.subAssign(direction.mul(strength).mul(sampleHeight(p).oneMinus()))
    }).Else(() => {
      const layer = float(0).toVar()
      const delta = direction.mul(strength).div(steps)
      const previousUV = vec2(p).toVar()
      const previousGap = float(0).toVar()
      const gap = float(0).toVar()
      Loop(32, ({ i }) => {
        If(float(i).greaterThanEqual(steps), () => { Break() })
        gap.assign(sampleHeight(p).oneMinus().sub(layer))
        If(gap.lessThanEqual(0), () => { Break() })
        previousUV.assign(p)
        previousGap.assign(gap)
        p.subAssign(delta)
        layer.addAssign(float(1).div(steps))
      })
      // 마지막 전진 직후에도 높이를 다시 평가한다 (최대 단계에서 교차하는 경우).
      gap.assign(sampleHeight(p).oneMinus().sub(layer))
      If(mode.greaterThan(1.5).and(gap.lessThanEqual(0)).and(previousGap.greaterThan(0)), () => {
        const weight = clamp(previousGap.div(max(previousGap.sub(gap), .00001)), 0, 1)
        p.assign(mix(previousUV, p, weight))
      })
    })
    return mix(sampleColor(p), vec3(sampleHeight(p)), showHeight)
  })()
  const material = new THREE.MeshBasicNodeMaterial()
  material.colorNode = colorNode
  return { material, uniforms, maps, dispose() { material.dispose(); maps.heightMap.dispose(); maps.colorMap.dispose() } }
}
