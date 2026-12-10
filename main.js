import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ==========================================
// LIFE CITY 2027 - EXPANDED CITY
// ==========================================

const root = document.querySelector('#game-root');

if (!root) throw new Error('Game root not found.');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aafc0);
scene.fog = new THREE.Fog(0x9aafc0, 120, 420);

const camera = new THREE.PerspectiveCamera(
    70, innerWidth / innerHeight, 0.1, 600
);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.domElement.style.touchAction = 'none';

root.appendChild(renderer.domElement);

// ==========================================
// LIGHTING
// ==========================================

scene.add(new THREE.HemisphereLight(0xdceaff, 0x55515a, 2));

const sun = new THREE.DirectionalLight(0xffe4bd, 3);
sun.position.set(-60, 100, 50);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.camera.left = -180;
sun.shadow.camera.right = 180;
sun.shadow.camera.top = 180;
sun.shadow.camera.bottom = -180;
scene.add(sun);

// ==========================================
// MATERIALS
// ==========================================

function mat(color, roughness = 0.8, metalness = 0) {
    return new THREE.MeshStandardMaterial({
        color, roughness, metalness
    });
}

const asphalt = mat(0x30343a);
const pavement = mat(0xb7b9b9);
const concrete = mat(0x777d82);
const white = mat(0xe9e9e5);
const glass = mat(0x527083, 0.25, 0.3);
const darkGlass = mat(0x263e50, 0.25, 0.35);
const metal = mat(0x343b40, 0.5, 0.35);
const wood = mat(0x70513a);

// ==========================================
// OBJECT HELPERS
// ==========================================

function box(w, h, d, material, x, y, z, parent = scene) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

function road(w, d, x, z, material = asphalt, y = 0.02) {
    const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        material
    );

    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
}

// Ground
road(500, 500, 0, 0, mat(0x66766d), -0.08);

// ==========================================
// MAIN ROADS
// ==========================================

road(180, 20, 0, 0);
road(20, 180, 0, 0);

for (const side of [-1, 1]) {
    road(180, 5, 0, side * 12.5, pavement, 0.035);
    road(5, 180, side * 12.5, 0, pavement, 0.035);

    box(180, 0.16, 0.22, concrete, 0, 0.1, side * 10.05);
    box(0.22, 0.16, 180, concrete, side * 10.05, 0.1, 0);
}

for (let i = -82; i <= 82; i += 12) {
    box(5.5, 0.025, 0.16, white, i, 0.065, 0);
    box(0.16, 0.025, 5.5, white, 0, 0.065, i);
}

for (const side of [-1, 1]) {
    box(180, 0.025, 0.12, white, 0, 0.065, side * 8.9);
    box(0.12, 0.025, 180, white, side * 8.9, 0.065, 0);
}

for (let i = -8; i <= 8; i += 2) {
    box(1.1, 0.035, 7, white, i, 0.07, 11);
    box(7, 0.035, 1.1, white, 11, 0.07, i);
}

// ==========================================
// BUILDINGS
// ==========================================

const buildingColors = [
    0x727d86, 0x858b8e, 0x686f79,
    0x9a938b, 0x596a78, 0x858b91
];

function createBuilding(x, z, w, d, h, index = 0) {
    const group = new THREE.Group();

    const body = box(
        w, h, d,
        mat(buildingColors[index % buildingColors.length]),
        0, h / 2, 0,
        group
    );

    const floors = Math.floor(h / 3.2);
    const columns = Math.max(2, Math.floor(w / 3));

    for (let floor = 0; floor < floors; floor++) {
        for (let col = 0; col < columns; col++) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(1.35, 1.65, 0.08),
                floor % 4 === 0 ? darkGlass : glass
            );

            windowMesh.position.set(
                -w / 2 + (col + 0.5) * w / columns,
                1.8 + floor * 3.2,
                d / 2 + 0.05
            );

            group.add(windowMesh);

            const back = windowMesh.clone();
            back.position.z = -d / 2 - 0.05;
            group.add(back);
        }
    }

    const entrance = new THREE.Mesh(
        new THREE.BoxGeometry(2, 2.6, 0.12),
        darkGlass
    );

    entrance.position.set(0, 1.35, d / 2 + 0.08);
    group.add(entrance);

    box(w + 0.4, 0.28, d + 0.4, metal,
        0, h + 0.12, 0, group);

    box(w + 0.12, 0.35, d + 0.12, concrete,
        0, 0.18, 0, group);

    box(3.2, 0.18, 1.15, metal,
        0, 2.85, d / 2 + 0.48, group);

    group.position.set(x, 0, z);
    scene.add(group);

    return group;
}

