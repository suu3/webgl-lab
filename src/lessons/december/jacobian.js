import { abs, cos, dot, exp, max, mix, pow, vec2, vec3 } from 'three/tsl'

export function jacobian({ p, mouse, slider, choice }) {
  const mode = choice('표시', '빛의 집중', 'UV 왜곡', '면적 변화', 'RGB 분리', '절대 오차 ×100')
  const numerical = choice('행렬식', '해석식', '중앙차분')
  const strength = slider('압축 강도', .55, 0, 1.5)
  const radius = slider('영향 범위', .22, .05, .5)
  const spread = slider('RGB 강도 차', .04, 0, .15, .005)
  const h = slider('차분 간격', .001, .001, .05, .001)
  const d = p.sub(mouse)
  const r2 = radius.mul(radius)
  const t = dot(d, d).div(r2)
  const weight = exp(t.negate())
  const scale = strength.mul(weight).oneMinus()
  // The tangential and radial scales are the eigenvalues of the radial warp.
  const radial = scale.add(strength.mul(weight).mul(t).mul(2))
  const analytic = scale.mul(radial)

  // Work relative to the pointer. The constant translation cancels in the difference.
  const warp = v => v.mul(exp(dot(v, v).div(r2).negate()).mul(strength).oneMinus())
  const derivative = delta => warp(d.add(delta)).sub(warp(d.sub(delta))).div(h.mul(2))
  const dx = derivative(vec2(h, 0)), dy = derivative(vec2(0, h))
  const estimate = dx.x.mul(dy.y).sub(dx.y.mul(dy.x))
  const det = mix(analytic, estimate, numerical)
  const glow = max(abs(det), .1).reciprocal().sub(1).mul(.6).clamp()

  const grid = factor => {
    const q = mouse.add(d.mul(factor))
    const lines = abs(cos(q.mul(70)))
    return pow(max(lines.x, lines.y), 24)
  }
  const center = grid(scale)
  const shift = weight.mul(spread)
  const rgb = vec3(grid(scale.add(shift)), center, grid(scale.sub(shift)))
  const base = vec3(.025, .035, .07)
  const surface = base.add(vec3(.09, .13, .19).mul(center))
  const lit = surface.add(vec3(.55, .76, .85).mul(glow))
  const compression = abs(det).oneMinus()
  const tint = compression.greaterThan(0).select(vec3(.08, .75, 1), vec3(1, .37, .06))
  const area = det.lessThan(0).select(vec3(1, .04, .46), mix(base, tint, abs(compression).mul(3).clamp()))
  const error = vec3(abs(estimate.sub(analytic)).mul(100).clamp())
  const views = [lit, surface, area, base.add(rgb.mul(.85)), error]
  return { color: views.reduce((prev, next, i) => mode.equal(i).select(next, prev)) }
}
