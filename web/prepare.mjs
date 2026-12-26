import { copyFile, mkdir } from 'node:fs/promises'
import { dirname,join } from 'node:path'
export async function prepare(out){
  for (const file of 'web/logic.mjs src/profile.mjs src/lookup.mjs data/norte.json data/sur.json'.split(' ')) {
    const destination=join(out,file)
    await mkdir(dirname(destination),{recursive:true})
    await copyFile(file,destination)
  }
}
