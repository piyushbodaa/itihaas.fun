import { defineConfig } from 'vite'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { stories } from './src/stories.js'

// Generate small chapter covers without changing the original paintings.
async function cover(art) {
  const canvas = createCanvas(336, 189)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  const image = await loadImage('public/scenes/' + art + '.webp')
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.encode('webp', 68)
}

export default defineConfig({
  plugins: [
    {
      name: 'chapter-covers',
      configureServer(server) {
        server.middlewares.use('/thumbs', async (request, response, next) => {
          const chapter = stories.find(({ art }) => request.url === '/' + art + '.webp')
          if (!chapter) return next()
          try {
            const image = await cover(chapter.art)
            response.setHeader('Content-Type', 'image/webp')
            response.end(image)
          } catch (error) {
            next(error)
          }
        })
      },
      async generateBundle() {
        for (const { art } of stories) {
          this.emitFile({ type: 'asset', fileName: 'thumbs/' + art + '.webp', source: await cover(art) })
        }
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
