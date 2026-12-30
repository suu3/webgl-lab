import { Fn, vec2, vec3, float, uniform, max, dot, length, floor, cos, mix, smoothstep, step, atan } from 'three/tsl'

const size = 512

// RG stores the closest seed's UV. B distinguishes a valid seed from an empty cell.
function distanceField({ p, buffers }, seeds) {
  const { pass, at } = buffers(size, true)
  const initialize = pass(vec3(p, seeds))
  const jump = uniform(256)
  const propagate = pass(Fn(() => {
    const best = vec3(0).toVar(), nearest = float(3).toVar()
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        const sample = at(p.add(vec2(x, y).mul(jump).div(size)).clamp())
        const delta = sample.xy.sub(p)
        const squared = dot(delta, delta)
        const closer = sample.b.greaterThan(.5).and(squared.lessThan(nearest)).toVar()
        best.assign(closer.select(sample, best))
        nearest.assign(closer.select(squared, nearest))
      }
    }
    return best
  })())
  const seed = at(p).xy
  return {
    seed, distance: length(p.sub(seed)).mul(size),
    run() {
      initialize()
      for (let stride = size / 2; stride >= 1; stride /= 2) {
        jump.value = stride
        propagate()
      }
    },
  }
}

export function flood(ctx) {
  const { day, p, buffers, mouse, slider, choice, button } = ctx
  if (day === 48) {
    const seeds = buffers(size, true)
    const clear = seeds.pass(vec3(0))
    const mark = q => length(floor(p.mul(size)).sub(floor(q.mul(size).clamp(0, size - 1)))).lessThan(.5)
    const add = seeds.pass(mark(mouse).select(vec3(1), seeds.at(p)))
    const follow = choice('시드', '클릭으로 고정', '포인터 추적')
    const field = distanceField(ctx, max(seeds.at(p).r, mark(mouse).select(follow, 0)))
    let last = ''
    function tick() {
      const key = follow.value ? mouse.value.toArray().join(',') : ''
      if (key === last) return
      last = key
      field.run()
    }
    const mode = choice('표시', '보로노이', '거리장', '시드 좌표')
    const tint = cos(field.seed.x.mul(17).add(field.seed.y.mul(9)).add(vec3(0, 2, 4))).mul(.38).add(.45)
    const base = mode.equal(0).select(tint, mode.equal(1).select(vec3(field.distance.div(180)), vec3(field.seed, .4)))
    const color = mix(vec3(1), base, smoothstep(2, 4, field.distance))
    function press() { add(); field.run() }
    button('시드 추가', press)
    return { color, press, tick, reset() {
      last = ''
      clear()
      for (const [x, y] of [[.18,.24],[.75,.19],[.46,.55],[.23,.8],[.81,.81]]) {
        mouse.value.set(x, y)
        add()
      }
      mouse.value.set(.5, .5)
      field.run()
    } }
  }

  // A procedural binary flower mask keeps both seed sets non-empty.
  const q = p.sub(.5)
  const theta = atan(q.y, q.x.equal(0).select(.000001, q.x))
  const mask = step(length(q), cos(theta.mul(6)).mul(.065).add(.26))
  const inside = distanceField(ctx, mask), outside = distanceField(ctx, mask.oneMinus())
  const radius = slider('팽창 (px)', 0, -45, 45, 1)
  const width = slider('윤곽 폭', 2, 1, 12, 1)
  const signed = inside.distance.sub(outside.distance)
  const dist = signed.sub(radius).sub(mouse.x.sub(.5).mul(60))
  const fill = smoothstep(-1, 1, dist).oneMinus()
  const edge = smoothstep(width.sub(1), width.add(1), dist.abs()).oneMinus()
  const spectrum = cos(theta.mul(3).add(vec3(0, 2, 4))).mul(.32).add(.65)
  const base = mix(vec3(.016), vec3(.15, .25, .4), fill)
  const mode = choice('표시', '홀로그램', '원본 마스크', '부호 거리')
  const color = mode.equal(0).select(mix(base, spectrum, edge),
    mode.equal(1).select(vec3(mask), vec3(signed.div(256).add(.5))))
  inside.run()
  outside.run()
  return { color }
}
