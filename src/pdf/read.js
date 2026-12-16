// Keep both the application and the PDF worker usable from a single local HTML file.
import engine from 'pdfjs-dist/build/pdf.min.mjs?raw'
import workerCode from 'pdfjs-dist/build/pdf.worker.min.mjs?raw'
import { readWithEngine } from './reader.js'
const moduleURL = (code) => URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
let enginePromise
async function getEngine() {
  if (!enginePromise) {
    const url = moduleURL(engine)
    enginePromise = import(/* @vite-ignore */ url)
      .catch(() => {
        enginePromise = null
        throw Error(
          'This browser could not load the PDF reader. Use a current version of Chrome, Brave, Edge or Firefox.',
        )
      })
      .finally(() => URL.revokeObjectURL(url))
  }
  return enginePromise
}

function openWorker() {
  const url = moduleURL(workerCode)
  try {
    const worker = new Worker(url, { type: import.meta.env.QUESTLINE_STANDALONE ? 'classic' : 'module' })
    return {
      worker,
      close: () => {
        worker.terminate()
        URL.revokeObjectURL(url)
      },
    }
  } catch (e) {
    URL.revokeObjectURL(url)
    throw e
  }
}
export function readFile(file, signal, status) {
  return readWithEngine(file, signal, status, getEngine, openWorker, () =>
    document.createElement('canvas'),
  )
}
