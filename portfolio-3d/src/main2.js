import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import gsap from "gsap";

import { initLogin } from "./login.js";
import { startAudio } from "./audio.js";

// ================= OPTIMIZATION: CACHES =================
const interactables = [];
const projectObjects = {};

// ================= DOM =================
const panel = document.getElementById("projectPanel");
const overlay = document.getElementById("overlay");
const hoverLabel = document.getElementById("hoverLabel");

// ================= CAMERA =================
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(-2, -1, 2.3);

// ================= SCENE =================
const scene = new THREE.Scene();
//fog
const fogColor = new THREE.Color('gray');
scene.background = new THREE.Color('gray');
scene.fog = new THREE.FogExp2(fogColor, 0.255);

const loadingManager = new THREE.LoadingManager();
const loader = new GLTFLoader(loadingManager);
const textureLoader = new THREE.TextureLoader(loadingManager);
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
loader.setDRACOLoader(dracoLoader);

const controls = new PointerLockControls(camera, document.body);

let loginFinished = false;
let sdCard = null;
let sdCardTarget = null;

// ================= RENDERER =================
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.5;

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

renderer.domElement.addEventListener('click', () => {
  if (!controls.isLocked && loginFinished) {
    controls.lock();
  }
});

// ================= POST =================
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(
  new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.2,
    0.6,
    0.85
  )
);

// ================= LIGHT =================
const color='lightgray';
const intensity=4.6;
const intensity2=0.6;
const light=new THREE.DirectionalLight(color, intensity);
light.position.set(0,10,0)

scene.add(light);

const light2=new THREE.AmbientLight(color, intensity2);
light.position.set(0,10,0)

