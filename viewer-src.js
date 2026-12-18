import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
const $=id=>document.getElementById(id)
let ru=navigator.language.toLowerCase().startsWith('ru')||location.protocol==='file:',catalog=[],mode=true,sel=-1,solo=false,current=0,t=0,raf=0,loading
const tr=(a,b)=>ru?a:b
const names=['Kitchen island','Counter stool','Wall cabinet','Base cabinet','Oven tower','Tall pantry']
const colors={oak:'#895637',light:'#d7b38a',stone:'#eee1ce',steel:'#adb4b5',black:'#252626',brass:'#c38c4a',linen:'#eedbc2',glass:'#343437'}
const matNames={oak:['Дуб · шпон','Oak veneer'],light:['Фанера','Plywood'],stone:['Камень','Stone'],steel:['Сталь','Steel'],black:['Металл','Metal'],brass:['Латунь','Brass'],linen:['Обивка','Fabric'],glass:['Стекло','Glass']}
const english='Waterfall end|Stone facing|Upright|Base|Kitchen-side door|Foot|Cutout worktop|Sink basin|Spout|Faucet base|Aerator|Upholstered seat|Seat base|Leg|Screw|Screw head|Side stretcher|Apron|Back post|Crossbar|Footrest|Curved backrest|Side panel|Bottom|Top panel|Back panel|Shelf|Shelf pin|Door|Hinge cup|Hinge arm|Mounting plate|Plinth|Worktop|Oven housing|Oven door|Control panel|Knob|Oven handle|Handle bracket'.split('|')
const dict=Object.fromEntries('Каменная боковина|Облицовка острова|Стойка корпуса|Основание|Фасад со стороны кухни|Опора|Столешница с вырезом|Чаша мойки|Излив|Стойка смесителя|Аэратор|Мягкое сиденье|Основа сиденья|Ножка|Винт|Головка винта|Боковая проножка|Царга|Стойка спинки|Поперечина|Подножка|Гнутая спинка|Боковина|Дно|Верхняя панель|Задняя стенка|Полка|Полкодержатель|Фасад|Чашка петли|Плечо петли|Монтажная планка|Цоколь|Столешница|Корпус духовки|Дверца духовки|Панель управления|Регулятор|Ручка духовки|Крепление ручки'.split('|').map((n,i)=>[n,english[i]]))
const label=i=>tr(catalog[i].name,names[i]),partName=p=>tr(p.n,dict[p.n]||p.n),num=i=>String(i+1).padStart(2,'0')
const dims=p=>'≈ '+p.size.join(' × ')+tr(' мм',' mm')
const regions=[
 [59,65,'248,374 448,365 774,374 774,539 688,594 248,528'],
 [45,61,'271,397 355,397 362,527 341,527 321,565 263,552','348,403 440,406 450,536 397,582 340,570','436,408 533,414 558,570 489,605 422,588'],
 [67,27,'570,145 894,102 894,268 570,278'],
 [76,55,'569,349 895,355 895,468 774,455 774,374 569,367'],
 [46,41,'428,169 569,146 569,367 426,368'],
 [89,37,'895,77 922,0 1100,0 1100,733 1040,733 895,462']
]
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
svg.setAttribute('viewBox','0 0 1100 733')
$('map').append(svg)
function highlight(i,on){document.querySelectorAll('[data-piece="'+i+'"]').forEach(el=>el.classList.toggle('over',on))}
function hook(el,i){
 el.dataset.piece=i
 el.onpointerenter=()=>highlight(i,true)
 el.onpointerleave=()=>highlight(i,false)
 el.onclick=()=>{highlight(i,false);open(i)}
}
for(const i of [2,3,4,5,0,1]){
 const [x,y,...zones]=regions[i]
 for(const z of zones){const el=document.createElementNS(svg.namespaceURI,'polygon');el.setAttribute('points',z);hook(el,i);svg.append(el)}
 const b=document.createElement('button');b.textContent=num(i);b.style.cssText='left:'+x+'%;top:'+y+'%';hook(b,i);$('map').append(b)
}
function ui(){
 document.documentElement.lang=tr('ru','en')
 $('lang').textContent=tr('EN','RU')
 $('models').textContent=tr('Мебель 3D','3D furniture')
 $('estimate').textContent=tr('Смета','Estimate')
 document.querySelector('.intro h1').textContent=photoUrl&&!mode?tr('Моё помещение','My room'):tr('Кухня из дуба и камня','Oak & Stone Kitchen')
 document.querySelector('.intro p:last-child').textContent=mode?tr('Нажмите на предмет на фото, чтобы разобрать его в 3D.','Select furniture in the photo to explore its construction.'):tr('Отметьте работы на фото и рассчитайте стоимость.','Mark tasks on the photo to build an estimate.')
 document.querySelector('.label').textContent=tr('ИНТЕРАКТИВНЫЙ ПРОЕКТ','PROJECT WORKSPACE')
 document.querySelector('header span').textContent=tr('Студия мебели','Furniture studio')
 document.querySelector('.photo-panel strong').textContent=tr('Фото помещения','Room photo')
 $('badge').textContent=tr('6 МОДЕЛЕЙ','6 MODELS')
 $('approx').textContent=tr('Модели воссозданы по фото. Размеры, материалы и скрытые узлы ориентировочные.','Photo-based models. Dimensions, finishes and internal construction are estimates.')
 $('catalog').innerHTML='<div class="bar"><strong>'+tr('Мебель на фото','Furniture in view')+'</strong></div>'
 catalog.forEach((s,i)=>{
  const b=document.createElement('button');b.className='item'
  b.innerHTML='<span class="num">'+num(i)+'</span><span>'+label(i)+'<small>'+dims(s)+'</small></span><b>↗</b>'
  hook(b,i);$('catalog').append(b);document.querySelector('#map button[data-piece="'+i+'"]').setAttribute('aria-label',label(i))
 })
 $('catalog').insertAdjacentHTML('beforeend','<p class="hint">'+tr('Выберите модель, затем нажмите на деталь или её название.','Open a model and pick a part in the scene or list.')+'</p>')
 $('add').textContent=tr('＋ Добавить метку','＋ Add marker')
 document.querySelector('#estTools label').firstChild.textContent=tr('↑ Загрузить фото','↑ Upload room photo')
 document.querySelector('#costs strong').textContent=tr('Смета','Estimate')
 document.querySelector('.total span').textContent=tr('Итого','Estimated total')
 document.querySelector('#costs .hint').textContent=tr('USD · Стоимость указывается вручную','USD · Labor and materials as entered')
 $('hint').textContent=tr('Выберите метку для редактирования.','Select a marker to edit its estimate item.')
 $('tips').textContent=tr('Вращайте модель · Выберите деталь','Drag to orbit · Tap a part')
 $('reset').title=tr('Исходный ракурс','Reset camera')
 $('back').title=tr('Назад к фото','Back to photo')
}
function tab(on){
 mode=on;setPlacing(false)
 for(const id of ['models','estimate'])$(id).classList.toggle('selected',(id==='models')===on)
 for(const id of ['map','badge','catalog','approx'])$(id).hidden=!on
 for(const id of ['markers','costs','export','hint','estTools','add'])$(id).hidden=on
 $('room').src=on?'kitchen.jpg':photoUrl||'kitchen.jpg'
 $('canvas').style.aspectRatio=on||!photoUrl?'3/2':customRatio
 ui()
}
let customRatio
new MutationObserver(()=>{if(!mode)customRatio=$('canvas').style.aspectRatio}).observe($('canvas'),{attributes:true,attributeFilter:['style']})
$('models').onclick=()=>tab(true);$('estimate').onclick=()=>tab(false);$('lang').onclick=()=>{ru=!ru;ui()}
function texture(type){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d'),im=ctx.createImageData(512,512)
 let r=47
 const rand=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296)
 const stripes=Array.from({length:525},()=>rand())
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const u=x/512,v=y/512,off=4*(x+y*512)
  const flow=x+4*Math.sin(v*6.28+u*5)+3*Math.sin(v*12.56+u*21)
  const line=Math.abs(Math.sin(u*6+v*4+Math.sin(v*7+u*3)+.14*Math.sin(u*40-v*28)+.025*Math.sin(u*139+v*120)))
  const t=type==='stone'?249-52*Math.exp(-line*28)-17*Math.exp(-line*4)-rand()*6:224+10*Math.sin(flow*.17)+15*Math.sin(flow*.045)+14*stripes[Math.round(flow)+10]-12*rand()
  im.data.set([t,t,t,255],off)
 }
 ctx.putImageData(im,0,0)
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.colorSpace=T.SRGBColorSpace;return map
}
const hiddenParts=new Set()
let scene,camera,renderer,controls,meshes=[],root,home,anchor
const stage=$('viewport'),dialog=$('explorer'),ray=new T.Raycaster(),pointer=new T.Vector2()
function init(){
 scene=new T.Scene()
 camera=new T.PerspectiveCamera(33,1,1,45000)
 renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 stage.append(renderer.domElement);renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 controls=new OrbitControls(camera,renderer.domElement)
 controls.addEventListener('change',draw)
 scene.add(new T.HemisphereLight(0xfffaf3,0xe6d6c6,1.8))
 for(const [x,y,z,p] of [[4,7,5,2],[-5,2,1,.65],[1,4,-6,1.35]]){
  const sun=new T.DirectionalLight(0xfffaf4,p);sun.position.set(x,y,z);scene.add(sun)
 }
 root=new T.Group();scene.add(root)
 const maps={oak:texture('oak'),stone:texture('stone')}
 for(const s of catalog)for(const p of s.parts){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p.v,3));geo.setIndex(p.i);geo.computeBoundingBox()
  let box=geo.boundingBox,center=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3())
  p.size=[sz.x,sz.z,sz.y].map(Math.round)
  const horizontal=sz.x>sz.y*1.35
  const uv=[]
  for(let i=0;i<p.v.length;i+=3){let [x,y,z]=p.v.slice(i,i+3);uv.push((horizontal?y+z:x+z)/740,(horizontal?x:y)/1050)}
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.translate(-center.x,-center.y,-center.z)
  const mat=new T.MeshStandardMaterial({color:colors[p.m],map:maps[p.m]||null,roughness:.61,metalness:['brass','steel'].includes(p.m)?.28:0,flatShading:true,side:T.DoubleSide})
  const obj=new T.Mesh(geo,mat)
  obj.userData={center,delta:new T.Vector3(...p.e)}
  p.obj=obj
 }
 let down
 renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
 renderer.domElement.addEventListener('pointerup',e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
  const b=stage.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)
  ray.setFromCamera(pointer,camera)
  const hit=ray.intersectObjects(meshes.filter(m=>m.visible),false)[0]
  select(hit?meshes.indexOf(hit.object):-1)
 })
 new ResizeObserver(()=>{if(dialog.open&&meshes.length)fit()}).observe(stage)
}
function draw(){if(renderer&&dialog.open)renderer.render(scene,camera)}
function fit(){
 let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 const bbox=new T.Box3()
 for(const m of meshes.filter(o=>o.visible)){
  const {center,delta}=m.userData
  for(const f of solo?[t]:[0,1])bbox.union(m.geometry.boundingBox.clone().translate(center.clone().addScaledVector(delta,f)))
 }
 anchor=bbox.getCenter(new T.Vector3())
 const dir=new T.Vector3(.56,.44,1).normalize()
 const right=new T.Vector3().crossVectors(camera.up,dir).normalize(),up=new T.Vector3().crossVectors(dir,right)
 let d=1
 for(const m of meshes.filter(o=>o.visible)){
  let b=m.geometry.boundingBox
  for(const f of solo?[t]:[0,1])for(let n=0;n<8;n++){
   let pt=new T.Vector3(...['x','y','z'].map((k,j)=>b[n&(1<<j)?'min':'max'][k])).add(m.userData.center).addScaledVector(m.userData.delta,f).sub(anchor)
   d=Math.max(d,pt.dot(dir)+Math.max(Math.abs(pt.dot(right))/camera.aspect,Math.abs(pt.dot(up)))*4.05)
  }
 }
 home=dir.multiplyScalar(d);camera.position.copy(anchor).add(home);controls.target.copy(anchor);controls.minDistance=d*.055;controls.maxDistance=d*4;camera.near=Math.max(.05,d*.001);camera.far=d*8;camera.updateProjectionMatrix();controls.update();draw()
}
function select(idx){
 const was=solo;sel=idx;solo=false;hiddenParts.delete(idx);show();if(was)fit()
 const b=$('partlist').children[idx];if(b)b.scrollIntoView({block:'nearest'})
}
function show(){
 const s=catalog[current],p=s.parts[sel]
 meshes.forEach((m,i)=>{
  m.visible=solo?sel===i:!hiddenParts.has(i)
  $('partlist').children[i].classList.toggle('dim',hiddenParts.has(i));m.material.emissive.set(sel===i&&!solo?0x14694e:0)
  m.material.color.set(sel===i&&!solo?'#70c798':colors[s.parts[i].m])
  $('partlist').children[i].classList.toggle('active',i===sel)
 })
 $('summary').innerHTML='<small>'+(p?'№ '+num(sel)+' · '+tr(...matNames[p.m]):tr('ДЕТАЛЕЙ','PARTS')+' / '+meshes.length)+'</small><h2>'+(p?partName(p):label(current))+'</h2><p>'+dims(p||s)+' · '+tr('оценка, Ш×Г×В','est. W×D×H')+'</p>'+(p?'<button id="solo"></button><button id="clear">'+tr('Сброс','Reset')+'</button>':'')
 if(hiddenParts.size){
  const restore=document.createElement('button');restore.textContent=tr('Вернуть','Restore')+' ('+hiddenParts.size+')'
  restore.onclick=()=>{hiddenParts.clear();show()};$('summary').append(restore)
 }
 if(p){
  if(!solo&&hiddenParts.size+1<meshes.length){
   const hide=document.createElement('button');hide.textContent=tr('Скрыть','Hide');hide.onclick=()=>{hiddenParts.add(sel);select(-1)};$('summary').append(hide)
  }
  $('solo').textContent=solo?tr('В сборке','In context'):tr('Отдельно','Isolate')
  $('solo').classList.toggle('active',solo)
  $('solo').onclick=()=>{solo=!solo;show();fit()}
  $('clear').onclick=()=>{hiddenParts.clear();select(-1);fit()}
 }
 draw()
}
function apply(v){
 t=v;$('spread').value=Math.round(t*100);$('percent').textContent=Math.round(t*100)+'%'
 $('play').textContent=t>.5?tr('Собрать','Assemble'):tr('Разобрать','Explode')
 meshes.forEach(m=>m.position.copy(m.userData.center).addScaledVector(m.userData.delta,t))
 if(solo){const delta=meshes[sel].position.clone().sub(controls.target);controls.target.add(delta);camera.position.add(delta)}
 draw()
}
let goal=1
function animate(to){
 goal=to
 cancelAnimationFrame(raf)
 const from=t,begin=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1250
 function tick(now){const u=Math.min(1,Math.max(0,(now-begin)/duration));apply(from+(to-from)*u*u*(3-2*u));if(u<1)raf=requestAnimationFrame(tick)}
 raf=requestAnimationFrame(tick)
}
function open(i){
 current=i;sel=-1;solo=false;hiddenParts.clear()
 $('modelTitle').textContent=label(i)
 dialog.showModal()
 try{if(!renderer)init()}catch(e){stage.textContent=tr('Для просмотра нужен WebGL 2. Откройте в Chrome или Edge с аппаратным ускорением.','WebGL 2 required. Enable hardware acceleration.');console.error(e);return}
 const s=catalog[i];root.clear();meshes=s.parts.map(p=>p.obj);root.add(...meshes)
 $('partlist').replaceChildren()
 s.parts.forEach((p,k)=>{
  const b=document.createElement('button')
  b.innerHTML='<em>'+num(k)+'</em><i style="background:'+colors[p.m]+'"></i>'+partName(p)
  b.onclick=()=>{const was=solo;select(k);if(was)fit()}
  $('partlist').append(b)
 })
 $('partlist').scrollTop=0;show();apply(0);fit();animate(1)
}
$('back').onclick=()=>dialog.close()
dialog.onclose=()=>cancelAnimationFrame(raf)
$('play').onclick=()=>animate(1-goal)
$('spread').oninput=e=>{cancelAnimationFrame(raf);apply(+e.target.value/100);goal=t>.5?1:0}
$('reset').onclick=fit
for(let [id,scale] of [['plus',.8],['minus',1.25]])$(id).onclick=()=>{camera.position.sub(controls.target).multiplyScalar(scale).add(controls.target);controls.update()}
$('spec').onclick=()=>{
 const rows=[['ID','Part','Material','X mm','Depth mm','Height mm','Status'],...catalog[current].parts.map((p,i)=>[num(i),partName(p),tr(...matNames[p.m]),...p.size,'Photo-based estimate'])]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='DRAMAP-'+names[current]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function boot(){
 const bytes=Uint8Array.from(atob(window.kitchenData),x=>x.charCodeAt(0))
 const decoded=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 catalog=await new Response(decoded).json();ui()
}
boot().catch(()=>{$('approx').textContent='3D data unavailable. Use a current browser.'})
