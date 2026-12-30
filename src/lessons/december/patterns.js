import { abs, atan, cos, dot, exp, float, floor, fract, fwidth, length, log2,
  max, min, mix, normalize, pow, sin, smoothstep, step, vec2, vec3 } from 'three/tsl'

const tau = Math.PI * 2
const phases = vec3(0, tau / 3, 2 * tau / 3)
const dark = vec3(.015, .025, .05), ice = vec3(.55, .8, .95)
const tint = value => mix(dark, ice, value)
const sq = x => x.mul(x)
const palette = phase => cos(phases.add(phase)).mul(.5).add(.5)

export function patterns(ctx) {
  const { day, mouse, p, time, slider, choice } = ctx
  const d = p.sub(mouse)
  if (day === 50) {
    const warp = q => vec2(sin(q.y.mul(12).add(time)), cos(q.x.mul(9).sub(time)))
    const mask = smoothstep(.05, slider('영향 반경', .35, .1, .7), length(d)).oneMinus()
    const a = mask.mul(slider('포인터 영향', .12, 0, .3)).add(slider('기본 강도', .08, 0, .25))
    const q = p.add(warp(p).mul(a))
    const r = q.add(warp(q).mul(a).mul(slider('두 번째 변형', .5, 0, 1.5)))
    const h = sin(dot(r, vec2(18, 8)).add(time.mul(.4))).mul(.5).add(.5)
    return { color: cos(phases.add(h.mul(tau))).mul(slider('팔레트 진폭', .13, .01, .25)).add(.72) }
  }
  if (day === 51) {
    const x = p.x.mul(6).add(time), y = p.y.mul(6).sub(time)
    const curl = vec2(sin(x).mul(cos(y)), cos(x).mul(sin(y)).negate())
    const vortex = vec2(d.y, d.x.negate()).mul(exp(dot(d, d).mul(slider('감쇠 계수', 20, 5, 80, 1).negate()))).mul(slider('회전', 4, -8, 8, .1))
    const v = curl.add(vortex)
    const q = p.sub(v.mul(slider('역추적', .08, -.2, .2, .005)))
    const ink = smoothstep(.75, .98, sin(dot(q, vec2(80, 20))).mul(.5).add(.5))
    return { color: mix(tint(ink), vec3(v.mul(.35).add(.5), .5), choice('표시', '잉크', '속도장')) }
  }
  if (day === 54 || day === 55 || day === 'directional-diffraction') return metal(ctx, d)
  if (day === 60) return superellipse(ctx)
  if (day === 61) return waves(ctx, d)
  return periodic(ctx, d)
}

function metal({ day, p, slider }, d) {
  const angle = slider('결 각도 (°)', day === 'directional-diffraction' ? 45 : 0, -180, 180, 1).mul(Math.PI / 180)
  const bend = slider('곡률', day === 54 ? .4 : 0, 0, 1)
  const theta = angle.add(sin(p.y.mul(18)).mul(bend))
  const t = vec2(cos(theta), sin(theta)), b = vec2(t.y.negate(), t.x)
  if (day === 54) {
    const light = normalize(vec3(d.mul(-2), .35))
    const h = normalize(light.add(vec3(0, 0, 1)))
    const x = dot(h.xy, t).div(slider('접선 폭', .08, .02, .6))
    const y = dot(h.xy, b).div(slider('종법선 폭', .35, .02, .6))
    const grain = sin(p.x.mul(slider('결 주파수', 180, 0, 600, 5))).mul(.15).add(.85)
    const highlight = exp(sq(x).add(sq(y)).negate())
    return { color: vec3(.035, .05, .07).add(vec3(.7, .8, .9).mul(highlight).mul(grain)) }
  }
  if (day === 55) {
    const v = normalize(vec3(d.mul(-2), .5))
    const wavelength = abs(dot(v.xy, t)).mul(slider('간격 (nm)', 1000, 400, 2000, 10))
    const z = vec3(wavelength).sub(vec3(620, 530, 460)).div(slider('파장 폭', 45, 10, 120, 1))
    const grain = cos(dot(p, t).mul(250)).mul(.15).add(.85)
    return { color: exp(sq(z).negate()).mul(grain).mul(.65).add(.12) }
  }
  const u = dot(d, t), v = dot(d, b)
  const a = u.mul(slider('이방성', 7, 1, 16, .1))
  const highlight = exp(sq(a).add(sq(v).mul(2)).negate())
  const phase = u.mul(slider('색 주파수', 18, 1, 80, 1)).add(v.mul(2))
  const grain = cos(u.mul(800)).mul(.5).add(.5)
  const brushed = mix(float(1), grain, slider('금속 결', 0, 0, 1))
  const color = palette(phase).mul(slider('색 강도', .65, 0, 1)).add(.15)
  return { color: color.mul(highlight).mul(brushed).add(.045) }
}

// Filter the continuous phase before fract introduces discontinuities.
function line(q, width, filter) {
  const f = max(fwidth(q), .0001)
  const w = f.mul(.5)
  const distance = abs(fract(q.add(.5)).sub(.5))
  const coverage = smoothstep(w.negate().add(width), w.add(width), distance).oneMinus()
  const averaged = mix(coverage, float(width * 2), smoothstep(.25, .75, f))
  return mix(averaged, step(distance, width), filter)
}

