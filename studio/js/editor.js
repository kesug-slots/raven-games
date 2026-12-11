import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const PROJECT_KEY = 'goldcoin.studio.scene.v1';
const RUNTIME_KEY = 'goldcoin.studio.config.v1';
const LAYOUT_KEYS = ['mainContent','welcome','stats','statTap','statHour','statLevel','balance','level','tapCard','hamster','tapButton','sidePanel','rank','energy','daily','upgrade','tip','mineHeading','mineOverview','upgradeGrid','friendsHeading','leaderboard','friendsNote','earnHeading','dailyClaim','dailyTasks','newsHeading','updatesFeed','profileHeading','profileGrid','profileIdentityCard','profileStatsCard','profileActions','profileStats','profileSettings','privacyLink','bottomNav'];
let selectedLayoutKey = null;
const ASSET_LIMIT = 1.5 * 1024 * 1024;
const defaults = {
  ui:{accent:'#d8b66b',surface:'#171c25',raised:'#1d2430',text:'#f5f7fb',pageBackground:'#0e121a',radius:20,scale:100,density:1,customCss:''},
  gameplay:{tapMultiplier:1,energyCost:4,regenMultiplier:1,energyCapacity:1,boostMultiplier:2},
  animation:{tapScale:.985,tapDuration:110,motionSpeed:1},
  branding:{welcomeEyebrow:'ТВОЯ МОНЕТНАЯ ИМПЕРИЯ',welcomeSubtitle:'Нажимай, развивайся и поднимайся по лигам.',tapLabel:'Получить'},
  assets:{hamsterDataUrl:'',use3D:false},
  layoutRules:{}
};
let runtimeConfig = mergeDeep(structuredClone(defaults), window.GoldCoinStudioPreset || {});
runtimeConfig = mergeDeep(runtimeConfig, loadJson(RUNTIME_KEY, {}));
let scene, camera, renderer, orbit, transform, world, grid, raycaster, pointer;
let selected = null, sceneObjects = new Map(), undoStack = [], redoStack = [], saveTimer = 0;
let gridVisible = true, rendererReady = false, resizeObserver = null;

function loadJson(key, fallback){ try { return JSON.parse(localStorage.getItem(key) || 'null') || structuredClone(fallback); } catch { return structuredClone(fallback); } }
function mergeDeep(target, source){ for(const [k,v] of Object.entries(source||{})){ if(v && typeof v==='object' && !Array.isArray(v)){ target[k]=mergeDeep(target[k]||{},v); } else target[k]=v; } return target; }
function clamp(v,min,max){ return Math.max(min,Math.min(max,Number(v)||0)); }
function toast(msg){ const el=$('#toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove('show'),2300); }
function download(name, blob){ const a=document.createElement('a'); const url=URL.createObjectURL(blob); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1200); }
function jsonDownload(name,obj){ download(name,new Blob([JSON.stringify(obj,null,2)],{type:'application/json'})); }
function hexColor(color){ return '#'+color.getHexString(); }
function assignId(obj,id){ obj.userData ||= {}; if(!obj.userData.editorId) obj.userData.editorId=id||('node-'+Math.random().toString(36).slice(2,10)); obj.userData.editorManaged=true; sceneObjects.set(obj.userData.editorId,obj); return obj; }
function material(color, rough=.62, metal=0){ return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal}); }
function mesh(name, geometry, mat, pos, scale, id, parent){ const obj=new THREE.Mesh(geometry,mat); obj.name=name; if(pos)obj.position.set(...pos); if(scale)obj.scale.set(...scale); (parent||world).add(obj); return assignId(obj,id); }
function group(name,id,parent=world){ const g=new THREE.Group(); g.name=name; parent.add(g); return assignId(g,id); }
function sphere(name,color,pos,scale,id,parent,rough=.7,metal=0){ return mesh(name,new THREE.SphereGeometry(1,28,20),material(color,rough,metal),pos,scale,id,parent); }
function capsule(name,color,pos,scale,rot,id,parent){ const g=new THREE.Group(); g.name=name; g.position.set(...pos); g.rotation.set(...rot); (parent||world).add(g); assignId(g,id); const m=material(color); const body=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.55,6,12),m); body.scale.set(...scale); g.add(body); assignId(body,id+'/mesh'); return g; }

