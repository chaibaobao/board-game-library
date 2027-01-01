const release = 'b6df8ef4f4dba543'
const hashes = {"covers/1.webp":"fd197fc94ed1be998c5e04ce5a477093b1c5275745199b01052c9335c9b584c1","covers/2.webp":"6a504b0110927e4767bd0b70136b45e7c4bfcb73039c1d5cdd722ad8cf373721","covers/3.webp":"f4c8151926bfd86115d7646d9baf91a90d7bb1bfbf39fae416208d228201522f","covers/4.webp":"ddaed852714cfe8fcd15f82bc7c89339795563567e1e010a221018d87d1ec450","covers/5.webp":"8c3402f54cf2b6f00df6691a35271aa4ff25d3dad5d55c411d0046fbea0f5e2a","covers/6.webp":"611dad6e92c9ee2dea07c2470f9cba2a8fb49d2af114b75643674982c494829c","covers/7.webp":"f1e84289ad6b96d19e94bc9c0c2ea5ecda0da0368fe6199c7805f5d4e9d97d17","covers/8.webp":"3eace78f7cbe97855d260660e2c702650fd7024d71ff13c8dc9faeb9ec464f91","covers/9.webp":"e971cd2fcf3a2a7928cd93a50dda85f7efd4bab09d1c68fcb62437b8c58c2865","covers/10.webp":"522c55725b8002e74fefe3b4e4797169880e5327c08fdc75b13d93db87a76828","covers/11.webp":"464ad85befc5bf1c6b9f615e797530f60002984b7dc0082d413323c3ab2a55db","covers/12.webp":"5610af238bf7481657de77536f6860a17e969f4c218b03eee6935b83f05976d1","covers/13.webp":"24705348eea220663fde377a963df9138d58ba891e9b2fe010543057d1f915f6","covers/14.webp":"c7d6720853c55ca878015a5d1963bf3dbe61db5b8020779ee2cf40c717e8a0e2","covers/15.webp":"732aae026feffb87c00fd3d02ed00aaa6293fc31a33a9a86feed340c7be24563","covers/16.webp":"72ab8833bc7799339396e42df9b705e021cac0452813afb6f002f9e269938a94","covers/17.webp":"13d405f34f1faae919c74b467eca2e715982015c3f55c4750702572471d0fbbc","covers/18.webp":"4b3681db2b9e8936d14c2fce785c77d43498db23f957bd3b17234557dbbf6333","covers/19.webp":"f2fff8ad178f6f4e3201f4b9cb15ed200a30dbb694e19c9f732037d22e954160","covers/20.webp":"973ab76504650673e70cfee153ac12f892cda166c715348f0dbc5f319f898f21","covers/21.webp":"70fe98e8495e7a99aea4157ca2764557f8dd4413ed9bf5a6e32e16a1be87a857","covers/22.webp":"ea97001037a00d8d234e2011b8d00f532389e657a8aeeec5885506b90c82ed80","covers/23.webp":"d210e7a64b069c22a2252e78f041c010e98dd9e6d36b46789e5a042fc4dce59d","covers/24.webp":"fff884eeaba55a00a69bda494ebe283c5d75a6057c8d6181df2edd5fa98e4199","covers/25.webp":"bf1bfd1a45be272ebb0411ac97b981061135772cc295a1174e21c0400e29c8bd","covers/26.webp":"7b7c787526406c3b13c3ce3868edf86a047d4b68aa20527f01b9f5c8aa0cdf26","covers/27.webp":"da3cb5dbae58acbb1f765553028712c0c8da57dad210891447f4df941be26169","covers/28.webp":"c7990155e8ffb0880374010a2ae97d99023321e89d390d248f788320b71e3798","covers/29.webp":"c86d1a3f9f7c8617065a3c52014725988431feba6a5bd67d193e650754f22728","covers/30.webp":"ee983a3ca79f5270bafb99ae1678330633404404ab7e8b4075bf2da11957f441","covers/31.webp":"01cb95fc3f69604e644c83724eb02d7de0e20f07aef2c9bb07270956ec9ccb19","covers/32.webp":"74751e21122dd79501a2a1182c91edd03edbd7517defad7b2c98d351fc9d7828","covers/33.webp":"6f6484def6c0a6974fa24ff8df92c1b15b9d86217ae3453ac6cd2f1ffe272e0f","covers/34.webp":"227267c0ac048074c589bce99c1ee0663153296d75d66491ab5166770dc22db0","covers/35.webp":"718a4cf7fbf784c61a9a2ef477461beda530ab5554604572a2ba166e78398f10","covers/36.webp":"b685bdf3656fcf12cca5f33f33f540dda56d8be921b4e4b84ea7fb0c2d07ae4d","covers/37.webp":"9dbe0f69ad732d85e756d5c18dc0b788a2f3293514a0047fac9654d123e770a4","covers/38.webp":"3abf1e25affe6c605cff9d3ac0e7d82bc24c961723d059879ebbaee2620742c9","covers/39.webp":"b69ac8dd8a848ddd8306cb263d975aa1ae3a027c57809f4418f5a34a4d1c38ee","covers/40.webp":"a059a69122ce81daec7d15fac3080d738210199a81d5aa27cb30e7724535b2df","covers/41.webp":"4a96b118e245cf4b3e813b3f5e75f630ab9611c96ddfd57fa8639b99f6db095a"} // generated
const root = self.registration.scope
const shell = 'chaiball-shell-' + release
const images = 'chaiball-covers'
const legacy = 'chaiball-v10'
const assets = ['index.html','style.css','app.js','manage.js','sync.js','zip.js','stats.js','manifest.webmanifest','icon-32.png','icon-180.png','icon-192.png','icon-512.png','maskable-512.png','games.json']
const abs = path => new URL(path, root).href
const urls = Object.keys(hashes).map(abs)
const digest = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
const versionOf = url => hashes[url.slice(root.length)]
const fresh = (r,url) => r && r.headers.get('X-Cover-Hash')===versionOf(url)
const inflight = new Map()
let running, again=false, status
const notify = async msg => {
  for(const client of await self.clients.matchAll({type:'window'})) {
    if(client.url.startsWith(root)) client.postMessage(msg)
  }
}

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const core=await caches.open(shell)
  await core.addAll(assets.map(path=>new Request(abs(path),{cache:'reload'})))
  await self.skipWaiting()
})()))

