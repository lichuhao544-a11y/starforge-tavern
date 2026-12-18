import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output')
mkdirSync(destination, {recursive:true})
for (const folder of ['game','screenshots']) {
  cpSync(resolve(import.meta.dirname,folder),resolve(destination,folder),{recursive:true})
}
const tavernDossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: {max:4, max_bytes:262144},
  game_max_files:993, game_max_bytes:50331648, game_path_max_bytes:1000
})
if (Buffer.byteLength(tavernDossier) > 1572864) throw Error('Tavern dossier exceeds the judge limit')
writeFileSync(resolve(destination,'dossier.json'),tavernDossier)