scene.add(light2);
// ================= PROJECT DATA =================
const projects = {
  key_card001: {
    title: "thats me",
    desc: "No it doesn't open anything :(",
    images: [
      "/textures/jpegs/key_card.jpg"
    ], modelTextures: [
      "/textures/key_card_texture.png"
    ],
    glow: 1.5,
    outlineSize: 1,
  },
  book: {
    title: "thats me too",
    desc: " thats a lot to read",
    images: [
      "/textures/about me.png",
      "/textures/about me 2.png"
    ],
    glow: 2,
    outlineSize: 1.05,
  },
  poster1: {
    title: "Posters",
    desc: "A lot of Posters wowie",
    images: [
      "/textures/jpegs/posters1/bmw.jpg",
      "/textures/jpegs/posters1/freedom.JPG",
      "/textures/jpegs/posters1/lax.jpg",
      "/textures/jpegs/posters1/night Life.jpg",
      "/textures/jpegs/posters1/summer vibe.jpg",
      "/textures/jpegs/posters1/true face.jpg",
      "/textures/jpegs/posters1/yuji itadori.jpg"
    ], modelTextures: [
      "/textures/jpegs/posters1/bmw.jpg",
      "/textures/jpegs/posters1/freedom.JPG",
      "/textures/jpegs/posters1/lax.jpg",
      "/textures/jpegs/posters1/night Life.jpg",
      "/textures/jpegs/posters1/summer vibe.jpg",
      "/textures/jpegs/posters1/true face.jpg",
      "/textures/jpegs/posters1/yuji itadori.jpg"
    ],
    flipY: true,
    glow: 2,
    outlineSize: 1.02,
  },
  flyer:{
    title:"Flyer",
    desc:"verschidene Flyer halt",
    images:[
      "/textures/jpegs/buchflyer.jpg",
      "/textures/jpegs/filmflyer_1.jpg",
      "/textures/jpegs/filmflyer_2.jpg",
      "/textures/jpegs/tee.png",
      "/textures/jpegs/tee1.png"
    ], modelTextures:[
      "/textures/jpegs/buchflyer.jpg"
    ],
    glow:2,
    outlineSize:1.05,
  },
  Hooodie: {
    title: "thats a hoodie",
    desc: "it keeps you warm",
    images: [
      "/textures/jpegs/drive hoodie mock up.png",
      "/textures/jpegs/drive poster.png"
    ],
    modelTextures: [
      "/textures/hoodie_textures.jpg"
    ],
    glow: 1,
    outlineSize: 1.05,
  },
  screen: {
    title: "thats an app",
    desc: "helps with mental health",
    images: [
      "/textures/phone_texture.jpg"
    ],
    modelTextures:[
      "/textures/phone_texture.jpg"
    ],
    glow: 2,
    outlineSize: 1.05,
  },
  phone: {
    title: "thats an app",
    desc: "helps with mental health",
    images: [
      ""
    ],
    glow: 2,
    outlineSize: 1.05,
  },
  film:{
    title: "films/videos",
    desc: "a hand full of videos i worked on",
    images:[
      "/textures/jpegs/filme/lovevideo_film.jpg",
      "/textures/jpegs/filme/lovevideo.jpg",
      "/textures/jpegs/filme/SeaLive_film.jpg",
      "/textures/jpegs/filme/SeaLive.jpg",
      "/textures/jpegs/filme/thechase_film.jpg",
      "/textures/jpegs/filme/thechase.jpg"
    ], modelTextures:[
      "/textures/jpegs/filme/lovevideo_film copy.jpg",
      "/textures/jpegs/filme/SeaLive_film copy.jpg",
      "/textures/jpegs/filme/thechase_film copy.jpg",
    ],
    glow: 2,
    outlineSize: 1.05,
  },
  deck: {
    title: "thats a skateboard",
    desc: "its fun",
    images: [
      "/textures/skateboard_back.png",
      "/textures/skateboard_front.png"
    ],
    imageSize:{width:170, height:638},
    glow: 1.2,
    outlineSize: 0.75,
  },
  poster2: {
    title: "Posters2",
    desc: "A lot of Posters the seconde wowie",
    images: [
      "/textures/jpegs/posters2/gedichtsposter_v1.jpg",
      "/textures/jpegs/posters2/gedichtsposter_v2.jpg",
      "/textures/jpegs/posters2/gedichtsposter_v3.jpg",
      "/textures/jpegs/posters2/rap units.jpg",
      "/textures/jpegs/posters2/Rassismus_poster_serie_2_1.jpg",
      "/textures/jpegs/posters2/Rassismus_poster_serie_2_2.jpg",
      "/textures/jpegs/posters2/Rassismus_poster_serie_2_3.jpg",
      "/textures/jpegs/posters2/Rassismus_poster_serie_2_4.jpg",
      "/textures/jpegs/posters2/Skate Jam.jpg"
    ], modelTextures: [
      "/textures/jpegs/posters2/gedichtsposter_v1.jpg",
      "/textures/jpegs/posters2/gedichtsposter_v2.jpg",
      "/textures/jpegs/posters2/gedichtsposter_v3.jpg",
      "/textures/jpegs/posters2/rap units.jpg",
      "/textures/jpegs/posters2/Rassismus_poster_serie_2_1.jpg",
      "/textures/jpegs/posters2/Rassismus_poster_serie_2_2.jpg",
      "/textures/jpegs/posters2/Rassismus_poster_serie_2_3.jpg",
      "/textures/jpegs/posters2/Rassismus_poster_serie_2_4.jpg",
      "/textures/jpegs/posters2/Skate Jam.jpg"
    ],
    flipY: true,
    glow: 2,
    outlineSize: 1.02,
  },
  liedschatten:{
    title: "lidschatten Palette",
    desc: "eine  eigene lideschatten palette halt",
    images:[
      "/textures/jpegs/lidschattenpalette_mockup.jpg",
      "/textures/jpegs/lidschattenpalette.jpg"
    ],
    glow: 1,
    outlineSize: 1.05,
  },
  laptop: {
    title: "that was coded",
    desc: "fun littel project",
    images: [
      "/textures/Portfolio_debuging.png",
      "/textures/code.jpg",
    ],
    imageSize:{width:1200, height:397},
    glow: 2,
    outlineSize: 1.05,
  },
  schokolade:{
    title:"fun project",
    desc:"idk",
    images:[
      "/textures/jpegs/rittersport.jpg"
    ],
    glow: 2,
    outlineSize: 1.05,
  }
};