function buildDefaultScene(){
  world = new THREE.Group(); world.name='GoldCoin World'; assignId(world,'world'); scene.add(world);
  const floor = mesh('Площадка',new THREE.CylinderGeometry(3.2,3.35,.18,64),material('#252d37',.72,.22),[0,-.12,0],[1,1,1],'stage/platform');
  const rim = mesh('Золотой кант',new THREE.TorusGeometry(3.12,.045,10,90),material('#d5ac60',.3,.82),[0,-.005,0],[1,1,1],'stage/rim'); rim.rotation.x=Math.PI/2;
  const baseRing = mesh('Подсветка основания',new THREE.TorusGeometry(2.78,.018,8,90),new THREE.MeshBasicMaterial({color:'#d9b66f'}),[0,.01,0],[1,1,1],'stage/glow'); baseRing.rotation.x=Math.PI/2;
  const hamster=group('Золотой хомяк','hamster');
  const body=group('Тело','hamster/body',hamster);
  sphere('Туловище · мех','#d77c28',[0,1.1,0],[.76,.94,.62],'hamster/body/fur',body,.9);
  sphere('Светлое пузико','#f2d7b4',[0,1.12,.49],[.47,.7,.21],'hamster/body/belly',body,.92);
  sphere('Левая лапка','#d78336',[-.42,.24,.25],[.28,.17,.34],'hamster/body/foot-left',body,.87);
  sphere('Правая лапка','#d78336',[.42,.24,.25],[.28,.17,.34],'hamster/body/foot-right',body,.87);
  sphere('Хвостик','#e3a15e',[0,.55,-.58],[.22,.22,.2],'hamster/body/tail',body,.85);
  const head=group('Голова и мордочка','hamster/head',hamster);
  sphere('Голова','#e58b39',[0,2.13,.03],[.79,.72,.62],'hamster/head/main',head,.85);
  sphere('Левое ушко','#d98239',[-.55,2.72,-.03],[.25,.31,.16],'hamster/head/ear-left',head,.8);
  sphere('Внутри левого ушка','#ef9d9a',[-.55,2.74,.105],[.15,.21,.045],'hamster/head/ear-left-inner',head,.72);
  sphere('Правое ушко','#d98239',[.55,2.72,-.03],[.25,.31,.16],'hamster/head/ear-right',head,.8);
  sphere('Внутри правого ушка','#ef9d9a',[.55,2.74,.105],[.15,.21,.045],'hamster/head/ear-right-inner',head,.72);
  sphere('Левая щёчка','#f2c99e',[-.39,1.91,.54],[.39,.31,.21],'hamster/head/cheek-left',head,.9);
  sphere('Правая щёчка','#f2c99e',[.39,1.91,.54],[.39,.31,.21],'hamster/head/cheek-right',head,.9);
  sphere('Мордочка слева','#fff0d9',[-.12,1.94,.72],[.18,.15,.105],'hamster/head/muzzle-left',head,.85);
  sphere('Мордочка справа','#fff0d9',[.12,1.94,.72],[.18,.15,.105],'hamster/head/muzzle-right',head,.85);
  sphere('Носик','#e98285',[0,2.02,.82],[.085,.06,.055],'hamster/head/nose',head,.4);
  sphere('Левый глаз · белок','#fff5e8',[-.29,2.33,.55],[.13,.17,.09],'hamster/head/eye-left-white',head,.35);
  sphere('Левый глаз · радужка','#7c492b',[-.29,2.32,.625],[.078,.112,.045],'hamster/head/eye-left-iris',head,.25);
  sphere('Левый глаз · зрачок','#160f0c',[-.29,2.32,.66],[.043,.073,.025],'hamster/head/eye-left-pupil',head,.15);
  sphere('Блик глаза','#ffffff',[-.315,2.37,.685],[.024,.03,.013],'hamster/head/eye-left-shine',head,.1);
  sphere('Правый глаз · белок','#fff5e8',[.29,2.33,.55],[.13,.17,.09],'hamster/head/eye-right-white',head,.35);
  sphere('Правый глаз · радужка','#7c492b',[.29,2.32,.625],[.078,.112,.045],'hamster/head/eye-right-iris',head,.25);
  sphere('Правый глаз · зрачок','#160f0c',[.29,2.32,.66],[.043,.073,.025],'hamster/head/eye-right-pupil',head,.15);
  sphere('Блик глаза','#ffffff',[.265,2.37,.685],[.024,.03,.013],'hamster/head/eye-right-shine',head,.1);
  sphere('Передний зуб слева','#fff8e9',[-.045,1.81,.81],[.045,.085,.025],'hamster/head/tooth-left',head,.3);
  sphere('Передний зуб справа','#fff8e9',[.045,1.81,.81],[.045,.085,.025],'hamster/head/tooth-right',head,.3);
  const arms=group('Скрещённые лапки','hamster/arms',hamster);
  const leftArm=capsule('Левая лапка','#d77d32',[-.22,1.44,.58],[.72,.7,.65],[0,0,-.72],'hamster/arms/left',arms);
  const rightArm=capsule('Правая лапка','#e08a3b',[.22,1.44,.6],[.72,.7,.65],[0,0,.72],'hamster/arms/right',arms);
  sphere('Левая кисть','#eaa15f',[-.5,1.62,.73],[.18,.13,.12],'hamster/arms/palm-left',arms,.85);
  sphere('Правая кисть','#eaa15f',[.5,1.62,.73],[.18,.13,.12],'hamster/arms/palm-right',arms,.85);
  const coin=group('Монета GoldCoin','coin');
  const coinBody=mesh('Золотая монета',new THREE.CylinderGeometry(.54,.54,.11,64),material('#dcae4e',.27,.83),[1.9,1.75,-.3],[1,1,1],'coin/body',coin); coinBody.rotation.x=Math.PI/2;
  const coinRim=mesh('Обод монеты',new THREE.TorusGeometry(.53,.045,12,64),material('#f5d78d',.25,.9),[1.9,1.75,-.23],[1,1,1],'coin/rim');
  const coinCore=mesh('Центральная вставка',new THREE.CircleGeometry(.39,48),new THREE.MeshStandardMaterial({color:'#c48f3b',metalness:.75,roughness:.36,side:THREE.DoubleSide}),[1.9,1.75,-.235],[1,1,1],'coin/core',coin); 
  // Lights are part of the editable world and are exported with the scene.
  const keyLight=new THREE.DirectionalLight('#fff0d0',3.1); keyLight.name='Key Light'; keyLight.position.set(-4,7,6); world.add(keyLight); assignId(keyLight,'lights/key');
  const fillLight=new THREE.PointLight('#79b7dc',38,18,2); fillLight.name='Cool Fill'; fillLight.position.set(4,3,3); world.add(fillLight); assignId(fillLight,'lights/fill');
  const rimLight=new THREE.PointLight('#e4aa4b',55,14,2); rimLight.name='Gold Rim'; rimLight.position.set(-2,4,-4); world.add(rimLight); assignId(rimLight,'lights/rim');
  addOutliner();
}

