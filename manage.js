function manage(){return personalPanel()+syncPanel()+'<section id="offline" class="panel" aria-label="离线资源"></section><div class="row">'+button('＋ 新增桌游','edit()','gold')+button('导出游戏 JSON','download(&quot;games.json&quot;,json(games))')+button('导出公开收藏','pack(false)')+button('完整私人备份','pack(true)')+button('导入 JSON / ZIP','document.getElementById(&quot;file&quot;).click()')+'<input type=file hidden id=file accept=".json,.zip" onchange="restore(this.files[0])"></div><p>修改仅保存在此浏览器。公开收藏包包含游戏和封面，私人备份另含本地战绩。请定期备份。</p>'+games.map(g=>'<div class="row panel"><div class="cover" style="width:48px">'+art(g,true)+'</div><strong class="grow">'+esc(g.name)+'</strong>'+button('编辑','edit('+ref(g)+')')+button('删除','removeGame('+ref(g)+')','red')+'</div>').join('')}
function removeGame(g){if(confirm('从收藏中移除《'+g.name+'》？已有战绩仍保留。')){state.deleted.push(g.id);save()}}
async function cover(file){
let im=await createImageBitmap(file),c=document.createElement('canvas'),scale=Math.min(1,864/Math.max(im.width,im.height))
c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale))
c.getContext("2d").drawImage(im,0,0,c.width,c.height);im.close()
return c.toDataURL('image/webp',.84)}
function edit(g={}){
let num='type=number min=1'
show('<h2>'+(g.id?'编辑资料':'新增桌游')+'</h2><form><div class="fields">'+field('name','中文名',g.name,'required')+field('en','外文名',g.en)+pick('type','分类',types,g.type)+pick('mode','默认计分',modes,g.mode)+field('min','最少人数',g.min,num)+field('max','最多人数',g.max,num)+field('best','最佳人数',g.best,'placeholder="如 3、6-8 或 4,6"')+field('minutes','预计分钟数或区间',g.minutes)+field('bggRank','BGG 综合排名',g.bggRank,'type=number min=1 step=1 placeholder=选填')+field('weight','BGG 重度',g.weight,num+' max=5 step=0.01')+pick('level','没有分数时使用',['未填写',...levels],g.level)+'<label class="wide">简介<textarea rows=4 name="intro">'+esc(g.intro)+'</textarea></label><label class="wide">选择或替换封面<input type=file accept="image/*" name=photo></label></div><div class="actions"><button class="gold">保存资料</button></div></form>')
$('form').onsubmit=async e=>{e.preventDefault();let {photo,...v}=Object.fromEntries(new FormData(e.target)),id=g.id||uid()
v.best=v.best.trim()
let range=bestRange(v.best)
if(!v.name.trim()||!!v.min!==!!v.max||+v.min>+v.max||v.best&&(!range||v.min&&(range.min<+v.min||range.max>+v.max)))return alert('请检查名称及人数范围')
let path=g.cover||''
if(photo.size){path='covers/'+id+'.webp';try{state.images[path]=await cover(photo)}catch{return alert('无法读取图片')}}
state.edits[id]={...g,...v,bggRank:+v.bggRank||null,rankSource:+v.bggRank===+g.bggRank?g.rankSource:"手动录入",rankDate:+v.bggRank===+g.bggRank?g.rankDate||'':'',id,categoryVersion:2,coverVersion:photo.size?undefined:g.coverVersion,cover:path,source:['min','max','weight','minutes','best'].every(k=>String(g[k])===v[k])?g.source:'手动录入'}
modal.close();save()}}
function download(name,data){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
async function pack(priv){
try{let files={'games.json':fflate.strToU8(json(games))}
if(priv){files['private.json']=fflate.strToU8(json(state.logs));files['profile.json']=fflate.strToU8(json(state.personal||null))}
for(let g of games)if(g.cover){let r=await fetch(img(g));if(!r.ok)throw Error();files[g.cover]=new Uint8Array(await r.arrayBuffer())}
download(priv?'Chaiball-private.zip':'collection.zip',fflate.zipSync(files,{level:0}))}catch{alert('封面读取失败，请从单文件版或网站导出。')}}
async function restore(file){
if(!file)return
try{
let z=file.name.endsWith('.zip')?fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>f.originalSize<30000000}):null
let data=JSON.parse(z?fflate.strFromU8(z['games.json']):await file.text()),priv=z?.['private.json'],logs=priv?JSON.parse(fflate.strFromU8(priv)):state.logs,images={...state.images}
if(!Array.isArray(data)||new Set(data.map(g=>g.id)).size!==data.length)throw Error()
for(let g of data){
migrateCategory(g)
if(g.bggRank!=null&&(!Number.isSafeInteger(+g.bggRank)||+g.bggRank<1))throw Error()
if(!/^[a-z0-9-]+$/i.test(g.id)||typeof g.name!=='string'||!g.name||!types.includes(g.type)||!modes.includes(g.mode)||g.cover&&!/^covers\/[\w-]+\.webp$/.test(g.cover)||g.best&&(!bestRange(g.best)||g.min&&(bestRange(g.best).min<+g.min||bestRange(g.best).max>+g.max))||['min','max','weight'].some(k=>g[k]&&!Number.isFinite(+g[k])))throw Error()
if(g.cover&&z){let blob=new Blob([z[g.cover]],{type:'image/webp'});await createImageBitmap(blob);images[g.cover]=await new Promise(resolve=>{let r=new FileReader;r.onload=()=>resolve(r.result);r.readAsDataURL(blob)})}}
if(!Array.isArray(logs)||logs.some(r=>!Array.isArray(r.players)||typeof r.date!=='string'||(r.minutes!=null&&(!Number.isFinite(+r.minutes)||+r.minutes<0))||r.players.some(x=>!Number.isFinite(+x.score)||!Number.isFinite(+x.rank))))throw Error()
const personal=priv&&z['profile.json']?JSON.parse(fflate.strFromU8(z['profile.json'])):state.personal
if(personal!=null&&(typeof personal.name!=='string'||!personal.name.trim()))throw Error()
if(!confirm('替换本地收藏，共 '+data.length+' 款。'+(priv?'将同时恢复私人战绩和备份中的主资料。':'现有战绩保留。')))return
state={personal,logs,images,edits:Object.fromEntries(data.map(g=>[g.id,g])),deleted:base.filter(g=>!data.some(x=>x.id===g.id)).map(g=>g.id)}
pos=0;save()
}catch{alert('导入失败，请检查文件格式、封面和字段。')}finally{$('#file').value=''}}
let progress=null,registration,repeat,refreshTimer,attempt=0
const standalone=!!window.embedded
const service=!standalone&&window.isSecureContext&&'serviceWorker' in navigator?navigator.serviceWorker:null
function paintOffline(){
  const panel=$('#offline')
  if(!panel||!base)return
  const total=progress?.total??base.length
  const missing=progress?.missing||[]
  const done=standalone?total:progress?total-missing.length:0
  const online=navigator.onLine
  const complete=standalone||progress&&done===total
  const message=standalone?'封面已嵌入单文件版':!service?'当前环境不支持离线缓存':cacheError?cacheError:
    !progress?'正在准备离线资源…':complete?'全部封面已保存，可离线浏览':!online?'已离线，联网后自动继续':
    progress.busy?(progress.pass>1?'正在重试未完成的封面':'正在保存封面'):'部分封面尚未保存，将自动重试'
  const percent=total?Math.floor(done*100/total):100
  panel.innerHTML='<div class="row"><strong class="grow">离线资源</strong><span class="tag">'+(online?'在线':'离线')+'</span></div>'+
    '<div class="row"><span class="grow">公开收藏封面</span><strong>'+done+' / '+total+'　'+percent+'%</strong></div>'+
    '<progress max="100" value="'+percent+'" aria-label="封面下载进度"></progress>'+
    '<div class="row"><span role="status" class="grow">'+esc(message)+'</span>'+
    (service?'<button id="retryCache" '+(!online||progress?.busy&& !cacheError?'disabled':'')+'>'+(complete?'检查缓存':'重试下载')+'</button>':'')+'</div>'+
    (progress?.stale?'<small>其中 '+progress.stale+' 张暂时使用旧版封面。</small>':'')+
    (missing.length&&!progress.busy?'<details><summary>未完成的封面（'+missing.length+'）</summary>'+missing.map(path=>esc(base.find(g=>g.cover===path)?.name||path)).join('、')+'</details>':'')
  const btn=$('#retryCache')
  if(btn)btn.onclick=()=>{attempt=0;if(cacheError||!registration)installCache();else requestSync(true)}
}
let cacheError=''
function requestSync(force=false){
  const worker=service?.controller||registration?.active
  if(worker)worker.postMessage(force?'retry':'sync')
  else if(service&&navigator.onLine)installCache()
}
async function installCache(){
  if(!service)return
  cacheError=''
  paintOffline()
  try{
    registration=await service.register('./sw.js',{updateViaCache:'none'})
    const watch=worker=>worker?.addEventListener('statechange',()=>{
      if(worker.state==='redundant'&&!service.controller){cacheError='离线资源安装失败，请联网重试';paintOffline()}
    })
    watch(registration.installing)
    registration.onupdatefound=()=>watch(registration.installing)
    await service.ready
    requestSync()
  }catch{cacheError='无法启用离线缓存，请检查网络和浏览器存储权限';paintOffline()}
}
function reloadCover(url,updated=false){
  for(const el of all('img')){
    if(el.src!==url||!el.complete||el.naturalWidth&&!updated)continue
    el.src=url
  }
}
if(service){
  service.addEventListener('message',e=>{
    const msg=e.data
    if(msg?.kind==='ready'){requestSync();return}
    if(msg?.kind==='saved'){
      reloadCover(msg.url,msg.updated)
      if(progress&&!progress.busy&&progress.missing.length){
        clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>requestSync(),500)
      }
    }
    if(msg?.kind==='storageError'){cacheError='缓存写入失败，请检查剩余空间';paintOffline()}
    if(msg?.kind!=='progress')return
    cacheError='';progress=msg;paintOffline();clearTimeout(repeat)
    if(!msg.missing.length)attempt=0
    else if(!msg.busy&&navigator.onLine)repeat=setTimeout(()=>requestSync(),Math.min(300000,30000*2**attempt++))
  })
  service.addEventListener('controllerchange',()=>requestSync())
  window.addEventListener('online',()=>{attempt=0;paintOffline();requestSync(true)})
  window.addEventListener('offline',()=>{clearTimeout(repeat);paintOffline()})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)requestSync()})
  document.addEventListener('error',e=>{
    const el=e.target
    if(!(el instanceof HTMLImageElement)||!el.src.startsWith(new URL('covers/',location.href).href))return
    el.classList.add('unavailable')
    if(progress&&!progress.busy&&!progress.missing.length){
      clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>requestSync(),1000)
    }
  },true)
  document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement)e.target.classList.remove('unavailable')},true)
}
async function launch(){
  if(service){
    const installing=installCache()
    if(!service.controller)await Promise.race([installing,new Promise(resolve=>setTimeout(resolve,1200))])
  }
  await start()
}
launch().catch(()=>document.querySelector('main').textContent='游戏资料尚未下载，请联网刷新。本地使用请打开单文件版。')
