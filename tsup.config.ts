import { defineConfig } from 'tsup'

const pad = (n: number) => String(n).padStart(2, '0')
const now = new Date()
const buildTime =
  `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
  `${pad(now.getHours())}${pad(now.getMinutes())}`

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node18',
  clean: true,
  define: {
    __BUILD_TIME__: JSON.stringify(buildTime),
  },
})