function inspectWebGL2(){
  const canvas=document.createElement('canvas');
  try{
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false});
    if(gl){
      const version=gl.getParameter(gl.VERSION), rendererName=gl.getParameter(gl.RENDERER);
      const result={available:true,version:String(version||'WebGL 2'),renderer:String(rendererName||'unknown')};
      // The diagnostic probe must release its context; otherwise it can consume one
      // of the browser's limited WebGL context slots before the real renderer starts.
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return result;
    }
    const gl1=canvas.getContext('webgl')||canvas.getContext('experimental-webgl');
    const result={available:false,webgl1:!!gl1,version:gl1?'WebGL 1 only':'WebGL unavailable'};
    gl1?.getExtension('WEBGL_lose_context')?.loseContext();
    return result;
  }catch(error){return {available:false,webgl1:false,version:'WebGL probe failed: '+(error?.message||error)};}
}
function showEngineFailure(error, diagnostic){
  const box=$('#webglMessage');
  const title=$('#engineErrorTitle');
  const text=$('#engineErrorText');
  const detail=$('#engineErrorDetail');
  const retry=$('#retryEngineBtn');
  const hasWebGL2=diagnostic?.available===true;
  title.textContent=hasWebGL2?'WebGL 2 найден, но сцена не создалась':'Браузер не предоставил WebGL 2';
  text.textContent=hasWebGL2
    ?'Графический контекст доступен, но Three.js остановился во время создания сцены. Перезапусти редактор и проверь, не занято ли слишком много WebGL-контекстов в других вкладках.'
    :'Для редактора нужен WebGL 2. Включи аппаратное ускорение в настройках Яндекс Браузера (Настройки → Системные → Использовать аппаратное ускорение, если возможно), полностью перезапусти браузер и открой Studio снова. Старый WebGL 1 не подходит.';
  detail.textContent='Диагностика: '+(diagnostic?.version||'WebGL2 status unknown')+' · Ошибка: '+(error?.message||String(error||'неизвестная ошибка'));
  retry.onclick=()=>window.location.reload();
  box.hidden=false;
  $('#engineStatus').textContent='3D недоступен';
  $('#engineStatus').classList.remove('ready');
}
function init3D(){
  const host=$('#viewport');
  let engineCanvas=null, engineContext=null;
  try{
    // Build the whole scene before registering asynchronous resize callbacks.
    engineCanvas=document.createElement('canvas');
    engineContext=engineCanvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false,preserveDrawingBuffer:false});
    if(!engineContext) throw new Error('WEBGL2_CONTEXT_UNAVAILABLE');
    scene=new THREE.Scene(); scene.background=new THREE.Color('#161d27');
    camera=new THREE.PerspectiveCamera(42,1,.1,100); camera.position.set(5.3,4.1,8.2);
    renderer=new THREE.WebGLRenderer({canvas:engineCanvas,context:engineContext,antialias:false,alpha:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
    renderer.setSize(Math.max(1,host.clientWidth),Math.max(1,host.clientHeight));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.12;
    host.appendChild(renderer.domElement);
    renderer.domElement.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      rendererReady=false;
      resizeObserver?.disconnect(); resizeObserver=null;
      showEngineFailure(new Error('WebGL context lost. Close other 3D tabs and reload Studio.'),inspectWebGL2());
    });
    orbit=new OrbitControls(camera,renderer.domElement);
    orbit.enableDamping=false; orbit.target.set(0,1.45,0); orbit.maxDistance=18; orbit.minDistance=2.2;
    orbit.addEventListener('change',render);
    transform=new TransformControls(camera,renderer.domElement);
    if(typeof transform.setSize==='function') transform.setSize(.75);
    scene.add(transform.getHelper());
    transform.addEventListener('dragging-changed',e=>{if(orbit)orbit.enabled=!e.value;if(e.value)checkpoint();});
    transform.addEventListener('objectChange',()=>{refreshInspector();scheduleSave();});
    grid=new THREE.GridHelper(16,32,'#637180','#394451'); grid.position.y=-.23; scene.add(grid);
    const axes=new THREE.AxesHelper(1.5); axes.position.set(-3.1,0,-2.8); scene.add(axes);
    raycaster=new THREE.Raycaster(); pointer=new THREE.Vector2();
    host.addEventListener('pointerdown',onViewportPointer);

    buildDefaultScene();
    restoreScene();
    renderTree();
    renderInspector();

    rendererReady=true;
    $('#engineStatus').textContent='Three.js r187 · WebGL2 · готов';
    $('#engineStatus').classList.add('ready');
    resizeObserver?.disconnect();
    resizeObserver=new ResizeObserver(()=>fitRendererToHost());
    resizeObserver.observe(host);
    fitRendererToHost();
  }catch(err){
    console.error('GoldCoin Studio 3D startup failed:',err);
    rendererReady=false;
    resizeObserver?.disconnect(); resizeObserver=null;
    host?.removeEventListener('pointerdown',onViewportPointer);
    try{transform?.detach?.();transform?.dispose?.();}catch{}
    try{orbit?.dispose?.();}catch{}
    try{renderer?.dispose?.();}catch{}
    renderer?.domElement?.remove?.();
    if(!renderer && engineContext) engineContext.getExtension('WEBGL_lose_context')?.loseContext();
    transform=null; orbit=null; renderer=null; scene=null; camera=null; world=null; grid=null; raycaster=null; pointer=null;
    showEngineFailure(err,inspectWebGL2());
    toast('3D-среда недоступна. Смотри диагностику в окне сцены.');
  }
}
function fitRendererToHost(){
  const host=$('#viewport');
  if(!rendererReady || !renderer || !camera || !host) return;
  const w=host.clientWidth, h=host.clientHeight;
  if(!w || !h || !renderer.domElement) return;
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
  renderer.setSize(w,h);
  render();
}
function render(){ if(rendererReady && renderer && scene && camera) renderer.render(scene,camera); }
function allEditorObjects(){const out=[];world.traverse(o=>{if(o.userData?.editorId)out.push(o)});return out;}
function renderTree(){
  const host=$('#outliner'); if(!world){host.textContent='Сцена ещё загружается';return;}
  sceneObjects=new Map();const items=[];
  function walk(o,depth=0){if(o.userData?.editorId){sceneObjects.set(o.userData.editorId,o);items.push({o,depth});}for(const c of o.children)walk(c,depth+1);}
  walk(world,0);
  host.innerHTML=items.map(({o,depth})=>`<div class="tree-row ${selected===o?'selected':''}" draggable="true" data-id="${escapeHtml(o.userData.editorId)}" style="padding-left:${8+Math.max(0,depth-1)*13}px"><span class="tree-icon">${o.isGroup?'◇':o.isLight?'☼':o.isMesh?'◧':'○'}</span><span class="tree-name">${escapeHtml(o.name||'Object')}</span><span class="tree-type">${o.isGroup?'GROUP':o.isLight?'LIGHT':o.isMesh?'MESH':'OBJ'}</span></div>`).join('');
  $('#objectCount').textContent=`${items.length} объектов`;
  host.querySelectorAll('.tree-row').forEach(row=>{
    row.addEventListener('click',()=>selectObject(sceneObjects.get(row.dataset.id)));
    row.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',row.dataset.id);e.dataTransfer.effectAllowed='move';row.classList.add('dragging');});
    row.addEventListener('dragend',()=>row.classList.remove('dragging'));
    row.addEventListener('dragover',e=>{e.preventDefault();row.classList.add('drop-target');});
    row.addEventListener('dragleave',()=>row.classList.remove('drop-target'));
    row.addEventListener('drop',e=>{e.preventDefault();row.classList.remove('drop-target');const child=sceneObjects.get(e.dataTransfer.getData('text/plain'));const target=sceneObjects.get(row.dataset.id);if(child&&target)reparentObject(child,target);});
  });
  const q=$('#treeSearch').value.trim().toLowerCase();host.querySelectorAll('.tree-row').forEach(r=>r.classList.toggle('hidden',q&&!r.textContent.toLowerCase().includes(q)));
}
function selectObject(obj){selected=obj||null;if(selected)transform.attach(selected);else transform.detach();renderTree();renderInspector();$('#selectionStatus').textContent=selected?selected.name:'Ничего не выбрано';render();}
function onViewportPointer(event){if(!rendererReady||!renderer?.domElement||!transform||!raycaster||!camera||!world||transform.dragging||event.button!==0)return;const rect=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(world.children,true);let hit=hits.find(h=>h.object.userData?.editorId);if(hit){let obj=hit.object;while(obj.parent&&obj.parent!==world&&!obj.userData?.editorId)obj=obj.parent;selectObject(obj);} }
function findMaterial(obj){let found=null;obj?.traverse(o=>{if(!found&&o.isMesh)found=Array.isArray(o.material)?o.material[0]:o.material;});return found;}
function refreshInspector(){if(!selected)return;const fields=$$('#inspector [data-prop]');for(const input of fields){const [group,axis]=input.dataset.prop.split('.');let value=group==='position'?selected.position[axis]:group==='rotation'?THREE.MathUtils.radToDeg(selected.rotation[axis]):selected.scale[axis];input.value=Number(value).toFixed(3);} }
function renderInspector(){
  const host=$('#inspector'); if(!selected){host.innerHTML='<div class="empty-inspector"><span>◈</span><b>Выбери объект</b><small>Нажми на объект в сцене или в иерархии, чтобы менять его параметры.</small></div>';$('#deleteBtn').disabled=true;return;}
  $('#deleteBtn').disabled=selected===world;
  const mat=findMaterial(selected);const color=mat?.color?hexColor(mat.color):'#ffffff';
  host.innerHTML=`<section class="inspector-section"><div class="inspector-title">ОБЪЕКТ</div><input class="object-name-input" id="objectName" type="text" value="${escapeHtml(selected.name)}"><label class="check-line"><span>Видимый в сцене</span><input id="objectVisible" type="checkbox" ${selected.visible?'checked':''}></label><label class="parent-line"><span>Родитель / группа</span><select id="objectParent">${parentOptions(selected)}</select></label></section>
  <section class="inspector-section"><div class="inspector-title">TRANSFORM</div>${fieldRow('Позиция','position',selected.position)}${fieldRow('Вращение · °','rotation',selected.rotation,true)}${fieldRow('Масштаб','scale',selected.scale)}</section>
  ${selected.isLight?`<section class="inspector-section"><div class="inspector-title">LIGHT SETTINGS</div><label class="color-line"><span>Цвет света</span><input type="color" id="lightColor" value="${hexColor(selected.color||new THREE.Color('#ffffff'))}"></label><label class="range-line"><span>Интенсивность</span><input type="range" id="lightIntensity" min="0" max="120" step=".5" value="${selected.intensity??1}"><output>${(selected.intensity??1).toFixed(1)}</output></label>${'distance' in selected?`<label class="range-line"><span>Дальность</span><input type="range" id="lightDistance" min="0" max="40" step=".5" value="${selected.distance}"><output>${selected.distance.toFixed(1)}</output></label>`:''}</section>`:`<section class="inspector-section"><div class="inspector-title">МАТЕРИАЛ</div><label class="color-line"><span>Основной цвет</span><input type="color" id="materialColor" value="${color}"></label><label class="range-line"><span>Шероховатость</span><input type="range" id="materialRough" min="0" max="1" step=".01" value="${mat?.roughness??.65}"><output>${(mat?.roughness??.65).toFixed(2)}</output></label><label class="range-line"><span>Металличность</span><input type="range" id="materialMetal" min="0" max="1" step=".01" value="${mat?.metalness??0}"><output>${(mat?.metalness??0).toFixed(2)}</output></label><small class="muted-note">Для групп цвет применяется ко всем mesh-объектам внутри.</small></section>`}`;
  $('#objectName').addEventListener('change',e=>{checkpoint();selected.name=e.target.value.trim()||'Object';renderTree();scheduleSave();});
  $('#objectVisible').addEventListener('change',e=>{checkpoint();selected.visible=e.target.checked;renderTree();scheduleSave();});
  $('#objectParent').addEventListener('change',e=>{const target=sceneObjects.get(e.target.value)||world;reparentObject(selected,target);});
  $$('#inspector [data-prop]').forEach(input=>{input.addEventListener('focus',checkpoint);input.addEventListener('input',()=>{const [g,a]=input.dataset.prop.split('.');const v=Number(input.value)||0;if(g==='position')selected.position[a]=v;else if(g==='rotation')selected.rotation[a]=THREE.MathUtils.degToRad(v);else selected.scale[a]=Math.max(.001,v);render();scheduleSave();});});
  if(selected.isLight){$('#lightColor').addEventListener('focus',checkpoint);$('#lightColor').addEventListener('input',e=>{selected.color.set(e.target.value);render();scheduleSave();});$('#lightIntensity').addEventListener('focus',checkpoint);$('#lightIntensity').addEventListener('input',e=>{selected.intensity=Number(e.target.value);e.target.nextElementSibling.textContent=selected.intensity.toFixed(1);render();scheduleSave();});if($('#lightDistance')){$('#lightDistance').addEventListener('focus',checkpoint);$('#lightDistance').addEventListener('input',e=>{selected.distance=Number(e.target.value);e.target.nextElementSibling.textContent=selected.distance.toFixed(1);render();scheduleSave();});}}
  $('#materialColor')?.addEventListener('focus',checkpoint);$('#materialRough')?.addEventListener('focus',checkpoint);$('#materialMetal')?.addEventListener('focus',checkpoint);
  $('#materialColor')?.addEventListener('input',e=>{selected.traverse(o=>{if(o.isMesh){const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>x.color?.set(e.target.value));}});render();scheduleSave();});
  for(const [id,prop] of [['materialRough','roughness'],['materialMetal','metalness']])$('#'+id)?.addEventListener('input',e=>{selected.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(prop in m)m[prop]=Number(e.target.value);});}});e.target.nextElementSibling.textContent=Number(e.target.value).toFixed(2);render();scheduleSave();});
}
function fieldRow(title,groupName,obj,degrees=false){return `<div class="inspector-title" style="font-size:9px;color:#8a97a6;margin:9px 0 6px">${title}</div><div class="field-row">${['x','y','z'].map(a=>{let v=degrees?THREE.MathUtils.radToDeg(obj[a]):obj[a];return `<label>${a.toUpperCase()}<input type="number" step="0.05" data-prop="${groupName}.${a}" value="${Number(v).toFixed(3)}"></label>`;}).join('')}</div>`;}
function addPrimitive(type){
  checkpoint();const id='custom-'+Math.random().toString(36).slice(2,10);let obj;
  if(type==='cube')obj=mesh('Новый куб',new THREE.BoxGeometry(1,1,1),material('#d5ad62'),[0,1,0],[1,1,1],id);
  else if(type==='sphere')obj=mesh('Новая сфера',new THREE.SphereGeometry(.55,32,24),material('#d88b42'),[0,1,0],[1,1,1],id);
  else if(type==='cylinder')obj=mesh('Новый цилиндр',new THREE.CylinderGeometry(.5,.5,1,32),material('#9bb4c9'),[0,1,0],[1,1,1],id);
  else if(type==='cone')obj=mesh('Новый конус',new THREE.ConeGeometry(.55,1.1,32),material('#c78b51'),[0,1,0],[1,1,1],id);
  else if(type==='torus')obj=mesh('Новое кольцо',new THREE.TorusGeometry(.55,.14,16,48),material('#d8b66b',.3,.65),[0,1,0],[1,1,1],id);
  else if(type==='plane'){obj=mesh('Новая плоскость',new THREE.PlaneGeometry(1.5,1.5),material('#8aa3b8'),[0,1,0],[1,1,1],id);obj.rotation.x=-Math.PI/2;}
  else if(type==='group')obj=group('Новая группа',id);
  else if(type==='light'||type==='directional'){obj=type==='light'?new THREE.PointLight('#ffe0a2',30,10):new THREE.DirectionalLight('#fff0d0',2);obj.name=type==='light'?'Новый точечный свет':'Новый направленный свет';obj.position.set(0,3,2);world.add(obj);assignId(obj,id);}
  if(obj){selectObject(obj);renderTree();scheduleSave();toast('Объект добавлен');}
}
function isDescendant(parent, child){let node=child;while(node){if(node===parent)return true;node=node.parent;}return false;}
function reparentObject(child,parent){if(!child||!parent||child===world||child===parent||isDescendant(child,parent)){toast('Нельзя создать такой уровень вложенности');return;}checkpoint();parent.attach(child);renderTree();renderInspector();scheduleSave();render();toast('Объект перемещён в новую группу');}
function parentOptions(child){const opts=[{id:world.userData.editorId||'world',name:'GoldCoin World',obj:world}];world.traverse(o=>{if(o!==world&&o!==child&&o.isGroup&&!isDescendant(child,o)&&o.userData?.editorId)opts.push({id:o.userData.editorId,name:o.name,obj:o});});return opts.map(o=>`<option value="${escapeHtml(o.id)}" ${child.parent===o.obj?'selected':''}>${escapeHtml(o.name)}</option>`).join('');}
function duplicateSelected(){if(!selected||selected===world)return;checkpoint();const clone=selected.clone(true);clone.name=selected.name+' — копия';clone.position.x+=.45;clone.traverse(o=>{o.userData={...o.userData,editorId:'custom-'+Math.random().toString(36).slice(2,10),editorManaged:true};if(o.isMesh){if(Array.isArray(o.material))o.material=o.material.map(m=>m.clone());else o.material=o.material.clone();}});(selected.parent||world).add(clone);selectObject(clone);renderTree();scheduleSave();}
function deleteSelected(){if(!selected||selected===world)return;checkpoint();const old=selected;selected=null;transform.detach();old.parent?.remove(old);renderTree();renderInspector();$('#selectionStatus').textContent='Ничего не выбрано';scheduleSave();toast('Объект удалён');}
function checkpoint(){if(!world)return;try{undoStack.push({scene:world.toJSON(),sceneBackground:scene.background?hexColor(scene.background):'#161d27',config:structuredClone(runtimeConfig)});if(undoStack.length>35)undoStack.shift();redoStack=[];updateHistoryButtons();}catch(e){console.warn('History checkpoint failed',e);}}
function updateHistoryButtons(){$('#undoBtn').disabled=!undoStack.length;$('#redoBtn').disabled=!redoStack.length;}
function restoreSnapshot(snap){try{const parsed=new THREE.ObjectLoader().parse(snap.scene);scene.remove(world);world=parsed;world.name='GoldCoin World';scene.add(world);scene.background=new THREE.Color(snap.sceneBackground||'#161d27');runtimeConfig=mergeDeep(structuredClone(defaults),snap.config||{});sceneObjects.clear();selected=null;transform.detach();renderTree();renderInspector();applyAllControls();saveLocal();render();}catch(e){console.error(e);toast('Не удалось восстановить историю');}}
function undo(){if(!undoStack.length)return;redoStack.push({scene:world.toJSON(),sceneBackground:scene.background?hexColor(scene.background):'#161d27',config:structuredClone(runtimeConfig)});const snap=undoStack.pop();restoreSnapshot(snap);updateHistoryButtons();}
function redo(){if(!redoStack.length)return;undoStack.push({scene:world.toJSON(),sceneBackground:scene.background?hexColor(scene.background):'#161d27',config:structuredClone(runtimeConfig)});const snap=redoStack.pop();restoreSnapshot(snap);updateHistoryButtons();}
function scheduleSave(){clearTimeout(saveTimer);$('#saveState').textContent='Есть изменения…';saveTimer=setTimeout(saveLocal,350);}
function saveLocal(){try{const sceneJson=world.toJSON();const sceneString=JSON.stringify(sceneJson);if(sceneString.length>3_700_000){toast('Сцена слишком большая для автосохранения. Экспортируй проект в JSON.');return;}localStorage.setItem(PROJECT_KEY,JSON.stringify({version:2,scene:sceneJson,sceneBackground:scene.background?hexColor(scene.background):'#161d27',updatedAt:Date.now()}));localStorage.setItem(RUNTIME_KEY,JSON.stringify(runtimeConfig));$('#saveState').textContent='Сохранено локально';}catch(e){console.error(e);$('#saveState').textContent='Ошибка сохранения';toast('Не хватило места в хранилище браузера. Используй экспорт проекта.');}}
function restoreScene(){try{const saved=JSON.parse(localStorage.getItem(PROJECT_KEY)||'null');if(saved?.scene){const parsed=new THREE.ObjectLoader().parse(saved.scene);scene.remove(world);world=parsed;scene.add(world);if(saved.sceneBackground)scene.background=new THREE.Color(saved.sceneBackground);}}catch(e){console.warn('Scene restore skipped',e);}}
function exportProject(){const project={format:'goldcoin-studio-project',version:2,appVersion:'3.3.0',scene:world.toJSON(),sceneBackground:scene.background?hexColor(scene.background):'#161d27',runtimeConfig,exportedAt:new Date().toISOString()};jsonDownload('GoldCoin-Studio-Project.json',project);toast('Проект экспортирован в JSON');}
function importProject(file){const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(data.format!=='goldcoin-studio-project'||!data.scene)throw new Error('Unsupported project');checkpoint();restoreSnapshot({scene:data.scene,sceneBackground:data.sceneBackground,config:data.runtimeConfig||defaults});toast('Проект импортирован');}catch(e){toast('Не удалось прочитать проект JSON');console.error(e);}};reader.readAsText(file);}
function exportGlb(){const exporter=new GLTFExporter();exporter.parse(world,result=>{const blob=result instanceof ArrayBuffer?new Blob([result],{type:'model/gltf-binary'}):new Blob([JSON.stringify(result)],{type:'model/gltf+json'});download('GoldCoin-Scene.glb',blob);toast('3D-сцена экспортирована в GLB');},err=>{console.error(err);toast('Ошибка экспорта GLB');},{binary:true,onlyVisible:true});}
function exportHamsterGlb(){let hamster=sceneObjects.get('hamster');if(!hamster){toast('Группа хомяка не найдена в сцене');return;}const exporter=new GLTFExporter();exporter.parse(hamster,result=>{const blob=result instanceof ArrayBuffer?new Blob([result],{type:'model/gltf-binary'}):new Blob([JSON.stringify(result)],{type:'model/gltf+json'});download('hamster-custom.glb',blob);toast('Модель хомяка экспортирована. Помести её в goldcoin/assets/');},err=>{console.error(err);toast('Не удалось экспортировать хомяка');},{binary:true,onlyVisible:true});}
function importModel(file){const loader=new GLTFLoader();const reader=new FileReader();reader.onload=()=>{loader.parse(reader.result,'',gltf=>{checkpoint();gltf.scene.name=file.name.replace(/\.(glb|gltf)$/i,'');gltf.scene.traverse(o=>{if(!o.userData.editorId)assignId(o,'import-'+Math.random().toString(36).slice(2,10));});world.add(gltf.scene);selectObject(gltf.scene);renderTree();scheduleSave();toast('3D-модель импортирована');},err=>{console.error(err);toast('Не удалось загрузить модель');});};reader.readAsArrayBuffer(file);}

