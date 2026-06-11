/* ============================================
   CYBERPUNK PORTFOLIO — THE METAVERSE HUB
   Interactive, Free-roam style 3D environment
   ============================================ */

import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import gsap from 'gsap';

// ==========================================
//  LOADING SCREEN
// ==========================================
const loadingScreen = document.getElementById('loading-screen');
const loadingProgress = document.getElementById('loading-progress');
const loadingPercent = document.getElementById('loading-percent');
let loadProg = 0;
const loadInt = setInterval(() => {
    loadProg += Math.random() * 14 + 4;
    if (loadProg >= 100) {
        loadProg = 100; clearInterval(loadInt);
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            initUI();
        }, 500);
    }
    loadingProgress.style.width = loadProg + '%';
    loadingPercent.textContent = Math.floor(loadProg) + '%';
}, 150);

// ==========================================
//  SCENE & CAMERA
// ==========================================
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x020208, 0.012);

// Camera starts pulled back
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);
let baseCamPos = new THREE.Vector3(0, 15, 30);
let baseCamLookAt = new THREE.Vector3(0, 3, 0);
camera.position.copy(baseCamPos);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
// Cap pixel ratio to 1 for significant performance boost
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.0));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

// Ultra-smooth Orbit Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.1; // Snappier movement
controls.enablePan = false;
controls.maxPolarAngle = Math.PI / 2 + 0.1; // Don't go too far below ground
controls.minDistance = 5;
controls.maxDistance = 60;
controls.target.copy(baseCamLookAt);

// Post-Processing (Cinematic Bloom)
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 1.5, 0.4, 0.85);
bloomPass.threshold = 0.3;
bloomPass.strength = 0.8; // Balanced — visible glow without GPU overload
bloomPass.radius = 0.3;

const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// Lighting - High-End Studio Setup
scene.add(new THREE.AmbientLight(0x0a0a2a, 1.5)); // Deep blue ambient

const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
dirLight.position.set(20, 60, 20);
dirLight.castShadow = true;
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0x00f0ff, 3.0);
rimLight.position.set(-20, -10, -20);
scene.add(rimLight);

const centerLight = new THREE.PointLight(0xb026ff, 5.0, 60);
centerLight.position.set(0, 5, 0);
scene.add(centerLight);

// ==========================================
//  ENVIRONMENT (The Hub)
// ==========================================
// Main Platform - Metallic (lower poly)
const platGeo = new THREE.CylinderGeometry(25, 28, 2, 16);
const platMat = new THREE.MeshStandardMaterial({
    color: 0x050510,
    roughness: 0.2,
    metalness: 0.9
});
const platform = new THREE.Mesh(platGeo, platMat);
platform.position.y = -1;
scene.add(platform);

// Platform Edge Glow
const glowGeo = new THREE.CylinderGeometry(25.5, 25.5, 0.6, 32);
const glowMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.15 });
const platGlow = new THREE.Mesh(glowGeo, glowMat);
platGlow.position.y = 0;
scene.add(platGlow);

// Grid Matrix below
const grid = new THREE.GridHelper(200, 40, 0x00f0ff, 0x0a0a2a);
grid.position.y = -15;
grid.material.opacity = 0.15; grid.material.transparent = true;
scene.add(grid);

// Floating Particles (Data dust) - reduced count for perf
const particlesGeo = new THREE.BufferGeometry();
const ptCount = 500;
const ptPos = new Float32Array(ptCount * 3);
for (let i = 0; i < ptCount; i++) {
    ptPos[i * 3] = (Math.random() - 0.5) * 100;
    ptPos[i * 3 + 1] = Math.random() * 50 - 15;
    ptPos[i * 3 + 2] = (Math.random() - 0.5) * 100;
}
particlesGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3));
const particlesMat = new THREE.PointsMaterial({ color: 0x00f0ff, size: 0.12, transparent: true, opacity: 0.6 });
const particles = new THREE.Points(particlesGeo, particlesMat);
scene.add(particles);

