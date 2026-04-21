import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls;
let boxBottom, boxLid, hingeGroup;

const params = {
    w: 150, d: 150, h: 100,
    t: 5, ratio: 0.7, angle: 0
};

init();
animate();

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);

    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(300, 300, 300);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth - 300, window.innerHeight);
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(1, 1, 1);
    scene.add(light, new THREE.AmbientLight(0x404040));

    // グリッド（Fusion 360風）
    scene.add(new THREE.GridHelper(1000, 20));

    createBox();
    setupUI();
}

function createBox() {
    if(boxBottom) scene.remove(boxBottom);
    if(hingeGroup) scene.remove(hingeGroup);

    const mat = new THREE.MeshStandardMaterial({ color: 0x999999, side: THREE.DoubleSide });

    // 下部（身）
    const bottomH = params.h * (1 - params.ratio);
    boxBottom = createHollowBox(params.w, params.d, bottomH, params.t, mat, false);
    scene.add(boxBottom);

    // 上部（蓋）+ ヒンジグループ
    const lidH = params.h * params.ratio;
    boxLid = createHollowBox(params.w, params.d, lidH, params.t, mat, true);
    
    hingeGroup = new THREE.Group();
    // ヒンジの回転軸を背面上部に移動
    hingeGroup.position.set(0, bottomH, -params.d/2);
    boxLid.position.set(0, lidH/2, params.d/2); // 蓋自体をオフセット
    
    hingeGroup.add(boxLid);
    scene.add(hingeGroup);
}

// 中空の箱を作る関数（6枚の板の組み合わせ）
function createHollowBox(w, d, h, t, mat, isLid) {
    const group = new THREE.Group();
    const parts = [
        {size: [w, t, d], pos: [0, -h/2 + t/2, 0]}, // 底面/天面
        {size: [w, h, t], pos: [0, 0, d/2 - t/2]}, // 前面
        {size: [w, h, t], pos: [0, 0, -d/2 + t/2]},// 背面
        {size: [t, h, d], pos: [-w/2 + t/2, 0, 0]},// 左面
        {size: [t, h, d], pos: [w/2 - t/2, 0, 0]}  // 右面
    ];

    parts.forEach(p => {
        const geo = new THREE.BoxGeometry(...p.size);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(...p.pos);
        group.add(mesh);
    });

    if(isLid) group.rotation.x = Math.PI; // 蓋はひっくり返す
    return group;
}

function setupUI() {
    const ids = ['width', 'depth', 'height', 'thickness', 'lidRatio', 'angle'];
    ids.forEach(id => {
        document.getElementById(id).addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if(id === 'width') params.w = val;
            if(id === 'depth') params.d = val;
            if(id === 'height') params.h = val;
            if(id === 'thickness') params.t = val;
            if(id === 'lidRatio') params.ratio = val;
            if(id === 'angle') {
                params.angle = val;
                hingeGroup.rotation.x = -val * (Math.PI / 180);
                return;
            }
            createBox();
        });
    });
}

function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}