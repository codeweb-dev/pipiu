const pads=$('#pads'), preset=$('#preset')
const demo=$('#demo')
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

function selectPad(node,pitch=1){
 const s=byId(node.dataset.id)
 selected=node
 for(const pad of pads.children)pad.setAttribute('aria-pressed',pad===node)
 $('#selection').textContent=s.name+' · '+s.ms+' ms'
 $('#tune').href='#playground/'+s.id
 demo.dataset.id=s.id
 demo.dataset.pitch=pitch
 $('#demo h2').textContent='Change the pitch of '+s.name
 $('#demo small').textContent=s.desc
 $('#demo .export').replaceChildren()
 for(const button of all('#demo button[value]'))button.setAttribute('aria-pressed',Number(button.value)===pitch)
 $('#example pre').textContent='import { pipiu } from "pipiu"\n\nasync function play() {\n  '+snippet(s,pitch===1?{}:{pitch})+'\n}\n\ndocument.querySelector("#sound-button")\n  ?.addEventListener("click", play)'
 $('#example .result').replaceChildren()
}
for(const s of catalog){
 const pad=document.createElement('button')
 pad.dataset.id=s.id
 pad.innerHTML=icon(s.group)+'<span>'+s.name+'</span>'
 pads.append(pad)
 pad.onclick=()=>{selectPad(pad);play(pad,true)}
}
for(const button of all('#demo button[value]')){
 button.onclick=()=>{selectPad(selected,Number(button.value));play(selected,true)}
}
selectPad($('#pads [data-id=bubble]'))
selected.setAttribute('aria-pressed','false')
$('#selection').textContent='Click any sound to hear it.'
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
