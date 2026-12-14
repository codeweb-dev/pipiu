const pads=$('#pads'), preset=$('#preset')
const featured=['bubble','click','success','open','toggle-on','send']
let selected, origin

// One gesture always restarts a short cue. Only the editor holds a paused position.
function state(node,status){
 const s=byId(node.dataset.id)
 const editing=node===editor, pad=node.parentNode===pads
 const button=pad?node:$('.play',node)
 const playing=status==='playing'
 node.dataset.state=status
 const action=editing&&playing?'Pause':status==='paused'?'Resume':status==='blocked'?'Retry':
  playing||status==='ended'?'Replay':'Play'
 button.setAttribute('aria-label',action+' '+s.name)
 const description=muted?'Preview muted':silent()?'Preview volume is zero':{
  ready:editing?'Ready':'',playing:'Playing',paused:'Paused',ended:'Finished',
  blocked:'Playback blocked. Allow playback and retry.'
 }[status]
 if(pad){
  if(node===selected){
   $('#samplerState').textContent=description
   $('#mascot').replaceChildren(bird(playing?'listening':'happy'))
  }
 }else{
  button.innerHTML=icon(editing&&playing?'pause':'play')
  const text=$('.status',node)
  text.id=editing?'editor-status':'status-'+s.id
  text.textContent=description
  button.setAttribute('aria-describedby',text.id)
 }
 if(!editing&&status!=='ready')$('#playStatus').textContent=s.name+' · '+description
 if(!playing&&status!=='paused'){
  node.elapsed=0
  progress(node,0)
 }
}

function selectPad(node){
 const s=byId(node.dataset.id)
 selected=node
 for(const pad of pads.children)pad.setAttribute('aria-pressed',pad===node)
 $('#selection').textContent=s.name+' · '+s.ms+' ms'
 $('#tune').href='#playground/'+s.id
 $('#tune').innerHTML=icon('sliders')+'Customize '+s.name
 $('#example pre').textContent='import { pipiu } from "pipiu"\n\nbutton.addEventListener("click", async () => {\n  '+snippet(s)+'\n})'
 $('#example .result').replaceChildren()
}
for(const id of featured){
 const s=byId(id)
 const pad=document.createElement('button')
 pad.dataset.id=id
 pad.innerHTML='<span class="between"><span class="padIcon">'+icon(s.group)+'</span>'+icon('play')+'</span><span class="wave" aria-hidden="true"></span><span>'+s.name+'</span>'
 pads.append(pad)
 peaks(pad,s)
 pad.onclick=()=>{selectPad(pad);play(pad,true)}
}
selectPad(pads.firstElementChild)
for(const signal of all('.signal')){
 for(const height of [4,6,10,18,28,14,10,16,36,58,32,20,46,78,98,68,48,62,34,18,28,16,8,4]){
  const bar=document.createElement('i')
  bar.style.height=height+'%'
  signal.append(bar)
 }
}

filter()
for(const s of catalog)preset.add(new Option(s.name,s.id))
function openEditor(s){
 origin=$('[data-id="'+s.id+'"] .edit',cards)
 location.hash='playground/'+s.id
}
preset.onchange=()=>{
 history.replaceState(null,'','#playground/'+preset.value)
 $('#unknown').hidden=true
 customize(byId(preset.value))
}
$('#actual').onchange=()=>{stop();state(editor,'ready')}
customize(sound)
syncMute()

const pages=all('main > div[hidden]')
const mobile=$('#mobile'), contents=$('#contents')
function route(){
 const [name,id]=location.hash.slice(1).split('/')
 const page=pages.find(el=>el.id===name)||$('#home')
 const previous=pages.find(el=>!el.hidden)
 stop()
 mobile.open=contents.open=false
 for(const el of pages)el.hidden=el!==page
 for(const link of all('#routes a')){
  if(link.hash==='#'+page.id)link.setAttribute('aria-current','page')
  else link.removeAttribute('aria-current')
 }
 let focus=$('h1',page)
 if(page.id==='playground'){
  $('#unknown').hidden=!id||!!byId(id)
  if(id)customize(byId(id)||byId('bubble'))
  preset.value=sound.id
 }
 const topic=all('#topics a').find(a=>a.hash===location.hash)
 for(const link of all('#topics a')){
  if(link===topic)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 }
 document.title='Pipiu · '+(page.id==='home'?'Little sounds. Big feelings.':focus.textContent)
 if(previous||topic){
  if(topic)focus=document.getElementById(id).querySelector('h2')
  if(page.id==='sounds'&&previous.id==='playground'&&origin?.isConnected)focus=origin
  focus.focus({preventScroll:true})
  if(topic||focus===origin)focus.scrollIntoView({block:topic?'start':'center'})
  else scrollTo(0,0)
 }
 if(page.id!=='playground')origin=null
}
for(const link of all('a[href^="#"]')){
 link.onclick=e=>{
  if(link.hash==='#top'||link.hash==='#main'){
   e.preventDefault()
   $(link.hash==='#main'?'main':'header a').focus()
   scrollTo(0,0)
  }else if(link.hash===location.hash){
   e.preventDefault()
   route()
  }
 }
}
addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(contents.open&&e.target.closest('#topics,#contents'))dismiss(contents)
 else if(mobile.open)dismiss(mobile)
})
addEventListener('hashchange',route)
route()