// Background City Silhouettes
const buildGroup = new THREE.Group();
const buildMat = new THREE.MeshBasicMaterial({ color: 0x020205 });
for (let i = 0; i < 40; i++) {
    const h = Math.random() * 40 + 10;
    const b = new THREE.Mesh(new THREE.BoxGeometry(Math.random() * 5 + 2, h, Math.random() * 5 + 2), buildMat);
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * 20 + 35;
    b.position.set(Math.cos(angle) * dist, h / 2 - 15, Math.sin(angle) * dist);
    buildGroup.add(b);
}
scene.add(buildGroup);

// ==========================================
//  JD HOLOGRAPHIC BILLBOARD (Personal Touch)
// ==========================================
const jdTexLoader = new THREE.TextureLoader();
const jdBillboard = new THREE.Group();

jdTexLoader.load(`${import.meta.env.BASE_URL}images/jd-avatar.png`, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    // Main holographic panel
    const panelGeo = new THREE.PlaneGeometry(8, 10);
    const panelMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide
    });
    const panel = new THREE.Mesh(panelGeo, panelMat);
    jdBillboard.add(panel);

    // Cyan border frame around the panel
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.4 });
    const frameT = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.08, 0.05), frameMat);
    frameT.position.y = 5.1; jdBillboard.add(frameT);
    const frameB = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.08, 0.05), frameMat);
    frameB.position.y = -5.1; jdBillboard.add(frameB);
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 10.2, 0.05), frameMat);
    frameL.position.x = -4.15; jdBillboard.add(frameL);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 10.2, 0.05), frameMat);
    frameR.position.x = 4.15; jdBillboard.add(frameR);

    // Label below: "INSPIRED BY JD"
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512; labelCanvas.height = 64;
    const lCtx = labelCanvas.getContext('2d');
    lCtx.textAlign = 'center'; lCtx.textBaseline = 'middle';
    lCtx.font = 'bold 24px "Orbitron", sans-serif';
    lCtx.fillStyle = '#00f0ff';
    lCtx.shadowColor = '#00f0ff';
    lCtx.shadowBlur = 15;
    lCtx.fillText('⟐ INSPIRED BY JD ⟐', 256, 32);
    const labelTex = new THREE.CanvasTexture(labelCanvas);
    const labelSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true, opacity: 0.8 }));
    labelSprite.scale.set(6, 0.75, 1);
    labelSprite.position.y = -6;
    jdBillboard.add(labelSprite);
});

// Position behind the platform, floating
jdBillboard.position.set(0, 12, -35);
scene.add(jdBillboard);

// ==========================================
//  TERMINALS (Interactive Nodes)
// ==========================================
const terminals = [
    { id: 'about', label: 'IDENTITY', color: 0x00f0ff, angle: -Math.PI * 0.42 },
    { id: 'skills', label: 'ARSENAL', color: 0xffaa00, angle: -Math.PI * 0.28 },
    { id: 'projects', label: 'MISSIONS', color: 0x00ff88, angle: -Math.PI * 0.14 },
    { id: 'opensource', label: 'OPEN SRC', color: 0x88ff00, angle: 0 },
    { id: 'experience', label: 'OPS LOG', color: 0x00aaff, angle: Math.PI * 0.14 },
    { id: 'profiles', label: 'STATS', color: 0xff6600, angle: Math.PI * 0.28 },
    { id: 'certifications', label: 'CERTS', color: 0xaa00ff, angle: Math.PI * 0.42 },
    { id: 'contact', label: 'COMMS', color: 0xff00ff, angle: Math.PI * 0.56 }
];

const terminalMeshes = [];
const interactionRadius = 18;

function createLabelSprite(text, rColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 28px "Orbitron", sans-serif';
    ctx.fillStyle = `#${rColor.toString(16).padStart(6, '0')}`;
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.fillText(text, 128, 32);

    const tex = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.6 }));
    sprite.scale.set(4, 1, 1);
    return sprite;
}

