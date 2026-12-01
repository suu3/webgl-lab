import { createVolumeLesson } from '../shared/volume-lesson.js'
const dispose = await createVolumeLesson(40)
import.meta.hot?.dispose(dispose)
