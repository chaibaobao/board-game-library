const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],modal=$('dialog'),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const paths={search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',filter:'M3 7h5m4 0h9M3 17h11m4 0h3M8 4v6h4V4zM14 14v6h4v-6z',dice:'M3 3h18v18H3zM7 7h1m8 0h1m-5 5h.5M7 17h1m8 0h1',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',flow:'M7 3h10v18H7zM3 6v12M21 6v12',people:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20q0-6 7-6t7 6M17 5q5 4 0 7M18 15q4 1 4 5',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',star:'M12 2l3 7 7 .5-5.5 5 1.5 7-6-4-6 4 1.5-7-5.5-5L9 9z'}
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
all('i').forEach(e=>e.innerHTML=icon(e.dataset.i))
let db,state,base,games,list=[],pos=0,tab=0,grid=false
const labels=['收藏馆','对局记录','数据统计','管理'],levels=['轻度','中度','重度'],types=['德式','美式','身份推理','轻松聚会'],modes=['高分获胜','低分获胜','手动排名','合作胜负'],uid=()=>crypto.randomUUID(),json=x=>JSON.stringify(x,null,2)
const options=(a,v)=>a.map(x=>'<option '+(x==v?'selected':'')+'>'+esc(x)+'</option>').join('')
const button=(s,act,c='')=>'<button type="button" class="'+c+'" onclick="'+act+'">'+s+'</button>'
const level=g=>g.weight?levels[g.weight<2?0:g.weight<3.5?1:2]:g.level||'未填写'
function bestRange(value){
const counts=new Set()
for(const token of String(value??'').split(/[,，、]/)){
const match=token.trim().match(/^([1-9][0-9]?)(?: *[-–—~至] *([1-9][0-9]?))?$/)
if(!match)return null
const first=Number(match[1]),last=Number(match[2]||first)
if(first>last)return null
for(let n=first;n<=last;n++)counts.add(n)
}
const sorted=[...counts].sort((a,b)=>a-b),labels=[]
for(let i=0;i<sorted.length;i++){
let first=sorted[i]
while(sorted[i+1]===sorted[i]+1)i++
labels.push(first===sorted[i]?first:first+'–'+sorted[i])
}
return {min:sorted[0],max:sorted.at(-1),label:labels.join('、'),counts}
}
function fitsBest(g,n){
let best=bestRange(g.best)
return !!best&&(n===13?best.max>=13:best.counts.has(n))
}
const plays=g=>state.logs.filter(r=>r.game===g.id)
const img=g=>state.images[g.cover]||window.embedded?.[g.cover]||g.cover
const art=(g,lazy=false)=>img(g)?'<img '+(lazy?'loading="lazy" ':'')+'draggable="false" alt="'+esc(g.name)+'" src="'+esc(img(g))+'">':'<span>'+esc(g.name)+'</span>'
const current=()=>list[pos]
const legacyDefaults={"g1":{"weight":1.78},"g3":{"best":3,"weight":3.07},"g4":{"weight":4},"g5":{"weight":4.23},"g6":{"best":3,"weight":3.87},"g7":{"weight":2},"g8":{"minutes":"10–20"},"g9":{"best":7},"g10":{"weight":1.96},"g11":{"weight":1.73},"g12":{"best":4,"weight":2.89},"g13":{"weight":3.79},"g16":{"best":5,"weight":1.72},"g17":{"best":6,"weight":1.83},"g19":{"minutes":"30","weight":1.5},"g20":{"best":6},"g21":{"best":6,"weight":1.16},"g23":{"weight":1.73},"g24":{"best":5},"g25":{"minutes":"30"},"g26":{"weight":2.15},"g27":{"weight":1.95},"g29":{"weight":1.3},"g32":{"minutes":"60","weight":2.46},"g33":{"minutes":"20"},"g35":{"best":6,"weight":1.26},"g37":{"best":6,"weight":1.12},"g38":{"minutes":"15","weight":1},"g39":{"weight":2.1}}
function migrateCategory(g){
const original=base.find(x=>x.id===g.id)
if(g.type==='毛线'||g.type==='其他')g.type=original?.type||'轻松聚会'
if(g.id==='g3'&&g.type==='美式'&&g.categoryVersion!==2)g.type='德式'
if(original&&g.name===original.name+'（豪华版）')g.name=original.name
if(original&&g.bggId===original.bggId&&(!('bggRank' in g)||(original.rankSource&&!g.rankSource&&g.bggRank==null))){g.bggRank=original.bggRank;g.rankDate=original.rankDate;g.rankSource=original.rankSource}
g.categoryVersion=2
if(!g.dataRevision&&original?.bggId===g.bggId&&original&&g.source!=='手动录入'){
for(const [key,val] of Object.entries(legacyDefaults[g.id]||{})){
if(String(g[key])===String(val))g[key]=original[key]
}
if(['min','max','best','weight','minutes'].every(k=>String(g[k])===String(original[k]))){
g.source=original.source;g.bestSource=original.bestSource
}
g.dataRevision=7
}
}
function save(){let t=db.transaction('data','readwrite');t.objectStore('data').put(state,'library');t.onabort=()=>alert('保存失败，请检查浏览器存储空间并导出备份。');render()}
async function start(){
base=window.initial||await (await fetch('games.json',{cache:'no-cache'})).json()
let req=indexedDB.open('chaiball-library-v1',1)
req.onupgradeneeded=()=>req.result.createObjectStore('data')
req.onerror=()=>alert('请允许浏览器使用本地存储')
req.onsuccess=()=>{db=req.result;let read=db.transaction('data').objectStore('data').get('library')
read.onsuccess=()=>{state=read.result||{edits:{},deleted:[],images:{},logs:[]};Object.values(state.edits).forEach(migrateCategory);render()}}
}
$('#filters').innerHTML=[['全部分类',...types],['全部人数',1,2,3,4,5,6,7,8,9,10,11,12,'13+'],['全部重度',...levels,'未填写'],['全部状态','已玩','未玩'],['收藏顺序','重度从低到高','重度从高到低','游玩最多']].map(a=>'<select aria-label="'+a[0]+'">'+options(a)+'</select>').join('')+'<label><input type="checkbox"> 仅最佳人数</label>'+button('重置','reset()')
function reset(){all('#filters select').forEach(x=>x.selectedIndex=0);$('#filters input').checked=false;$('#q').value='';pos=0;render()}
$('#filter').onclick=()=>{$('#filters').hidden=!$('#filters').hidden;$('#filter').classList.toggle('active',!$('#filters').hidden)}
$('#q').oninput=$('#filters').onchange=()=>{pos=0;render()}
$('#flow').onclick=()=>{grid=false;render()};$('#grid').onclick=()=>{grid=true;render()}
$('#dice').title='随机选一款';$('#dice').onclick=()=>{if(list.length){grid=false;move(list.length===1?0:1+Math.floor(Math.random()*(list.length-1)))}}
function render(){
games=[...new Map([...base,...Object.values(state.edits)].map(g=>[g.id,g])).values()].filter(g=>!state.deleted.includes(g.id))
$('nav').innerHTML=labels.map((l,i)=>button(l,'tab='+i+';render()',tab===i?'active':'')).join('')
$('#shelf').hidden=!!tab;$('#page').hidden=!tab
if(tab){$('#page').innerHTML='<h2>'+labels[tab]+'</h2>'+[null,()=>historyView(state.logs),statsPage,manage][tab]();if(tab===3){paintOffline();if(service&&!progress?.busy)requestSync()};return}
let [t,n,l,p,o]=all('#filters select').map(x=>x.selectedIndex),best=$('#filters input').checked
list=games.filter(g=>(g.name+' '+g.en).toLowerCase().includes($('#q').value.trim().toLowerCase())&&(!t||g.type===types[t-1])&&(!l||level(g)===([...levels,'未填写'])[l-1])&&(best?(n?fitsBest(g,n):!!bestRange(g.best)):(!n||g.max>=n&&(n===13||g.min<=n)))&&(!p||!!plays(g).length===(p===1)))
if(o)list.sort((a,b)=>o===3?plays(b).length-plays(a).length:!a.weight-!b.weight||(a.weight-b.weight)*(o===1?1:-1))
$('#count').textContent=list.length+' 款桌游';$('#flow').classList.toggle('active',!grid);$('#grid').classList.toggle('active',grid)
if(pos>=list.length)pos=0
if(!list.length){$('#result').innerHTML='<div class="actions">没有匹配的桌游'+button('清空筛选','reset()')+'</div>';return}
if(grid){$('#result').innerHTML='<div class="tiles">'+list.map((g,i)=>'<div><div class="tileArt">'+button(art(g,true),'pos='+i+';detail(current())','cover')+'</div>'+esc(g.name)+'</div>').join('')+'</div>';return}
$('#result').innerHTML='<div id="stage">'+button('‹','move(-1)','arrow')+button('›','move(1)','arrow next')+'</div><div class="info"></div>'
let stage=$('#stage'),x,y,block=false
stage.onpointerdown=e=>{if(e.target.closest('.arrow'))return;x=e.clientX;y=e.clientY;e.target.setPointerCapture(e.pointerId)}
stage.onpointerup=e=>{if(x==null)return;let d=x-e.clientX;if(Math.abs(d)>35&&Math.abs(d)>Math.abs(y-e.clientY)){block=true;move(Math.sign(d));setTimeout(()=>block=false,300)}x=null}
stage.onpointercancel=()=>x=null
stage.addEventListener('click',e=>{if(block)e.stopPropagation()},true)
move(0)}

