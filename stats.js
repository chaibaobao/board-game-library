function formatDuration(value){
  const total=Math.round(Number(value))
  if(!Number.isSafeInteger(total)||total<1)return '—'
  const h=Math.floor(total/60),m=total%60
  return [h?h+' 小时':'',m?m+' 分钟':''].filter(Boolean).join(' ')
}
let chosenPlayer='',chosenGame=''
const playerNames=()=>[...new Set([state.personal?.name,...state.logs.flatMap(r=>r.players.map(x=>x.name))].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-CN'))
const pct=(w,n)=>n?Number((100*w/n).toFixed(1))+'%':'—'
const playedBy=(r,name)=>r.players.some(x=>x.name===name)
const hasTime=r=>Number(r.minutes)>0
const durationOf=rs=>rs.reduce((s,r)=>s+(hasTime(r)?Number(r.minutes):0),0)
function standings(rounds){
  const table=new Map()
  for(const r of rounds)for(const x of r.players){
    const row=table.get(x.name)||{name:x.name,wins:0,count:0,minutes:0}
    if(hasTime(r))row.minutes+=Number(r.minutes)
    row.count++
    if(r.result?r.result==='胜利':Number(x.rank)===1)row.wins++
    table.set(x.name,row)
  }
  return [...table.values()].sort((a,b)=>b.wins*a.count-a.wins*b.count||b.count-a.count||a.name.localeCompare(b.name,'zh-CN'))
}
function playerTable(rows){
  if(!rows.length)return ''
  return '<table class="scores"><thead><tr><th>玩家</th><th>胜 / 局</th><th>胜率</th><th>时长</th></tr></thead><tbody>'+
    rows.map(x=>'<tr class="'+(chosenPlayer===x.name?'highlight':'')+'"><td>'+esc(x.name)+'</td><td>'+x.wins+' / '+x.count+'</td><td>'+pct(x.wins,x.count)+'</td><td>'+formatDuration(x.minutes)+'</td></tr>').join('')+'</tbody></table>'
}
function recordLine(label,name,value,sub){
  return '<div class="honor"><small>'+label+'</small><strong>'+esc(name)+'</strong><span>'+esc(value)+'</span><small>'+esc(sub)+'</small></div>'
}
function leaders(rs){
  const vs=standings(rs.filter(r=>!r.result)),co=rs.filter(r=>r.result)
  let out=''
  if(vs.length){
    const first=vs[0],top=vs.filter(x=>x.wins*first.count===first.wins*x.count)
    if(first.wins)out+=recordLine('最高胜率',top.map(x=>x.name).join('、'),pct(first.wins,first.count),top.map(x=>(top.length>1?x.name+' ':'')+x.wins+' 胜 / '+x.count+' 局').join(' · '))
  }
  for(const low of [false,true]){
    const scores=rs.filter(r=>!r.result&&(r.mode===modes[1])===low).flatMap(r=>r.players.filter(x=>x.score!==''&&x.score!=null&&Number.isFinite(+x.score)).map(x=>({name:x.name,value:+x.score,date:r.date})))
    if(!scores.length)continue
    const best=scores.reduce((a,x)=>(low?Math.min:Math.max)(a,x.value),scores[0].value)
    const winners=scores.filter(x=>x.value===best)
    const date=winners.map(x=>x.date).sort().at(-1)
    out+=recordLine(low?'最低分获胜 · 最佳分数':'最高分纪录',[...new Set(winners.map(x=>x.name))].join('、'),best+' 分',(winners.length>1?'最近一次 · ':'')+date)
  }
  if(co.length){
    let wins=co.filter(r=>r.result==='胜利').length
    out+=recordLine('合作模式','团队胜率',pct(wins,co.length),wins+' 胜 / '+co.length+' 局')
  }
  return out?'<div class="honors">'+out+'</div>':''
}
function stats(rs){
  if(!rs.length)return ''
  const timed=rs.filter(hasTime)
  return '<div class="panel"><strong>共 '+rs.length+' 局'+(timed.length?' · 平均 '+formatDuration(durationOf(timed)/timed.length)+'（'+timed.length+' 局已计时）':'')+'</strong>'+leaders(rs)+playerTable(standings(rs))+'</div>'
}
function metric(label,value){
  return '<div><small>'+label+'</small><strong>'+value+'</strong></div>'
}
function statFilter(title,list,active,field){
  return '<select aria-label="'+title+'" onchange="'+field+'=this.value;render()"><option value="">'+title+'</option>'+list.map(([value,label])=>'<option value="'+esc(value)+'" '+(active===value?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>'
}
function statsPage(){
  const people=publicView?[...new Set(shared.logs.flatMap(r=>r.players.map(p=>p.name)))]:playerNames(),titles=new Map(visibleLogs().map(r=>[r.game,find(r.game)?.name||r.title]))
  if(!people.includes(chosenPlayer))chosenPlayer=''
  if(!titles.has(chosenGame))chosenGame=''
  const rounds=visibleLogs().filter(r=>!chosenGame||r.game===chosenGame)
  const mine=rounds.filter(r=>!chosenPlayer||playedBy(r,chosenPlayer))
  const rows=standings(mine),me=rows.find(x=>x.name===chosenPlayer)
  const filters='<div class="statFilters">'+statFilter('全部玩家',people.map(n=>[n,n]),chosenPlayer,'chosenPlayer')+statFilter('全部游戏',[...titles],chosenGame,'chosenGame')+'</div>'
  const summary='<div class="metrics">'+metric('游玩局数',mine.length)+metric('已记录时长',formatDuration(durationOf(mine)))+
    (chosenPlayer?metric('胜局',me?.wins||0)+metric('个人胜率',me?pct(me.wins,me.count):'—'):metric('玩过的游戏',new Set(mine.map(r=>r.game)).size)+metric('参与玩家',rows.length))+'</div>'
  if(!mine.length)return filters+summary+'<div class="panel"><h3>'+(visibleLogs().length?'这位玩家还没玩过这款游戏':'还没有对局记录')+'</h3><p>在收藏馆选择游戏，点击「记录对局」。填写各位玩家的名字后，就能查看每个人的胜率和单款游戏纪录。</p>'+button('返回收藏馆','tab=0;render()')+'</div>'
  const group=new Map()
  for(const r of rounds){if(!group.has(r.game))group.set(r.game,[]);group.get(r.game).push(r)}
  const cards=[...group.entries()].filter(([,rs])=>!chosenPlayer||rs.some(r=>playedBy(r,chosenPlayer))).sort((a,b)=>b[1].length-a[1].length).map(([id,rs])=>{
    const g=find(id),allRows=standings(rs),person=allRows.find(x=>x.name===chosenPlayer)
    const body=person?'<div class="personal">'+esc(person.name)+' · '+person.wins+' 胜 / '+person.count+' 局 · '+pct(person.wins,person.count)+(person.minutes?' · '+formatDuration(person.minutes):'')+'</div>':''
    return '<article class="panel gameStats"><div class="row">'+(g?'<div class="miniArt">'+art(g,true)+'</div>':'')+'<strong class="grow">'+esc(titles.get(id))+'</strong><small>共 '+rs.length+' 局</small></div>'+body+leaders(rs)+'<details><summary>查看全部玩家 · '+allRows.length+' 人</summary>'+playerTable(allRows)+'</details></article>'
  }).join('')
  return filters+summary+(!chosenPlayer?'<details class="panel" open><summary>玩家统计</summary>'+playerTable(rows)+'</details>':'')+
    '<h3>单款游戏纪录</h3><small>纪录比较该游戏的全部玩家。并列第一计胜，合作局只计团队胜率和个人战绩。</small>'+cards
}