// Central city buildings
const blocks = [
    [-24,-24,16,16,30],
    [-47,-25,17,17,40],
    [-24,25,17,17,34],
    [-47,27,17,17,25],
    [24,-24,17,17,38],
    [47,-25,17,17,31],
    [24,25,17,17,28],
    [47,27,17,17,42],
    [-72,0,18,23,35],
    [72,0,18,23,32]
];

blocks.forEach((b, i) => createBuilding(...b, i));

// Expanded district buildings
const districtBuildings = [
    [-105,-45,20,18,22],
    [-105,45,20,18,18],
    [105,-45,20,18,26],
    [105,45,20,18,20],
    [-45,-105,18,20,24],
    [45,-105,18,20,30],
    [-45,105,18,20,21],
    [45,105,18,20,28],
    [-140,0,22,25,34],
    [140,0,22,25,29],
    [0,-140,25,22,32],
    [0,140,25,22,27]
];

districtBuildings.forEach((b, i) =>
    createBuilding(...b, i + 2)
);

// ==========================================
// TREES
// ==========================================

const trunkMaterial = mat(0x574333);
const leafMaterial = mat(0x365b3b);

function createTree(x, z, scale = 1) {
    const group = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 2.5, 8),
        trunkMaterial
    );

    trunk.position.y = 1.25;
    trunk.castShadow = true;
    group.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 12, 10),
        leafMaterial
    );

    leaves.position.y = 3;
    leaves.castShadow = true;
    group.add(leaves);

    group.scale.setScalar(scale);
    group.position.set(x, 0, z);
    scene.add(group);
}

for (let i = -130; i <= 130; i += 26) {
    createTree(-17, i);
    createTree(17, i);
    createTree(-83, i);
    createTree(83, i);
    createTree(i, -83);
    createTree(i, 83);
}

// ==========================================
// STREET FURNITURE
// ==========================================

function createBench(x, z, rotation = 0) {
    const group = new THREE.Group();

    box(1.8, 0.12, 0.55, wood, 0, 0.62, 0, group);
    box(1.8, 0.62, 0.12, wood, 0, 0.98, -0.22, group);

    for (const side of [-1, 1]) {
        box(0.12, 0.62, 0.42, metal,
            side * 0.68, 0.31, 0, group);
    }

    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    scene.add(group);
}

function createBin(x, z) {
    const bin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.24, 0.85, 12),
        mat(0x344b50)
    );

    bin.position.set(x, 0.43, z);
    scene.add(bin);
}

createBench(-14, -22, Math.PI / 2);
createBench(14, 22, -Math.PI / 2);
createBench(-22, 14);
createBench(22, -14);

createBin(-14, -30);
createBin(14, 30);
createBin(-30, 14);
createBin(30, -14);

// ==========================================
// STREETLIGHTS
// ==========================================

for (let i = -130; i <= 130; i += 26) {
    for (const side of [-1, 1]) {
        const x = side * 15;

        box(0.18, 5.5, 0.18, concrete, x, 2.75, i);
        box(1.5, 0.15, 0.15, concrete, x + 0.65, 5.25, i);

        const lamp = new THREE.PointLight(0xffe4bd, 0.15, 9);
        lamp.position.set(x + 1.2, 5, i);
        scene.add(lamp);
    }
}

// ==========================================
// STOREFRONTS
// ==========================================