function persistRuntime(){try{localStorage.setItem(RUNTIME_KEY,JSON.stringify(runtimeConfig));}catch(e){toast('Не удалось сохранить игровые настройки');}}
function applyPreview(){
  const ui=runtimeConfig.ui;const frame=$('#gamePreviewFrame');
  const preview={...runtimeConfig,ui:{...ui}};
  if(frame?.contentWindow){try{frame.contentWindow.postMessage({type:'gc-studio-config-update',config:preview},location.origin);}catch(e){}}
  const fake=$('#fakeGame');if(fake){fake.style.setProperty('--gc-gold',ui.accent);fake.style.setProperty('--gold',ui.accent);fake.style.setProperty('--gc-surface',ui.surface);fake.style.setProperty('--gc-surface-raised',ui.raised);fake.style.setProperty('--gc-radius-card',ui.radius+'px');fake.style.backgroundColor=ui.surface;fake.style.borderRadius=(ui.radius)+'px';}
}
function rgbToHex(value){if(!value)return '#171c25';if(value.startsWith('#'))return value;const m=value.match(/\d+/g);if(!m||m.length<3)return '#171c25';return '#'+m.slice(0,3).map(v=>Number(v).toString(16).padStart(2,'0')).join('');}
function setLayoutSelection(data){selectedLayoutKey=data.key;$('#layoutSelectionLabel').textContent=data.label||data.key;const r=runtimeConfig.layoutRules[selectedLayoutKey]||{};$('#layoutBackground').value=r.background||rgbToHex(data.background);$('#layoutColor').value=r.color||rgbToHex(data.color);$('#layoutRadius').value=r.radius??Math.max(0,Math.min(48,Math.round(data.radius??18)));$('#layoutPadding').value=r.padding??Math.max(0,Math.min(40,Math.round(data.padding??12)));$('#layoutWidth').value=r.width??Math.max(40,Math.min(100,Math.round(data.width??100)));$('#layoutFont').value=r.fontSize??Math.max(8,Math.min(34,Math.round(data.fontSize??14)));$('#layoutX').value=r.x??0;$('#layoutY').value=r.y??0;$('#layoutHidden').checked=!!r.hidden;updateLayoutOutputs();}
function updateLayoutOutputs(){for(const [id,suffix] of [['layoutRadius',' px'],['layoutPadding',' px'],['layoutWidth','%'],['layoutFont',' px'],['layoutX',' px'],['layoutY',' px']])$('#'+id+'Out').textContent=$('#'+id).value+suffix;}
function applySelectedLayout(){if(!selectedLayoutKey)return;const r={background:$('#layoutBackground').value,color:$('#layoutColor').value,radius:Number($('#layoutRadius').value),padding:Number($('#layoutPadding').value),width:Number($('#layoutWidth').value),fontSize:Number($('#layoutFont').value),x:Number($('#layoutX').value),y:Number($('#layoutY').value),hidden:$('#layoutHidden').checked};runtimeConfig.layoutRules[selectedLayoutKey]=r;persistRuntime();updateLayoutOutputs();const frame=$('#gamePreviewFrame');frame?.contentWindow?.postMessage({type:'gc-studio-apply-layout',key:selectedLayoutKey,rule:r},location.origin);$('#saveState').textContent='Макет сохранён локально';}
function resetSelectedLayout(){if(!selectedLayoutKey)return;delete runtimeConfig.layoutRules[selectedLayoutKey];persistRuntime();const frame=$('#gamePreviewFrame');frame?.contentWindow?.postMessage({type:'gc-studio-apply-layout',key:selectedLayoutKey,rule:null},location.origin);toast('Стиль элемента сброшен');}
function setupLayoutEditor(){const frame=$('#gamePreviewFrame');frame.addEventListener('load',()=>{frame.contentWindow?.postMessage({type:'gc-studio-config-update',config:runtimeConfig},location.origin);});window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow||!e.data)return;if(e.data.type==='gc-studio-selected')setLayoutSelection(e.data);if(e.data.type==='gc-studio-layout-drag'&&e.data.key===selectedLayoutKey){$('#layoutX').value=String(clamp(e.data.x,-180,180));$('#layoutY').value=String(clamp(e.data.y,-180,180));applySelectedLayout();}if(e.data.type==='gc-studio-preview-ready'){frame.contentWindow.postMessage({type:'gc-studio-config-update',config:runtimeConfig},location.origin);}});for(const id of ['layoutBackground','layoutColor','layoutRadius','layoutPadding','layoutWidth','layoutFont','layoutX','layoutY','layoutHidden']){ $('#'+id).addEventListener('focus',checkpoint); $('#'+id).addEventListener('input',applySelectedLayout); }$('#layoutResetBtn').addEventListener('click',resetSelectedLayout);}

