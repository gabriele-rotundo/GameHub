import { constants, copyFileSync } from 'node:fs'

for (const name of ['db.json', '.env']) {
  const example = name === 'db.json' ? 'db.example.json' : '.env.example'
  try {
    copyFileSync(example, name, constants.COPYFILE_EXCL)
    console.log('Created ' + name)
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
}
