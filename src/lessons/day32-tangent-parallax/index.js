import { createParallaxLesson } from '../shared/parallax-lesson.js'
const dispose = await createParallaxLesson(32)
import.meta.hot?.dispose(dispose)
