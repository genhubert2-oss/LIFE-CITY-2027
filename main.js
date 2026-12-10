import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ======================================
// LIFE CITY 2027
// Improved 3D Foundation
// ======================================

const root = document.querySelector('#game-root');

if (!root) {
    throw new Error('Game root not found.');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aafc0);
scene.fog = new THREE.Fog(0x9aafc0, 85, 260);

const camera = new THREE.PerspectiveCamera(
    65,
    innerWidth / innerHeight,
    0.1,
    500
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

// ======================================
// LIGHTING
// ======================================

scene.add(
    new THREE.HemisphereLight(
        0xdceaff,
        0x55515a,
        2
    )
);

const sun = new THREE.DirectionalLight(0xffe4bd, 3);

sun.position.set(-35, 65, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);

sun.shadow.camera.left = -90;
sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90;
sun.shadow.camera.bottom = -90;

scene.add(sun);

// ======================================
// MATERIALS
// ======================================

function material(color, roughness = 0.8, metalness = 0) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
    });
}

const asphalt = material(0x30343a);
const pavement = material(0xb7b9b9);
const concrete = material(0x777d82);
const white = material(0xe9e9e5);
const darkGlass = material(0x263e50, 0.25, 0.35);
const windowGlass = material(0x527083, 0.25, 0.3);

// ======================================
// OBJECT CREATION
// ======================================

function addBox(w, h, d, mat, x, y, z, shadows = true) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        mat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;

    scene.add(mesh);

    return mesh;
}

function addGround() {
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(350, 350),
        material(0x66766d)
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;

    scene.add(ground);
}

addGround();

// ======================================
// ROADS
// ======================================

function addRoad(w, d, x, z, surface = asphalt, y = 0.02) {
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        surface
    );

    road.rotation.x = -Math.PI / 2;
    road.position.set(x, y, z);
    road.receiveShadow = true;
    scene.add(road);
    return road;
}

// Main asphalt streets
addRoad(180, 20, 0, 0);
addRoad(20, 180, 0, 0);

// Concrete sidewalks on both sides of each street
for (const side of [-1, 1]) {
    addRoad(180, 5, 0, side * 12.5, pavement, 0.035);
    addRoad(5, 180, side * 12.5, 0, pavement, 0.035);

    // Raised curb edges
    addBox(180, 0.16, 0.22, concrete, 0, 0.10, side * 10.05);
    addBox(0.22, 0.16, 180, concrete, side * 10.05, 0.10, 0);
}

// Dashed centre lane markings
for (let i = -82; i <= 82; i += 12) {
    addBox(5.5, 0.025, 0.16, white, i, 0.065, 0);
    addBox(0.16, 0.025, 5.5, white, 0, 0.065, i);
}

// Outer road edge lines
for (const side of [-1, 1]) {
    addBox(180, 0.025, 0.12, white, 0, 0.065, side * 8.9);
    addBox(0.12, 0.025, 180, white, side * 8.9, 0.065, 0);
}

// Crosswalks at the central junction
for (let i = -8; i <= 8; i += 2) {
    addBox(1.1, 0.035, 7, white, i, 0.07, 11);
    addBox(7, 0.035, 1.1, white, 11, 0.07, i);
}

// Small pavement expansion pads at the junction corners
for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
        addBox(5, 0.10, 5, pavement, sx * 13, 0.07, sz * 13);
    }
}

// ======================================
// BUILDINGS
// ======================================

const buildingColors = [
    0x727d86,
    0x858b8e,
    0x686f79,
    0x9a938b,
    0x596a78,
    0x858b91
];