async function saveImage(cache,url,bytes,type){
  const hash=await digest(bytes)
  if(hash!==versionOf(url)) throw Error('Cover revision mismatch')
  const response=new Response(bytes,{headers:{'Content-Type':type||'image/webp','X-Cover-Hash':hash}})
  await cache.put(url,response.clone())
  return response
}
async function migrate(){
  if(!await caches.has(legacy))return
  const old=await caches.open(legacy),cache=await caches.open(images)
  for(const url of urls){
    const file=await old.match(url)
    if(!file||await cache.match(url))continue
    const hash=await digest(await file.clone().arrayBuffer())
    if(hash===versionOf(url))await saveImage(cache,url,await file.arrayBuffer(),file.headers.get('Content-Type'))
    else await cache.put(url,file)
  }
  await caches.delete(legacy)
}
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await migrate().catch(()=>{})
  await self.clients.claim()
  for(const key of await caches.keys())if(key.startsWith('chaiball-shell-')&&key!==shell)await caches.delete(key)
  await notify({kind:'ready'})
})()))

async function download(url){
  if(!inflight.has(url)){
    inflight.set(url,(async()=>{
      const cache=await caches.open(images)
      const cached=await cache.match(url)
      if(fresh(cached,url))return cached
      const controller=new AbortController()
      const timeout=setTimeout(()=>controller.abort(),20000)
      try{
        const r=await fetch(url+'?rev='+versionOf(url).slice(0,16),{signal:controller.signal,cache:'no-store'})
        if(!r.ok)throw Error('HTTP '+r.status)
        const bytes=await r.arrayBuffer()
        const saved=await saveImage(cache,url,bytes,r.headers.get('Content-Type'))
        await notify({kind:'saved',url,updated:!!cached})
        return saved
      }finally{clearTimeout(timeout)}
    })().finally(()=>inflight.delete(url)))
  }
  return (await inflight.get(url)).clone()
}
async function serveImage(url){
  const cached=await (await caches.open(images)).match(url)
  if(cached)return cached
  try{return await download(url)}
  catch{return new Response('',{status:503,headers:{'Cache-Control':'no-store'}})}
}
self.addEventListener('fetch',e=>{
  const req=e.request
  if(req.method!=='GET'||!req.url.startsWith(root))return
  const url=new URL(req.url)
  url.search=''
  const key=url.href
  if(versionOf(key))e.respondWith(serveImage(key))
  else if(key===root||assets.some(f=>abs(f)===key)){
    e.respondWith(caches.open(shell).then(c=>c.match(key===root?abs('index.html'):key)).then(r=>r||fetch(req)))
  }
})

async function sweep(){
  const cache=await caches.open(images)
  const pending=new Set(urls),stale=new Set()
  let pass=0
  async function report(busy){
    status={kind:'progress',total:urls.length,missing:[...pending].map(url=>url.slice(root.length)),stale:stale.size,busy,pass}
    await notify(status)
  }
  for(const url of urls){
    const r=await cache.match(url)
    if(fresh(r,url))pending.delete(url)
    else if(r)stale.add(url)
  }
  for(pass=1;pass<=3&&pending.size&&self.navigator.onLine!==false;pass++){
    await report(true)
    if(pass>1)await new Promise(resolve=>setTimeout(resolve,pass===2?1500:4500))
    const queue=[...pending]
    async function next(){
      while(queue.length&&self.navigator.onLine!==false){
        const url=queue.shift()
        try{await download(url);pending.delete(url);stale.delete(url)}catch{}
        await report(true)
      }
    }
    await Promise.all([next(),next(),next()])
  }
  await report(false)
}
function sync(restart=false){
  if(running){if(restart)again=true;return running}
  running=(async()=>{
    do{again=false;await sweep()}while(again)
  })().catch(()=>notify({kind:'storageError'})).finally(()=>running=null)
  return running
}
self.addEventListener('message',e=>{
  if(e.data==='retry'||e.data==='sync'){
    if(status)e.source.postMessage(status)
    e.waitUntil(sync(e.data==='retry'))
  }
})
