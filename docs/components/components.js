const $ = (s, root=document) => root.querySelector(s)
const all = (s, root=document) => [...root.querySelectorAll(s)]
const icons = {
 right:'M4 12h16m-7-7 7 7-7 7',
 play:'M7 5Q7 3 9 4L21 11Q22 12 21 13L9 20Q7 21 7 19Z', pause:'M7 5v14m10-14v14',
 volume:'M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12', muted:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5',
 moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',arrow:'M6 18 18 6M7 6h11v11',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6', close:'M6 6l12 12M6 18 18 6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 compact:'M3 4h18M3 9h18M3 14h18M3 19h18',list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
 copy:'M10 9h9q2 0 2 2v8q0 2-2 2h-9q-2 0-2-2v-8q0-2 2-2ZM15 5q0-2-2-2H5Q3 3 3 5v9q0 2 2 2',
 sliders:'M3 6h4m5 0h9M3 18h10m5 0h3M12 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 download:'M12 3v12m-5-5 5 5 5-5M3 16v3q0 2 2 2h14q2 0 2-2v-3',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
 error:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9l6 6m0-6-6 6',
 warning:'M10 4q2-3 4 0l8 14q1 2-2 2H4q-3 0-2-2ZM12 9v4m0 3v.2',
 Delight:'M15 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M19 16h.2M7 13l1-1',
 Communication:'M4 17q2-3 2-7a6 6 0 1 1 12 0q0 4 2 7ZM10 20q2 3 4 0',
 Navigation:'M3 10 21 3l-7 18-3-8Z',Controls:'M9 6h6a6 6 0 0 1 0 12H9A6 6 0 0 1 9 6ZM18 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 Interaction:'M6 6l14 6-6 2-2 6ZM3 10l-1 1m8-8 1-1M3 3 2 2'
}
icons.Feedback=icons.check
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${key==='play'?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}" style="stroke-width:var(--icon-stroke)"/></svg>`
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const catalog = briefs.map(([group,id,ms,desc,tags])=>({
 group,id,ms:+ms,desc,tags,name:id.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')
}))
const byId = id => catalog.find(s=>s.id===id)
const cards=$('#cards'), editor=$('#editor'), query=$('#query'), category=$('#category')
const modes=['grid','compact','list']
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let active=null, frame, muted=false, activated=false, sound=byId('bubble'), overrides={}
const isDark=()=>document.documentElement.dataset.theme==='dark'
function bird(pose){
 const art=pose==='happy'?new Image():artwork[pose].content.firstElementChild.cloneNode(true)
 art.classList.add('bird')
 art.setAttribute('aria-hidden','true')
 if(pose==='happy'){art.alt='';art.src='../foundations/brand/happy'+(isDark()?'-dark':'')+'.svg'}
 else all('[id]',art).forEach(el=>el.id+='-'+(++part))
 return art
}
let part=0
function theme(dark){
 document.body.classList.add('switching')
 document.documentElement.dataset.theme=dark?'dark':'light'
 if($('#dark'))$('#dark').checked=dark
 all('.theme').forEach(b=>b.setAttribute('aria-pressed',dark))
 all('img.brand').forEach(el=>el.src='../foundations/brand/'+(dark?'inverted':'wordmark')+'.svg')
 all('img.bird').forEach(el=>el.replaceWith(bird('happy')))
 document.body.getBoundingClientRect() // Finish the theme swap before restoring hover transitions.
 document.body.classList.remove('switching')
}
theme(matchMedia('(prefers-color-scheme: dark)').matches)
all('.theme').forEach(b=>b.onclick=()=>theme(!isDark()))
function range(parent,key,label,min,max,step,value,unit){
 const box=document.createElement('div')
 box.className='range'
 box.innerHTML=`<div class="between"><label for="${key}">${label}</label><output for="${key}"></output></div>
 <input id="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}">`
 $(parent).append(box)
 const input=$('input',box)
 input.oninput=()=>{
  updateRange(input)
  if(key==='monitorGain'){syncMute();return}
  if(active===editor)stop()
  overrides[key]=input.valueAsNumber
  renderEdit()
 }
 if(key!=='monitorGain')input.onchange=audition
 updateRange(input)
}
function updateRange(input){
 const value=input.value+input.dataset.unit
 input.previousElementSibling.lastElementChild.textContent=value
 input.setAttribute('aria-valuetext',value)
 input.style.setProperty('--level',100*(input.value-input.min)/(input.max-input.min)+'%')
}
range('#monitor','monitorGain','Preview volume',0,100,1,40,'%')
range('#basic','volume','Sound volume',0,1,.01,.7,'')
range('#basic','pitch','Pitch',.5,2,.05,1,'×')
range('#basic','duration','Duration',40,1000,5,150,' ms')
for(const [key,value] of Object.entries({attack:5,decay:30,sustain:.6,release:40})){
 const gain=key==='sustain'
 range('#envelope',key,key[0].toUpperCase()+key.slice(1),0,gain?1:1000,gain ? .01 : 1,value,gain?'':' ms')
}
$('#shape').onchange=e=>{
 if(e.target.value)overrides.waveform=e.target.value
 else delete overrides.waveform
 if(active===editor)stop()
 renderEdit()
 audition()
}
function audition(){
 if(activated&&!silent())play(editor,true)
}
function snippet(s,options={}){
 const extra=Object.entries(options).map(([k,v])=>k+': '+JSON.stringify(v))
 return `await pipiu.play("${s.id}"${extra.length?', {\n  '+extra.join(',\n  ')+'\n}':''})`
}
function renderEdit(){
 if(active!==editor)state(editor,'ready')
 $('#snippet').textContent=snippet(sound,overrides)
 $('#time').textContent=(overrides.duration??sound.ms)+' ms'
 $('.result',editor).replaceChildren()
 if(!$('.download',editor).hasAttribute('aria-busy'))$('.export',editor).replaceChildren()
 peaks(editor,sound)
}
function customize(s){
 stop()
 sound=s
 overrides={}
 editor.dataset.id=s.id
 $('#editTitle').textContent='Customize '+s.name
 all('#settings input').forEach(input=>{
  input.value=input.id==='duration'?s.ms:input.defaultValue
  updateRange(input)
 })
 $('#shape').value=''
 renderEdit()
}
$('#reset').onclick=()=>customize(sound)
// Illustrative silhouettes only. Keep each cue recognizable at every review width.
function peaks(node,s){
 const wave=$('.wave',node)
 const seed=catalog.indexOf(s)+1
 const centers={bubble:[.2,.38],success:[.16,.55],notification:[.16]}[s.id]||[.12+seed%5*.04,.44+seed%7*.05]
 wave.innerHTML=Array.from({length:42},(_,i)=>{
  const x=i/41
  const shape=centers.reduce((sum,c)=>sum+Math.exp(-Math.abs((x-c)*(x<c?14:4+seed%6))),0)
  const height=Math.min(100,7+shape*(56+36*Math.sin(i*seed*1.7)**2))
  return '<i style="height:'+height+'%"></i>'
 }).join('')
}
function card(s){
 const el=document.createElement('article')
 el.className='card'
 el.dataset.id=s.id
 el.setAttribute('aria-labelledby','title-'+s.id)
 el.innerHTML=`<div class="identity"><span class="tile">${icon(s.group)}</span>
  <div class="info"><div class="between"><h3 id="title-${s.id}">${s.name}</h3><span class="duration meta">${s.ms} ms</span></div>
  <small>${s.group}</small></div></div>
  <div><div class="transport"><button class="primary play"></button><div class="wave" aria-hidden="true"></div></div>
  <div class="between"><span class="tags">${s.tags.replace(', ',' · ')}</span><span class="status"></span></div></div>
  <div class="actions"><button class="edit" aria-label="Customize ${s.name}">${icon('sliders')}Customize</button>
   <span class="tip"><button class="icon copy" aria-label="Copy ${s.name} code">${icon('copy')}</button><span role="tooltip">Copy code</span></span>
   <span class="tip"><button class="icon download" aria-label="Download ${s.name} WAV">${icon('download')}</button><span role="tooltip">Download WAV</span></span>
  </div><div class="result" role="status"></div><div class="result export" role="status"></div>`
 const description=document.createElement('p')
 description.textContent=s.desc+'.'
 $('.info',el).append(description)
 $('.edit',el).onclick=()=>openEditor(s)
 if($('#showTags'))$('.tags',el).hidden=!$('#showTags').checked
 peaks(el,s)
 state(el,'ready')
 return el
}
for(const group of ['',...new Set(catalog.map(s=>s.group))]){
 const label=(group||'All categories')+' ('+catalog.filter(s=>!group||s.group===group).length+')'
 category.add(new Option(label,group))
 $('#chips').insertAdjacentHTML('beforeend',`<label class="choice"><input type="radio" class="sr" name="category" value="${group}"><span>${label}</span></label>`)
}
const more=$('#more')
let expanded=!more
function filter(){
 if(active&&active!==editor)stop()
 const term=query.value.trim().toLowerCase()
 const matches=catalog.filter(s=>(!category.value||s.group===category.value)&&[s.id,s.name,s.desc,s.tags].join(' ').toLowerCase().includes(term))
 const preview=!term&&!category.value&&!expanded
 const shown=preview?['bubble','success','notification'].map(byId):matches
 cards.replaceChildren(...shown.map(card))
 if(more){
  more.hidden=!!term||!!category.value
  more.textContent=expanded?'Show featured only':'Show all 24 ↓'
 }
 $('#empty').hidden=matches.length>0
 $('#clear').hidden=!query.value
 $('#count').textContent=preview?'3 of 24 sounds':matches.length+' sound'+(matches.length===1?'':'s')
 all('#chips input').forEach(el=>el.checked=el.value===category.value)
}
$('#chips').onchange=e=>{category.value=e.target.value;expanded=true;filter()}
category.onchange=query.oninput=()=>{expanded=true;filter()}
$('#clear').onclick=()=>{query.value='';query.focus();filter()}
if(more)more.onclick=()=>{expanded=!expanded;filter()}
$('#resetFilters').onclick=()=>{category.value=query.value='';expanded=true;query.focus();filter()}

