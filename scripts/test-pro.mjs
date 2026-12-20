// Runs the Pro tests when src/pro is here (Backlink Launchpad Pro); the Community edition has none.
import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

if (!existsSync('src/pro')) {
  console.log('pro: not in this edition, skipped')
  process.exit(0)
}
const esbuild = (await import('esbuild')).default
await esbuild.build({
  entryPoints: ['src/pro/test/publish.test.ts'],
  bundle: true,
  platform: 'node',
  outfile: 'out/test/publish.cjs',
  alias: { '@shared': './src/shared', '@core': './src/core', '@main': './src/main' },
  logLevel: 'warning'
})
execFileSync(process.execPath, ['out/test/publish.cjs'], { stdio: 'inherit' })
