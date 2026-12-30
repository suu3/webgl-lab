import { vec2, vec3, float, floor, sin, cos, dot, normalize, exp, fract, max, mix, smoothstep, step, length } from 'three/tsl'
import { noise3D } from '../shared/noise.js'

const dark = vec3(.012, .024, .05), blue = vec3(.18, .78, 1)
const cardinal = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const diagonal = [[1, 1], [1, -1], [-1, 1], [-1, -1]]

export function simulation(ctx) {
  const { day, buffers, p } = ctx
  const size = day === 47 ? 128 : 512
  const { pass, at } = buffers(size, day === 46 || day === 47)
  const offset = (q, x, y) => q.add(vec2(x / size, y / size))
  const neighbors = (q, directions, wrap = false) => directions.map(([x, y]) => {
    const st = offset(q, x, y)
    return at(wrap ? fract(st) : st)
  }).reduce((a, b) => a.add(b))
  const state = { ...ctx, pass, at, offset, neighbors, current: at(p) }
  if (day === 46) return reaction(state)
  if (day === 47) return life(state)
  return ink(state)
}

function reaction({ p, current, pass, neighbors, slider, mouse, paint, button }) {
  const feed = slider('공급 F', .055, .01, .08, .001)
  const kill = slider('제거 K', .062, .04, .075, .001)
  const da = slider('확산 A', .16, .05, .24)
  const db = slider('확산 B', .08, .01, .16)
  const variation = slider('공간 변화', 0, 0, .012, .001)
  const steps = slider('반복 횟수', 8, 1, 20, 1)
  const seed = vec3(.5, .25, 0)
  const initial = step(length(fract(p.mul(5)).sub(.5)), .085)
  const reset = pass(mix(vec3(1, 0, 0), seed, initial))
  const lap = neighbors(p, cardinal).sub(current.mul(4))
  const a = current.r, b = current.g, reaction = a.mul(b).mul(b)
  const f = feed.add(sin(p.x.mul(10)).mul(variation))
  const nextA = a.add(lap.r.mul(da)).sub(reaction).add(f.mul(a.oneMinus()))
  const nextB = b.add(lap.g.mul(db)).add(reaction).sub(f.add(kill).mul(b))
  const brush = smoothstep(.005, .02, length(p.sub(mouse))).oneMinus()
  const update = pass(mix(vec3(nextA, nextB, 0).clamp(), seed, brush.mul(paint)))
  const stamp = pass(mix(current, seed, brush))
  button('한 단계', update)
  return { reset, press: stamp, color: mix(dark, blue, smoothstep(.01, .38, b)),
    tick() { for (let i = 0; i < steps.value; i++) update() } }
}

function life({ p, current, pass, neighbors, slider, mouse, button, paint, choice }) {
  const rate = slider('초당 세대', 8, 1, 30, 1)
  const density = slider('랜덤 비율', .3, .05, .8)
  const highLife = choice('규칙', 'Conway B3/S23', 'HighLife B36/S23')
  const trail = choice('표시', '생존', '잔상')
  const random = fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453))
  const populate = pass(vec3(step(random, density), 0, 0))
  const clear = pass(vec3(0))
  const grid = floor(p.mul(128)).sub(63)
  const glider = [[0, 2], [1, 1], [-1, 0], [0, 0], [1, 0]]
    .map(([x, y]) => grid.x.equal(x).and(grid.y.equal(y)))
    .reduce((a, b) => a.or(b))
  const seedGlider = pass(glider.select(vec3(1, 0, 0), vec3(0)))
  const count = neighbors(p, [...cardinal, ...diagonal], true).r
  const birth = count.equal(3).or(highLife.equal(1).and(count.equal(6)).and(current.r.lessThan(.5)))
  const alive = birth.or(count.equal(2).and(current.r.greaterThan(.5))).select(1, 0)
  const cell = length(floor(p.mul(128)).sub(floor(mouse.mul(128).clamp(0, 127)))).lessThan(.5)
  const advance = pass(vec3(max(float(alive), cell.select(paint, 0)), max(current.r, current.g.mul(.88)), 0))
  const stamp = pass(cell.select(vec3(1, 0, 0), current))
  let elapsed = 0
  button('글라이더', () => { elapsed = 0; seedGlider() })
  button('한 세대', advance)
  button('비우기', clear)
  button('랜덤 생성', populate)
  return { color: mix(dark, blue, current.r).add(vec3(.25, .06, .38).mul(current.g).mul(trail)),
    reset() { elapsed = 0; populate() }, press: stamp,
    tick(dt) {
      elapsed += dt * rate.value
      while (elapsed >= 1) { advance(); elapsed-- }
    } }
}