function silent(){return muted||$('#monitorGain').valueAsNumber===0}
function progress(node,fraction){
 const wave=$('.wave',node)
 wave.style.setProperty('--progress',fraction*100+'%')
 all('i',wave).forEach((bar,i)=>bar.classList.toggle('past',i<42*fraction))
}
function stop(status='ready'){
 cancelAnimationFrame(frame)
 if(active)state(active,status)
 active=null
}
function play(node,restart=false){
 if(silent())return state(node,'ready')
 if($('#blocked').checked){stop();activated=false;return state(node,'blocked')}
 if(active===node&&!restart&&node.dataset.state==='playing'){
  cancelAnimationFrame(frame)
  state(node,'paused')
  return
 }
 const resume=active===node&&!restart&&node.dataset.state==='paused'
 if(!resume)stop()
 active=node
 activated=true
 const ms=node===editor?overrides.duration??sound.ms:byId(node.dataset.id).ms
 if(!resume)node.lengthMs=(node.closest('[data-restart]')||$('#actual').checked)?ms:3000
 const start=performance.now()-node.elapsed
 state(node,'playing')
 function tick(){
  node.elapsed=performance.now()-start
  if(node.elapsed>=node.lengthMs)return stop('ended')
  if(!motion.matches)progress(node,node.elapsed/node.lengthMs)
  frame=requestAnimationFrame(tick)
 }
 tick()
}
motion.onchange=()=>{if(active)progress(active,motion.matches?0:active.elapsed/active.lengthMs)}
function syncMute(){
 if(silent())stop()
 all('.mute').forEach(b=>{
  b.innerHTML=icon(muted?'muted':'volume')
  b.setAttribute('aria-pressed',muted)
 })
 for(const node of [editor,...cards.children,...all('#pads button')])if(node!==active)state(node,'ready')
}
all('.mute').forEach(b=>b.onclick=()=>{muted=!muted;syncMute()})
$('#replay').onclick=()=>play(editor,true)
$('#blocked').onchange=()=>{stop();activated=false;syncMute()}
function message(result,key,text){
 result.innerHTML='<div class="notice">'+icon(key)+'<span></span></div>'
 $('span',result).textContent=text
}
async function copy(node,button){
 button.setAttribute('aria-disabled','true')
 button.setAttribute('aria-busy','true')
 const result=$('.result',node)
 const source=$('pre:not([hidden])',node)
 const text=node.matches('.card')?snippet(byId(node.dataset.id)):source.textContent
 const stale=()=>!node.matches('.card')&&(source.hidden||text!==source.textContent)
 try{
  if($('#denied').checked)throw Error()
  await navigator.clipboard.writeText(text)
  if(stale())return
  message(result,'check',node.id==='install'?'Command copied':'Code copied')
  $('.notice',result).classList.add('toast')
 }catch{
  if(stale())return
  message(result,'error','Clipboard unavailable. Select the text below and copy manually.')
  const pre=document.createElement('pre')
  pre.tabIndex=0
  pre.setAttribute('aria-label','Manual copy')
  pre.textContent=text
  result.append(pre)
 }finally{
  button.removeAttribute('aria-busy')
  button.removeAttribute('aria-disabled')
 }
}
function download(node,button){
 const result=$('.export',node)
 const snapshot=$('#snippet').textContent
 const failed=$('#fail').checked
 const selected=byId(node.dataset.id)
 const ms=node===editor?overrides.duration??selected.ms:selected.ms
 button.setAttribute('aria-busy','true')
 button.setAttribute('aria-disabled','true')
 result.textContent='Preparing '+selected.name+' WAV…'
 setTimeout(()=>{
  button.removeAttribute('aria-busy')
  button.removeAttribute('aria-disabled')
  if(node===editor&&snapshot!==$('#snippet').textContent)return result.replaceChildren()
  if(failed)message(result,'error','Export failed. Turn off “Fail WAV export” and retry Download WAV.')
  else message(result,'check',selected.name+' WAV ready · '+ms+' ms (simulated)')
 },900)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button||button.getAttribute('aria-disabled')==='true')return
 const node=button.closest('.card,.panel')
 button.closest('.tip')?.classList.add('dismissed')
 if(button.matches('.play'))play(node,!!button.closest('[data-restart]'))
 if(button.matches('.copy'))copy(node,button)
 if(button.matches('.download'))download(node,button)
})
function dismiss(details){
 details.open=false
 $('summary',details).focus()
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 all('.tip:is(:hover,:focus-within)').forEach(t=>t.classList.add('dismissed'))
 const details=e.target.closest('#dropdown,#mobile')
 if(details?.open)dismiss(details)
})
for(const type of ['pointerover','focusin']){
 document.addEventListener(type,e=>{
  const tip=e.target.closest('.tip')
  if(tip&&!tip.contains(e.relatedTarget)){
   tip.classList.remove('dismissed')
   const label=$('[role=tooltip]',tip)
   label.style.translate='none'
   const {left,right}=label.getBoundingClientRect()
   label.style.translate=(Math.max(0,-left)+Math.min(0,innerWidth-right))+'px'
  }
 })
}
const examples=[
 `import { pipiu } from "pipiu"

button.addEventListener("click", async () => {
  await pipiu.play("bubble", { volume: 0.35, pitch: 1.2, duration: 150 })
})`,
 `import { pipiu, type SoundId } from "pipiu"

const cue: SoundId = "success"
button.addEventListener("click", () => pipiu.play(cue))`,
 `import { useSound } from "@pipiu/react"

function SendButton() {
  const play = useSound("send")
  return <button onClick={() => play()}>Send</button>
}`
]
const tabs=all('[role=tab]')
function tabSelect(index){
 tabs.forEach((tab,i)=>{
  tab.tabIndex=i===index?0:-1
  tab.setAttribute('aria-selected',i===index)
  $('#code'+i).hidden=i!==index
 })
 $('#install pre').textContent='pnpm add pipiu'+(index===2?' @pipiu/react':'')
 all('#developer .result').forEach(el=>el.replaceChildren())
}
tabs.forEach((tab,i)=>{
 tab.id='tab'+i
 tab.setAttribute('aria-controls','code'+i)
 const panel=document.createElement('pre')
 panel.setAttribute('role','tabpanel')
 panel.id='code'+i
 panel.setAttribute('aria-labelledby',tab.id)
 panel.tabIndex=0
 panel.textContent=examples[i]
 $('#framework .result').before(panel)
 tab.onclick=()=>tabSelect(i)
 tab.onkeydown=e=>{
  const next={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key]
  if(next===undefined)return
  e.preventDefault()
  tabSelect(next)
  tabs[next].focus()
 }
})
tabSelect(0)
