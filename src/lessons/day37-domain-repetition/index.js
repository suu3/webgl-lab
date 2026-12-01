import { createRaymarchLesson } from '../shared/raymarch-lesson.js'
const dispose = await createRaymarchLesson(37)
import.meta.hot?.dispose(dispose)
