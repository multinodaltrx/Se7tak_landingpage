import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ─────────────────────────────────────────────────────────────
// SCENE / CAMERA / RENDERER
// ─────────────────────────────────────────────────────────────
const container = document.getElementById('canvas-container');

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x03080f, 0.028);

const camera = new THREE.PerspectiveCamera(
    32,
    window.innerWidth / window.innerHeight,
    0.1,
    120
);
camera.position.set(0, 0, 20);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x03080f, 1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// ─────────────────────────────────────────────────────────────
// POST-PROCESSING — soft cinematic bloom
// ─────────────────────────────────────────────────────────────
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.85,   // strength
    0.9,    // radius
    0.15    // threshold
);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ─────────────────────────────────────────────────────────────
// LIGHTING — soft, soothing studio
// ─────────────────────────────────────────────────────────────
scene.add(new THREE.AmbientLight(0x0d1f3c, 1.4));

// Key: cool electric blue
const keyLight = new THREE.DirectionalLight(0x60a5fa, 2.0);
keyLight.position.set(6, 8, 4);
scene.add(keyLight);

// Rim: emerald green
const rimLight = new THREE.DirectionalLight(0x34d399, 1.1);
rimLight.position.set(-6, -2, -4);
scene.add(rimLight);

// Accent points — blue + green to match dashboard palette
const accentLight = new THREE.PointLight(0x3b82f6, 10, 28);
accentLight.position.set(-4, 2, 6);
scene.add(accentLight);

const accentLight2 = new THREE.PointLight(0x10b981, 8, 28);
accentLight2.position.set(5, -3, 4);
scene.add(accentLight2);

const accentLight3 = new THREE.PointLight(0x818cf8, 5, 20);
accentLight3.position.set(0, 5, -3);
scene.add(accentLight3);

// ─────────────────────────────────────────────────────────────
// HERO STRUCTURE — flowing double helix (DNA-inspired)
// Sits to the right side of the screen, anchoring the hero copy
// ─────────────────────────────────────────────────────────────
const helixGroup = new THREE.Group();
helixGroup.position.set(5, -0.5, -1);
scene.add(helixGroup);

const helixHeight = 20;   // taller
const helixRadius = 2.4;  // wider
const helixTurns = 2.6;
const samplePoints = 260;

// Build the two strand curves
function buildStrandPoints(phaseOffset) {
    const pts = [];
    for (let i = 0; i <= samplePoints; i++) {
        const t = i / samplePoints;
        const angle = t * Math.PI * 2 * helixTurns + phaseOffset;
        const y = (t - 0.5) * helixHeight;
        // gentle bulge in the middle for an organic feel
        const r = helixRadius * (1 + 0.18 * Math.sin(t * Math.PI));
        pts.push(new THREE.Vector3(
            Math.cos(angle) * r,
            y,
            Math.sin(angle) * r
        ));
    }
    return pts;
}

const strandPointsA = buildStrandPoints(0);
const strandPointsB = buildStrandPoints(Math.PI);

const curveA = new THREE.CatmullRomCurve3(strandPointsA);
const curveB = new THREE.CatmullRomCurve3(strandPointsB);

// Strand material — soft pearlescent glass
function strandMaterial(color, emissive) {
    return new THREE.MeshPhysicalMaterial({
        color,
        emissive,
        emissiveIntensity: 0.35,
        roughness: 0.18,
        metalness: 0.0,
        transmission: 0.35,
        thickness: 0.4,
        clearcoat: 1.0,
        clearcoatRoughness: 0.15,
        ior: 1.4,
        attenuationColor: color,
        attenuationDistance: 4,
    });
}

// Blue strand (dashboard primary)
const strandA = new THREE.Mesh(
    new THREE.TubeGeometry(curveA, 400, 0.11, 28, false),
    strandMaterial(0x60a5fa, 0x2563eb)
);
// Emerald strand (dashboard green)
const strandB = new THREE.Mesh(
    new THREE.TubeGeometry(curveB, 400, 0.11, 28, false),
    strandMaterial(0x34d399, 0x059669)
);
helixGroup.add(strandA);
helixGroup.add(strandB);

// Base-pair connectors (the "rungs" of the DNA ladder)
const rungCount = 42;  // more rungs for the bigger helix
const rungMaterial = new THREE.MeshBasicMaterial({
    color: 0xa5d8ff,
    transparent: true,
    opacity: 0.28
});
const rungs = [];
for (let i = 0; i < rungCount; i++) {
    const t = (i + 0.5) / rungCount;
    const a = curveA.getPointAt(t);
    const b = curveB.getPointAt(t);
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const length = a.distanceTo(b);

    const geom = new THREE.CylinderGeometry(0.012, 0.012, length, 8, 1, true);
    const rung = new THREE.Mesh(geom, rungMaterial.clone());
    rung.position.copy(mid);
    rung.lookAt(b);
    rung.rotateX(Math.PI / 2);
    rungs.push(rung);
    helixGroup.add(rung);
}