terminals.forEach(t => {
    // Terminal base (Sleek dark metal — low poly)
    const tGeo = new THREE.CylinderGeometry(1.2, 1.6, 2.5, 8);
    const tMat = new THREE.MeshStandardMaterial({
        color: 0x080815,
        metalness: 1.0,
        roughness: 0.2
    });
    const termBase = new THREE.Mesh(tGeo, tMat);

    const tx = Math.sin(t.angle) * interactionRadius;
    const tz = -Math.cos(t.angle) * interactionRadius;

    termBase.position.set(tx, 1.25, tz);
    scene.add(termBase);

    // Holographic Core (low poly rings)
    const coreGroup = new THREE.Group();

    const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.2, 0.06, 8, 24),
        new THREE.MeshStandardMaterial({ color: t.color, emissive: t.color, emissiveIntensity: 1.5, transparent: true, opacity: 0.7 })
    );
    const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.05, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3, transparent: true, opacity: 0.4 })
    );
    ring2.rotation.y = Math.PI / 2;

    const innerCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({
            color: t.color,
            emissive: t.color,
            emissiveIntensity: 2.0,
            transparent: true,
            opacity: 0.9
        })
    );

    coreGroup.add(ring1);
    coreGroup.add(ring2);
    coreGroup.add(innerCore);
    coreGroup.position.set(tx, 5.0, tz); // slightly higher
    scene.add(coreGroup);

    // Holographic Label
    const label = createLabelSprite(t.label, t.color);
    label.position.set(tx, 7, tz); // Hovering above the core
    scene.add(label);

    // Invisible Hitbox for Raycaster
    const hitGeo = new THREE.SphereGeometry(3.5, 8, 8); // Slightly larger hitbox for easier hovering
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitBox = new THREE.Mesh(hitGeo, hitMat);
    hitBox.position.copy(coreGroup.position);
    hitBox.userData = { isTerminal: true, targetId: t.id, focusTarget: new THREE.Vector3(tx, 4.5, tz), color: t.color };
    scene.add(hitBox);

    terminalMeshes.push({ base: termBase, core: coreGroup, r1: ring1, r2: ring2, iC: innerCore, label: label, hitBox: hitBox, isHovered: false });

    // Draw line from center to terminal
    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(tx, 0.1, tz)]);
    const lineMat = new THREE.LineBasicMaterial({ color: t.color, transparent: true, opacity: 0.2 });
    scene.add(new THREE.Line(lineGeo, lineMat));
});

// ==========================================
//  PLAYER AVATAR (Hacker Courier)
// ==========================================
const ghostMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: 0x00f0ff,
    emissiveIntensity: 0.8,
    transparent: true,
    opacity: 0.5,
    wireframe: true
});
const heartMat = new THREE.MeshStandardMaterial({ color: 0xb026ff, emissive: 0xb026ff, emissiveIntensity: 2 });

function createAvatar() {
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), ghostMat);
    head.position.set(0, 2.5, 0.2); head.rotation.x = -Math.PI / 8; g.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
    visor.position.set(0, 2.5, 0.45); g.add(visor);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.3), ghostMat);
    torso.position.set(0, 1.75, 0); torso.rotation.x = Math.PI / 6; g.add(torso);

    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), heartMat);
    heart.position.set(0, 1.85, 0.1); g.add(heart);

    const packMat = new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00f0ff,
        emissiveIntensity: 0.5,
        opacity: 0.8,
        transparent: true,
        roughness: 0.3
    });
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.9, 0.45), packMat);
    backpack.position.set(0, 1.85, -0.25); backpack.rotation.x = Math.PI / 6; g.add(backpack);

    function mkLimb(pos, len, r) {
        const p = new THREE.Group(); p.position.set(...pos);
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, len, 8), ghostMat);
        seg.position.y = -len / 2; p.add(seg);
        return p;
    }

    const rA = mkLimb([0.38, 2.25, 0], 0.55, 0.05);
    const rFP = new THREE.Group(); rFP.position.y = -0.55;
    const rF = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.5, 8), ghostMat);
    rF.position.y = -0.25; rFP.add(rF); rA.add(rFP); g.add(rA);

    const lA = mkLimb([-0.38, 2.25, 0], 0.55, 0.05);
    const lFP = new THREE.Group(); lFP.position.y = -0.55;
    const lF = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.5, 8), ghostMat);
    lF.position.y = -0.25; lFP.add(lF); lA.add(lFP); g.add(lA);

    const rL = mkLimb([0.14, 1.2, 0], 0.6, 0.06);
    const rSP = new THREE.Group(); rSP.position.y = -0.6;
    const rSh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.55, 8), ghostMat);
    rSh.position.y = -0.275; rSP.add(rSh); rL.add(rSP); g.add(rL);

    const lL = mkLimb([-0.14, 1.2, 0], 0.6, 0.06);
    const lSP = new THREE.Group(); lSP.position.y = -0.6;
    const lSh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.55, 8), ghostMat);
    lSh.position.y = -0.275; lSP.add(lSh); lL.add(lSP); g.add(lL);

    g.scale.set(1.5, 1.5, 1.5);
    return { group: g, backpack, rA, rFP, lA, lFP, rL, rSP, lL, lSP };
}

