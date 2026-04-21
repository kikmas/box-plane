import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls;
let boxBottom, hingeGroup;
const params = { w: 150, d: 150, h: 100, t: 10, ratio: 0.5, angle: 45, yOff: 0 };

init();
animate();

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f5f5);
    const container = document.getElementById('canvas-container');
    
    camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 1, 10000);
    camera.position.set(300, 300, 300);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // OrbitControlsの初期化
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = true; 
    updateMouseMapping(); 
    
    scene.add(new THREE.AmbientLight(0xffffff, 1.0));

    // 薄いグレーのグリッド
    const grid = new THREE.GridHelper(1000, 50, 0xdddddd, 0xeeeeee);
    scene.add(grid);

    createBox();
    updateStats();
    setupUI();
    window.addEventListener('resize', onWindowResize);
}

function updateMouseMapping() {
    const left = document.getElementById('mouseLeft').value;
    const middle = document.getElementById('mouseMiddle').value;
    const right = document.getElementById('mouseRight').value;

    controls.mouseButtons = {
        LEFT: THREE.MOUSE[left] === 'ZOOM' ? THREE.MOUSE.DOLLY : THREE.MOUSE[left],
        MIDDLE: THREE.MOUSE[middle] === 'ZOOM' ? THREE.MOUSE.DOLLY : THREE.MOUSE[middle],
        RIGHT: THREE.MOUSE[right] === 'ZOOM' ? THREE.MOUSE.DOLLY : THREE.MOUSE[right]
    };
    
    controls.enableZoom = true;
}

function createBox() {
    if(boxBottom) scene.remove(boxBottom);
    if(hingeGroup) scene.remove(hingeGroup);

    const bH = params.h * (1 - params.ratio);
    const lH = params.h * params.ratio;

    // 身の作成
    boxBottom = createCleanFrameBox(params.w, params.d, bH, params.t);
    boxBottom.position.y = bH / 2;
    scene.add(boxBottom);

    // ヒンジの作成（背面外面エッジ基準）
    hingeGroup = new THREE.Group();
    hingeGroup.position.set(0, bH + params.yOff, -params.d/2);

    // 蓋の作成
    const boxLid = createCleanFrameBox(params.w, params.d, lH, params.t);
    boxLid.rotation.x = Math.PI;
    boxLid.position.set(0, lH/2, params.d/2);
    
    hingeGroup.add(boxLid);
    hingeGroup.rotation.x = -params.angle * (Math.PI / 180);
    scene.add(hingeGroup);
}

function createCleanFrameBox(w, d, h, t) {
    const group = new THREE.Group();
    const lineMat = new THREE.LineBasicMaterial({ color: 0x666666, transparent: true, opacity: 0.6 });

    const parts = [
        {s: [w, t, d], p: [0, -h/2 + t/2, 0]}, 
        {s: [w, h, t], p: [0, 0, d/2 - t/2]},  
        {s: [w, h, t], p: [0, 0, -d/2 + t/2]}, 
        {s: [t, h, d], p: [-w/2 + t/2, 0, 0]}, 
        {s: [t, h, d], p: [w/2 - t/2, 0, 0]}   
    ];

    parts.forEach(p => {
        const geo = new THREE.BoxGeometry(...p.s);
        const edges = new THREE.EdgesGeometry(geo);
        const line = new THREE.LineSegments(edges, lineMat);
        line.position.set(...p.p);
        group.add(line);
    });
    return group;
}

function updateStats() {
    const iw = Math.max(0, params.w - params.t * 2);
    const id = Math.max(0, params.d - params.t * 2);
    const ih = Math.max(0, params.h - params.t * 2);
    document.getElementById('val-innerW').textContent = iw.toFixed(1) + " mm";
    document.getElementById('val-innerD').textContent = id.toFixed(1) + " mm";
    document.getElementById('val-innerH').textContent = ih.toFixed(1) + " mm";
}

function setupUI() {
    const inputs = ['width', 'depth', 'height', 'thickness', 'lidRatio', 'angle', 'yOffset'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', (e) => {
            const v = parseFloat(e.target.value);
            if(id === 'width') params.w = v;
            if(id === 'depth') params.d = v;
            if(id === 'height') params.h = v;
            if(id === 'thickness') params.t = v;
            if(id === 'lidRatio') params.ratio = v;
            if(id === 'angle') params.angle = v;
            if(id === 'yOffset') params.yOff = v;
            createBox();
            updateStats();
        });
    });

    ['mouseLeft', 'mouseMiddle', 'mouseRight'].forEach(id => {
        document.getElementById(id).addEventListener('change', updateMouseMapping);
    });
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

function animate() {
    requestAnimationFrame(animate);
    if(controls) controls.update();
    renderer.render(scene, camera);
}