function createBuilding(x, z, width, depth, height, index) {
    const building = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material(buildingColors[index % buildingColors.length])
    );

    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;

    building.add(body);

    const floors = Math.floor(height / 3.2);
    const columns = Math.max(2, Math.floor(width / 3));

    // Front and back windows
    for (let floor = 0; floor < floors; floor++) {
        for (let col = 0; col < columns; col++) {
            const windowGeometry = new THREE.BoxGeometry(
                1.35,
                1.65,
                0.08
            );

            const front = new THREE.Mesh(
                windowGeometry,
                floor % 4 === 0 ? darkGlass : windowGlass
            );

            front.position.set(
                -width / 2 + (col + 0.5) * width / columns,
                1.8 + floor * 3.2,
                depth / 2 + 0.05
            );

            building.add(front);

            const back = front.clone();
            back.position.z = -depth / 2 - 0.05;

            building.add(back);
        }
    }

    // Side windows
    for (let floor = 0; floor < floors; floor++) {
        for (let col = 0; col < Math.floor(depth / 3); col++) {
            const sideWindow = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 1.65, 1.35),
                windowGlass
            );

            sideWindow.position.set(
                width / 2 + 0.05,
                1.8 + floor * 3.2,
                -depth / 2 + (col + 0.5) * depth / Math.floor(depth / 3)
            );

            building.add(sideWindow);

            const opposite = sideWindow.clone();
            opposite.position.x = -width / 2 - 0.05;

            building.add(opposite);
        }
    }

    // Ground floor entrance
    const entrance = new THREE.Mesh(
        new THREE.BoxGeometry(2, 2.6, 0.12),
        darkGlass
    );

    entrance.position.set(0, 1.35, depth / 2 + 0.08);
    building.add(entrance);

    // Architectural details
    const trimMaterial = material(0x424b53, 0.65, 0.15);

    const roofTrim = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.45, 0.28, depth + 0.45),
        trimMaterial
    );

    roofTrim.position.y = height + 0.12;
    building.add(roofTrim);

    const baseTrim = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.12, 0.35, depth + 0.12),
        material(0x555d63)
    );

    baseTrim.position.y = 0.18;
    building.add(baseTrim);

    const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.18, 1.15),
        material(0x343f49, 0.55, 0.12)
    );

    canopy.position.set(0, 2.85, depth / 2 + 0.48);
    building.add(canopy);

    // Vertical facade details
    for (const side of [-1, 1]) {
        const fin = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, Math.max(3, height - 1), 0.22),
            trimMaterial
        );

        fin.position.set(
            side * (width / 2 - 0.35),
            height / 2,
            depth / 2 + 0.12
        );

        building.add(fin);
    }

    building.position.set(x, 0, z);
    scene.add(building);
}

// City blocks
const blocks = [
    [-24, -24, 16, 16, 30],
    [-47, -25, 17, 17, 40],
    [-24, 25, 17, 17, 34],
    [-47, 27, 17, 17, 25],
    [24, -24, 17, 17, 38],
    [47, -25, 17, 17, 31],
    [24, 25, 17, 17, 28],
    [47, 27, 17, 17, 42],
    [-72, 0, 18, 23, 35],
    [72, 0, 18, 23, 32]
];

blocks.forEach((b, i) => createBuilding(...b, i));

// ======================================
// STREETLIGHTS
// ======================================

for (let i = -65; i <= 65; i += 22) {
    for (const side of [-1, 1]) {
        const x = side * 15;

        addBox(
            0.18, 5.5, 0.18,
            concrete,
            x, 2.75, i
        );

        addBox(
            1.5, 0.15, 0.15,
            concrete,
            x + 0.65, 5.25, i
        );

        const lamp = new THREE.PointLight(
            0xffe4bd,
            0.15,
            9
        );

        lamp.position.set(x + 1.2, 5, i);
        scene.add(lamp);
    }
}

// ======================================
// TREES
// ======================================

const trunkMaterial = material(0x574333);
const leafMaterial = material(0x365b3b);

function createTree(x, z) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 2.5, 8),
        trunkMaterial
    );

    trunk.position.y = 1.25;
    trunk.castShadow = true;

    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 12, 10),
        leafMaterial
    );

    leaves.position.y = 3;
    leaves.castShadow = true;

    tree.add(leaves);

    tree.position.set(x, 0, z);

    scene.add(tree);
}

for (let i = -55; i <= 55; i += 18) {
    createTree(-17, i);
    createTree(17, i);
}

// ======================================
// CITY STREET FURNITURE
// ======================================

const benchWood = material(0x70513a);
const benchMetal = material(0x343b40, 0.55, 0.35);