function periodic({ day, p, mouse, time, slider, choice }, d) {
  const r = max(length(d), .0001)
  if (day === 56) {
    const mode = choice('패턴', '고리와 방사선', '12.23 · 나선', '12.27 · 무한 나선', '일반 극좌표')
    const arms = slider('줄기 수', 12, 1, 24, 1)
    const twist = slider('비틀림', 6, -12, 12, .1)
    const speed = slider('속도', .5, -2, 2)
    const angle = atan(d.y, d.x.equal(0).and(d.y.equal(0)).select(.000001, d.x))
    const rho = mode.equal(3).select(r.mul(5), log2(r))
    const phase = rho.add(time.mul(speed)).mul(tau)
    const stripe = x => smoothstep(.82, .98, cos(x).mul(.5).add(.5))
    const grid = max(stripe(phase), stripe(angle.mul(arms)))
    const spiral = pow(cos(angle.mul(arms).add(rho.mul(twist)).add(time.mul(speed).mul(tau))).mul(.5).add(.5), 6)
    const pattern = mode.equal(0).select(grid, mode.equal(1).select(stripe(phase.add(angle)), spiral))
    return { color: tint(pattern.mul(smoothstep(.005, .025, r))) }
  }
  const filter = choice('필터', '적용', '끄기')
  if (day === 57) {
    const density = slider('밀도', 3, 1, 12, .5)
    const rings = line(log2(r).mul(density).add(time.mul(.5)), .08, filter)
    const warp = d.mul(exp(dot(d, d).mul(-16))).mul(.8)
    const grid = line(p.add(warp).mul(density.mul(8)), .06, filter)
    return { color: tint(mix(rings, max(grid.x, grid.y), choice('패턴', '로그 고리', '12.26 · 적응형 격자'))) }
  }
  if (day === 58) {
    const duty = slider('점유율', .25, .01, .99)
    const q = p.x.mul(slider('밀도', 40, 1, 1000, 1)).add(sin(p.y.mul(12).add(mouse.x.mul(tau))).mul(3))
    const width = max(fwidth(q), .0001), half = width.mul(.5)
    const area = x => floor(x).mul(duty).add(min(fract(x), duty))
    const coverage = area(q.add(half)).sub(area(q.sub(half))).div(width).clamp()
    return { color: tint(mix(coverage, step(fract(q), duty), filter)) }
  }
  const inverse = vec2(d.x, d.y.negate()).div(max(dot(d, d), .0001))
  const q = inverse.mul(slider('포털 배율', .08, .01, .2, .005)).mul(slider('격자 수', 12, 2, 30, 1))
  const grid = line(q, .06, filter)
  const union = grid.x.oneMinus().mul(grid.y.oneMinus()).oneMinus()
  return { color: tint(union.mul(smoothstep(.015, .04, r))) }
}

function superellipse({ p, mouse, slider, choice }) {
  const fixed = slider('수동 지수', 2, 1, 8, .1)
  const n = mix(mouse.x.mul(7).add(1), fixed, choice('지수', '포인터', '수동'))
  const q = pow(abs(p.sub(.5)), vec2(n))
  const g = pow(q.x.add(q.y), n.reciprocal())
  const w = max(fwidth(g).mul(.5), .0001)
  const contour = radius => smoothstep(w.negate().add(.008), w.add(.008), abs(g.sub(radius))).oneMinus()
  const outer = max(contour(.18), contour(.38))
  return { color: tint(max(contour(.28), outer.mul(choice('윤곽', '한 겹', '세 겹')))) }
}

function waves({ p, time, slider, choice }, d) {
  const mode = choice('형태', '파동 묶음', '12.28 · 홀로그램 간섭')
  const phase = slider('위상차 (°)', 0, 0, 360, 1).mul(Math.PI / 180)
  const sigma = slider('폭 σ', .06, .01, .2, .005)
  const k = slider('파수', 80, 10, 160, 1)
  const radius = fract(time.mul(.25)).mul(1.6).sub(.25)
  const origin = choice('발원지', '두 곳', '겹치기')
  const a = length(d), b = mix(length(p.sub(vec2(.3, .5))), a, origin)
  const wave = (r, shift) => {
    const delta = r.sub(radius)
    return exp(sq(delta.div(sigma)).mul(-.5)).mul(cos(delta.mul(k).add(shift)))
  }
  const h = wave(a, 0).add(wave(b, phase))
  const damping = slider('간섭 감쇠', .5, 0, 4, .1)
  const spread = slider('RGB 파수 차이', 0, 0, 10, .1)
  const frequencies = vec3(k).add(vec3(-1, 0, 1).mul(spread))
  const train = (r, shift) => sin(frequencies.mul(r).sub(time.mul(4)).add(shift)).mul(exp(r.mul(damping).negate()))
  const sum = train(a, 0).add(train(b, phase))
  const hologram = palette(sum.mul(3).add(time)).mul(sq(sum).mul(.25)).add(dark)
  return { color: mix(tint(sq(h).mul(.25).clamp()), hologram, mode) }
}
