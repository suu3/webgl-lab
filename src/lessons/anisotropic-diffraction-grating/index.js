import { createSphereLesson } from '../shared/sphere-lesson.js'
import { createGratingMaterial } from './material.js'

const { material, angle, spacing, anisotropy, strength, lightAngle } = createGratingMaterial()
const dispose = await createSphereLesson({
  title: '12.29 · Anisotropic Diffraction Grating',
  description: '구체를 드래그해 시점을 바꿔 보세요. 홈 각도를 0°에서 90°로 돌리면 색 띠가 어느 방향으로 이동하나요? 격자 간격을 두 배로 늘려 띠의 개수도 비교하세요.',
  material,
  sliders: [
    ['홈 각도 (°)', angle, 0, 180, 1],
    ['격자 간격 (nm)', spacing, 400, 3200, 50],
    ['이방성', anisotropy, 0, 1, 0.01],
    ['회절 강도', strength, 0, 2, 0.05],
    ['광원 방위각 (°)', lightAngle, -180, 180, 1],
  ],
})
import.meta.hot?.dispose(dispose)