const avatar = createAvatar();
scene.add(avatar.group);

// Data Link Laser (Hidden by default)
const linkGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
const linkMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.8 });
const dataLink = new THREE.Mesh(linkGeo, linkMat);
dataLink.geometry.translate(0, 0.5, 0); // Pivot at base
dataLink.rotation.x = Math.PI / 2;
const dataLinkGroup = new THREE.Group();
dataLinkGroup.add(dataLink);
dataLinkGroup.visible = false;
scene.add(dataLinkGroup);

// Avatar Animation State
let avatarTargetPos = new THREE.Vector3(0, 0, 0);
let isRunning = false;
let walkPh = 0;

// ==========================================
//  INTERACTION LOGIC (Raycaster & States)
// ==========================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let activeTerminalCode = null;

// Camera transition variables (Now handled by OrbitControls)
let currentCamPos = baseCamPos.clone();

window.addEventListener('mousemove', e => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / innerHeight) * 2 + 1;

    // Custom cursor and hover state
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(terminalMeshes.map(t => t.hitBox));

    // Reset all hover states
    terminalMeshes.forEach(t => { t.isHovered = false; });

    if (intersects.length > 0 && !activeTerminalCode) {
        document.body.style.cursor = 'pointer';
        const hoveredId = intersects[0].object.userData.targetId;
        const tgt = terminalMeshes.find(t => t.hitBox.userData.targetId === hoveredId);
        if (tgt) tgt.isHovered = true;
    } else {
        document.body.style.cursor = 'crosshair';
    }
});

window.addEventListener('click', () => {
    if (activeTerminalCode) return; // Ignore clicks if already in a terminal

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(terminalMeshes.map(t => t.hitBox));

    if (intersects.length > 0) {
        const hitData = intersects[0].object.userData;
        activateTerminal(hitData);
    }
});

function activateTerminal(terminalData) {
    activeTerminalCode = terminalData.targetId;

    // Set avatar target (stand slightly in front of it)
    const dest = terminalData.focusTarget.clone();
    dest.y = 0; // Ground level
    const dir = dest.clone().normalize();
    avatarTargetPos.copy(dest).sub(dir.multiplyScalar(3)); // Stop 3 units in front

    // Look at terminal
    avatar.group.lookAt(dest);

    isRunning = true;

    // Cinematic Camera Swoop (Over the shoulder)
    const camDest = dest.clone().sub(dir.multiplyScalar(8)); // Place camera 8 units behind the terminal
    camDest.y = 2.5; // Sweep low

    // Disable user controls during animation
    controls.enabled = false;

    // Smooth cinematic swoop (faster and snappier)
    gsap.to(camera.position, { x: camDest.x, y: camDest.y, z: camDest.z, duration: 1.5, ease: "power3.inOut" });
    gsap.to(controls.target, {
        x: terminalData.focusTarget.x,
        y: 4.5,
        z: terminalData.focusTarget.z,
        duration: 1.5,
        ease: "power3.inOut"
    });

    // Wait for avatar to arrive, then show HTML
    setTimeout(() => {
        const termEl = document.getElementById(activeTerminalCode);
        termEl.classList.add('active');
        document.getElementById('btn-return-hub').style.display = 'block';
        if (document.getElementById('metaverse-instruction')) {
            document.getElementById('metaverse-instruction').style.display = 'none';
        }

        // Trigger terminal animations
        gsap.fromTo(termEl.querySelectorAll('.reveal-el'),
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }
        );

        termEl.querySelectorAll('.bar-fill, .profile-bar').forEach(b => {
            gsap.fromTo(b, { width: 0 }, { width: b.getAttribute('data-width') + '%', duration: 1, ease: 'power2.out', delay: 0.2 });
        });

        termEl.querySelectorAll('.stat-value[data-count], .big-num[data-count]').forEach(c => animCounter(c));

        // Laser Link Logic
        setTimeout(() => {
            dataLinkMat.color.setHex(terminalData.color);
            dataLinkGroup.visible = true;
        }, 1200);

    }, 1500);
}

