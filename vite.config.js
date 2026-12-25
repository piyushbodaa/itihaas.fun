import { join } from 'node:path'
import { defineConfig, normalizePath } from 'vite'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { stories } from './src/stories.js'

const scenes = new Map(
  stories.map(({ art }) => [
    '/' + art + '.webp',
    normalizePath(join(import.meta.dirname, 'public', 'scenes', art + '.webp')),
  ]),
)

// Leave cropping to object-fit so both wide cards and square phone covers can use the full scene.
async function cover(file) {
  const image = await loadImage(file)
  const width = 336
  const canvas = createCanvas(width, Math.round((width * image.height) / image.width))
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.encode('webp', 68)
}

export default defineConfig({
  plugins: [
    {
      name: 'chapter-covers',
      configureServer(server) {
        const cache = new Map()
        server.watcher.on('all', (_, path) => cache.delete(normalizePath(path)))
        server.middlewares.use('/thumbs', async (request, response, next) => {
          const file = scenes.get(request.url.split('?')[0])
          if (!file) return next()
          try {
            if (!cache.has(file)) cache.set(file, cover(file))
            const image = await cache.get(file)
            response.setHeader('Content-Type', 'image/webp')
            response.end(image)
          } catch (error) {
            cache.delete(file)
            next(error)
          }
        })
      },
      async generateBundle() {
        await Promise.all(
          Array.from(scenes, async ([path, file]) => {
            this.emitFile({ type: 'asset', fileName: 'thumbs' + path, source: await cover(file) })
          }),
        )
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        // Cache engine code independently of frequently changing scenery and missions.
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\.core\.js$/, priority: 2 },
            { name: 'three-renderer', test: /three\.module\.js$/, priority: 1 },
          ],
        },
      },
    },
  },
})
