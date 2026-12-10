import * as THREE from 'three';
import { createFurniture } from './furniture.js';

export function createHouseInterior(scene) {
  const room = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({color:0xd8d0c2, roughness:0.9});
  const floor = new THREE.MeshStandardMaterial({color:0x92795e, roughness:0.85});
  const glass = new THREE.MeshStandardMaterial({color:0x54798c, roughness:0.25});
  function box(size, material, pos) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    m.position.set(...pos); m.castShadow=true; m.receiveShadow=true; room.add(m); return m;
  }
  // Interior is staged away from the city and becomes visible when entered.
  box([12,0.25,12],floor,[0,0,0]);
  box([12,6,0.25],wall,[0,3,-6]);
  box([0.25,6,12],wall,[-6,3,0]);
  box([0.25,6,12],wall,[6,3,0]);
  box([12,6,0.25],wall,[0,3,6]);
  // Interior wall creates distinct bedroom and living/kitchen zones.
  box([0.18,3.2,4.8],wall,[0,1.6,2.8]);
  // Door opening marker and windows
  box([2.0,1.5,0.08],glass,[-3.2,3.5,-5.82]);
  box([2.0,1.5,0.08],glass,[3.2,3.5,-5.82]);
  createFurniture(room);
  room.position.set(0,0,500);
  room.visible=false;
  scene.add(room);
  return room;
}
