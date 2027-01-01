import { abs, cos, dot, exp, floor, fract, fwidth, length, max, min, mix, pow, sin, smoothstep, step, vec2, vec3 } from 'three/tsl'

const minimum = v => min(v.x, min(v.y, v.z))

export function wireframe({ p, mouse, time, choice, slider }) {
  const mode = choice('표시', '결정체', '무게중심 RGB')
  const density = slider('격자 밀도', 7, 3, 24, 1)
  const width = slider('선 두께', .04, .01, .12, .005)
  const glow = slider('발광', .6, 0, 1.5)
  const animate = choice('맥동', '끄기', '켜기')
  const pixels = choice('두께 기준', '삼각형', '화면 픽셀')
  const tiled = p.mul(density), local = fract(tiled)
  const sum = local.x.add(local.y)
  const side = step(1, sum)
  const bary = mix(vec3(sum.oneMinus(), local), vec3(sum.sub(1), local.oneMinus()), side)
  const pulse = sin(time.mul(3)).mul(.4).mul(animate).add(1)
  const w = width.mul(pulse)
  const relative = smoothstep(0, w, minimum(bary)).oneMinus()
  // Differentiate before fract and the diagonal flip to avoid spikes at seams.
  const aa = max(fwidth(vec3(tiled.x.add(tiled.y), tiled)), vec3(.00001)).mul(w.div(.04))
  const screen = minimum(smoothstep(aa.mul(.5), aa.mul(1.5), bary)).oneMinus()
  const edge = mix(relative, screen, pixels)
  const variation = sin(dot(floor(tiled), vec2(1.8, 2.3)).add(side.mul(2))).mul(.04).add(.04)
  const light = exp(length(p.sub(mouse)).mul(-5))
  const color = vec3(.025, .035, .08).add(bary.mul(vec3(.13, .19, .24))).add(variation)
    .add(edge.mul(light).mul(glow).mul(pulse))
  return { color: mix(color, bary, mode) }
}

export function organicSurface({ p, mouse, time, choice, slider }) {
  const mode = choice('형태', '자동 변형', '공통 지수', '축별 지수')
  const nx = slider('공통 / X 지수', 2, .5, 8, .1)
  const ny = slider('Y 지수', 1.2, .5, 8, .1)
  const aspect = slider('가로 배율', 1, .4, 1.4)
  const angle = slider('회전 (°)', 0, -180, 180, 1).mul(Math.PI / 180)
  const softness = slider('부드러움', .025, .005, .15, .005)
  const pixels = choice('경계', '함수값', '화면 픽셀')
  const automatic = mode.equal(0)
  const theta = angle.add(automatic.select(time.mul(.15), 0))
  const n = automatic.select(sin(time).mul(2).add(2.5), nx)
  const d = p.sub(.5).mul(3)
  const c = cos(theta), s = sin(theta)
  const q = vec2(dot(d, vec2(c, s)).div(aspect), dot(d, vec2(s.negate(), c)))
  const powers = pow(abs(q), vec2(n, mode.equal(2).select(ny, n)))
  const f = powers.x.add(powers.y).sub(1)
  const distance = f.div(max(fwidth(f), .00001))
  const mask = mix(smoothstep(softness.negate(), softness, f), smoothstep(-.5, .5, distance), pixels).oneMinus()
  const edge = mix(exp(abs(f).mul(-15)), smoothstep(1, 2, abs(distance)).oneMinus(), pixels)
  const light = exp(length(p.sub(mouse)).mul(-4))
  const fill = vec3(.10, .16, .27).add(vec3(.36, .39, .42).mul(light))
  return { color: vec3(.018, .025, .045).add(fill.mul(mask)).add(vec3(.18, .24, .30).mul(edge)) }
}