// ================= OUTLINE =================
function addOutline(mesh, glow = 3, size = 1.03) {
  const geo = mesh.geometry.clone();
  geo.computeBoundingBox();

  const center = new THREE.Vector3();
  geo.boundingBox.getCenter(center);
  geo.translate(-center.x, -center.y, -center.z);

  const mat = new THREE.MeshBasicMaterial({ color: 0x00ffff, side: THREE.BackSide });
  mat.color.multiplyScalar(glow);

  const outline = new THREE.Mesh(geo, mat);
  outline.scale.set(size, size, size);
  outline.position.copy(center);

  mesh.add(outline);
}

// ================= AUTO CYCLE =================
const autoCycles = {};

function startAutoCycle(obj, delay = 3000) {
  if (!obj?.userData?.textures?.length) return; // ← guards undefined AND empty array
  if (obj.userData.textures.length < 2) return; 
  console.log("startAutoCycle called for:", obj.name, obj.userData.textures);
  if (!obj?.userData?.textures) return;

  let i = 0;

  autoCycles[obj.name] = setInterval(() => {
    i = (i + 1) % obj.userData.textures.length;
    const tex = obj.userData.textures[i];
    obj.material.map = tex;
    obj.material.emissiveMap = tex;  // ← add this
    obj.material.needsUpdate = true;
  }, delay);
}
function stopAutoCycle(name) {
  if (autoCycles[name]) {
    clearInterval(autoCycles[name]);
    delete autoCycles[name];
  }
}

// ================= MODEL =================

let mixer = null;
let insertAction = null;
let modelReady = false;

loader.load('/ruins.glb', (gltf) => {
  const model = gltf.scene;
  model.scale.set(0.1, 0.1, 0.1);
  scene.add(model);

  mixer = new THREE.AnimationMixer(model);

  const clip = THREE.AnimationClip.findByName(gltf.animations, "InsertSd");
  if (clip) {
    insertAction = mixer.clipAction(clip);
    insertAction.setLoop(THREE.LoopOnce);
    insertAction.clampWhenFinished = true;
  }

  //light
  model.traverse((obj) => {

    // find blender lights
    if (obj.name.startsWith("light")) {

      const worldPos = new THREE.Vector3();

      // update transforms first
      model.updateWorldMatrix(true, true);

      // get correct scaled world position
      obj.getWorldPosition(worldPos);

      // create optimized three.js light
      const light = new THREE.PointLight(
        0xffccaa, // color
        0.05,      // intensity
        0.12        // distance
      );

      light.decay = 2;

      // apply blender position
      light.position.copy(worldPos);

      scene.add(light);

      // disable imported blender light
      obj.visible = false;

    }
  });

  //glow
  model.traverse((child) => {
    if (!child.isMesh) return;

    let key = Object.keys(projects).find(
      k => child.name?.toLowerCase().includes(k.toLowerCase())
    );

    if (!key && child.name?.toLowerCase().includes("hood")) {
      key = "Hooodie";
    }

    const project = projects[key];
    if (!project) return;

    child.userData.project = key;

    let textures = [];

    if (project.modelTextures) {
      textures = project.modelTextures.map((img, index) => {
        const tex = textureLoader.load(img, (loadedTex) => {
          textures[index] = loadedTex;
          child.userData.textures = textures;

          if (index === 0) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach(mat => {
              const m = mat.clone();
              m.map = loadedTex;
              m.emissiveMap = loadedTex;
              m.emissive = new THREE.Color(1, 1, 1);
              m.emissiveIntensity = 0.5;
              m.needsUpdate = true;
              child.material = m;
            });
          }

          if (index === project.modelTextures.length - 1 && textures.length > 1) {
            startAutoCycle(child);
          }
        });

        tex.flipY = project.flipY ?? false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return tex;
      });

      child.userData.textures = textures;
    }

    interactables.push(child);
    projectObjects[key] = child;

    if (project.glow && project.outlineSize) {
      addOutline(child, project.glow, project.outlineSize);
    }
  });
  modelReady = true;
});

