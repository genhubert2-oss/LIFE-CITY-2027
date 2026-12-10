import * as THREE from 'three';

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

function addRoad(w, d, x, z) {
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        asphalt
    );

    road.rotation.x = -Math.PI / 2;
    road.position.set(x, 0.02, z);
    road.receiveShadow = true;

    scene.add(road);
}

addRoad(180, 20, 0, 0);
addRoad(20, 180, 0, 0);

// Pavements
for (const side of [-1, 1]) {
    addRoad(180, 5, 0, side * 12.5);
    addRoad(5, 180, side * 12.5, 0);
}

// Road markings
for (let i = -82; i <= 82; i += 10) {
    addBox(3.5, 0.025, 0.18, white, i, 0.065, 0);
    addBox(0.18, 0.025, 3.5, white, 0, 0.065, i);
}

// Crosswalks
for (let i = -8; i <= 8; i += 2) {
    addBox(1.1, 0.035, 7, white, i, 0.07, 11);
    addBox(7, 0.035, 1.1, white, 11, 0.07, i);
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
// PLAYER CHARACTER
// ======================================

const player = new THREE.Group();
scene.add(player);

const skin = material(0xb98260);
const shirt = material(0x263341);
const trousers = material(0x25282d);
const shoes = material(0x171717);
const hair = material(0x171717);

function makeSphere(parent, radius, mat, x, y, z) {
    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 20, 16),
        mat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;

    parent.add(mesh);

    return mesh;
}

function makeLimb(parent, top, bottom, length, mat, x, y, z) {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(top, bottom, length, 12),
        mat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;

    parent.add(mesh);

    return mesh;
}

// Torso
const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.38, 0.65, 6, 12),
    shirt
);

torso.position.y = 1.55;
torso.castShadow = true;

player.add(torso);

// Neck
makeLimb(player, 0.12, 0.12, 0.25, skin, 0, 2.05, 0);

// Head
makeSphere(player, 0.29, skin, 0, 2.36, 0);

// Hair
makeSphere(player, 0.292, hair, 0, 2.49, 0);

// Arms
const arms = [];

for (const side of [-1, 1]) {
    const arm = new THREE.Group();

    arm.position.set(side * 0.43, 1.82, 0);
    player.add(arm);

    makeLimb(
        arm,
        0.13,
        0.11,
        0.68,
        shirt,
        0,
        -0.35,
        0
    );

    makeSphere(
        arm,
        0.115,
        skin,
        0,
        -0.72,
        0
    );

    arms.push(arm);
}

// Legs
const legs = [];

for (const side of [-1, 1]) {
    const leg = new THREE.Group();

    leg.position.set(side * 0.2, 0.95, 0);
    player.add(leg);

    makeLimb(
        leg,
        0.15,
        0.13,
        0.82,
        trousers,
        0,
        -0.38,
        0
    );

    const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.27, 0.15, 0.43),
        shoes
    );

    foot.position.set(0, -0.83, 0.1);
    foot.castShadow = true;

    leg.add(foot);

    legs.push(leg);
}

player.position.set(0, 0, 5);

// ======================================
// MOBILE CONTROLS
// ======================================

const joystick = document.querySelector('#joystick');
const jumpButton = document.querySelector('#jump');

if (!joystick || !jumpButton) {
    throw new Error('Mobile control elements are missing.');
}

// Create joystick inner control if absent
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

        const step = Math.sin(clock.elapsedTime * 10) * 0.35;

        legs[0].rotation.x = step;
        legs[1].rotation.x = -step;

        arms[0].rotation.x = -step * 0.7;
        arms[1].rotation.x = step * 0.7;
    } else {
        legs.forEach(leg => {
            leg.rotation.x *= 0.8;
        });

        arms.forEach(arm => {
            arm.rotation.x *= 0.8;
        });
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