function arrange(){
let items=all('#stage .cover')
if(!items.length)return
let center
for(let el of items){
let im=el.querySelector('img'),r=im?.naturalHeight?im.naturalWidth/im.naturalHeight:.75
let w=Math.min(1.56,1.33*r,Math.sqrt(1.5*r))
el.style.setProperty('--width',w)
el.style.aspectRatio=String(r)
if(el.dataset.d==='0')center=w
}
for(let el of items){
let d=Number(el.dataset.d),a=Math.abs(d),w=Number(el.style.getPropertyValue('--width'))
let x=Math.sign(d)*(center/2+[0,.355,.88,1.31,1.75][a]+(w-1)*[0,.22,.18,.13,.1][a])
el.style.setProperty('--x','calc(var(--box) * '+x+')')
}}
function move(k){
if(grid)return render()
let n=list.length;if(!n)return;pos=(pos+k+n)%n
let stage=$('#stage'),keep=[]
for(let d=-Math.min(4,Math.floor((n-1)/2));d<=Math.min(4,Math.floor(n/2));d++){
let j=(pos+d+n)%n,g=list[j],el=$('#slot'+j),a=Math.abs(d),sg=Math.sign(d)
if(!el){el=document.createElement('button');el.className='cover';el.id='slot'+j;el.innerHTML=art(g);stage.append(el)}
el.dataset.d=d;let image=el.querySelector('img');if(image)image.onload=arrange;keep.push(el);el.onclick=()=>d?move(d):detail(g);el.tabIndex=a>3?-1:0
el.style.cssText='--s:'+ [1,.86,.74,.63,.52][a]+';--r:'+(-sg*[0,35,43,49,55][a])+'deg;--l:'+ [1,.81,.58,.4,.2][a]+';z-index:'+(8-a)+';opacity:'+(a===4?0:1)+';pointer-events:'+(a===4?'none':'auto')
}
all('#stage .cover').forEach(e=>{if(!keep.includes(e))e.remove()});arrange()
$('.info').innerHTML='<div class="idx">'+String(pos+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')+'</div>'+profile(current())+'<div class="actions">'+button('查看详情 · '+plays(current()).length+' 局','detail(current())')+button('＋ 记录对局','record(current())','gold')+'</div>'
}
document.onkeydown=e=>{if(!tab&&!grid&&!modal.open&&!e.target.matches('input,select')&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)}
function profile(g){
let pair=bestRange(g.best),difficulty=levels.indexOf(level(g))
let meta=['<span class="tag">'+esc(g.type)+'</span>']
function add(k,s){meta.push('<span><i>'+icon(k)+'</i>'+esc(s)+'</span>')}
if(g.min)add('people',g.min+(g.min==g.max?'':'–'+g.max)+' 人')
if(pair)add('star','最佳 '+pair.label+' 人')
if(g.minutes)add('time',g.minutes+' 分钟')
if(difficulty>=0)meta.push('<span style="color:'+['#91d5ae','#efbd68','#f28f81'][difficulty]+'">● '+levels[difficulty]+' '+(g.weight?Number(g.weight).toFixed(2):'')+'</span>')
if(g.bggRank)meta.push('<span class="rankBadge" title="'+esc(g.rankDate||g.rankSource||'手动录入')+'">BGG #'+Number(g.bggRank).toLocaleString('en-US')+'</span>')
return '<h1>'+esc(g.name)+'</h1><div class="english">'+esc(g.en)+'</div><div class="meta">'+meta.join('')+'</div><p>'+esc(g.intro)+'</p>'}
function show(s){modal.innerHTML=button('×','modal.close()','close')+s;modal.showModal();modal.scrollTop=0}
function find(id){return games.find(g=>g.id===id)}
function ref(g){return 'find(&quot;'+g.id+'&quot;)'}
function detail(g){show('<div style="text-align:center"><div class="cover" style="width:fit-content;max-width:100%;margin:auto">'+art(g)+'</div>'+profile(g)+'<small>资料来源 · '+esc(g.source)+(g.best?'　最佳人数 · '+(g.source==='手动录入'?'手动录入':esc(g.bestSource||'BGG 2022')):'')+(g.bggRank?'　综合排名 · '+esc(g.rankDate||g.rankSource||'手动录入'):'')+'</small><div class="actions">'+button('编辑资料','edit('+ref(g)+')')+button('＋ 记录对局','record('+ref(g)+')','gold')+'</div></div>'+stats(plays(g))+'<h3>历史对局</h3>'+historyView(plays(g)))}
function historyView(rs){return [...rs].sort((a,b)=>b.date.localeCompare(a.date)).map(r=>'<div class="panel"><div class="row"><strong class="grow">'+esc(find(r.game)?.name||r.title)+'</strong>'+esc(r.date)+(hasTime(r)?' · '+formatDuration(r.minutes):'')+' '+esc(r.result)+'</div>'+[...r.players].sort((a,b)=>a.rank-b.rank).map(x=>'<div class="row"><span class="tag">'+(x.rank?'第 '+x.rank+' 名':'合作')+'</span><span class="grow">'+esc(x.name)+'</span>'+(x.score!==''?x.score+' 分':'')+'</div>').join('')+'<div class="row">'+button('编辑','editLog('+state.logs.indexOf(r)+')')+button('删除','removeLog('+state.logs.indexOf(r)+')','red')+'</div></div>').join('')||'<p>还没有对局。请在收藏馆选择游戏，记录第一局。</p>'}
function editLog(i){let r=state.logs[i];record(find(r.game)||{name:r.title,id:r.game},r)}
function removeLog(i){if(confirm('删除这场对局？')){state.logs.splice(i,1);modal.close();save()}}
function field(k,title,v='',attr=''){return '<label>'+title+'<input name="'+k+'" value="'+esc(v)+'" '+attr+'></label>'}
function pick(k,title,a,v){return '<label>'+title+'<select name="'+k+'">'+options(a,v)+'</select></label>'}
function record(g,r={}){
let now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset())
show('<h2>'+esc(g.name)+' · 记录对局</h2><form class="matchForm"><div class="fields matchTime">'+field('date','日期',r.date||now.toISOString().slice(0,10),'type=date required')+'<label>实际时长（分钟）<span class="minuteBox"><input name="minutes" id="actualMinutes" type="number" inputmode="numeric" min="1" step="1" placeholder="选填" value="'+esc(r.minutes)+'" aria-describedby="converted"><output id="converted" for="actualMinutes" aria-live="polite"></output></span></label></div><div class="fields scoring">'+pick('mode','计分方式',modes,r.mode||g.mode)+pick('result','团队结果',['胜利','失败'],r.result)+'</div><div id="quick"></div><div class="playerLabels"><span>玩家姓名</span><span>分数</span><span>名次</span></div><div id="players"></div><datalist id="names">'+options(playerNames())+'</datalist>'+button('＋ 添加玩家','addPlayer()')+'<div class="actions"><button class="gold">保存对局</button></div></form>')
let f=$('form'),m=f.elements.mode
const minutes=f.elements.minutes
minutes.oninput=()=>{$('#converted').textContent=minutes.validity.valid&&minutes.value?formatDuration(minutes.value):''}
minutes.oninput()
m.onchange=()=>{f.elements.result.parentNode.hidden=m.value!==modes[3];all('.player').forEach(el=>{let [a,b,c]=el.querySelectorAll('input');b.required=m.selectedIndex<2;c.required=m.selectedIndex===2;c.disabled=m.selectedIndex!==2;c.placeholder=c.disabled?'自动':'名次'})}
;(r.players||[{name:state.personal?.name||chosenPlayer}]).forEach(addPlayer);m.onchange()
f.onsubmit=e=>{e.preventDefault()
let players=all('.player').map(el=>{let [a,b,c]=el.querySelectorAll('input');return {name:a.value.trim(),score:b.value,rank:c.value}})
if(!players.length||players.some(x=>!x.name)||new Set(players.map(x=>x.name)).size!==players.length)return alert('请填写玩家姓名，姓名不能重复')
for(let x of players){if(m.selectedIndex<2)x.rank=1+players.filter(y=>(y.score-x.score)*(m.selectedIndex?-1:1)>0).length
if(m.selectedIndex===3)x.rank=''
if(+x.rank>players.length)return alert('名次超出人数')}
let obj={id:r.id||uid(),game:g.id,title:g.name,date:f.elements.date.value,minutes:f.elements.minutes.value?+f.elements.minutes.value:null,mode:m.value,result:m.selectedIndex===3?f.elements.result.value:'',players}
if(r.id)Object.assign(r,obj);else state.logs.unshift(obj)
modal.close();save();if(!tab)detail(g)}
}
function addPlayer(x={}){$('#players').insertAdjacentHTML('beforeend','<div class="player"><input required list="names" placeholder="玩家" value="'+esc(x.name)+'"><input type=number step=any placeholder="分数" value="'+esc(x.score)+'"><input type=number min=1 value="'+esc(x.rank)+'">'+button('×','this.parentElement.remove();quickPlayers()')+'</div>');$('form').elements.mode.onchange();quickPlayers()}