// ================= LOGIN =================
initLogin({
  sdCard,
  sdCardTarget,
  controls,
  loadingManager,  // ← add this
  startMainExperience: () => {
    loginFinished = true;
    startAudio();
    navButtonsEl.classList.add("visible");

    const wait = setInterval(() => {
      if (!modelReady || !insertAction) return;

      console.log("waiting → modelReady:", modelReady, "insertAction:", !!insertAction);

      clearInterval(wait);

      insertAction.reset();
      insertAction.play();

      const duration = insertAction.getClip().duration || 1.5;

      setTimeout(() => {
        moveTo(0);
        controls.lock();
      }, duration * 1000);

    }, 50);
  }
});

// ================= RAYCAST =================
const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);

function findProjectObject(obj) {
  while (obj) {
    if (obj.userData?.project) return obj;
    obj = obj.parent;
  }
  return null;
}

// ================= MOVEMENT (YOUR SYSTEM) =================
const points = [
  { pos: new THREE.Vector3(-2.00, -1.00, 2.30), look: new THREE.Vector3(3.00, -1.09, 2.37) },//start
  { pos: new THREE.Vector3(-0.95, -1.00, 2.30), look: new THREE.Vector3(4.35, -1.14, 2.29) },//key card
  { pos: new THREE.Vector3(0.60, -1.00, 2.30), look: new THREE.Vector3(5.80, -0.86, 2.32) },//poster
  { pos: new THREE.Vector3(2.50, -1.00, 2.30), look: new THREE.Vector3(6.93, 1.31, 2.46) },//stairs
  { pos: new THREE.Vector3(4.15, 0.50, 2.30), look: new THREE.Vector3(4.15, 0.50, -2.70) },//coridor
  //{ pos: new THREE.Vector3(4.15, 0.50, 2), look: new THREE.Vector3(4.15, 0.50, -2.70) },//hoodie
  { pos: new THREE.Vector3(4.15, 0.50, 0.50), look: new THREE.Vector3(4.15, 0.50, -2.70) },//phone
  { pos: new THREE.Vector3(4.15, 0.50, 0.10), look: new THREE.Vector3(-0.84, 0.20, 0.23) },//coridor end
  { pos: new THREE.Vector3(2.00, 0.50, 0.10), look: new THREE.Vector3(-3.00, 0.50, 0.00) },//halle halfe
  { pos: new THREE.Vector3(0, 0.5, 0.1), look: new THREE.Vector3(-3.00, 0.50, -0.00) },//hall end 
  { pos: new THREE.Vector3(-2.00, 0.50, 0.10), look: new THREE.Vector3(3.00, 0.38, 0.06) },//dome
  { pos: new THREE.Vector3(-2.00, 0.50, 0.10), look: new THREE.Vector3(0.95, 4.53, 0.25) },//dome up
  { pos: new THREE.Vector3(-5.00, 0.25, 1.50), look: new THREE.Vector3(-0.19, -0.19, 0.19) }//overview
];

let currentPoint = 0;

// KEYBOARD NAVIGATION

const MOVE_COOLDOWN = 350; // ms, short enough to feel natural
let lastMoveTime = 0;

let isMoving = false;

const navButtonsEl = document.getElementById("navButtons");

function tryStep(dir) {
  if (!loginFinished) return;
  if (isMoving) return;                              // locked: ignore, no queue
  if (panel.classList.contains("active")) return;
  moveTo((currentPoint + dir + points.length) % points.length);
}

document.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.key === "ArrowRight") tryStep(1);
  if (e.key === "ArrowLeft") tryStep(-1);
});