// Glowing node spheres along each strand (like nucleotides)
const nodeCount = 36;  // more nodes for larger helix
const nodeGeom = new THREE.SphereGeometry(0.16, 24, 24);
const nodes = [];

function addNodes(curve, color, emissive) {
    for (let i = 0; i < nodeCount; i++) {
        const t = (i + 0.5) / nodeCount;
        const p = curve.getPointAt(t);
        const mat = new THREE.MeshStandardMaterial({
            color,
            emissive,
            emissiveIntensity: 1.6,
            roughness: 0.2,
            metalness: 0.15
        });
        const node = new THREE.Mesh(nodeGeom, mat);
        node.position.copy(p);
        node.userData.phase = i * 0.3;
        nodes.push(node);
        helixGroup.add(node);
    }
}
addNodes(curveA, 0x60a5fa, 0x3b82f6);  // Blue nodes
addNodes(curveB, 0x34d399, 0x10b981);  // Green nodes

// ─────────────────────────────────────────────────────────────
// AMBIENT PARTICLES — drifting cellular dust for depth
// ─────────────────────────────────────────────────────────────
const particleCount = 2400;
const particleGeom = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
const colors = new Float32Array(particleCount * 3);
const sizes = new Float32Array(particleCount);
const seeds = new Float32Array(particleCount);

// Dashboard-matched palette: electric blue, emerald, indigo
const cBlue   = new THREE.Color(0x60a5fa);
const cGreen  = new THREE.Color(0x34d399);
const cIndigo = new THREE.Color(0x818cf8);
const cWhite  = new THREE.Color(0xdbeafe);

for (let i = 0; i < particleCount; i++) {
    // Two shells: close bright cloud + far dim haze
    const shell = i < particleCount * 0.55 ? 0 : 1;
    const r = shell === 0
        ? 6 + Math.random() * 10
        : 16 + Math.random() * 12;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.5;
    positions[i * 3 + 2] = r * Math.cos(phi) - 3;

    const mix = Math.random();
    const c = mix < 0.40 ? cBlue
             : mix < 0.70 ? cGreen
             : mix < 0.88 ? cIndigo
             : cWhite;
    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    sizes[i] = shell === 0
        ? 0.018 + Math.random() * 0.055
        : 0.008 + Math.random() * 0.022;
    seeds[i] = Math.random() * Math.PI * 2;
}

particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particleGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
particleGeom.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
particleGeom.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));

// Custom shader for soft round particles that twinkle
const particleMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
    },
    vertexShader: /* glsl */`
        attribute float size;
        attribute float seed;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTime;
        uniform float uPixelRatio;

        void main() {
            vColor = color;
            vec3 p = position;
            // gentle drift
            p.y += sin(uTime * 0.3 + seed) * 0.25;
            p.x += cos(uTime * 0.25 + seed * 1.3) * 0.2;

            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float twinkle = 0.6 + 0.4 * sin(uTime * 1.5 + seed * 4.0);
            vAlpha = twinkle;
            gl_PointSize = size * 380.0 * uPixelRatio / -mv.z;
        }
    `,
    fragmentShader: /* glsl */`
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float d = length(uv);
            float a = smoothstep(0.5, 0.0, d);
            a = pow(a, 2.2);
            gl_FragColor = vec4(vColor, a * vAlpha * 0.85);
        }
    `
});

const particles = new THREE.Points(particleGeom, particleMat);
scene.add(particles);

// ─────────────────────────────────────────────────────────────
// ENCHANTING BACKGROUND — orbital rings + ghost spheres
// ─────────────────────────────────────────────────────────────
const bgGroup = new THREE.Group();
scene.add(bgGroup);

// Large glowing orbital rings in deep background
const ringData = [
    { radius: 11, tube: 0.025, color: 0x3b82f6, opacity: 0.18, tiltX: 0.5, tiltZ: 0.3 },
    { radius: 14, tube: 0.018, color: 0x10b981, opacity: 0.14, tiltX: -0.8, tiltZ: 0.7 },
    { radius: 8.5, tube: 0.02,  color: 0x818cf8, opacity: 0.15, tiltX: 1.1, tiltZ: -0.4 },
    { radius: 17, tube: 0.012, color: 0x60a5fa, opacity: 0.10, tiltX: 0.2, tiltZ: 1.2 },
];
const rings = [];
for (const rd of ringData) {
    const geom = new THREE.TorusGeometry(rd.radius, rd.tube, 8, 160);
    const mat = new THREE.MeshBasicMaterial({
        color: rd.color, transparent: true, opacity: rd.opacity
    });
    const ring = new THREE.Mesh(geom, mat);
    ring.rotation.x = rd.tiltX;
    ring.rotation.z = rd.tiltZ;
    rings.push(ring);
    bgGroup.add(ring);
}

