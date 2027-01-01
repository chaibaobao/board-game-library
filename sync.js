const liveSite=location.origin==='https://chaibaobao.github.io' && location.pathname.startsWith('/board-game-library/')
const repoAPI='https://api.github.com/repos/chaibaobao/board-game-library/contents/public-logs.json'
let shared={revision:'initial',published:null,logs:[]},publicView=false,sharedStatus='',publishing=false
const visibleLogs=()=>publicView?shared.logs:state.logs
const sameLogs=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function publicRows(rows){
  const ids=new Set()
  return rows.map(({id,game,title,date,minutes,mode,result,players})=>{
    if(!id||ids.has(id)||![id,game,title,date,mode,result].every(v=>typeof v==='string')||!modes.includes(mode)||!players.length||minutes!=null&&!Number.isFinite(minutes))throw Error('对局格式异常，请检查备份。')
    ids.add(id)
    return {id,game,title,date,minutes:minutes??null,mode,result,players:players.map(({name,rank,score})=>{
      if(typeof name!=='string'||![rank,score].every(n=>typeof n==='number'||typeof n==='string'&&Number.isFinite(Number(n))))throw Error('玩家数据异常')
      return {name,rank,score}
    })}
  })
}
function snapshot(data){
  if(typeof data.revision!=='string'||!Array.isArray(data.logs))throw Error('无法识别公开版本')
  return {revision:data.revision,published:data.published,logs:publicRows(data.logs)}
}
function setShared(data){
  shared=snapshot(data);sharedStatus=''
  try{localStorage.setItem('bgl-public-v1',JSON.stringify(shared))}catch{}
}
function initShared(){
  if(!liveSite)return
  publicView=!state.logs.length&&!state.syncRevision
  try{shared=snapshot(JSON.parse(localStorage.getItem('bgl-public-v1')))}catch{}
  refreshShared()
}
async function refreshShared(){
  const previous=shared
  try{
    const r=await fetch('public-logs.json?ts='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(12000)})
    if(!r.ok)throw Error()
    const data=snapshot(await r.json())
    if(previous!==shared)return
    if((data.published||'')>=(shared.published||''))setShared(data)
    sharedStatus=''
  }catch{sharedStatus='联网刷新失败，当前仅显示缓存。'}
  if(!modal.open&&(tab||publicView))render()
}
function switchRecords(flag){
  publicView=flag;chosenGame=chosenPlayer='';render()
}
function recordSwitch(){
  return '<div class="row panel">'+button('公开战绩','switchRecords(true)',publicView?'gold':'')+button('本机记录','switchRecords(false)',publicView?'':'gold')+
    (publicView?button('刷新','refreshShared()')+'<small>'+esc(sharedStatus)+'</small>':'')+'</div>'
}
function syncPanel(){
  if(!liveSite)return ''
  let pending=''
  try{if((state.syncRevision||'initial')===shared.revision)pending=changes(shared.logs,publicRows(state.logs))}catch{}
  return '<section class="panel"><h3>公开战绩 · GitHub</h3><p>公开 '+shared.logs.length+' 局 · 本机 '+state.logs.length+' 局<br>'+
    (shared.published?'上次发布 '+new Date(shared.published).toLocaleString():'暂无发布时间')+'</p><p>'+esc(sharedStatus||pending||'公开版本与本机不同，请先核对并恢复。')+'</p>'+
    '<div class="row">'+button('预览并发布','syncReview(false)','gold')+button('从 GitHub 恢复','syncReview(true)')+button('历史版本','showVersions()')+button('刷新','refreshShared()')+'</div><small>仅仓库管理员可发布。恢复只替换本机对局，建议先导出完整私人备份。</small></section>'
}
function changes(old,rows){
  const before=new Map(old.map(r=>[r.id,r])),after=new Set(rows.map(r=>r.id))
  return '新增 '+rows.filter(r=>!before.has(r.id)).length+' · 修改 '+rows.filter(r=>before.has(r.id)&&!sameLogs(before.get(r.id),r)).length+' · 删除 '+old.filter(r=>!after.has(r.id)).length
}
async function github(options={},ref='main'){
  const res=await fetch(repoAPI+(options.method?'':'?ref='+encodeURIComponent(ref)+'&t='+Date.now()),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000),...options})
  if(!res.ok)throw Error([409,422].includes(res.status)?'版本冲突或提交被拒，请重新预览。':[401,403].includes(res.status)?'请检查令牌有效期、仓库权限或 GitHub 请求额度。':'GitHub 请求失败 '+res.status)
  return res.json()
}
function decodeSnapshot(content){return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(content),c=>c.charCodeAt(0))))}
function encodeSnapshot(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data))
  if(bytes.length>990000)throw Error('对局文件接近 1 MB，请先分卷归档。')
  return btoa(Array.from(bytes,n=>String.fromCharCode(n)).join(''))
}
async function syncReview(restore,version){
  if(!liveSite||publishing)return
  show('<h2>正在核对 GitHub 版本…</h2>')
  const heading=modal.querySelector('h2')
  try{
    const file=await github()
    if(!modal.open||!heading.isConnected)return
    if(!file.sha||!file.content)throw Error('无法读取仓库文件。')
    setShared(decodeSnapshot(file.content))
    const remote=shared,local=publicRows(state.logs)
    let target=restore?remote.logs:local
    if(restore&&version){
      const old=await github({},version)
      if(!modal.open||!heading.isConnected)return
      target=snapshot(decodeSnapshot(old.content)).logs
    }
    if(!restore&&sameLogs(local,remote.logs)){
      state.syncRevision=remote.revision;save();show('<p>本机对局与 GitHub 一致，无需发布。</p>');return
    }
    if(!restore&&(state.syncRevision||'initial')!==remote.revision)throw Error('GitHub 有其他版本，已阻止覆盖。请先导出私人备份，再恢复公开版本并补录本机变动。')
    const payload={revision:uid(),published:new Date().toISOString(),logs:local}
    const content=restore?null:encodeSnapshot(payload)
    show('<h2>'+(restore?'恢复本机对局'+(version?' · '+version.slice(0,7):''):'发布至 GitHub')+'</h2><p>'+changes(restore?local:remote.logs,target)+'</p><p>'+
      (restore?'将替换本机全部对局。未发布的记录会丢失，请先备份。':'将公开全部游戏名称、日期、时长、计分方式、结果、玩家姓名、名次和分数。任何人都能查看，删除后仍可能保留在 Git 历史中。请确认玩家同意。')+
      '</p><details><summary>查看全部 '+target.length+' 局</summary>'+historyView(target,true)+'</details>'+
      (restore?'':'<label>GitHub 精细授权令牌<input type="password" id="publishKey" autocomplete="off" autocapitalize="off" spellcheck="false"></label><small>仅本次使用，不保存。只授权该仓库 Contents 读写。</small>')+
      '<div class="actions"><button class="gold" id="applySync">'+(restore?'确认替换本机记录':'确认公开 '+target.length+' 局')+'</button></div>')
    const key=$('#publishKey'),apply=$('#applySync')
    modal.addEventListener('close',()=>{if(key)key.value=''},{once:true})
    apply.onclick=async()=>{
      if(publishing||!sameLogs(local,publicRows(state.logs)))return alert('请重新预览')
      if(restore){
        state.logs=structuredClone(target);state.syncRevision=remote.revision;publicView=false;modal.close();save();return
      }
      const token=key.value.trim();key.value=''
      if(!token.startsWith('github_pat_'))return alert('请输入精细授权令牌')
      if(!target.length&&!confirm('确定清空全部公开对局？'))return
      publishing=true;apply.disabled=true;apply.textContent='正在发布…'
      try{
        await github({method:'PUT',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({message:'Update public match records',branch:'main',sha:file.sha,content})})
        setShared(payload)
        state.syncRevision=shared.revision;sharedStatus='';save()
        if(apply.isConnected)modal.close()
        alert('已提交至 GitHub。网站部署完成后，朋友刷新即可看到。')
      }catch(e){alert('未确认发布成功，请重新预览核对。'+e.message);if(apply.isConnected)modal.close()}
      finally{publishing=false}
    }
  }catch(e){if(heading.isConnected)show('<p>'+esc(e.message)+' 本机对局未变动。</p>')}
}
async function showVersions(){
  show('<h2>正在读取发布历史…</h2>')
  const heading=modal.querySelector('h2')
  try{
    const r=await fetch('https://api.github.com/repos/chaibaobao/board-game-library/commits?sha=main&path=public-logs.json&per_page=30',{cache:'no-store',signal:AbortSignal.timeout(15000)})
    if(!r.ok)throw Error()
    const versions=await r.json()
    if(!modal.open||!heading.isConnected)return
    show('<h2>最近发布历史</h2><p>选择版本预览。恢复仅影响本机，重新发布才会改变网站。</p><div id="versions"></div>')
    for(const item of versions){
      if(!/^[a-f0-9]{40}$/.test(item.sha))continue
      const btn=document.createElement('button')
      btn.textContent=new Date(item.commit.committer.date).toLocaleString()+' · '+item.sha.slice(0,7)
      btn.onclick=()=>syncReview(true,item.sha)
      $('#versions').append(btn)
    }
  }catch{if(heading.isConnected)heading.textContent='无法读取历史，请稍后重试'}
}