document.getElementById("navNext").addEventListener("click", (e) => {
  e.stopPropagation();
  tryStep(1);
});
document.getElementById("navPrev").addEventListener("click", (e) => {
  e.stopPropagation();
  tryStep(-1);
});

// MOVE FUNCTION
const currentLookTarget = new THREE.Vector3();

function moveTo(i) {
  const t = points[i];

  isMoving = true;
  navButtonsEl.classList.add("locked");

  gsap.to(camera.position, {
    x: t.pos.x,
    y: t.pos.y,
    z: t.pos.z,
    duration: 1.0,                                   // ← shorter, see below
    ease: "power2.inOut",
    onUpdate: () => camera.lookAt(currentLookTarget),
    onComplete: () => {
      isMoving = false;
      navButtonsEl.classList.remove("locked");
    }
  });

  gsap.to(currentLookTarget, {
    x: t.look.x,
    y: t.look.y,
    z: t.look.z,
    duration: 0.85,                                  // ← keep below the position duration
    ease: "power2.inOut"
  });

  currentPoint = i;


//changing fog values on last point
if (i === points.length - 1) {
  gsap.killTweensOf(scene.fog);
  gsap.to(scene.fog, { density: 0.0, duration: 1.5, ease: "power2.inOut" }); // ← no fog at overview
} else {
  gsap.killTweensOf(scene.fog);
  gsap.to(scene.fog, { density: 0.255, duration: 1, delay: 0.4, ease: "power2.inOut" });
}
}

// relock AFTER movement (must be user-triggered → so delay is fine here)
setTimeout(() => {
}, 1200);

// ================= CLICK =================
window.addEventListener('click', () => {
  if (!controls.isLocked) return;

  raycaster.setFromCamera(center, camera);

  const hits = raycaster.intersectObjects(interactables, true);

  if (hits.length > 0) {
    const obj = findProjectObject(hits[0].object);

    console.log("clicked:", obj?.userData?.project);

    if (obj) openProject(obj.userData.project);
  }
});

// ================= HOVER LABEL =================
let lastCheck = 0;
let lastHovered = null;

function updateHoverLabel() {
  if (!controls.isLocked) {
    hoverLabel.style.opacity = 0;
    lastHovered = null;
    return;
  }

  const now = performance.now();

  if (now - lastCheck < 100) return;
  lastCheck = now;

  raycaster.setFromCamera(center, camera);
  const hits = raycaster.intersectObjects(interactables, true);

  if (hits.length > 0) {
    const obj = findProjectObject(hits[0].object);

    if (obj && obj !== lastHovered) {
      lastHovered = obj;

      const data = projects[obj.userData.project];
      hoverLabel.textContent = data?.title || obj.name;
      hoverLabel.style.opacity = 1;
    }

    return;
  }

  if (lastHovered !== null) {
    hoverLabel.style.opacity = 0;
    lastHovered = null;
  }
}

// ================= PROJECT PANEL =================
let activeProjectName = null;
let currentImageIndex = 0;

const titleEl = document.getElementById("projectTitle");
const descEl = document.getElementById("projectDesc");
const projectImageEl = document.getElementById("projectImage");

const imageContainerEl = document.querySelector(".image-container");
const sizeCache = {};

function getMaxImageSize(name) {
  if (sizeCache[name]) return Promise.resolve(sizeCache[name]);

  const list = (projects[name].images || []).filter(Boolean);

  return Promise.all(list.map(src => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => resolve({ w: 0, h: 0 });
    img.src = src;
  }))).then(sizes => {
    let w = Math.max(0, ...sizes.map(s => s.w));
    let h = Math.max(0, ...sizes.map(s => s.h));

    // shrink to fit the screen, keeping the biggest image's proportions
    const maxW = window.innerWidth * 0.4;
    const maxH = window.innerHeight * 0.7;
    const scale = Math.min(1, maxW / (w || 1), maxH / (h || 1));

    return (sizeCache[name] = { w: Math.round(w * scale), h: Math.round(h * scale) });
  });
}

