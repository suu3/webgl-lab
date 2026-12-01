import { createRaymarchLesson } from '../shared/raymarch-lesson.js'
const dispose = await createRaymarchLesson(35)
import.meta.hot?.dispose(dispose)
