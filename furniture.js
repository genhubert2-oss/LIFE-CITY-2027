import * as THREE from 'three';

const material = (color, roughness=0.8) => new THREE.MeshStandardMaterial({color, roughness});
function cube(parent, size, color, pos, roughness=0.8) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material(color, roughness));
  m.position.set(...pos); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function cylinder(parent, r1, r2, h, color, pos) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12), material(color));
  m.position.set(...pos); m.castShadow = true; parent.add(m); return m;
}
export function createFurniture(room) {
  // Living room sofa, cushions and coffee table
  cube(room,[3.1,0.75,1.05],0x536d83,[-2.5,0.55,-2.4]);
  cube(room,[3.1,1.15,0.28],0x40586d,[-2.5,1.05,-2.85]);
  for (const x of [-3.55,-2.5,-1.45]) cube(room,[0.78,0.16,0.72],0x9baeb9,[x,1.02,-2.45]);
  cube(room,[1.7,0.18,1.0],0x795a40,[0,0.48,-2.2]);
  // TV and console
  cube(room,[2.3,0.18,0.55],0x4c4037,[2.8,0.55,-3.7]);
  cube(room,[1.65,1.0,0.12],0x151a20,[2.8,1.25,-3.8],0.25);
  // Bed, mattress, pillows and bedside units
  cube(room,[3.0,0.42,3.3],0x684d3c,[-3.0,0.45,3.0]);
  cube(room,[2.85,0.3,3.1],0xe8e2d7,[-3.0,0.82,3.0]);
  cube(room,[1.0,0.22,0.65],0xffffff,[-3.7,1.05,1.95]);
  cube(room,[1.0,0.22,0.65],0xffffff,[-2.3,1.05,1.95]);
  cube(room,[0.85,0.8,0.8],0x765b43,[-5.1,0.45,2.7]);
  // Kitchen cabinets, counter and sink
  cube(room,[3.7,0.9,0.72],0x9a8064,[2.4,0.55,3.6]);
  cube(room,[3.8,0.12,0.82],0xddddcf,[2.4,1.05,3.6]);
  cube(room,[1.2,0.12,0.5],0x596e76,[2.8,1.14,3.6]);
  // Dining table and chairs
  cube(room,[2.0,0.14,1.35],0x79583e,[2.2,1.0,0.5]);
  for (const x of [1.3,3.1]) for (const z of [-0.35,1.35]) {
    cube(room,[0.55,0.65,0.55],0x66513f,[x,0.55,z]);
  }
  // Ceiling lights
  cylinder(room,0.18,0.18,0.08,0xf4d98a,[0,2.85,0]);
}
