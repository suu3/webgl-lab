import { createVolumeLesson } from '../shared/volume-lesson.js'
const dispose = await createVolumeLesson(42)
import.meta.hot?.dispose(dispose)
