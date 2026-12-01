import { createRaymarchLesson } from '../shared/raymarch-lesson.js'
const dispose = await createRaymarchLesson(34)
import.meta.hot?.dispose(dispose)
