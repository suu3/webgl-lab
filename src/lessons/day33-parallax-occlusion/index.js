import { createParallaxLesson } from '../shared/parallax-lesson.js'
const dispose = await createParallaxLesson(33)
import.meta.hot?.dispose(dispose)
