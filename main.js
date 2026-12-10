import * as THREE from 'three';

const root = document.querySelector('#game-root');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb8ce);
scene.fog = new THREE.Fog(0x9bb8ce, 65, 230);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff, 0x59616b, 2.0));
const sun = new THREE.DirectionalLight(0xffedcf, 2.2);
sun.position.set(-35, 55, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const mat = (color, roughness=0.88) => new THREE.MeshStandardMaterial({ color, roughness });
const asphalt = mat(0x303943), sidewalk = mat(0xb9bdc0), concrete = mat(0x89939a);
const road = new THREE.Mesh(new THREE.PlaneGeometry(150, 18), asphalt);
road.rotation.x = -Math.PI/2; road.position.y = 0.02; road.receiveShadow = true; scene.add(road);
const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(18, 150), asphalt);
crossRoad.rotation.x = -Math.PI/2; crossRoad.position.y = 0.021; crossRoad.receiveShadow = true; scene.add(crossRoad);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(260,260), mat(0x66756d));
ground.rotation.x = -Math.PI/2; ground.position.y = -0.04; ground.receiveShadow = true; scene.add(ground);

function box(w,h,d, material,x,y,z, cast=true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  m.position.set(x,y,z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m;
}
// Sidewalks and lane markings
for (const s of [-1,1]) {
  const walkA = new THREE.Mesh(new THREE.PlaneGeometry(150, 5), sidewalk);
  walkA.rotation.x=-Math.PI/2; walkA.position.set(0,0.04,s*11.5); scene.add(walkA);
  const walkB = new THREE.Mesh(new THREE.PlaneGeometry(5,150), sidewalk);
  walkB.rotation.x=-Math.PI/2; walkB.position.set(s*11.5,0.041,0); scene.add(walkB);
}
for (let i=-65;i<=65;i+=8) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(3.2,0.025,0.16), mat(0xe6e8e8));
  dash.position.set(i,0.06,0); scene.add(dash);
  const dash2 = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.025,3.2), mat(0xe6e8e8));
  dash2.position.set(0,0.061,i); scene.add(dash2);
}

// Building blocks with window bands. These are temporary procedural placeholders;
// replace with authored, detailed 3D assets as production art is added.
const buildingColors = [0x7e8b96,0x9b9fa2,0x697985,0xb0a69c,0x78828a];
function building(x,z,w,d,h,index) {
  const bodyMat = mat(buildingColors[index % buildingColors.length]);
  box(w,h,d,bodyMat,x,h/2,z);
  const floorCount = Math.max(3, Math.floor(h/3.4));
  const cols = Math.max(2, Math.floor(w/2.8));
  for(let f=1; f<floorCount; f++) for(let c=0;c<cols;c++) {
    const winMat = new THREE.MeshStandardMaterial({color:0x263d50, roughness:0.35, metalness:0.15});
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.95,1.25,0.07),winMat);
    win.position.set(x-w/2+(c+0.6)*(w/cols),f*3.4,z-d/2-0.045);
    scene.add(win);
    const win2 = win.clone(); win2.position.z=z+d/2+0.045; scene.add(win2);
  }
  box(w,0.45,d,mat(0x303943),x,0.22,z);
}
const blocks = [
  [-22,-22,13,14,24],[-43,-25,15,17,34],[-23,24,15,16,29],[-45,27,14,15,20],
  [23,-23,15,15,32],[44,-25,14,16,25],[24,25,16,16,23],[45,27,15,15,37],
  [-68,0,18,22,31],[68,0,18,22,28]
];
blocks.forEach((b,i)=>building(...b,i));

// Streetlights
for(let i=-55;i<=55;i+=22) for(const side of [-1,1]) {
  box(0.16,5,0.16,concrete,side*14,2.5,i,false);
  box(1.5,0.12,0.12,mat(0x303943),side*14+0.65,4.95,i,false);
  const lamp = new THREE.PointLight(0xffe4b5,0.2,8); lamp.position.set(side*14+1.2,4.7,i); scene.add(lamp);
}

// Player placeholder: articulated capsule-like body, designed to be replaced by a rigged human asset.
const player = new THREE.Group(); scene.add(player);
const skin = mat(0xb98260), shirt = mat(0x202d3a), trousers = mat(0x20252b), shoes = mat(0x25211f);
function limb(radiusTop,radiusBottom,length,material,x,y,z) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop,radiusBottom,length,10),material);
  mesh.position.set(x,y,z); mesh.castShadow=true; player.add(mesh); return mesh;
}
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.43,0.62,4,8),shirt); torso.position.y=1.55; torso.castShadow=true; player.add(torso);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.27,16,12),skin); head.position.y=2.35; head.castShadow=true; player.add(head);
const hair = new THREE.Mesh(new THREE.SphereGeometry(0.275,16,8,0,Math.PI*2,0,Math.PI*0.52),mat(0x17191b)); hair.position.y=2.43; player.add(hair);
for(const side of [-1,1]) {
  limb(0.12,0.14,0.72,trousers,side*0.22,0.62,0);
  limb(0.13,0.11,0.68,shirt,side*0.52,1.58,0);
  const foot=box(0.22,0.13,0.42,shoes,side*0.22,0.12,-0.1); player.add(foot); scene.remove(foot);
}
player.position.set(0,0,5);

let yaw = 0, moveX = 0, moveY = 0, jumping = false, verticalVelocity = 0;
const joystick = document.querySelector('#joystick'), stick = document.querySelector('#stick');
let joyPointer = null;
function setJoy(e) {
  const r=joystick.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  let dx=e.clientX-cx, dy=e.clientY-cy, len=Math.hypot(dx,dy), max=42;
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  stick.style.transform=`translate(${dx}px,${dy}px)`;
  moveX=dx/max; moveY=dy/max;
}
joystick.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joystick.setPointerCapture(joyPointer);setJoy(e);});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)setJoy(e);});
function releaseJoy(){joyPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)';}
joystick.addEventListener('pointerup',releaseJoy); joystick.addEventListener('pointercancel',releaseJoy);

document.querySelector('#jump').addEventListener('pointerdown',()=>{if(player.position.y<0.02){verticalVelocity=5.2;jumping=true;}});
let lookPointer=null,lastX=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*0.34){lookPointer=e.pointerId;lastX=e.clientX;}});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId===lookPointer){yaw-=(e.clientX-lastX)*0.004;lastX=e.clientX;}});
renderer.domElement.addEventListener('pointerup',()=>lookPointer=null);
renderer.domElement.addEventListener('pointercancel',()=>lookPointer=null);

const clock=new THREE.Clock();
const forward=new THREE.Vector3(), right=new THREE.Vector3();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.035);
  const inputLen=Math.hypot(moveX,moveY);
  if(inputLen>0.08){
    forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
    right.set(Math.cos(yaw),0,-Math.sin(yaw));
    const direction=forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX)).normalize();
    player.position.addScaledVector(direction,dt*4.2);
    player.rotation.y=Math.atan2(direction.x,direction.z);
  }
  if(jumping || player.position.y>0){
    verticalVelocity-=14*dt; player.position.y+=verticalVelocity*dt;
    if(player.position.y<=0){player.position.y=0;verticalVelocity=0;jumping=false;}
  }
  const target=new THREE.Vector3(player.position.x,player.position.y+1.5,player.position.z);
  const camOffset=new THREE.Vector3(Math.sin(yaw)*7,4.1,Math.cos(yaw)*7);
  camera.position.lerp(target.clone().add(camOffset),1-Math.pow(0.001,dt));
  camera.lookAt(target);
  renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
});