function createStorefront(x, z, title, color, options = {}) {
    const w = options.width || 12;
    const h = options.height || 5;
    const d = options.depth || 9;
    const wall = mat(options.wallColor || 0xb9b7ae);

    const group = new THREE.Group();

    box(w, h, d, wall, 0, h / 2, 0, group);

    box(w + 0.4, 0.35, d + 0.4, metal,
        0, h + 0.15, 0, group);

    // Glass shopfront
    box(w * 0.65, 2.4, 0.12, glass,
        0, 1.55, d / 2 + 0.08, group);

    // Entrance door
    box(1.4, 2.6, 0.16, darkGlass,
        w * 0.35, 1.35, d / 2 + 0.1, group);

    // Shop sign
    box(w * 0.8, 0.85, 0.2, mat(color),
        0, h - 0.8, d / 2 + 0.15, group);

    // Sign text
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);

    const signText = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 0.75, 0.65),
        new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true
        })
    );

    signText.position.set(0, h - 0.8, d / 2 + 0.27);
    group.add(signText);

    group.position.set(x, 0, z);
    scene.add(group);

    return group;
}

// ==========================================
// SUPERMARKET
// ==========================================

createStorefront(
    -100, -70,
    'SUPERMARKET',
    0x247a49,
    {
        width: 20,
        height: 7,
        depth: 13,
        wallColor: 0xe0dfd6
    }
);

// ==========================================
// PHARMACY
// ==========================================

createStorefront(
    -100, 70,
    'PHARMACY',
    0x1976b9,
    {
        width: 13,
        height: 5,
        depth: 10,
        wallColor: 0xe5e7e2
    }
);

// ==========================================
// RESTAURANT
// ==========================================

createStorefront(
    100, -70,
    'RESTAURANT',
    0x9a492b,
    {
        width: 17,
        height: 6,
        depth: 12,
        wallColor: 0xd2c4ae
    }
);

// Restaurant outdoor tables
for (let i = 0; i < 3; i++) {
    const x = 90 + i * 5;

    const table = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.8, 0.15, 16),
        wood
    );

    table.position.set(x, 1, -50);
    scene.add(table);

    box(0.15, 1, 0.15, metal, x, 0.5, -50);
}

// ==========================================
// CLOTHING STORE
// ==========================================

createStorefront(
    100, 70,
    'CLOTHING',
    0x633e8d,
    {
        width: 14,
        height: 5,
        depth: 10,
        wallColor: 0xd4d0d9
    }
);

// ==========================================
// PETROL STATION
// ==========================================

const petrolRed = mat(0xb52f32);
const pumpWhite = mat(0xe7e7e2);

function createFuelPump(x, z) {
    const pump = new THREE.Group();

    box(1.2, 2.4, 1, pumpWhite, 0, 1.2, 0, pump);
    box(0.85, 0.45, 0.08, darkGlass, 0, 1.8, 0.54, pump);

    box(0.75, 0.12, 0.08, petrolRed, 0, 0.3, 0.55, pump);

    const hose = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.045, 8, 20, Math.PI),
        metal
    );

    hose.position.set(0.58, 1.15, 0.3);
    hose.rotation.z = Math.PI / 2;
    pump.add(hose);

    pump.position.set(x, 0, z);
    scene.add(pump);
}

function createPetrolStation() {
    const x = 125;
    const z = 115;

    // Large station canopy
    box(27, 0.65, 20, petrolRed, x, 5.4, z);
    box(26, 0.18, 19, white, x, 5.75, z);

    // Canopy support pillars
    for (const dx of [-11, 11]) {
        for (const dz of [-7, 7]) {
            box(0.45, 5, 0.45, petrolRed,
                x + dx, 2.5, z + dz);
        }
    }

    // Fuel pumps
    createFuelPump(x - 7, z - 1);
    createFuelPump(x, z - 1);
    createFuelPump(x + 7, z - 1);

    // Station office
    createStorefront(
        x, z + 22,
        'FUEL STATION',
        0xb52f32,
        {
            width: 13,
            height: 5,
            depth: 9,
            wallColor: 0xd0d0ca
        }
    );

    // Station sign
    box(0.25, 5, 0.25, metal, x - 18, 2.5, z - 10);
    box(3.2, 1.8, 0.25, petrolRed, x - 18, 5.2, z - 10);
}

