import * as THREE from 'three/webgpu'
import { createLabView } from './lab-view.js'
import { createVolumeMaterial } from './volume-material.js'

export async function createVolumeLesson(day) {
  const title = day === 39 ? 'Volumetric Ray Marching' : day === 40 ? 'Volumetric Lighting & Light Scattering' : day === 41 ? 'Phase Function & Anisotropic Scattering' : 'Volumetric God Rays & Light Shafts'
  const view = await createLabView(`Day ${day} · ${title}`, day === 39
    ? 'α = 1 − exp(−밀도 × 구간 거리) · 카메라 광선의 색상과 남은 투과율을 앞에서 뒤로 누적합니다. 샘플 수를 바꿔도 전체 거리 5를 유지합니다.'
    : day === 42 ? 'z = 1.5 벽의 창문을 통과한 빛만 박스 안개를 비춥니다. 창문 크기·십자 창틀·광원 방향을 바꾸고, 차폐를 꺼서 Visibility의 역할을 비교하세요. 따뜻한 빛기둥 내부의 먼지는 Noise와 시간으로 움직입니다.'
    : day === 41 ? '빛을 마주하는 안개 · g > 0은 역광, g < 0은 정면광에서 밝아집니다. 광원 각도 0°는 구름 뒤, 180°는 카메라 쪽입니다. 자동 회전을 끄고 시점 각도와 전방·후방 혼합을 비교하세요.'
    : '각 밀도 샘플에서 광원 방향으로 거리 2를 추가 탐색해 도달하는 빛 exp(−광학적 깊이)를 계산합니다. 광원 샘플 수와 내부 음영 적용 전후를 비교하세요.')
  const lesson = createVolumeMaterial(day), u = lesson.uniforms
  const geometry = new THREE.PlaneGeometry(2, 2)
  view.scene.add(new THREE.Mesh(geometry, lesson.material))
  // 중첩 광선 탐색의 기본 픽셀 수를 제한한다 (CSS 캔버스 크기는 동일).
  view.renderer.setPixelRatio(1)
  view.resize()
  view.slider('밀도', u.densityScale, 0, 8, .05)
  view.select('카메라 샘플', ['100', '50', '200'].map(n => [n, `${n} · 거리 ${day === 42 ? 6 : 5}`]), v => { u.steps.value = Number(v) })
  view.slider('Noise 혼합', u.noiseAmount, 0, 1, .05)
  view.slider('Noise 속도', u.noiseSpeed, 0, 1, .05)
  if (day >= 40) {
    view.select('내부 음영', [['1', '광원 탐색 켜기'], ['0', day >= 41 ? '광원 감쇠만 끄기' : '동일한 볼륨 색상']], v => { u.lightEnabled.value = Number(v) })
    view.select('광원 샘플', ['8', '4', '16'].map(n => [n, `${n} · 거리 ${day === 42 ? 5 : 2}`]), v => { u.lightSteps.value = Number(v) })
    if (day === 40 || day === 42) for (const [axis, min, max] of [['x', -1, 1], ['y', -1, 1], ['z', .1, 1]]) {
      view.slider(`광원 ${axis.toUpperCase()}`, { get value() { return u.lightDirection.value[axis] }, set value(v) { u.lightDirection.value[axis] = v } }, min, max, .05)
    }
  }
  if (day === 41) {
    view.slider('Anisotropy (g)', u.anisotropy, -.8, .8, .05)
    view.slider('후방 산란 혼합 (g = -0.3)', u.backwardMix, 0, 1, .05)
    view.slider('광원 시작 각도 (°)', u.lightAngle, -180, 180, 1)
    view.slider('광원 높이', u.lightHeight, -1, 1, .05)
    view.slider('시점 각도 (°)', u.viewAngle, -180, 180, 1)
    view.select('광원 자동 회전', [['1', '켜기 · 초당 25°'], ['0', '끄기 · 시작 각도 고정']], v => { u.lightOrbit.value = Number(v) })
  }
  if (day === 42) {
    view.slider('창문 반너비', u.windowWidth, 0, 1, .01)
    view.slider('창문 반높이', u.windowHeight, 0, 1.2, .01)
    view.slider('Anisotropy (g)', u.anisotropy, -.8, .8, .05)
    view.select('십자 창틀', [['0', '끄기 · 한 줄기'], ['1', '켜기 · 네 줄기']], v => { u.frameEnabled.value = Number(v) })
    view.select('창문 차폐', [['1', '켜기'], ['0', '끄기 · 전체 조명']], v => { u.visibilityEnabled.value = Number(v) })
  }
  let pointer = false, paused = false
  view.select('포인터 반응', [['0', '끄기'], ['1', day === 39 ? '밀도 조절' : day === 41 ? '시점 회전' : '광원 이동']], v => { pointer = v === '1' })
  view.button('일시정지 / 재생', () => { paused = !paused })
  view.button('초기화', () => { view.resets.forEach(fn => fn()); u.time.value = 0; paused = false })
  function setInput(name, value) {
    const input = view.panel.querySelector(`input[aria-label="${name}"]`)
    input.value = value; input.dispatchEvent(new Event('input'))
  }
  function move(event) {
    if (!pointer) return
    const rect = view.canvas.getBoundingClientRect()
    const x = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width, 0, 1)
    const y = THREE.MathUtils.clamp((event.clientY - rect.top) / rect.height, 0, 1)
    if (day === 39) setInput('밀도', x * 8)
    else if (day === 41) { setInput('시점 각도 (°)', (x - .5) * 360) }
    else { setInput('광원 X', (x - .5) * 2); setInput('광원 Y', (.5 - y) * 2) }
  }
  view.canvas.style.touchAction = 'none'
  view.canvas.addEventListener('pointermove', move); view.canvas.addEventListener('pointerdown', move)
  view.start(dt => { if (!paused) u.time.value += dt; view.renderer.render(view.scene, view.camera) })
  return () => {
    view.canvas.removeEventListener('pointermove', move); view.canvas.removeEventListener('pointerdown', move)
    geometry.dispose(); lesson.dispose(); view.dispose()
  }
}