const dataLinkMat = linkMat;

// Return to Hub Logic
document.getElementById('btn-return-hub').addEventListener('click', () => {
    if (!activeTerminalCode) return;
    document.getElementById(activeTerminalCode).classList.remove('active');
    document.getElementById('btn-return-hub').style.display = 'none';
    if (document.getElementById('metaverse-instruction')) {
        document.getElementById('metaverse-instruction').style.display = 'block';
    }

    // Cut Laser Link
    dataLinkGroup.visible = false;

    // Restore camera (faster return)
    gsap.to(camera.position, { x: baseCamPos.x, y: baseCamPos.y, z: baseCamPos.z, duration: 1.2, ease: "power2.inOut" });
    gsap.to(controls.target, {
        x: baseCamLookAt.x,
        y: baseCamLookAt.y,
        z: baseCamLookAt.z,
        duration: 1.2,
        ease: "power2.inOut",
        onComplete: () => {
            controls.enabled = true; // Re-enable user controls fully
        }
    });

    // Avatar runs back to center
    avatarTargetPos.set(0, 0, 0);
    avatar.group.lookAt(avatarTargetPos);
    isRunning = true;

    activeTerminalCode = null;
});

// Hook up main nav links to metaverse logic
document.querySelectorAll('.nav-link').forEach(lk => {
    lk.addEventListener('click', e => {
        e.preventDefault();
        const targetId = lk.getAttribute('href').slice(1);
        const tgtNode = terminalMeshes.find(tm => tm.hitBox.userData.targetId === targetId);

        // If we're already viewing something, close it first
        if (activeTerminalCode && activeTerminalCode !== targetId) {
            document.getElementById(activeTerminalCode).classList.remove('active');
        }

        if (tgtNode) activateTerminal(tgtNode.hitBox.userData);
    });
});

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
});

function lerp(a, b, t) { return a + (b - a) * t; }

