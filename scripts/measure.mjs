import { parentPort } from 'node:worker_threads'
import { evaluate } from './evaluate.mjs'
try {
  parentPort.postMessage(await evaluate())
} catch (error) {
  parentPort.postMessage({ code: 2, privacy: error.privacy === true })
}