createPetrolStation();

// ==========================================
// TRAFFIC LIGHTS
// ==========================================

function createTrafficSignal(x, z) {
    const group = new THREE.Group();

    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, 4.6, 10),
        metal
    );

    pole.position.y = 2.3;
    group.add(pole);

    box(0.42, 1.15, 0.38, metal, 0, 4.45, 0, group);

    [0xc8322b, 0xd8a62c, 0x329653].forEach((color, i) => {
        const lamp = new THREE.Mesh(
            new THREE.CircleGeometry(0.12, 16),
            new THREE.MeshBasicMaterial({ color })
        );

        lamp.position.set(0, 4.78 - i * 0.32, 0.2);
        group.add(lamp);
    });

    group.position.set(x, 0, z);
    scene.add(group);
}

createTrafficSignal(-10.8, -10.8);
createTrafficSignal(10.8, 10.8);

// ==========================================
// ROADSIDE SIGNS
// ==========================================

function createRoadSign(x, z, color = 0x245b45) {
    const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.09, 2.5, 8),
        metal
    );

    post.position.set(x, 1.25, z);
    scene.add(post);

    box(1.5, 0.72, 0.12, mat(color), x, 2.25, z);
}

createRoadSign(-15.8, 7.5);
createRoadSign(15.8, -7.5, 0x31577a);

// ==========================================
// PLAYER CHARACTER
// ==========================================

const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 5);

const PLAYER_MODEL_URL = './Athletic_man%203.glb';

const loader = new GLTFLoader();

let playerMixer = null;
let activeAction = null;
const actions = {};

function playAnimation(type) {
    if (!playerMixer) return;

    const names = Object.keys(actions);
    let name;

    if (type === 'run') {
        name = names.find(n => /\brun\b/i.test(n));
    } else if (type === 'walk') {
        name = names.find(n => /\bwalk\b/i.test(n));
    } else {
        name = names.find(n => /\bidle\b|stand/i.test(n));
    }

    if (!name) {
        name = names.find(n => /\bidle\b|stand/i.test(n));
    }

    if (!name) return;

    const next = actions[name];
    if (activeAction === next) return;

    next.reset().fadeIn(0.18).play();

    if (activeAction) activeAction.fadeOut(0.18);
    activeAction = next;
}

loader.load(
    PLAYER_MODEL_URL,
    gltf => {
        const model = gltf.scene;

        model.traverse(object => {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        });

        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());

        if (size.y > 0) {
            model.scale.setScalar(1.8 / size.y);
        }

        const scaledBounds = new THREE.Box3().setFromObject(model);
        model.position.y -= scaledBounds.min.y;

        player.add(model);

        if (gltf.animations.length) {
            playerMixer = new THREE.AnimationMixer(model);

            gltf.animations.forEach(clip => {
                actions[clip.name] = playerMixer.clipAction(clip);
            });

            playAnimation('idle');
        }

        console.log('LIFE CITY character loaded.');
    },
    undefined,
    error => console.error('Character model failed to load:', error)
);

// ==========================================
// MOBILE CONTROLS
// ==========================================

const joystick = document.querySelector('#joystick');
const jumpButton = document.querySelector('#jump');

if (!joystick || !jumpButton) {
    throw new Error('Mobile controls not found.');
}

let stick = document.querySelector('#stick');

if (!stick) {
    stick = document.createElement('div');
    stick.id = 'stick';

    Object.assign(stick.style, {
        position: 'absolute',
        width: '42%',
        height: '42%',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.35)',
        border: '2px solid rgba(255,255,255,0.7)',
        left: '29%',
        top: '29%',
        pointerEvents: 'none',
        boxSizing: 'border-box'
    });

    joystick.appendChild(stick);
}

