import { createVolumeLesson } from '../shared/volume-lesson.js'
const dispose = await createVolumeLesson(39)
import.meta.hot?.dispose(dispose)
