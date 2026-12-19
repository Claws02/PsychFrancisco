import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#8fc5cd');
scene.fog = new THREE.Fog('#8fc5cd', 42, 125);
const camera = new THREE.PerspectiveCamera(55, innerWidth/innerHeight, .1, 220);
camera.position.set(0, 8, 13);

scene.add(new THREE.HemisphereLight('#e9f7f4','#637b70',2.1));
const sun = new THREE.DirectionalLight('#fff2cf',2.7); sun.position.set(-25,35,18); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const mats={grass:mat('#91b99a'),road:mat('#48545a'),sidewalk:mat('#d7c8a9'),white:mat('#f5e8d2'),coral:mat('#e87b62'),yellow:mat('#f1c84b'),blue:mat('#438da7'),dark:mat('#263943'),glass:mat('#8fc4c9'),green:mat('#4d8a69'),red:mat('#bf594c'),purple:mat('#8879a8'),wood:mat('#9d7954')};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mats.grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);

function box(parent,x,y,z,w,h,d,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,x,y,z,r1,r2,h,material){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function makeBuilding(x,z,w,d,h,color,roof='#b65e4c'){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 box(g,0,h/2,0,w,h,d,mat(color));box(g,0,h+.12,0,w+.25,.25,d+.25,mat(roof));
 for(let yy=1.1;yy<h-.3;yy+=1.45)for(let xx=-w/2+.8;xx<w/2-.4;xx+=1.55){box(g,xx,yy,d/2+.012,.62,.72,.04,mats.glass);box(g,xx,yy,-d/2-.012,.62,.72,.04,mats.glass)}
 box(g,0,.8,d/2+.035,1.05,1.6,.08,mat('#604b3d'));
 return g;
}
// Waterfront promenade and city blocks
box(scene,0,-.03,-29,180,.1,18,mat('#c6b48d'));
box(scene,0,-.02,-45,180,.1,16,mat('#4c9eae'));
box(scene,0,.02,-36,180,.12,2.3,mat('#e8d7b6'));
for(let x=-62;x<65;x+=14){makeBuilding(x,9,9,8,5+Math.random()*3,['#f0dfc1','#e8d2ae','#d9c4a2','#f3e6ce'][Math.floor(Math.random()*4)]);makeBuilding(x+6,-8,6,7,4+Math.random()*3,'#e9d9bd','#bd7458')}
box(scene,0,.05,-23,125,.14,8,mats.road);
for(let x=-60;x<60;x+=9)box(scene,x,.14,-23,.9,.02,.13,mat('#eee5cc'));
box(scene,0,.08,13,125,.14,9,mats.road);
for(let x=-60;x<60;x+=9)box(scene,x,.17,13,.9,.02,.13,mat('#eee5cc'));
box(scene,-18,.02,-3,7,.12,85,mats.road);box(scene,26,.02,-3,7,.12,85,mats.road);
for(let x of [-14.3,-21.7,22.3,29.7]){box(scene,x,.2,-3,.25,.22,85,mats.sidewalk)}
// Pier
box(scene,0,.05,-53,17,.25,25,mat('#a67f59'));
for(let x=-7;x<=7;x+=3.5)for(let z=-63;z<=-43;z+=4)cylinder(scene,x,-1.1,z,.18,.18,2.5,mat('#73573e'));
for(let x=-6;x<=6;x+=3){box(scene,x,.35,-54,.15,.35,21,mat('#76583d'))}
for(let x=-5;x<=5;x+=5){cylinder(scene,x,1.1,-58,.18,.18,2.1,mat('#fff0cf'));const lamp=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),mats.yellow);lamp.position.set(x,2.2,-58);scene.add(lamp)}
// Palm trees
function palm(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cylinder(g,0,2,0,.22,.34,4,mat('#8b6746'));for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=box(g,Math.cos(a)*1.15,4.05+Math.sin(i*3)*.12,Math.sin(a)*1.15,.22,.12,2.5,mat('#397b5b'));leaf.rotation.y=-a;leaf.rotation.x=-.25} }
for(let x=-55;x<=55;x+=11){palm(x,-31);palm(x,19)}
// Psych office
makeBuilding(-34,3,11,9,5.3,'#f1e2c7','#c66b54');
const psychSign=box(scene,-34,5.6,7.65,5.6,.7,.16,mat('#274b59')); 
// decorative sign lettering via sprite canvas
function sign(text,x,y,z,w,h){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#274b59';ctx.fillRect(0,0,512,128);ctx.fillStyle='#f4cf58';ctx.font='bold 72px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64);const tex=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,y,z);scene.add(m)}
sign('PSYCH',-34,5.6,7.76,5.4,.66);
makeBuilding(42,1,12,10,6,'#e9d9bd','#b85f4e');sign('S.B.P.D.',42,6.2,6.1,6,.65);
// Benches, kiosks, clue props
function bench(x,z){box(scene,x,.55,z,2.5,.18,.55,mats.wood);for(let dx of [-.9,.9])box(scene,x+dx,.28,z,.13,.55,.13,mats.dark)}
bench(-8,-47);bench(7,-45);bench(-29,-17);
function createPerson(x,z,color,scale=1){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cylinder(g,0,.95,0,.32,.34,1.05,mat(color));const head=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12),mat('#c88e6c'));head.position.y=1.68;g.add(head);cylinder(g,0,2.02,0,.34,.34,.15,mat('#4a3c35'));return g}
const gus=createPerson(-5,-20,'#7b9bb1');const witness=createPerson(3,-50,'#d27d62');const officer=createPerson(41,-10,'#344d69');
function createCar(){const g=new THREE.Group();g.position.set(-2,0,-15);scene.add(g);box(g,0,.62,0,2.5,.7,4.1,mat('#367caa'));box(g,0,1.22,-.05,1.9,.65,2.1,mat('#75b6c4'));box(g,0,1.22,1.95,1.6,.45,.06,mat('#1f4355'));for(let x of [-1.1,1.1])for(let z of [-1.25,1.25]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.22,16),mat('#202b30'));w.rotation.z=Math.PI/2;w.position.set(x,.4,z);g.add(w)}box(g,0,.55,-2.08,1.6,.25,.08,mat('#e8d9b8'));return g}
const car=createCar();let driving=false,active='shawn',player=new THREE.Group();scene.add(player);const body=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.75,4,8),mat('#e3a85e'));body.position.y=.85;player.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),mat('#c88e6c'));head.position.y=1.55;player.add(head);player.position.set(-2,0,-14);
const clues=[
 {name:'Scuffed railing',x:-5,z:-51,headline:'The railing tells a story.',desc:'Fresh scrape marks. Someone moved quickly, and not gracefully.',detail:'The scrape marks are on the outside edge, not the walkway side.',fact:'A fresh scrape on the seaward edge of the railing.'},
 {name:'Blue thread',x:5,z:-47,headline:'A little thread, a big problem.',desc:'A bright blue fiber is caught in the bench slat.',detail:'The thread is a distinctive shade of blue. It matches a uniform detail.',fact:'A bright blue fiber snagged on the pier bench.'},
 {name:'Wet footprint',x:1,z:-58,headline:'That footprint is out of place.',desc:'The boards are mostly dry, but one partial print is damp.',detail:'The print points toward the parking area, not the water.',fact:'A damp shoe print points back toward the parking area.'}
];
let found=new Set(),nearby=null,visionIndex=0,dialogueQueue=[],dialogueOpen=false,objective=0;
const interactables=[
 ...clues.map((c,i)=>({type:'clue',ref:c,label:c.name,x:c.x,z:c.z})),
 {type:'gus',label:'Talk to Gus',x:-5,z:-20},
 {type:'car',label:'Get in the Blueberry',x:-2,z:-15},
 {type:'witness',label:'Question the witness',x:3,z:-50},
 {type:'office',label:'Visit Psych office',x:-34,z:3}
];
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();if(e.key==='Escape'){closeAll()}if(e.key.toLowerCase()==='e')interact();if(e.key.toLowerCase()==='v')toggleVision();if(e.key==='Tab'){e.preventDefault();switchCharacter()}if(e.key.toLowerCase()==='m')toggleMap();if(e.key==='Enter'&&dialogueOpen)nextDialogue()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function switchCharacter(){if(dialogueOpen||!document.querySelector('#visionOverlay').classList.contains('hidden'))return;active=active==='shawn'?'gus':'shawn';document.querySelector('#characterName').textContent=active==='shawn'?'SHAWN SPENCER':'BURTON “GUS” GUSTER';document.querySelector('#portrait').textContent=active==='shawn'?'S':'G';document.querySelector('#characterTrait').textContent=active==='shawn'?'Sharp eyes · questionable methods':'Research brain · snack radar';showToast(active==='shawn'?'Shawn is back in the driver’s seat.':'Gus is taking over. Please be normal.')}
function showToast(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove('show'),1900)}
function toggleMap(){document.querySelector('#mapOverlay').classList.toggle('hidden')}
function toggleVision(){if(dialogueOpen)return;const el=document.querySelector('#visionOverlay');if(!el.classList.contains('hidden')){el.classList.add('hidden');return}visionIndex=0;renderVision();el.classList.remove('hidden')}
function renderVision(){const c=clues[visionIndex];document.querySelector('#visionHeadline').textContent=c.headline;document.querySelector('#visionDescription').textContent=c.desc;document.querySelector('#visionClue').textContent=found.has(visionIndex)?c.fact:'A fragment of the scene comes back into focus. Look carefully: '+c.detail;document.querySelector('#visionCount').textContent=`${visionIndex+1} / ${clues.length}`;document.querySelector('#visionStage').textContent=`SHAWN'S RECALL · 0${visionIndex+1}`}
document.querySelector('#visionPrev').onclick=()=>{visionIndex=(visionIndex+clues.length-1)%clues.length;renderVision()};document.querySelector('#visionNext').onclick=()=>{visionIndex=(visionIndex+1)%clues.length;renderVision()};document.querySelector('#closeVision').onclick=()=>document.querySelector('#visionOverlay').classList.add('hidden');document.querySelector('#visionBtn').onclick=toggleVision;
function openDialogue(speaker,text){dialogueQueue=[{speaker,text}];dialogueOpen=true;renderDialogue();document.querySelector('#dialogue').classList.remove('hidden')}
function renderDialogue(){const d=dialogueQueue[0];document.querySelector('#speaker').textContent=d.speaker;document.querySelector('#dialogueText').textContent=d.text}
function nextDialogue(){dialogueQueue.shift();if(dialogueQueue.length){renderDialogue()}else{dialogueOpen=false;document.querySelector('#dialogue').classList.add('hidden')}}
document.querySelector('#dialogueContinue').onclick=nextDialogue;
function interact(){if(dialogueOpen)return;if(!nearby){showToast('Nothing close enough to interact with.');return}const o=nearby;if(o.type==='clue'){const i=clues.indexOf(o.ref);if(found.has(i)){openDialogue('SHAWN',`Already got it. ${o.ref.fact} Let's not over-investigate a railing.`);return}found.add(i);showToast(`CLUE FOUND · ${o.ref.name.toUpperCase()}`);openDialogue(active==='shawn'?'SHAWN':'GUS',active==='shawn'?`${o.ref.fact} Huh. Probably nothing. (Definitely something.)`:`I found something. ${o.ref.fact} I would like credit for this discovery.`);updateProgress();if(found.size===3){objective=1;updateObjective()}}
else if(o.type==='car'){driving=!driving;if(driving){player.visible=false;showToast('BLUEBERRY READY · DRIVE SAFE-ISH');}else{player.visible=true;player.position.copy(car.position);player.position.x+=2.3;showToast('Back on foot.');}document.querySelector('#modeLabel').textContent=driving?'DRIVING':'ON FOOT'}
else if(o.type==='gus'){openDialogue('GUS',found.size<3?`Shawn, we need three solid clues before we go accusing people. I am not getting dragged into another “psychic” press conference.`:`Okay, we have the scuff, the blue thread, and the wet print. Those details don't line up with the witness's story. Let's go ask a few more questions.`)}
else if(o.type==='witness'){openDialogue('WITNESS',found.size<3?'I already told the police what I saw. I was nowhere near the railing. I left before anything happened.':'I... might have come back to get my jacket. It was blue. Why are you looking at my shoes?');if(found.size===3){objective=2;updateObjective()}}
else if(o.type==='office'){openDialogue('SHAWN','Welcome to Psych. We solve cases, make friends, and occasionally invoice the police for things Gus already owns.')}
}
function updateProgress(){document.querySelector('#progressFill').style.width=(found.size/3*100)+'%';document.querySelector('#progressText').textContent=`${found.size} / 3 clues`}
function updateObjective(){if(objective===1){document.querySelector('#objectiveTitle').textContent='Compare notes with Gus';document.querySelector('#objectiveText').textContent='You found three details. Head back to Gus and see what the evidence says together.'}else if(objective===2){document.querySelector('#objectiveTitle').textContent='Question the witness';document.querySelector('#objectiveText').textContent='The witness has changed their story. Ask about the jacket and the damp footprint.'}else if(objective>=3){document.querySelector('#objectiveTitle').textContent='Case closed…-ish';document.querySelector('#objectiveText').textContent='You have a theory. Gus has concerns. This is how it usually goes.'}}
document.querySelector('#switchBtn').onclick=switchCharacter;document.querySelector('#mapBtn').onclick=toggleMap;document.querySelector('#closeMap').onclick=toggleMap;document.querySelector('#helpBtn').onclick=()=>document.querySelector('#helpOverlay').classList.remove('hidden');document.querySelector('#closeHelp').onclick=()=>document.querySelector('#helpOverlay').classList.add('hidden');
function closeAll(){document.querySelectorAll('.vision-overlay,.map-overlay,.help-overlay').forEach(x=>x.classList.add('hidden'));if(dialogueOpen)nextDialogue()}
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
function updateHint(){nearby=null;let best=3.4;for(const o of interactables){const d=distance(player.position,o);if(d<best){best=d;nearby=o}}const hint=document.querySelector('#hint');if(nearby){hint.innerHTML=`<kbd>E</kbd> ${nearby.label}`;hint.classList.add('visible')}else hint.classList.remove('visible')}
function moveActor(dt){if(dialogueOpen||!document.querySelector('#visionOverlay').classList.contains('hidden')||!document.querySelector('#helpOverlay').classList.contains('hidden'))return;const forward=(keys.w?1:0)-(keys.s?1:0),side=(keys.d?1:0)-(keys.a?1:0);if(!forward&&!side)return;const speed=driving?13:5.4;const v=new THREE.Vector3(side,0,-forward).normalize().multiplyScalar(speed*dt);if(driving){car.position.add(v);car.position.x=THREE.MathUtils.clamp(car.position.x,-62,62);car.position.z=THREE.MathUtils.clamp(car.position.z,-68,30);car.rotation.y=Math.atan2(v.x,-v.z)}else{player.position.add(v);player.position.x=THREE.MathUtils.clamp(player.position.x,-66,66);player.position.z=THREE.MathUtils.clamp(player.position.z,-68,34);player.rotation.y=Math.atan2(v.x,-v.z)}}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);moveActor(dt);if(driving){car.position.y=.02;const target=car.position.clone().add(new THREE.Vector3(0,6,10).applyAxisAngle(new THREE.Vector3(0,1,0),car.rotation.y));camera.position.lerp(target,.09);camera.lookAt(car.position.x,1,car.position.z)}else{const target=player.position.clone().add(new THREE.Vector3(0,6,10));camera.position.lerp(target,.09);camera.lookAt(player.position.x,1,player.position.z)}updateHint();renderer.render(scene,camera)}
const clock=new THREE.Clock();function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
openDialogue('GUS','Shawn, Chief Vick says we have a case at the pier. Please, for once, can we investigate before you start making up psychic stuff?');animate();