function createBench(x, z, rotation = 0) {
    const bench = new THREE.Group();

    const seat = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.12, 0.55),
        benchWood
    );

    seat.position.y = 0.62;
    bench.add(seat);

    const back = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.62, 0.12),
        benchWood
    );

    back.position.set(0, 0.98, -0.22);
    bench.add(back);

    for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.62, 0.42),
            benchMetal
        );

        leg.position.set(side * 0.68, 0.31, 0);
        bench.add(leg);
    }

    bench.position.set(x, 0, z);
    bench.rotation.y = rotation;

    scene.add(bench);
}

createBench(-14.1, -22, Math.PI / 2);
createBench(14.1, 22, -Math.PI / 2);
createBench(-22, 14.1, 0);
createBench(22, -14.1, Math.PI);

// Waste bins
const binMaterial = material(0x344b50, 0.55, 0.25);

function createBin(x, z) {
    const bin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.24, 0.85, 12),
        binMaterial
    );

    bin.position.set(x, 0.43, z);
    bin.castShadow = true;
    scene.add(bin);

    const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.08, 12),
        concrete
    );

    lid.position.set(x, 0.9, z);
    scene.add(lid);
}

createBin(-14.2, -30);
createBin(14.2, 30);
createBin(-30, 14.2);
createBin(30, -14.2);

// ======================================
// TRAFFIC SIGNALS
// ======================================

const signalPoleMaterial = material(0x34383c, 0.5, 0.35);
const signalHousingMaterial = material(0x202326, 0.5, 0.2);

function createTrafficSignal(x, z, rotation = 0) {
    const signal = new THREE.Group();

    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, 4.6, 10),
        signalPoleMaterial
    );

    pole.position.y = 2.3;
    signal.add(pole);

    const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 1.15, 0.38),
        signalHousingMaterial
    );

    head.position.set(0, 4.45, 0);
    signal.add(head);

    const lampColors = [0xc8322b, 0xd8a62c, 0x329653];

    lampColors.forEach((color, index) => {
        const lamp = new THREE.Mesh(
            new THREE.CircleGeometry(0.12, 16),
            new THREE.MeshBasicMaterial({ color })
        );

        lamp.position.set(0, 4.78 - index * 0.32, 0.196);
        signal.add(lamp);
    });

    signal.position.set(x, 0, z);
    signal.rotation.y = rotation;

    scene.add(signal);
}

createTrafficSignal(-10.8, -10.8, 0);
createTrafficSignal(10.8, 10.8, Math.PI);

// ======================================
// ROADSIDE SIGNS
// ======================================

function createRoadSign(x, z, labelColor = 0x245b45) {
    const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.09, 2.5, 8),
        signalPoleMaterial
    );

    post.position.set(x, 1.25, z);
    scene.add(post);

    const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.72, 0.12),
        material(labelColor, 0.7, 0.05)
    );

    board.position.set(x, 2.25, z);
    scene.add(board);
}

createRoadSign(-15.8, 7.5);
createRoadSign(15.8, -7.5, 0x31577a);

// ======================================
// PLANTED AREAS
// ======================================

const planterMaterial = material(0x555d50);
const soilMaterial = material(0x4a3829);

function createPlanter(x, z) {
    const planter = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.42, 2.1),
        planterMaterial
    );

    planter.position.set(x, 0.21, z);
    planter.castShadow = true;
    scene.add(planter);

    const soil = new THREE.Mesh(
        new THREE.BoxGeometry(2.95, 0.12, 1.85),
        soilMaterial
    );

    soil.position.set(x, 0.47, z);
    scene.add(soil);

    createTree(x, z);
}

createPlanter(-20, -20);
createPlanter(20, 20);
createPlanter(-20, 20);
createPlanter(20, -20);

// ======================================
// PLAYER CHARACTER
// ======================================

const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 5);

const PLAYER_MODEL_URL = './Athletic_man%203.glb';

const gltfLoader = new GLTFLoader();

let playerMixer = null;
let activePlayerAction = null;
let playerActions = {};
let playerModelLoaded = false;

function findAnimation(names, pattern) {
    return names.find(name => pattern.test(name));
}

