import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read=f=>readFileSync(new URL(f,import.meta.url))
const sha=b=>createHash('sha256').update(b).digest('hex')
const covers={}
for(const {cover} of JSON.parse(read('games.json'))){
  if(!cover)continue
  if(!/^covers\/[\w-]+\.webp$/.test(cover))throw Error('Invalid path '+cover)
  covers[cover]=sha(read(cover))
}
const code=read('sw.js').toString().replace(/^const hashes = .* \/\/ generated/m,'const hashes = '+JSON.stringify(covers)+' // generated')
const body=code.slice(code.indexOf('\n'))
const id=sha(body+['games.json','index.html','app.js','manage.js','sync.js','style.css','zip.js','stats.js','manifest.webmanifest','icon-32.png','icon-180.png','icon-192.png','icon-512.png','maskable-512.png'].map(f=>sha(read(f))).join('')).slice(0,16)
writeFileSync(new URL('sw.js',import.meta.url),"const release = '"+id+"'"+body)
console.log(id,Object.keys(covers).length)
