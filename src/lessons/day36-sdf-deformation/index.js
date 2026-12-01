import { createRaymarchLesson } from '../shared/raymarch-lesson.js'
const dispose = await createRaymarchLesson(36)
import.meta.hot?.dispose(dispose)
