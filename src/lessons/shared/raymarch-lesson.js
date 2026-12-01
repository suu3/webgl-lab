import * as THREE from 'three/webgpu'
import { createLabView } from './lab-view.js'
import { createRaymarchMaterial } from './raymarch-material.js'

const descriptions = {
  34: ['SDF Ray Marching', 'SDF 거리만큼 광선을 전진시켜 구체를 그립니다. 포인터 모드에서 구체를 옮겨 보세요. 실루엣과 중앙 차분 Lambert 조명을 비교할 수 있습니다.'],
  35: ['SDF Boolean & Smooth Union', '두 구체의 거리 함수를 합성합니다. 부드러운 합집합·합집합·교집합·A−B를 비교하세요. 간격이 크면 교집합은 비어 있습니다.'],
  36: ['SDF Domain Deformation', '공간 좌표를 비틀고 포물선으로 휘어 직육면체를 변형합니다. 변형 순서와 애니메이션을 비교하세요. 강한 변형은 탐색 단계가 더 필요합니다.'],
  37: ['Infinite Space & Domain Repetition', 'XZ 공간을 셀로 접어 기둥과 바닥을 반복합니다. 카메라는 기둥 사이로 전진합니다. XYZ 구체·셀별 높이와 색상·거리 Fog를 비교하세요.'],
  38: ['Soft Shadows & Ambient Occlusion', '표면에서 광원 방향으로 32단계 그림자 광선을 발사하고 법선 방향 5개 샘플로 접촉 음영을 근사합니다. 그림자는 직접광에, AO는 환경광에 적용합니다.'],
}

export async function createRaymarchLesson(day) {
  const [name, description] = descriptions[day]
  const view = await createLabView(`Day ${day} · ${name}`, description)
  const lesson = createRaymarchMaterial(day), u = lesson.uniforms
  const geometry = new THREE.PlaneGeometry(2, 2)
  view.scene.add(new THREE.Mesh(geometry, lesson.material))
  const pointer = { value: 0 }
  if (day === 34) {
    view.slider('구체 반지름', u.radius, .2, 1.3, .01)
    view.select('표면', [['1', 'Lambert 조명'], ['0', '흰색 실루엣']], v => { u.lighting.value = Number(v) })
  }
  if (day === 35) {
    view.select('집합 연산', [['0', 'Smooth Union'], ['1', 'Union'], ['2', 'Intersection'], ['3', 'Subtraction A−B']], v => { u.operation.value = Number(v) })
    view.slider('구체 간격', u.separation, 0, 2.3, .01)
    view.slider('결합 부드러움', u.smoothness, .01, 1.2, .01)
  }
  if (day === 36) {
    view.slider('비틀림', u.twist, -3, 3, .05)
    view.slider('휘어짐', u.bend, -.6, .6, .01)
    view.select('변형 순서', [['0', 'Twist(Bend(p))'], ['1', 'Bend(Twist(p))']], v => { u.order.value = Number(v) })
    view.select('비틀림 애니메이션', [['0', '고정'], ['1', 'sin(time)']], v => { u.animate.value = Number(v) })
  }
  if (day === 37) {
    view.slider('셀 간격', u.spacing, 1.2, 4, .05)
    view.slider('전진 속도', u.speed, 0, 3, .05)
    view.slider('Fog 밀도', u.fog, 0, .25, .01)
    view.select('반복 공간', [['0', 'XZ 기둥 + 바닥'], ['1', 'XYZ 구체']], v => { u.repetition.value = Number(v) })
    view.select('셀 변화', [['0', '동일한 셀'], ['1', '높이 · 색상 변화']], v => { u.variation.value = Number(v) })
  }
  if (day === 38) {
    u.speed.value = 0
    view.slider('그림자 선명도', u.shadowHardness, 2, 32, 1)
    view.select('그림자', [['1', '켜기'], ['0', '끄기']], v => { u.shadowEnabled.value = Number(v) })
    view.select('접촉 음영 AO', [['1', '켜기'], ['0', '끄기']], v => { u.aoEnabled.value = Number(v) })
    view.slider('광원 X', { get value() { return u.lightDirection.value.x }, set value(v) { u.lightDirection.value.x = v } }, -1, 1, .05)
    view.slider('광원 Y', { get value() { return u.lightDirection.value.y }, set value(v) { u.lightDirection.value.y = v } }, .1, 1, .05)
    view.slider('전진 속도', u.speed, 0, 2, .05)
  }
  view.select('포인터 반응', [['0', '끄기'], ['1', day === 34 ? '구체 이동' : day === 35 ? '구체 간격' : day === 36 ? '휘어짐' : day === 38 ? '광원 이동' : '셀 간격']], v => { pointer.value = Number(v) })
  view.select('최대 탐색', [[String(u.steps.value), `${u.steps.value} 단계`], [String(u.steps.value === 64 ? 128 : 64), `${u.steps.value === 64 ? 128 : 64} 단계`]], v => { u.steps.value = Number(v) })
  let paused = false
  view.button('일시정지 / 재생', () => { paused = !paused })
  view.button('초기화', () => { view.resets.forEach(fn => fn()); u.center.value.set(0, 0); u.time.value = 0; paused = false })
  function move(event) {
    if (!pointer.value) return
    const rect = view.canvas.getBoundingClientRect()
    const x = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width, 0, 1)
    const y = THREE.MathUtils.clamp((event.clientY - rect.top) / rect.height, 0, 1)
    if (day === 34) u.center.value.set((x - .5) * 3, (.5 - y) * 3)
    else if (day === 38) {
      for (const [label, value] of [['광원 X', (x - .5) * 2], ['광원 Y', .1 + (1 - y) * .9]]) {
        const input = view.panel.querySelector(`input[aria-label="${label}"]`)
        input.value = value; input.dispatchEvent(new Event('input'))
      }
    }
    // 슬라이더·uniform·초기화를 같은 경로로 유지한다.
    else {
      const label = day === 35 ? '구체 간격' : day === 36 ? '휘어짐' : '셀 간격'
      const input = view.panel.querySelector(`input[aria-label="${label}"]`)
      input.value = Number(input.min) + x * (Number(input.max) - Number(input.min))
      input.dispatchEvent(new Event('input'))
    }
  }
  view.canvas.style.touchAction = 'none'
  view.canvas.addEventListener('pointermove', move)
  view.canvas.addEventListener('pointerdown', move)
  view.start(dt => { if (!paused) u.time.value += dt; view.renderer.render(view.scene, view.camera) })
  return () => {
    view.canvas.removeEventListener('pointermove', move); view.canvas.removeEventListener('pointerdown', move)
    geometry.dispose(); lesson.dispose(); view.dispose()
  }
}