joystick.style.touchAction = 'none';
jumpButton.style.touchAction = 'none';

let moveX = 0;
let moveY = 0;
let joyPointer = null;

function updateJoystick(event) {
    const rect = joystick.getBoundingClientRect();

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = event.clientX - cx;
    let dy = event.clientY - cy;

    const max = rect.width * 0.32;
    const length = Math.hypot(dx, dy);

    if (length > max) {
        dx = dx / length * max;
        dy = dy / length * max;
    }

    stick.style.transform = `translate(${dx}px, ${dy}px)`;

    moveX = dx / max;
    moveY = dy / max;
}

joystick.addEventListener('pointerdown', event => {
    joyPointer = event.pointerId;
    joystick.setPointerCapture(event.pointerId);
    updateJoystick(event);
});

joystick.addEventListener('pointermove', event => {
    if (event.pointerId === joyPointer) {
        updateJoystick(event);
    }
});

function releaseJoystick() {
    joyPointer = null;
    moveX = 0;
    moveY = 0;
    stick.style.transform = 'translate(0px, 0px)';
}

joystick.addEventListener('pointerup', releaseJoystick);
joystick.addEventListener('pointercancel', releaseJoystick);

// ==========================================
// JUMP
// ==========================================

let verticalVelocity = 0;
let jumping = false;

jumpButton.addEventListener('pointerdown', event => {
    event.preventDefault();

    if (!jumping && player.position.y <= 0.01) {
        verticalVelocity = 5.2;
        jumping = true;
    }
});

// ==========================================
// CAMERA CONTROL
// ==========================================

let yaw = 0;
let lookPointer = null;
let lastX = 0;

renderer.domElement.addEventListener('pointerdown', event => {
    if (event.clientX > innerWidth * 0.35) {
        lookPointer = event.pointerId;
        lastX = event.clientX;
        renderer.domElement.setPointerCapture(event.pointerId);
    }
});

renderer.domElement.addEventListener('pointermove', event => {
    if (event.pointerId === lookPointer) {
        yaw -= (event.clientX - lastX) * 0.004;
        lastX = event.clientX;
    }
});

renderer.domElement.addEventListener('pointerup', () => {
    lookPointer = null;
});

renderer.domElement.addEventListener('pointercancel', () => {
    lookPointer = null;
});

// ==========================================
// GAME LOOP
// ==========================================

const clock = new THREE.Clock();

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const direction = new THREE.Vector3();

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.035);
    const strength = Math.hypot(moveX, moveY);
    const moving = strength > 0.08;

    if (moving) {
        forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
        right.set(Math.cos(yaw), 0, -Math.sin(yaw));

        direction.copy(forward)
            .multiplyScalar(-moveY)
            .addScaledVector(right, moveX)
            .normalize();

        player.position.addScaledVector(direction, dt * 4.2);

        player.rotation.y = Math.atan2(
            direction.x,
            direction.z
        );

        playAnimation(strength > 0.72 ? 'run' : 'walk');
    } else {
        playAnimation('idle');
    }

    if (playerMixer) playerMixer.update(dt);

    // Jump physics
    if (jumping || player.position.y > 0) {
        verticalVelocity -= 14 * dt;
        player.position.y += verticalVelocity * dt;

        if (player.position.y <= 0) {
            player.position.y = 0;
            verticalVelocity = 0;
            jumping = false;
        }
    }

    // Third-person camera
    const target = new THREE.Vector3(
        player.position.x,
        player.position.y + 1,
        player.position.z
    );

    const offset = new THREE.Vector3(
        Math.sin(yaw) * 10,
        5.5,
        Math.cos(yaw) * 10
    );

    camera.position.lerp(
        target.clone().add(offset),
        1 - Math.pow(0.001, dt)
    );

    camera.lookAt(target);
    renderer.render(scene, camera);
}

animate();

// ==========================================
// RESIZE
// ==========================================

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight);
});
