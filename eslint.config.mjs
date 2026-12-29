import next from 'eslint-config-next'

const config = [
  ...next,
  { ignores: ['.next/**', 'node_modules/**', 'playwright-report/**', 'test-results/**', 'src/sanity/extract.json', 'src/sanity/types.ts'] },
]

export default config