function applyAllControls(){const c=runtimeConfig;$('#uiAccent').value=c.ui.accent;$('#uiSurface').value=c.ui.surface;$('#uiRaised').value=c.ui.raised;$('#uiText').value=c.ui.text||'#f5f7fb';$('#uiPage').value=c.ui.pageBackground||'#0e121a';$('#sceneBackground').value=scene?.background?hexColor(scene.background):'#161d27';$('#use3DHamster').checked=!!c.assets.use3D;$('#uiRadius').value=c.ui.radius;$('#uiScale').value=c.ui.scale;$('#uiDensity').value=c.ui.density;$('#customCss').value=c.ui.customCss||'';$('#brandingEyebrow').value=c.branding.welcomeEyebrow||'';$('#brandingSubtitle').value=c.branding.welcomeSubtitle||'';$('#brandingTapLabel').value=c.branding.tapLabel||'';$('#tapMultiplier').value=c.gameplay.tapMultiplier;$('#energyCost').value=c.gameplay.energyCost;$('#regenMultiplier').value=c.gameplay.regenMultiplier;$('#energyCapacity').value=c.gameplay.energyCapacity;$('#boostMultiplier').value=c.gameplay.boostMultiplier;$('#tapScale').value=c.animation.tapScale;$('#tapDuration').value=c.animation.tapDuration;$('#motionSpeed').value=c.animation.motionSpeed;$('#assetHamsterPreview').src=c.assets.hamsterDataUrl||'../goldcoin/assets/hamster.webp';updateOutputs();applyPreview();}
function updateOutputs(){const c=runtimeConfig;$('#radiusValue').textContent=c.ui.radius+' px';$('#scaleValue').textContent=c.ui.scale+'%';$('#densityValue').textContent=['Компактная','Обычная','Свободная'][c.ui.density]||'Обычная';$('#tapMultiplierValue').textContent=c.gameplay.tapMultiplier.toFixed(2)+'×';$('#energyCostValue').textContent=String(c.gameplay.energyCost);$('#regenValue').textContent=c.gameplay.regenMultiplier.toFixed(2)+'×';$('#capacityValue').textContent=c.gameplay.energyCapacity.toFixed(2)+'×';$('#boostValue').textContent=c.gameplay.boostMultiplier.toFixed(2)+'×';$('#tapScaleValue').textContent=(c.animation.tapScale*100).toFixed(1)+'%';$('#tapDurationValue').textContent=c.animation.tapDuration+' мс';$('#motionSpeedValue').textContent=c.animation.motionSpeed.toFixed(2)+'×';}
function bindRange(id,path,min,max,step){const el=$('#'+id);el.addEventListener('focus',checkpoint);el.addEventListener('input',()=>{let [a,b]=path.split('.');runtimeConfig[a][b]=clamp(el.value,min,max);updateOutputs();applyPreview();persistRuntime();});el.addEventListener('change',()=>{scheduleSave();toast('Параметр обновлён локально');});}
function bindSettings(){
  for(const [id,key] of [['uiAccent','accent'],['uiSurface','surface'],['uiRaised','raised'],['uiText','text'],['uiPage','pageBackground']]){ $('#'+id).addEventListener('focus',checkpoint); $('#'+id).addEventListener('input',e=>{runtimeConfig.ui[key]=e.target.value;applyPreview();persistRuntime();}); }
  for(const [id,key,min,max,step] of [['uiRadius','radius',8,32,1],['uiScale','scale',85,115,1],['uiDensity','density',0,2,1]]){ $('#'+id).addEventListener('focus',checkpoint); $('#'+id).addEventListener('input',e=>{runtimeConfig.ui[key]=clamp(e.target.value,min,max);updateOutputs();applyPreview();persistRuntime();}); }
  bindRange('tapMultiplier','gameplay.tapMultiplier',.25,5,.05);bindRange('energyCost','gameplay.energyCost',0,20,.5);bindRange('regenMultiplier','gameplay.regenMultiplier',.25,4,.05);bindRange('energyCapacity','gameplay.energyCapacity',1,4,.1);bindRange('boostMultiplier','gameplay.boostMultiplier',1,5,.1);
  bindRange('tapScale','animation.tapScale',.94,1,.005);bindRange('tapDuration','animation.tapDuration',60,300,5);bindRange('motionSpeed','animation.motionSpeed',.5,2,.05);
  $('#applyCssBtn').addEventListener('click',()=>{checkpoint();runtimeConfig.ui.customCss=$('#customCss').value.slice(0,8000).replace(/<\/style/gi,'');persistRuntime();toast('CSS сохранён в настройках проекта');});
  $('#applyBrandingBtn').addEventListener('click',()=>{checkpoint();runtimeConfig.branding.welcomeEyebrow=$('#brandingEyebrow').value.slice(0,60);runtimeConfig.branding.welcomeSubtitle=$('#brandingSubtitle').value.slice(0,140);runtimeConfig.branding.tapLabel=$('#brandingTapLabel').value.slice(0,24);persistRuntime();toast('Тексты сохранены локально');});
  $('#motionPreviewBtn').addEventListener('click',()=>{const orb=$('#demoOrb');orb.style.animationDuration=(runtimeConfig.animation.tapDuration*5/runtimeConfig.animation.motionSpeed)+'ms';orb.classList.remove('play');void orb.offsetWidth;orb.classList.add('play');});
  $('#hamsterUpload').addEventListener('change',e=>{const file=e.target.files?.[0];if(!file)return;checkpoint();if(file.size>ASSET_LIMIT){toast('Файл больше 1,5 МБ. Уменьши изображение и попробуй снова.');e.target.value='';return;}const r=new FileReader();r.onload=()=>{runtimeConfig.assets.hamsterDataUrl=String(r.result);$('#assetHamsterPreview').src=String(r.result);persistRuntime();toast('Изображение применено локально');};r.readAsDataURL(file);});
  $('#resetHamsterBtn').addEventListener('click',()=>{runtimeConfig.assets.hamsterDataUrl='';$('#assetHamsterPreview').src='../goldcoin/assets/hamster.webp';persistRuntime();toast('Оригинальный хомяк восстановлен');});
  $('#use3DHamster').addEventListener('focus',checkpoint);$('#use3DHamster').addEventListener('change',e=>{runtimeConfig.assets.use3D=e.target.checked;persistRuntime();applyPreview();toast(e.target.checked?'3D-хомяк включён. Перезагрузи игру для проверки.':'Обычный хомяк включён.');});
  $('#exportRuntimeBtn').addEventListener('click',()=>{const data={format:'goldcoin-runtime-overrides',version:1,config:runtimeConfig};const js='/* Generated by GoldCoin Studio 3.3.0. Safe to edit with the Studio. */\nwindow.GoldCoinStudioPreset = '+JSON.stringify(data.config,null,2)+';\n';download('game-overrides.js',new Blob([js],{type:'text/javascript'}));toast('Runtime-конфиг экспортирован');});
  $('#importRuntimeBtn').addEventListener('click',()=>$('#runtimeFile').click());
  $('#runtimeFile').addEventListener('change',e=>{const file=e.target.files?.[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const raw=JSON.parse(r.result);runtimeConfig=mergeDeep(structuredClone(defaults),raw.config||raw);persistRuntime();applyAllControls();toast('Runtime-конфиг импортирован');}catch{toast('Файл настроек не распознан');}};r.readAsText(file);});
}