// ==========================================
//  ANIMATION LOOP
// ==========================================
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const smooth = Math.min(dt * 6, 1);

    if (!activeTerminalCode && controls.enabled) {
        // Pristine smooth controls when exploring
        controls.update();

        // Subtle ambient ring rotation
        platGlow.rotation.y -= 0.001;
    } else {
        // When locked in UX view or tweening, manually look at target to avoid snapping
        camera.lookAt(controls.target);
    }

    // --- Terminals Animation ---
    terminalMeshes.forEach((t, i) => {
        // Base rotation
        let rotSpeed = 0.01;
        let scaleTarget = 1;

        // Hover multiplier
        let labelOpac = 0.5;
        let labelScale = 4.0;

        if (t.isHovered) {
            rotSpeed = 0.05;
            scaleTarget = 1.3;
            labelOpac = 1.0;
            labelScale = 5.0;
        } else if (activeTerminalCode === t.hitBox.userData.targetId) {
            rotSpeed = 0.08;
            scaleTarget = 1.5;
            labelOpac = 0.1; // Hide slightly while focused
        }

        t.r1.rotation.x += rotSpeed;
        t.r1.rotation.y += rotSpeed * 1.5;
        t.r2.rotation.x -= rotSpeed * 1.2;
        t.r2.rotation.z += rotSpeed;
        t.iC.rotation.y -= rotSpeed * 2;

        t.core.scale.lerp(new THREE.Vector3(scaleTarget, scaleTarget, scaleTarget), smooth * 2);
        t.core.position.y = lerp(t.core.position.y, 4.5 + Math.sin(elapsed * 2 + i) * 0.4, smooth);

        t.label.material.opacity = lerp(t.label.material.opacity, labelOpac, smooth * 2);
        t.label.scale.lerp(new THREE.Vector3(labelScale, labelScale / 4, 1), smooth);
        t.label.position.y = t.core.position.y + 2.5; // Lock above core

        // Radar Pulse Effect for Active Terminal
        if (activeTerminalCode === t.hitBox.userData.targetId) {
            // Make the outer ring expand and fade out continuously
            t.r1.scale.set(1 + (elapsed * 2 % 1), 1 + (elapsed * 2 % 1), 1 + (elapsed * 2 % 1));
            t.r1.material.opacity = 1 - (elapsed * 2 % 1);
        } else {
            t.r1.scale.lerp(new THREE.Vector3(1, 1, 1), smooth);
            t.r1.material.opacity = 0.7;
        }
    });

    // Dynamic Central Grid Pulse
    grid.material.opacity = 0.15 + Math.sin(elapsed * 1.5) * 0.08;

    // --- Data Link Update ---
    if (dataLinkGroup.visible && activeTerminalCode) {
        const activeNode = terminalMeshes.find(t => t.hitBox.userData.targetId === activeTerminalCode);
        const startPos = new THREE.Vector3().copy(avatar.group.position);
        startPos.y += 1.85; // From backpack
        const endPos = new THREE.Vector3().copy(activeNode.core.position);

        dataLinkGroup.position.copy(startPos);
        dataLinkGroup.lookAt(endPos);
        const distToCore = startPos.distanceTo(endPos);
        
        // High-speed data packet simulation (rapid thickness and opacity changes)
        const packetThickness = 1 + Math.sin(elapsed * 50) * 0.5;
        dataLink.scale.set(packetThickness, distToCore, packetThickness);
        linkMat.opacity = 0.4 + Math.random() * 0.6; // Rapid flickering data stream
    }

    // --- Avatar Movement & Animation ---
    const dist = avatar.group.position.distanceTo(avatarTargetPos);
    if (dist > 0.1) {
        isRunning = true;
        avatar.group.position.lerp(avatarTargetPos, smooth * 1.5);
        walkPh += dt * 25; // Speed of walking
    } else {
        isRunning = false;
        // Stand still breathing
        walkPh += dt * 3;
        // Focus look
        if (activeTerminalCode) {
            const activeData = terminalMeshes.find(t => t.hitBox.userData.targetId === activeTerminalCode).hitBox.userData;
            const tPos = activeData.focusTarget.clone();
            tPos.y = 0;
            avatar.group.lookAt(tPos);
        } else {
            avatar.group.lookAt(0, 0, 10); // Look towards camera generally
        }
    }

    // --- Avatar Limbs (Data courier stance) ---
    const sw = Math.sin(walkPh), so = Math.sin(walkPh + Math.PI);
    // Arms pull backpack straps
    avatar.rA.rotation.x = lerp(avatar.rA.rotation.x, -0.6 + (isRunning ? sw * 0.1 : 0), smooth);
    avatar.lA.rotation.x = lerp(avatar.lA.rotation.x, -0.6 + (isRunning ? so * 0.1 : 0), smooth);
    avatar.rA.rotation.z = 0.2; avatar.lA.rotation.z = -0.2;
    avatar.rFP.rotation.x = lerp(avatar.rFP.rotation.x, 2.2, smooth);
    avatar.lFP.rotation.x = lerp(avatar.lFP.rotation.x, 2.2, smooth);

    // Legs running or standing
    if (isRunning) {
        avatar.rL.rotation.x = lerp(avatar.rL.rotation.x, so * 1.2, smooth);
        avatar.lL.rotation.x = lerp(avatar.lL.rotation.x, sw * 1.2, smooth);
        avatar.rSP.rotation.x = lerp(avatar.rSP.rotation.x, Math.max(0, so * 0.6 + 0.2), smooth);
        avatar.lSP.rotation.x = lerp(avatar.lSP.rotation.x, Math.max(0, sw * 0.6 + 0.2), smooth);
        avatar.group.position.y = Math.abs(Math.sin(walkPh)) * 0.15; // Bob up and down
    } else {
        // Idle stance
        avatar.rL.rotation.x = lerp(avatar.rL.rotation.x, 0.1, smooth);
        avatar.lL.rotation.x = lerp(avatar.lL.rotation.x, -0.1, smooth);
        avatar.rSP.rotation.x = lerp(avatar.rSP.rotation.x, 0.1, smooth);
        avatar.lSP.rotation.x = lerp(avatar.lSP.rotation.x, 0.1, smooth);
        avatar.group.position.y = 0;
    }

    // Backpack glow pulse
    if (avatar.backpack.material.opacity !== undefined) {
        avatar.backpack.material.opacity = 0.6 + Math.sin(elapsed * 4) * 0.2;
    }

    // JD Billboard floating & Cyberpunk Glitch Animation
    jdBillboard.position.y = 12 + Math.sin(elapsed * 0.5) * 0.5;
    jdBillboard.rotation.y = Math.sin(elapsed * 0.2) * 0.05; // Subtle sway
    
    // Random hologram glitch effect (2% chance per frame)
    if (Math.random() > 0.98) {
        jdBillboard.position.x = (Math.random() - 0.5) * 0.8;
        jdBillboard.scale.set(1 + (Math.random() - 0.5) * 0.2, 1 + (Math.random() - 0.5) * 0.1, 1);
        jdBillboard.children.forEach(child => {
            if (child.material) child.material.opacity = Math.random() * 0.5 + 0.2;
        });
    } else {
        // Snap back to normal
        jdBillboard.position.x = 0;
        jdBillboard.scale.set(1, 1, 1);
        jdBillboard.children.forEach(child => {
            if (child.material) child.material.opacity = 0.7; // Default opacity
        });
    }

    // Background Particles
    const pArr = particles.geometry.attributes.position.array;
    for (let i = 0; i < pArr.length / 3; i++) {
        pArr[i * 3 + 1] += dt * 0.5; // Drift up
        if (pArr[i * 3 + 1] > 35) {
            pArr[i * 3 + 1] = -15;
        }
    }
    particles.geometry.attributes.position.needsUpdate = true;

    // Render with cinematic bloom
    composer.render();
}
animate();

