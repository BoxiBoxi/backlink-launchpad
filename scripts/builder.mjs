// Runs electron-builder for this edition: with src/pro present, Pro's config (its own app id, name and update
// feed) on top of electron-builder.yml; without it, the Community config as is. Arguments pass through.
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2)
if (existsSync('src/pro/electron-builder.yml')) args.push('--config', 'src/pro/electron-builder.yml')
const r = spawnSync('electron-builder', args, { stdio: 'inherit', shell: true })
process.exit(r.status ?? 1)