function personalPanel(){
 const name=state.personal?.name
 return '<section class="panel row identity"><span class="monogram">'+esc(name?Array.from(name)[0]:'♙')+'</span><div class="grow"><small>我的主资料</small><div>'+esc(name||'设置默认玩家')+'</div></div>'+button(name?'编辑资料':'设置资料','editPersonal()')+'</section>'
}
function editPersonal(){
 const names=playerNames()
 show('<h2>我的主资料</h2><p>新对局会把你放在第一行。沿用之前的昵称，就能接着统计原有战绩。</p><form>'+field('nickname','玩家昵称',state.personal?.name,'required maxlength=60 placeholder="输入昵称或点选下方玩家"')+'<div id="known" class="chips"></div><div class="actions">'+(state.personal?button('取消默认','clearPersonal()'):'')+'<button class="gold">保存主资料</button></div></form>')
 const input=$('form').elements.nickname
 for(const name of names)chip($('#known'),name,()=>{input.value=name})
 $('form').onsubmit=e=>{
   e.preventDefault()
   const name=input.value.trim()
   if(!name)return alert('请填写玩家昵称')
   state.personal={name};chosenPlayer=name;chosenGame=''
   modal.close();save()
 }
}
function clearPersonal(){state.personal=null;chosenPlayer='';modal.close();save()}
function chip(parent,name,click){
 const btn=document.createElement('button')
 btn.type='button';btn.textContent=name;btn.onclick=click;parent.append(btn)
}
function quickPlayers(){
 const box=$('#quick')
 if(!box)return
 const inputs=all('.player input:first-child'),used=new Set(inputs.map(el=>el.value.trim()))
 const known=[...new Set([state.personal?.name,...state.logs.flatMap(r=>r.players.map(x=>x.name))])].filter(name=>name&&!used.has(name))
 box.innerHTML=known.length?'<small>点选加入</small><div class="chips"></div>':''
 for(const name of known)chip(box.lastElementChild,name,()=>{
   const blank=inputs.find(el=>!el.value.trim())
   if(blank)blank.value=name
   else addPlayer({name})
   quickPlayers()
 })
 $('#players').oninput=e=>{if(e.target.hasAttribute('list'))quickPlayers()}
}