async function loadSourceFile(){const path=$('#sourceFileSelect').value;const label=$('#sourceFileSelect').selectedOptions[0]?.textContent||path;$('#sourceFileStatus').textContent='Загрузка…';try{const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw new Error('HTTP '+response.status);$('#sourceEditor').value=await response.text();$('#sourceEditor').dataset.path=path;$('#sourceEditor').dataset.filename=path.split('/').pop();$('#sourceFileStatus').textContent='Загружен: '+label;}catch(e){$('#sourceFileStatus').textContent='Не удалось загрузить. Проверь публикацию по HTTPS.';toast('Не удалось открыть исходный файл');}}
function downloadEditedSource(){const text=$('#sourceEditor').value;const name=$('#sourceEditor').dataset.filename;if(!name){toast('Сначала открой исходный файл');return;}download(name,new Blob([text],{type:name.endsWith('.css')?'text/css':name.endsWith('.html')?'text/html':'text/javascript'}));toast('Изменённый файл скачан');}

function switchTab(tab){$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$$('[data-workspace]').forEach(w=>w.classList.toggle('active',w.dataset.workspace===tab));if(tab==='scene'&&rendererReady){requestAnimationFrame(()=>fitRendererToHost());setTimeout(()=>fitRendererToHost(),80);}}
function focusSelected(){if(!selected)return;const box=new THREE.Box3().setFromObject(selected);const size=box.getSize(new THREE.Vector3()).length();const center=box.getCenter(new THREE.Vector3());orbit.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(size*.7,size*.5,size*1.6));orbit.update();}
function resetView(){camera.position.set(5.3,4.1,8.2);orbit.target.set(0,1.45,0);orbit.update();}
function bindToolbar(){
  $$('.tab').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
  $$('[data-mode]').forEach(b=>b.addEventListener('click',()=>{transform.setMode(b.dataset.mode);$$('[data-mode]').forEach(x=>x.classList.toggle('active',x===b));}));
  $$('[data-view]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.view==='front'){camera.position.set(0,2,10);orbit.target.set(0,1.4,0);}else if(b.dataset.view==='top'){camera.position.set(0,11,.01);orbit.target.set(0,0,0);}else resetView();orbit.update();}));
  $('#gridToggle').addEventListener('click',()=>{grid.visible=!grid.visible;$('#gridToggle').textContent=grid.visible?'Сетка ✓':'Сетка';});
  $('#sceneBackground').addEventListener('focus',checkpoint);$('#sceneBackground').addEventListener('input',e=>{if(scene){scene.background.set(e.target.value);render();}});$('#sceneBackground').addEventListener('change',()=>{scheduleSave();});
  $('#focusBtn').addEventListener('click',focusSelected);$('#resetViewBtn').addEventListener('click',resetView);
  $('#addObjectBtn').addEventListener('click',()=>addPrimitive($('#newObjectType').value));
  $('#duplicateBtn').addEventListener('click',duplicateSelected);$('#deleteBtn').addEventListener('click',deleteSelected);$('#saveBtn').addEventListener('click',()=>{saveLocal();persistRuntime();toast('Проект сохранён в этом браузере');});
  $('#exportProjectBtn').addEventListener('click',exportProject);$('#importProjectBtn').addEventListener('click',()=>$('#projectFile').click());$('#exportGlbBtn').addEventListener('click',exportGlb);$('#projectFile').addEventListener('change',e=>{if(e.target.files?.[0])importProject(e.target.files[0]);e.target.value='';});
  $('#modelFile').addEventListener('change',e=>{if(e.target.files?.[0])importModel(e.target.files[0]);e.target.value='';});
  const importButton=document.createElement('button');importButton.className='mini-btn';importButton.textContent='Импорт GLB';importButton.addEventListener('click',()=>$('#modelFile').click());$('.view-tools').appendChild(importButton);
  $('#undoBtn').addEventListener('click',undo);$('#redoBtn').addEventListener('click',redo);$('#exportHamsterGlbBtn').addEventListener('click',exportHamsterGlb);$('#loadSourceBtn').addEventListener('click',loadSourceFile);$('#downloadSourceBtn').addEventListener('click',downloadEditedSource);$('#treeSearch').addEventListener('input',renderTree);$('#expandTreeBtn').addEventListener('click',renderTree);
  window.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveLocal();persistRuntime();toast('Сохранено');}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}else if(e.key.toLowerCase()==='w')transform?.setMode('translate');else if(e.key.toLowerCase()==='e')transform?.setMode('rotate');else if(e.key.toLowerCase()==='r')transform?.setMode('scale');else if(e.key==='Delete')deleteSelected();});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

bindToolbar();bindSettings();setupLayoutEditor();applyAllControls();init3D();