function ink({ day, p, time, mouse, paint, slider, choice, pass, at, offset, neighbors, current, button }) {
  const d = p.sub(mouse)
  const radius = slider('붓 반경', .035, .015, .12, .005)
  const brush = smoothstep(radius.mul(.43), radius, length(d)).oneMinus()
  const dt = slider('시간 배율', 1, .1, 2, .1)
  const interval = dt.mul(1 / 60)
  let velocity, next, color = mix(dark, blue, current.r)
  if (day <= 45) {
    const diffusion = slider('확산', .5, 0, 1)
    const decay = slider('유지율', .995, .95, 1, .001)
    if (day === 44) {
      const mode = choice('흐름', '소용돌이', '확산만', '불규칙')
      const center = p.sub(.5)
      const swirl = vec2(center.y.negate(), center.x).mul(slider('회전 속도', .8, -2, 2))
      const wave = vec2(sin(p.y.mul(12).add(time)), cos(p.x.mul(12).sub(time))).mul(.15)
      velocity = mode.equal(0).select(swirl, mode.equal(1).select(vec2(0), wave))
    } else {
      const field = choice('스칼라장', 'Noise', 'sin × cos')
      const e = slider('차분 간격', .01, .001, .05, .001)
      const frequency = slider('주파수', 15, 2, 30, 1)
      const speed = slider('흐름 강도', .1, 0, .4)
      const sample = q => field.equal(0).select(noise3D(vec3(q, time.mul(.3))), sin(q.x.add(time)).mul(cos(q.y)))
      const q = p.mul(frequency)
      const diff = h => sample(q.add(h)).sub(sample(q.sub(h))).div(e.mul(2))
      velocity = vec2(diff(vec2(0, e)), diff(vec2(e, 0)).negate()).mul(speed)
      const debug = choice('표시', '잉크', '속도장')
      color = mix(color, vec3(velocity.mul(2).add(.5), .5), debug)
    }
    const q = p.sub(velocity.mul(interval)).clamp()
    const previous = mix(at(q).r, neighbors(q, cardinal).r.mul(.25), diffusion)
    next = previous.mul(decay)
  } else {
    const lambda = slider('감쇠율', .7, 0, 2)
    const drift = slider('수평 이동', .12, -.3, .3)
    const swirl = slider('회전 강도', 4, -8, 8, .1)
    velocity = vec2(drift, 0).add(vec2(d.y, d.x.negate()).mul(exp(dot(d, d).mul(-20))).mul(swirl))
    const q = p.sub(velocity.mul(interval)).clamp()
    next = at(q).r.mul(exp(lambda.mul(interval).negate()))
    if (day === 53) {
      const depth = slider('높이', 4, -20, 20, .5)
      const angle = slider('광원 각도', 30, -180, 180, 1).mul(Math.PI / 180)
      const gradient = (x, y) => at(offset(p, x, y)).r.sub(at(offset(p, -x, -y)).r).mul(.5)
      const normal = normalize(vec3(vec2(gradient(1, 0), gradient(0, 1)).mul(depth.negate()), 1))
      const light = normalize(vec3(cos(angle), sin(angle), .6))
      const lit = max(dot(normal, light), 0).mul(.75).add(.25)
      color = mix(vec3(.025), vec3(.48, .65, .72), current.r).mul(lit)
    }
  }
  const update = pass(vec3(max(next, brush.mul(paint))))
  const stamp = pass(vec3(max(current.r, brush)))
  const clear = pass(vec3(0))
  const initial = pass(vec3(smoothstep(.015, .035, length(p.sub(vec2(.38, .5)))).oneMinus()))
  let elapsed = 0
  button('잉크 찍기', stamp)
  button('지우기', clear)
  return { color, press: stamp, reset() { elapsed = 0; initial() },
    tick(dt) {
      elapsed += dt * 60
      while (elapsed >= 1) { update(); elapsed-- }
    } }
}