function playPlayerAnimation(kind) {
    if (!playerMixer) return;

    const names = Object.keys(playerActions);
    let wantedName;

    if (kind === 'run') {
        wantedName = findAnimation(names, /\brun\b/i);
    } else if (kind === 'walk') {
        wantedName = findAnimation(names, /\bwalk\b/i);
    } else {
        wantedName = findAnimation(names, /\bidle\b|stand/i);
    }

    if (!wantedName) {
        wantedName = findAnimation(names, /\bidle\b|stand/i);
    }

    if (!wantedName) return;

    const nextAction = playerActions[wantedName];

    if (activePlayerAction === nextAction) return;

    nextAction.reset().fadeIn(0.18).play();

    if (activePlayerAction) {
        activePlayerAction.fadeOut(0.18);
    }

    activePlayerAction = nextAction;
}

gltfLoader.load(
    PLAYER_MODEL_URL,
    (gltf) => {
        const model = gltf.scene;

        model.traverse((object) => {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;

                if (object.material) {
                    object.material.side = THREE.FrontSide;
                }
            }
        });

        const initialBox = new THREE.Box3().setFromObject(model);
        const initialSize = initialBox.getSize(new THREE.Vector3());

        if (initialSize.y > 0) {
            const targetHeight = 1.8;
            model.scale.setScalar(targetHeight / initialSize.y);
        }

        const scaledBox = new THREE.Box3().setFromObject(model);
        model.position.y -= scaledBox.min.y;

        player.add(model);

        if (gltf.animations && gltf.animations.length) {
            playerMixer = new THREE.AnimationMixer(model);

            gltf.animations.forEach((clip) => {
                playerActions[clip.name] = playerMixer.clipAction(clip);
            });

            playPlayerAnimation('idle');
        }

        playerModelLoaded = true;

        console.info(
            'LIFE CITY player model loaded:',
            gltf.animations.length,
            'animation clips'
        );
    },
    undefined,
    (error) => {
        console.error(
            'Could not load Athletic_man 3.glb. Check the filename and repository location.',
            error
        );
    }
);

// ======================================
// MOBILE CONTROLS
// ======================================

const joystick = document.querySelector('#joystick');
const jumpButton = document.querySelector('#jump');

if (!joystick || !jumpButton) {
    throw new Error('Mobile control elements are missing.');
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

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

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

// ======================================
// JUMP
// ======================================

let verticalVelocity = 0;
let jumping = false;

jumpButton.addEventListener('pointerdown', event => {
    event.preventDefault();

    if (!jumping && player.position.y <= 0.01) {
        verticalVelocity = 5.2;
        jumping = true;
    }
});

// ======================================
// CAMERA
// ======================================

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

// ======================================
// ANIMATION
// ======================================

const clock = new THREE.Clock();

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const direction = new THREE.Vector3();

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.035);

    const moving = Math.hypot(moveX, moveY) > 0.08;

    if (moving) {
        forward.set(
            -Math.sin(yaw),
            0,
            -Math.cos(yaw)
        );

        right.set(
            Math.cos(yaw),
            0,
            -Math.sin(yaw)
        );

        direction
            .copy(forward)
            .multiplyScalar(-moveY)
            .addScaledVector(right, moveX)
            .normalize();

        player.position.addScaledVector(
            direction,
            dt * 4.2
        );

        player.rotation.y = Math.atan2(
            direction.x,
            direction.z
        );

        const movementStrength = Math.min(
            1,
            Math.hypot(moveX, moveY)
        );

        playPlayerAnimation(
            movementStrength > 0.72 ? 'run' : 'walk'
        );
    } else {
        playPlayerAnimation('idle');
    }

    if (playerMixer) {
        playerMixer.update(dt);
    }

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

    // Camera follows player
    const target = new THREE.Vector3(
        player.position.x,
        player.position.y + 1.55,
        player.position.z
    );

    const offset = new THREE.Vector3(
        Math.sin(yaw) * 7,
        4.2,
        Math.cos(yaw) * 7
    );

    camera.position.lerp(
        target.clone().add(offset),
        1 - Math.pow(0.001, dt)
    );

    camera.lookAt(target);

    renderer.render(scene, camera);
}

animate();

// ======================================
// SCREEN RESIZE
// ======================================

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight);
});