// Floating ghost polyhedra — large, near-transparent for depth
const polyData = [
    { geo: new THREE.IcosahedronGeometry(1.2, 1), pos: [-8, 4, -8],  color: 0x3b82f6, opacity: 0.07 },
    { geo: new THREE.OctahedronGeometry(0.9, 0),  pos: [ 9, -5, -6], color: 0x10b981, opacity: 0.08 },
    { geo: new THREE.IcosahedronGeometry(0.6, 0), pos: [-5, -6, -4], color: 0x818cf8, opacity: 0.09 },
    { geo: new THREE.OctahedronGeometry(1.5, 0),  pos: [11, 2, -10], color: 0x60a5fa, opacity: 0.06 },
    { geo: new THREE.IcosahedronGeometry(0.8, 1), pos: [-10,-3, -9], color: 0x34d399, opacity: 0.07 },
];
const polyMeshes = [];
for (const pd of polyData) {
    const mat = new THREE.MeshPhysicalMaterial({
        color: pd.color,
        emissive: pd.color,
        emissiveIntensity: 0.6,
        wireframe: true,
        transparent: true,
        opacity: pd.opacity
    });
    const mesh = new THREE.Mesh(pd.geo, mat);
    mesh.position.set(...pd.pos);
    mesh.userData.seed = Math.random() * Math.PI * 2;
    polyMeshes.push(mesh);
    bgGroup.add(mesh);
}

// Nebula backdrop — large inverted sphere with gradient shader
const nebulaMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`
        varying vec3 vPos;
        void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
    fragmentShader: /* glsl */`
        varying vec3 vPos;
        uniform float uTime;
        void main() {
            vec3 n = normalize(vPos);
            // blue cloud on left, green cloud on right
            float blueAmt  = smoothstep(-0.2, 0.8, -n.x + sin(n.y * 2.0 + uTime * 0.05) * 0.3);
            float greenAmt = smoothstep(-0.2, 0.8,  n.x + cos(n.z * 1.5 + uTime * 0.04) * 0.3);
            float indigoAmt = smoothstep(0.2, 1.0, n.y + sin(uTime * 0.03) * 0.2);
            vec3 cBlue   = vec3(0.055, 0.20, 0.48);
            vec3 cGreen  = vec3(0.04, 0.35, 0.22);
            vec3 cIndigo = vec3(0.18, 0.13, 0.40);
            vec3 col = cBlue * blueAmt + cGreen * greenAmt + cIndigo * indigoAmt;
            float a = (blueAmt + greenAmt + indigoAmt) * 0.28;
            gl_FragColor = vec4(col, a);
        }
    `
});
const nebulaSphere = new THREE.Mesh(new THREE.SphereGeometry(45, 32, 32), nebulaMat);
scene.add(nebulaSphere);

// ─────────────────────────────────────────────────────────────
// INTERACTION — smooth parallax driven by mouse + scroll
// ─────────────────────────────────────────────────────────────
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('mousemove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
});

let scrollY = 0;

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
    particleMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
});

// ─────────────────────────────────────────────────────────────
// ANIMATION LOOP
// ─────────────────────────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth mouse interpolation
    mouse.x = THREE.MathUtils.lerp(mouse.x, mouse.tx, 0.04);
    mouse.y = THREE.MathUtils.lerp(mouse.y, mouse.ty, 0.04);

    // Helix slow rotation + subtle breath
    helixGroup.rotation.y = t * 0.15 + mouse.x * 0.4;
    helixGroup.rotation.x = mouse.y * 0.2;
    helixGroup.position.y = -0.5 + Math.sin(t * 0.4) * 0.15 - scrollY * 0.002;

    // Travelling pulse along the nodes (signal traveling through DNA)
    const speed = 0.8;
    nodes.forEach((node, i) => {
        const phase = node.userData.phase;
        const wave = Math.sin(t * speed - phase);
        const intensity = 1.2 + Math.pow(Math.max(wave, 0), 4) * 3.5;
        node.material.emissiveIntensity = intensity;
        const s = 1 + Math.pow(Math.max(wave, 0), 4) * 0.6;
        node.scale.setScalar(s);
    });

    // Subtle rung pulse
    rungs.forEach((r, i) => {
        const w = Math.sin(t * 0.6 - i * 0.18) * 0.5 + 0.5;
        r.material.opacity = 0.12 + w * 0.18;
    });

    // Particles drift
    particleMat.uniforms.uTime.value = t;
    particles.rotation.y = t * 0.018;
    particles.rotation.x = t * 0.004;

    // Orbital rings counter-rotate slowly
    rings[0].rotation.y = t * 0.04;
    rings[1].rotation.y = -t * 0.03;
    rings[2].rotation.z = t * 0.025;
    rings[3].rotation.x = t * 0.02;

    // Ghost polyhedra drift and rotate
    polyMeshes.forEach((p, i) => {
        const s = p.userData.seed;
        p.rotation.x = t * (0.06 + i * 0.01);
        p.rotation.y = t * (0.08 - i * 0.008);
        p.position.y = polyData[i].pos[1] + Math.sin(t * 0.25 + s) * 0.6;
    });

    // Nebula time
    nebulaMat.uniforms.uTime.value = t;

    // Camera gentle parallax
    camera.position.x = mouse.x * 0.7;
    camera.position.y = mouse.y * 0.45 + scrollY * 0.0015;
    camera.lookAt(2.5, 0, 0);

    composer.render();
}

animate();
