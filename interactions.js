import * as THREE from 'three';

export function createHouseInteractionSystem(scene, player, interior) {
  const enter = document.createElement('button');
  enter.id='enter-house'; enter.textContent='ENTER HOUSE';
  const exit = document.createElement('button');
  exit.id='exit-house'; exit.textContent='EXIT HOUSE';
  document.body.append(enter,exit);
  let inside=false, savedPosition=null, savedYaw=0;
  const homes = [
    [-155,-178],[-120,-178],[-85,-178],[-50,-178],[50,-178],[85,-178],[120,-178],[155,-178],
    [-155,178],[-120,178],[-85,178],[-50,178],[50,178],[85,178],[120,178],[155,178]
  ];
  const door = new THREE.Vector3();
  function nearestHome() {
    let best=null, distance=Infinity;
    for (const [x,z] of homes) {
      door.set(x,0,z + (z<0 ? 4.5 : -4.5));
      const d=player.position.distanceTo(door);
      if(d<distance){distance=d;best={x,z};}
    }
    return distance<5 ? best : null;
  }
  enter.addEventListener('click',()=>{
    if(inside) return;
    const home=nearestHome(); if(!home) return;
    savedPosition=player.position.clone(); savedYaw=player.rotation.y;
    interior.visible=true;
    player.position.set(0,0,500);
    player.rotation.y=0;
    inside=true;
    enter.style.display='none'; exit.style.display='block';
  });
  exit.addEventListener('click',()=>{
    if(!inside || !savedPosition) return;
    player.position.copy(savedPosition);
    player.rotation.y=savedYaw;
    interior.visible=false;
    inside=false;
    exit.style.display='none';
  });
  return {
    update(){
      if(inside) return;
      const near=nearestHome();
      enter.style.display=near?'block':'none';
    },
    dispose(){enter.remove();exit.remove();}
  };
}