// ==========================================
//  HTML HUD INITIALIZATION & EFFECTS
// ==========================================
function animCounter(el) {
    const tgt = parseFloat(el.dataset.count), dec = el.hasAttribute('data-decimal'), o = { v: 0 };
    gsap.to(o, {
        v: tgt, duration: 1.8, ease: 'power2.out',
        onUpdate: () => el.textContent = dec ? o.v.toFixed(2) : Math.floor(o.v),
        onComplete: () => { if (!dec && tgt >= 100) el.textContent = tgt + '+'; }
    });
}

function initUI() {
    document.querySelectorAll('.reveal-el').forEach(el => { el.style.opacity = '0'; el.style.transform = 'translateY(30px)'; });

    // Photo tilt
    document.querySelectorAll('.photo-frame').forEach(f => {
        f.addEventListener('mousemove', e => {
            const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
            gsap.to(f, { rotateY: x * 12, rotateX: -y * 12, duration: 0.25, ease: 'power2.out' });
        });
        f.addEventListener('mouseleave', () => gsap.to(f, { rotateY: 0, rotateX: 0, duration: 0.4 }));
    });

    // Card tilt
    document.querySelectorAll('.mission-card').forEach(c => {
        c.addEventListener('mousemove', e => {
            const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
            gsap.to(c, { rotateY: x * 6, rotateX: -y * 4, duration: 0.25, ease: 'power2.out' });
        });
        c.addEventListener('mouseleave', () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: 0.4 }));
    });

    // Contact form dummy submit
    const cForm = document.getElementById('contact-form');
    if (cForm) cForm.addEventListener('submit', e => {
        e.preventDefault();
        const btn = cForm.querySelector('button'), bc = btn.querySelector('.btn-content'), orig = bc.textContent;
        bc.textContent = '✓ MESSAGE SENT';
        gsap.to(btn, { borderColor: '#00ff88', color: '#00ff88', duration: 0.3 });
        setTimeout(() => { bc.textContent = orig; gsap.to(btn, { borderColor: '', color: '', duration: 0.3 }); cForm.reset(); }, 3000);
    });
}

console.log('%c⟐ METAVERSE HUB v1.0 ONLINE ⟐', 'color: #00ff88; font-size: 16px; font-family: monospace;');
