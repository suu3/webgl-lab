import * as THREE from 'three/webgpu'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createLabView } from './lab-view.js'
import { createParallaxMaterial } from './parallax-material.js'

export async function createParallaxLesson(day) {
  const title = day === 32 ? 'Day 32 · Tangent-Space Parallax Mapping' : 'Day 33 · Height Map & Parallax Occlusion'
  const view = await createLabView(title, day === 32
    ? '드래그·터치로 시선을 기울리세요. 로컬 TBN 기준 UV + V.xy / max(V.z, .2) × 깊이 × 강도. 메시 중심의 시선 근사이며 평면 실루엣은 유지됩니다.'
    : '흰색은 높은 표면, 검은색은 깊은 홈입니다. 단일 샘플 → 반복 탐색 → 교차점 보간을 비교하세요. 높이는 선형 데이터이며 색상만 sRGB입니다.')
  const lesson = createParallaxMaterial(day)
  const u = lesson.uniforms
  const geometry = new THREE.PlaneGeometry(2, 2)
  const mesh = new THREE.Mesh(geometry, lesson.material)
  view.scene.add(mesh)
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 20)
  camera.position.set(1.3, .6, 3)
  const orbit = new OrbitControls(camera, view.canvas)
  orbit.enableDamping = true
  orbit.enablePan = false
  orbit.minDistance = 2.5; orbit.maxDistance = 5
  // 표면 앞쪽에서만 관찰한다. 뒷면의 음수 Z 시차를 방지한다.
  orbit.minAzimuthAngle = -1.1; orbit.maxAzimuthAngle = 1.1
  orbit.minPolarAngle = .5; orbit.maxPolarAngle = Math.PI - .5
  orbit.saveState()
  view.canvas.style.touchAction = 'none'
  view.slider('시차 강도', u.strength, 0, .2, .005)
  if (day === 32) {
    view.slider('레이어 깊이', u.depth, 0, 1, .01)
    view.select('레이어', [['0', '한 겹'], ['1', '세 겹 (.2 / 깊이 / 1)']], value => { u.mode.value = Number(value) })
  } else {
    view.select('탐색 방식', [['1', 'Steep · 반복 탐색'], ['0', 'Height · 단일 샘플'], ['2', 'POM · 교차점 보간']], value => { u.mode.value = Number(value) })
    view.slider('탐색 단계', u.steps, 4, 32, 1)
    view.select('높이 맵', [['0', '색상'], ['1', '높이 데이터']], value => { u.showHeight.value = Number(value) })
  }
  const rotation = { value: 0 }
  view.slider('평면 회전', rotation, -60, 60, 1)
  view.button('초기화', () => { view.resets.forEach(fn => fn()); orbit.reset() })
  const cameraLocal = new THREE.Vector3()
  view.start(() => {
    orbit.update()
    mesh.rotation.z = THREE.MathUtils.degToRad(rotation.value)
    mesh.updateMatrixWorld(true)
    camera.getWorldPosition(cameraLocal)
    mesh.worldToLocal(cameraLocal)
    u.localView.value.copy(cameraLocal).normalize()
    view.renderer.render(view.scene, camera)
  })
  return () => { orbit.dispose(); geometry.dispose(); lesson.dispose(); view.dispose() }
}
