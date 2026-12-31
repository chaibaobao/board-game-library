const release = 'fc11dee3fc71eb6c'
const hashes = {"covers/1.webp":"3f2f1b454bbb967ba818c78fb8df074c88c25a9ab76fa94a7d862bb16525e5e5","covers/2.webp":"e7fd65eea43f8f2f9326d915453789ab8f4c0d069942e0f531d4a8400ec07bd5","covers/3.webp":"34454c3219784997ebb0deb72f8a02b22cf5dc8f67776beefb117d8be3e275af","covers/4.webp":"54ca1fe2ea8f62f6cf7857412dba7776395727c8ae3a42c3636755d8cc6d689c","covers/5.webp":"378e6982b584bcdb26e00176a392b428008a5cfa802f3bcbaf47c3e7c709d816","covers/6.webp":"d539cc7da6e1a616d1dff73c51d4f0756bcb0e71bc205224b83d292beb0dcfbf","covers/7.webp":"240404a035e6a805c692fa983c2c928e79f6f774f6838afca85d3dacba2f07bd","covers/8.webp":"af2b630801bd764401c177c5cdb1ec84a52b238e7f08666585d921e7cffc7a58","covers/9.webp":"2f540cedcec2612046f033ce9b43c16576c694bcc30dff103c8219677d5fa2f2","covers/10.webp":"ebac47f6a76a6ebcbf6487fd4dc86e8843c2651bb1d6b5a9e90e2a1e0bda1885","covers/11.webp":"1ba0ac4c286a7a4676faa46a760fbb99992d02495755fcc9279d49a89c7b9edb","covers/12.webp":"83acafb4be627acc1a2884e1da6f48ff0bb60700931312e9e78a7ef8fcc03052","covers/13.webp":"e9c90feade0c12094ae803397a643765ab622d3ad0bceb5ddf084212beef7024","covers/14.webp":"4fed15f6e6add4d119e50c024d653beb4aa74c92ee1ba12b7e6d7a4165b3ff1d","covers/15.webp":"30ecca60872b2394eafd331144488f898302c4852046de867b2bfdac0ff39086","covers/16.webp":"c8e90e5639347ead39478ef06b566bbc22d4806fae8001d79e689950ff02670a","covers/17.webp":"6de8e1c0d3c9a61e2b5c690f7fed5713c78bcf6afa1745cda28b2f0030e7f8e6","covers/18.webp":"2276f5271b6692d8d6f7368234f411e9c81118a29d8ebb7a437933de9a185539","covers/19.webp":"d6a3d24936c573d5855578e209ada6a573938be5571793a6351f5df716b35f14","covers/20.webp":"941bc621aaf20486d40223b4c1117a99b30a8e7081c7c2001a53103c80fe5e31","covers/21.webp":"d0b6f87c1562ed84f31baec376aa4956e9961f95470377d1f10fb162642c1ed0","covers/22.webp":"2b60edb989c377a1bf3ad2788cc7177566b043050a4efac2ceef48a8bacfe2c7","covers/23.webp":"eeff398ca2f2e85585cc49a3bde4911187dcf45de61ce3d5a34b5f2f51918c08","covers/24.webp":"0b8cf4f343e4469b9a381591284b05f011fcadce8b73e369c70db8b5790a32ba","covers/25.webp":"82f6a8af991a2b0d781300fc60527b8386532187b5db2d02129f2708c021f190","covers/26.webp":"2b505a3ab79520be7acb52daebe1afa17df01aa199a46fb8ebdfbc33915db6be","covers/27.webp":"4d955c335fd11011540bc90c89425075ea64287a7e301c057ee87b22e2e44817","covers/28.webp":"4470e32ef7965df00074f10c3ea73987704fd9aa6fab948d1d5ccdadf525d638","covers/29.webp":"45ecf114c16c64e79665f979372c5bcd50d1fe0f20b0551cc2b1c52c4d68c4ea","covers/30.webp":"fca46009fb83a0dc8dd4251f4cc5f83fe5ac12438cf8337d799679ebf66eb2ec","covers/31.webp":"eba764fb7e5b9ec37c72278fb5ec12609d6d1c89d2bfe4c8fcef309ffbe3a92a","covers/32.webp":"1a8f740306f2f21bb5894f7d94661849927a381b5f90ac837cc26937d763e79f","covers/33.webp":"9548b4513a9c050e565d7756afd8b7f417aa64922bf5d6ec2f5d4832f2c502c5","covers/34.webp":"e929b7318064a7d20d69b717f9711c075cfce6168c6a9bd5b12c85c93a8b8378","covers/35.webp":"f66ed194784be83183c048bd1273fa314f6232239f9124be74a140aaaee8eb5e","covers/36.webp":"cfd8450eaa37e810a3be356ed7caf515723a0d667d1c2cdab2b2cdd1cf661c01","covers/37.webp":"25ed98900baffab92a40380dca9c723dce04211c266806241702ee9611c23670","covers/38.webp":"14dec375e6a450bd1805eb859b8161ea5243c24c45db9612c429cfc288b4f1ab","covers/39.webp":"b1be0f46bd2c66c3bf319b9db43a4d67d30f73a5effd5107715e0e543201c1cc","covers/40.webp":"9b4616f7dd0bed5822110b6cd9f2ce4e4b9da50f46cc2947703b5fa2ff932e48","covers/41.webp":"9ec3dc7ed31407337fbdaf8bf6fcd4d9c37765e3784cc8824dad8e884e8b2685"} // generated
const root = self.registration.scope
const shell = 'chaiball-shell-' + release
const images = 'chaiball-covers'
const legacy = 'chaiball-v10'
const assets = ['index.html','style.css','app.js','manage.js','zip.js','games.json']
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