// OPEN
async function openProject(name) {
  const data = projects[name];
  if (!data) return;

  const obj = projectObjects[name];
  if (obj?.userData?.textures?.length > 1) startAutoCycle(obj);

  activeProjectName = name;
  currentImageIndex = 0;
  updateNavButtons();

const images = data.images || [];

  titleEl.textContent = data.title;
  descEl.textContent = data.desc;

  const size = await getMaxImageSize(name);        // ← measure
  if (size.w && size.h) {
    imageContainerEl.style.width = size.w + "px";  // ← fixed for this project
    imageContainerEl.style.height = size.h + "px";
  }

  projectImageEl.src = images[0] || "";

  panel.classList.add("active");
  overlay.classList.add("active");
  controls.unlock();
}

function updateNavButtons() {
  const data = projects[activeProjectName];
  if (!data) return;

  const hasMultiple = (data.images?.length ?? 0) > 1;

  const prevBtn = document.getElementById("prevImage");
  const nextBtn = document.getElementById("nextImage");

  prevBtn.style.opacity = hasMultiple ? "1" : "0.2";
  nextBtn.style.opacity = hasMultiple ? "1" : "0.2";
  prevBtn.style.pointerEvents = hasMultiple ? "auto" : "none";
  nextBtn.style.pointerEvents = hasMultiple ? "auto" : "none";
}

// CLOSE
function closeProjectPanel(e) {
  if (e) e.stopPropagation();

  panel.classList.remove("active");
  overlay.classList.remove("active");

  activeProjectName = null;

  if (activeProjectName) {
    const obj = projectObjects[activeProjectName];  // ← get mesh
    if (obj) startAutoCycle(obj); 
  }
  setTimeout(() => controls.lock(), 50);
}

// ================= IMAGE SWITCH =================
function showImage(dir) {
  if (!activeProjectName) return;

  const data = projects[activeProjectName];

  const uiImages =
    data.images ||
    [];

  if (!uiImages.length) return;

  currentImageIndex =
    (currentImageIndex + dir + uiImages.length) % uiImages.length;

  projectImageEl.src = uiImages[currentImageIndex];
  updateNavButtons();

  const obj = projectObjects[activeProjectName];

  const modelTextures =
    data.modelTextures ||
    data.images ||
    [];

  if (obj && obj.userData.textures && obj.userData.textures.length) {
    const texIndex = currentImageIndex % obj.userData.textures.length;

    obj.material.map = obj.userData.textures[texIndex];
    obj.material.emissiveMap = obj.userData.textures[texIndex];
    obj.material.needsUpdate = true;
  }
}

// ================= EVENTS =================
document.getElementById("closeBtn").addEventListener("click", closeProjectPanel);
overlay.addEventListener("click", closeProjectPanel);

document.getElementById("prevImage").addEventListener("click", (e) => {
  e.stopPropagation();
  showImage(-1);
});

document.getElementById("nextImage").addEventListener("click", (e) => {
  e.stopPropagation();
  showImage(1);
});

// ================= PRINT CAM POSITION =================
document.addEventListener("keydown", (e) => {
  if (e.key === "p") {
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);

    const look = camera.position.clone().add(dir.multiplyScalar(5));

    console.log(`
{
  pos: new THREE.Vector3(${camera.position.x.toFixed(2)}, ${camera.position.y.toFixed(2)}, ${camera.position.z.toFixed(2)}),
  look: new THREE.Vector3(${look.x.toFixed(2)}, ${look.y.toFixed(2)}, ${look.z.toFixed(2)})
},`);
  }
});

// ================= LOOP =================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  if (mixer && insertAction?.isRunning()) {
    mixer.update(delta);
  }

  updateHoverLabel();

  composer.render();
}
animate();

// ================= RESIZE =================
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  renderer.setSize(w, h);
  composer.setSize(w, h);
});