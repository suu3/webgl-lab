import { createVolumeLesson } from '../shared/volume-lesson.js'
const dispose = await createVolumeLesson(41)
import.meta.hot?.dispose(dispose)
