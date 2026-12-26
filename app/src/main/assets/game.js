// Final Girl 3D v3.0 (Cinematic Edition) — HDR UnrealBloom Engine & 10 Distinct Per-Level Mechanics
import * as THREE from "three";
import { EffectComposer } from "./jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "./jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "./jsm/postprocessing/OutputPass.js";
import { HorrorAudio } from "./audio.js";
import { HORROR_LEVELS } from "./levels.js";
import {
  CustomTextures,
  createFinalGirl,
  createSlasher,
  createHazard,
  createPickup,
  populateSideScenery
} from "./models.js";

const LANE_WIDTH = 2.25;
const LANES = [-LANE_WIDTH, 0, LANE_WIDTH];
const CHUNK_LEN = 20;
const NUM_CHUNKS = 7;

const audio = new HorrorAudio();

function vibrate(ms, amp = 180) {
  try {
    if (window.AndroidBridge && window.AndroidBridge.vibrate) {
      window.AndroidBridge.vibrate(ms, amp);
    } else if (navigator.vibrate) {
      navigator.vibrate(ms);
    }
  } catch (_) {}
}

const Save = {
  key: "final_girl_3d_save_v3",
  data: { unlockedLevel: 1, highScore: 0, totalVhs: 0 },
  load() {
    try {
      const v3 = localStorage.getItem(this.key) || localStorage.getItem("final_girl_3d_save_v2");
      if (v3) Object.assign(this.data, JSON.parse(v3));
    } catch (_) {}
  },
  save() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch (_) {}
  }
};
Save.load();

// ---- DOM References ----
const ui = {
  menuScreen: document.getElementById("menu-screen"),
  uiBestScore: document.getElementById("ui-best-score"),
  uiUnlocked: document.getElementById("ui-unlocked"),
  uiVhsTotal: document.getElementById("ui-vhs-total"),
  selCard: document.getElementById("gore-feature-plaque"),
  selPhotoImg: document.getElementById("sel-photo-img"),
  selPhotoYear: document.getElementById("sel-photo-year"),
  selTag: document.getElementById("sel-chap-tag"),
  selMechanic: document.getElementById("sel-chap-mechanic"),
  selTitle: document.getElementById("sel-chap-title"),
  selDesc: document.getElementById("sel-chap-desc"),
  selMusic: document.getElementById("sel-chap-music"),
  selKillers: document.getElementById("sel-chap-killers"),
  chapterStrip: document.getElementById("chapter-strip"),
  btnPlaySelected: document.getElementById("btn-play-selected"),
  btnPlayLabel: document.getElementById("btn-play-label"),
  btnPlayEndless: document.getElementById("btn-play-endless"),

  hud: document.getElementById("hud"),
  hudLevel: document.getElementById("hud-level"),
  hudDistPct: document.getElementById("hud-dist-pct"),
  hudProgFill: document.getElementById("hud-prog-fill"),
  hudMusicNow: document.getElementById("hud-music-now"),
  batteryPanel: document.getElementById("battery-panel"),
  batPct: document.getElementById("bat-pct"),
  batFill: document.getElementById("bat-fill"),
  hudScore: document.getElementById("hud-score"),
  heartSvgs: Array.from(document.querySelectorAll("#hud-hearts .heart-svg")),
  muteBtn: document.getElementById("mute-btn"),
  iconSoundOn: document.getElementById("icon-sound-on"),
  iconSoundOff: document.getElementById("icon-sound-off"),
  pauseBtn: document.getElementById("pause-btn"),
  turnPrompt: document.getElementById("turn-prompt"),
  adrenBtn: document.getElementById("adren-btn"),
  hudAdrenFill: document.getElementById("hud-adren-fill"),
  adrenLabel: document.getElementById("adren-label"),

  banner: document.getElementById("level-banner"),
  bannerYear: document.getElementById("banner-year"),
  bannerTitle: document.getElementById("banner-title"),
  bannerMechanic: document.getElementById("banner-mechanic"),
  bannerSub: document.getElementById("banner-sub"),

  modal: document.getElementById("modal-screen"),
  modalPhotoBg: document.getElementById("modal-photo-bg"),
  modalTag: document.getElementById("modal-tag"),
  modalTitle: document.getElementById("modal-title"),
  modalDesc: document.getElementById("modal-desc"),
  modalPrimary: document.getElementById("modal-primary"),
  modalSecondary: document.getElementById("modal-secondary"),

  bloodFlash: document.getElementById("blood-flash"),
  chaseWarn: document.getElementById("chase-warning"),
  dreamOverlay: document.getElementById("dream-overlay")
};

// ---- WebGL2 HDR Renderer & UnrealBloom Post-Processing ----
const container = document.getElementById("canvas-container");
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});
const pixelRatio = Math.min(window.devicePixelRatio || 2, 2.0);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.24;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x091320, 0.020);

const camera = new THREE.PerspectiveCamera(63, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(0, 3.2, 5.2);

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth * 0.65, window.innerHeight * 0.65),
  0.58, // strength
  0.52, // radius
  0.76  // threshold — only bright lamps, neon, moon, eyes, sparks & headlights bloom!
);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

// ---- Load All 6 HD 768x768 PBR Texture Sets + Panoramic Storm Sky ----
const texLoader = new THREE.TextureLoader();

function loadPbrSet(name, rx, ry, normalStrength = 1.35) {
  const map = texLoader.load(`textures/${name}.jpg`);
  const norm = texLoader.load(`textures/${name}_norm.jpg`);
  const rough = texLoader.load(`textures/${name}_rough.jpg`);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, norm, rough].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
  });
  return new THREE.MeshStandardMaterial({
    map,
    normalMap: norm,
    normalScale: new THREE.Vector2(normalStrength, normalStrength),
    roughnessMap: rough,
    roughness: 0.84,
    metalness: name === "grate" ? 0.55 : 0.09
  });
}

const pbrMats = {
  road: loadPbrSet("road", 2, 4, 1.4),
  cobble: loadPbrSet("cobble", 2, 4, 1.5),
  wood: loadPbrSet("wood", 2, 4, 1.35),
  stone: loadPbrSet("stone", 2, 4, 1.5),
  grate: loadPbrSet("grate", 3, 6, 1.3),
  bark: loadPbrSet("bark", 1, 2, 1.4)
};

// 3D Panoramic Volumetric Storm Cloud Sky Dome
const skyTex = texLoader.load("textures/sky_storm.jpg");
skyTex.colorSpace = THREE.SRGBColorSpace;
skyTex.wrapS = THREE.RepeatWrapping;
skyTex.repeat.set(2, 1);
const skyMat = new THREE.MeshBasicMaterial({
  map: skyTex,
  color: 0x4b74a8,
  side: THREE.BackSide,
  fog: false,
  depthWrite: false
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(125, 32, 20), skyMat);
skyDome.position.y = 6;
scene.add(skyDome);

// ---- Cinematic Three-Point & Atmospheric Lighting ----
const hemiLight = new THREE.HemisphereLight(0x3a5a82, 0x080a0f, 0.82);
scene.add(hemiLight);

const moonLight = new THREE.DirectionalLight(0xdbeafe, 1.55);
moonLight.position.set(9, 24, -20);
moonLight.castShadow = true;
moonLight.shadow.mapSize.width = 1024;
moonLight.shadow.mapSize.height = 1024;
moonLight.shadow.camera.near = 2;
moonLight.shadow.camera.far = 68;
const sc = 14;
moonLight.shadow.camera.left = -sc;
moonLight.shadow.camera.right = sc;
moonLight.shadow.camera.top = sc;
moonLight.shadow.camera.bottom = -sc;
scene.add(moonLight);

// HDR Blooming 3D Moon + Volumetric Corona Halo
const moonMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false });
const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(5.2, 28, 22), moonMat);
moonMesh.position.set(11, 27, -92);
scene.add(moonMesh);

const moonHaloMat = new THREE.SpriteMaterial({
  map: CustomTextures.getMistSprite(),
  color: 0xdbeafe,
  transparent: true,
  opacity: 0.85,
  blending: THREE.AdditiveBlending,
  fog: false
});
const moonHalo = new THREE.Sprite(moonHaloMat);
moonHalo.scale.set(34, 34, 1);
moonMesh.add(moonHalo);

// 3D Jagged Sky Lightning Bolt Mesh
const boltMat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, fog: false });
const boltPts = [
  new THREE.Vector3(-12, 48, -82),
  new THREE.Vector3(-9, 38, -82),
  new THREE.Vector3(-13, 31, -82),
  new THREE.Vector3(-8, 21, -82),
  new THREE.Vector3(-10, 10, -82)
];
const lightningBolt = new THREE.Line(new THREE.BufferGeometry().setFromPoints(boltPts), boltMat);
lightningBolt.visible = false;
scene.add(lightningBolt);

// Heroine Real-Time Shadow-Casting Flashlight
const flashSpot = new THREE.SpotLight(0xfff4d6, 5.8, 40, Math.PI / 5.0, 0.46, 1.15);
flashSpot.castShadow = true;
flashSpot.shadow.mapSize.width = 512;
flashSpot.shadow.mapSize.height = 512;
scene.add(flashSpot);
scene.add(flashSpot.target);

// Heroine Cinematic Rim Light (makes leather jacket & hair gleam on AMOLED!)
const heroRim = new THREE.PointLight(0xff4d6d, 1.35, 7.0);
scene.add(heroRim);

const streetLampLight = new THREE.PointLight(0xffaa44, 3.0, 19);
streetLampLight.position.set(3.2, 4.1, -8);
scene.add(streetLampLight);

// ---- Build Heroine & Pursuing Chaser Slasher ----
const hero = createFinalGirl();
scene.add(hero.mesh);

let chaser = null;
function setChaserType(killerType) {
  if (chaser) scene.remove(chaser.mesh);
  chaser = createSlasher(killerType);
  chaser.mesh.rotation.y = Math.PI;
  scene.add(chaser.mesh);
}
setChaserType("JASON");

// ---- Sculpted 3D Road Chunks with Raised Curbs & Glossy Wet Puddle Decals ----
const roadChunks = [];
const shoulderMat = new THREE.MeshStandardMaterial({ color: 0x070a0d, roughness: 0.96 });
const lineMat = new THREE.MeshBasicMaterial({ color: 0xd97706, transparent: true, opacity: 0.42 });
const puddleMat = new THREE.MeshStandardMaterial({
  color: 0x0b1320,
  roughness: 0.04,
  metalness: 0.88,
  transparent: true,
  opacity: 0.62
});

for (let i = 0; i < NUM_CHUNKS; i++) {
  const chunk = new THREE.Group();
  chunk.position.z = -i * CHUNK_LEN;

  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.5, CHUNK_LEN), pbrMats.road);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.receiveShadow = true;
  chunk.add(roadMesh);

  // Raised 3D Sculpted Roadside Curbs / Boardwalk Borders
  const curbL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, CHUNK_LEN), pbrMats.wood);
  curbL.position.set(-3.95, 0.12, 0);
  curbL.receiveShadow = true;
  curbL.castShadow = true;
  const curbR = curbL.clone();
  curbR.position.x = 3.95;
  chunk.add(curbL, curbR);

  // Specular Wet Puddle Mirror Patches
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.35, 16), puddleMat);
  puddle.rotation.x = -Math.PI / 2;
  puddle.scale.set(1.0, 2.1, 1);
  puddle.position.set((i % 3 - 1) * 1.6, 0.014, (i % 2 === 0 ? -3.5 : 3.5));
  chunk.add(puddle);

  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(36, CHUNK_LEN), shoulderMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.04;
  terrain.receiveShadow = true;
  chunk.add(terrain);

  for (let z = -8; z <= 8; z += 4.5) {
    [-LANE_WIDTH * 0.5, LANE_WIDTH * 0.5].forEach((lx) => {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 1.8), lineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(lx, 0.013, z);
      chunk.add(dash);
    });
  }

  const scenery = new THREE.Group();
  chunk.add(scenery);

  const mist = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: CustomTextures.getMistSprite(),
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.30,
      depthWrite: false
    })
  );
  mist.scale.set(12, 3.8, 1);
  mist.position.set((i % 2 === 0 ? -1 : 1) * 1.9, 1.15, 0);
  chunk.add(mist);

  scene.add(chunk);
  roadChunks.push({ group: chunk, roadMesh, curbL, curbR, puddle, scenery, mist });
}

// ---- Weather Particle Systems ----
const rainCount = 340;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i++) {
  rainPos[i * 3] = (Math.random() - 0.5) * 18;
  rainPos[i * 3 + 1] = Math.random() * 14;
  rainPos[i * 3 + 2] = 6 - Math.random() * 52;
}
rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
const rainPoints = new THREE.Points(
  rainGeo,
  new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.10, transparent: true, opacity: 0.58 })
);
scene.add(rainPoints);

const emberCount = 130;
const emberGeo = new THREE.BufferGeometry();
const emberPos = new Float32Array(emberCount * 3);
for (let i = 0; i < emberCount; i++) {
  emberPos[i * 3] = (Math.random() - 0.5) * 14;
  emberPos[i * 3 + 1] = Math.random() * 7;
  emberPos[i * 3 + 2] = 5 - Math.random() * 45;
}
emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
const emberPoints = new THREE.Points(
  emberGeo,
  new THREE.PointsMaterial({ color: 0xfb923c, size: 0.16, transparent: true, opacity: 0.9 })
);
scene.add(emberPoints);

// ---- Game State ----
const state = {
  mode: "MENU",
  endless: false,
  selectedMenuIdx: Math.max(0, Math.min(9, Save.data.unlockedLevel - 1)),
  levelIdx: 0,
  lane: 1,
  playerX: 0,
  playerY: 0,
  playerVy: 0,
  isJumping: false,
  isSliding: false,
  slideTimer: 0,
  invulnTimer: 0,
  adrenaline: 35,
  adrenActiveTimer: 0,
  battery: 100, // Level 4 Blackout Mechanic
  dreamTimer: 6.0, // Level 2 Dream Shift Mechanic
  dreamActive: 0,
  turnWhipAngle: 0, // Level 7 & 10 90-degree Turn Whip Camera Feedback!
  activeTurnGate: null,
  chaserDist: 2.2,
  lives: 3,
  score: 0,
  vhsCount: 0,
  distance: 0,
  waveCounter: 0,
  runCycle: 0,
  spawnTimer: 0.95,
  lightningTimer: 5,
  lightningFlash: 0,
  cameraShake: 0,
  jumpscareTimer: 0,
  entities: []
};

function clearEntities() {
  for (const e of state.entities) scene.remove(e.mesh);
  state.entities.length = 0;
  state.activeTurnGate = null;
  ui.turnPrompt.classList.remove("visible");
  ui.dreamOverlay.classList.remove("active");
}

function applyLevelTheme(lvl) {
  document.documentElement.style.setProperty("--accent", lvl.accentHex);
  skyMat.color.setHex(lvl.skyTint);
  scene.fog.color.setHex(lvl.fogColor);
  scene.fog.density = lvl.fogDensity;
  moonMat.color.setHex(lvl.moonColor);
  moonHaloMat.color.setHex(lvl.moonColor);
  moonLight.color.setHex(lvl.moonColor);
  hemiLight.color.setHex(lvl.ambientColor);
  streetLampLight.color.setHex(lvl.lampColor);
  bloomPass.strength = lvl.bloomStrength;

  // Giant eclipsed Blood Moon on Level 10!
  const moonScale = lvl.id === 10 ? 1.55 : 1.0;
  moonMesh.scale.setScalar(moonScale);

  const groundMat = pbrMats[lvl.groundTex] || pbrMats.road;
  const curbMat = pbrMats[lvl.curbTex] || pbrMats.stone;
  lineMat.visible = lvl.groundTex === "road";

  roadChunks.forEach((c, idx) => {
    c.group.position.z = -idx * CHUNK_LEN;
    c.roadMesh.material = groundMat;
    c.curbL.material = curbMat;
    c.curbR.material = curbMat;
    c.puddle.visible = !!lvl.rain || lvl.groundTex === "cobble" || lvl.groundTex === "road";
    c.mist.material.color.setHex(lvl.moonColor);
    populateSideScenery(c.scenery, lvl.sideTheme, pbrMats, lvl.lampColor);
  });

  rainPoints.visible = !!lvl.rain;
  emberPoints.visible = !!lvl.embers;
  setChaserType(lvl.killers[0]);
}

function showLevelBanner(lvl, endless = false) {
  ui.bannerYear.textContent = endless ? "ENDLESS SLAUGHTER • 1980s" : `REEL 0${lvl.id}`.replace("010", "10") + ` • ${lvl.year}`;
  ui.bannerTitle.textContent = endless ? "BLEED TIL DAWN" : lvl.title;
  ui.bannerMechanic.textContent = endless ? "ALL TRAPS + ALL 5 SLASHERS" : `${lvl.mechanicBadge} • ♪ ${lvl.musicTitle.split(" (")[0]}`;
  ui.bannerSub.textContent = lvl.subtitle;
  ui.banner.classList.add("visible");
  setTimeout(() => ui.banner.classList.remove("visible"), 3000);
}

function startLevel(idx, endless = false) {
  audio.init();
  audio.resume();
  state.endless = endless;
  state.levelIdx = Math.max(0, Math.min(HORROR_LEVELS.length - 1, idx));
  const lvl = HORROR_LEVELS[state.levelIdx];

  // Switch to this level's unique musical score!
  audio.setTrack(lvl.musicTrack);

  clearEntities();
  applyLevelTheme(lvl);

  state.lane = 1;
  state.playerX = 0;
  state.playerY = 0;
  state.playerVy = 0;
  state.isJumping = false;
  state.isSliding = false;
  state.slideTimer = 0;
  state.invulnTimer = 1.2;
  state.adrenActiveTimer = 0;
  state.battery = 100;
  state.dreamTimer = 5.5;
  state.dreamActive = 0;
  state.turnWhipAngle = 0;
  state.chaserDist = 1.75;
  state.distance = 0;
  state.waveCounter = 0;
  state.spawnTimer = 1.0;
  state.cameraShake = 0.22;
  state.mode = "PLAYING";

  ui.menuScreen.classList.add("hidden");
  ui.modal.classList.add("hidden");
  ui.hud.classList.remove("hidden");
  ui.batteryPanel.classList.toggle("hidden", lvl.mechanic !== "BLACKOUT_BATTERY");
  ui.hudMusicNow.textContent = `♪ ${lvl.musicTitle}`;

  updateHud();
  showLevelBanner(lvl, endless);
}

function startNewRun(startIdx = 0, endless = false) {
  state.lives = 3;
  state.score = 0;
  state.vhsCount = 0;
  state.adrenaline = 35;
  startLevel(startIdx, endless);
}

// ---- Spawning Waves + All 10 Unique Per-Level Gameplay Mechanics ----
function spawnWave(lvl) {
  state.waveCounter++;
  const zSpawn = -94;
  const mech = state.endless
    ? ["SNAP_TRAPS", "SWINGING_PENDULUM", "COLLAPSED_PIER", "CROSSROADS_TURNS", "POSSESSED_CARS", "STEAM_GEYSERS"][state.waveCounter % 6]
    : lvl.mechanic;

  // 1. Crossroads 90-Degree Turn Gate (Levels 7 & 10, every 5th wave)
  if ((mech === "CROSSROADS_TURNS" || mech === "BLOOD_GAUNTLET") && state.waveCounter % 5 === 0) {
    const gate = createHazard("CROSSROADS_GATE", pbrMats);
    gate.position.set(0, 0, zSpawn);
    scene.add(gate);
    state.entities.push({
      category: "TURN_GATE",
      mesh: gate,
      turnDir: gate.userData.turnDir,
      resolved: false,
      speedBoost: 0
    });
    return;
  }

  // 2. Full-Road Swinging Butcher Pendulum Saw (Levels 5 & 10, every 3rd wave)
  if ((mech === "SWINGING_PENDULUM" || mech === "BLOOD_GAUNTLET") && state.waveCounter % 3 === 0) {
    const pend = createHazard("PENDULUM_SAW", pbrMats);
    pend.position.set(0, 0, zSpawn);
    scene.add(pend);
    state.entities.push({
      category: "PENDULUM",
      mesh: pend,
      pivot: pend.userData.pivot,
      phase: Math.random() * Math.PI * 2,
      speedBoost: 0
    });
    return;
  }

  const lanes = [0, 1, 2];
  for (let i = lanes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lanes[i], lanes[j]] = [lanes[i], lanes[j]];
  }

  const obstacleCount = Math.random() < 0.60 ? 2 : 1;

  for (let i = 0; i < obstacleCount; i++) {
    const lane = lanes[i];
    const lx = LANES[lane];
    const roll = Math.random();

    // Level-specific signature hazard injection on primary slot!
    if (i === 0 && roll < 0.44) {
      if (mech === "SURPRISE_CRATES") {
        const crate = createHazard("TOY_CRATE", pbrMats);
        crate.position.set(lx, 0, zSpawn);
        scene.add(crate);
        state.entities.push({
          category: "TOY_CRATE",
          mesh: crate,
          lane,
          burst: false,
          hitRule: "DODGE",
          speedBoost: 0
        });
        continue;
      } else if (mech === "COLLAPSED_PIER" || (mech === "BLOOD_GAUNTLET" && Math.random() < 0.5)) {
        const gap = createHazard("ABYSS_GAP", pbrMats);
        gap.position.set(lx, 0, zSpawn);
        scene.add(gap);
        state.entities.push({
          category: "HAZARD",
          hazardKind: "ABYSS_GAP",
          mesh: gap,
          lane,
          hitRule: "JUMP",
          speedBoost: 0
        });
        continue;
      } else if (mech === "POSSESSED_CARS") {
        const car = createHazard("POSSESSED_CAR", pbrMats);
        car.position.set(lx, 0, zSpawn - 14);
        scene.add(car);
        state.entities.push({
          category: "POSSESSED_CAR",
          mesh: car,
          lane,
          honked: false,
          hitRule: "DODGE",
          speedBoost: 15.5
        });
        continue;
      } else if (mech === "STEAM_GEYSERS") {
        const geyser = createHazard("STEAM_GEYSER", pbrMats);
        geyser.position.set(lx, 0, zSpawn);
        scene.add(geyser);
        state.entities.push({
          category: "STEAM_GEYSER",
          mesh: geyser,
          column: geyser.userData.column,
          lane,
          phase: Math.random() * Math.PI * 2,
          activeJet: true,
          speedBoost: 0
        });
        continue;
      }
    }

    // Standard Slasher & Classic Horror Obstacle Mix
    if (roll < 0.54) {
      const killerPool = state.endless
        ? ["JASON", "FREDDY", "CHUCKY", "MICHAEL", "LEATHERFACE"]
        : lvl.killers;
      const kType = killerPool[Math.floor(Math.random() * killerPool.length)];
      const slasher = createSlasher(kType);
      slasher.mesh.position.set(lx, 0, zSpawn - i * 2.4);
      slasher.mesh.rotation.y = 0;
      scene.add(slasher.mesh);

      const isDoll = kType === "CHUCKY";
      const canShift = !isDoll && i === 0 && obstacleCount === 1 && (mech === "DREAM_SHIFT" || Math.random() < 0.38);
      state.entities.push({
        category: "SLASHER",
        killerType: kType,
        slasherRef: slasher,
        mesh: slasher.mesh,
        lane,
        targetLane: canShift ? ((lane + (Math.random() < 0.5 ? 1 : 2)) % 3) : lane,
        shifted: false,
        silentStalker: mech === "BLACKOUT_BATTERY" && kType === "MICHAEL",
        hitRule: isDoll ? "JUMP" : "DODGE",
        speedBoost: isDoll ? 8.8 : 4.4,
        soundPlayed: false,
        phase: Math.random() * Math.PI * 2
      });
    } else if (roll < 0.74) {
      const hKind = (mech === "SNAP_TRAPS" || Math.random() < 0.6) ? "BEAR_TRAP" : "FALLEN_LOG";
      const mesh = createHazard(hKind, pbrMats);
      mesh.position.set(lx, 0, zSpawn);
      scene.add(mesh);
      state.entities.push({
        category: "HAZARD",
        hazardKind: hKind,
        mesh,
        lane,
        snapped: false,
        hitRule: "JUMP",
        speedBoost: 0
      });
    } else if (roll < 0.90) {
      const mesh = createHazard("OVERHEAD_HOOKS", pbrMats);
      mesh.position.set(lx, 0, zSpawn);
      scene.add(mesh);
      state.entities.push({
        category: "HAZARD",
        hazardKind: "OVERHEAD_HOOKS",
        mesh,
        lane,
        hitRule: "SLIDE",
        speedBoost: 0
      });
    } else {
      const mesh = createHazard("TOMBSTONE_CRYPT", pbrMats);
      mesh.position.set(lx, 0, zSpawn);
      scene.add(mesh);
      state.entities.push({
        category: "HAZARD",
        hazardKind: "TOMBSTONE_CRYPT",
        mesh,
        lane,
        hitRule: "DODGE",
        speedBoost: 0
      });
    }
  }

  // Pickups in the open lane (Glowing Pumpkins on Level 4 Blackout, VHS & Batteries elsewhere!)
  const safeLane = lanes[obstacleCount];
  if (safeLane !== undefined && Math.random() < 0.80) {
    const isPumpkin = mech === "BLACKOUT_BATTERY" && Math.random() < 0.65;
    const isBattery = !isPumpkin && Math.random() < 0.22;
    const count = (isPumpkin || isBattery) ? 1 : 3;
    const pKind = isPumpkin ? "PUMPKIN" : (isBattery ? "BATTERY" : "VHS");
    for (let c = 0; c < count; c++) {
      const mesh = createPickup(pKind);
      mesh.position.set(LANES[safeLane], 0.95, zSpawn - c * 3.0);
      scene.add(mesh);
      state.entities.push({
        category: "PICKUP",
        pickupKind: pKind,
        mesh,
        lane: safeLane,
        speedBoost: 0
      });
    }
  }
}

// ---- Touch & Keyboard Controls (With 90° Crossroads Turn Support!) ----
let touchX = 0;
let touchY = 0;
let touchHandled = false;
let lastTapTime = 0;

function handleHorizontalSwipe(dir) {
  if (state.mode !== "PLAYING") return;

  // Check if player is inside an active 90° Crossroads Turn Zone!
  if (state.activeTurnGate && !state.activeTurnGate.resolved) {
    if (dir === state.activeTurnGate.turnDir) {
      executeCrossroadsTurn(state.activeTurnGate);
      return;
    }
  }

  const next = Math.max(0, Math.min(2, state.lane + dir));
  if (next !== state.lane) {
    state.lane = next;
    audio.sfxSwipe();
    vibrate(14, 90);
  } else {
    onStumble();
  }
}

function executeCrossroadsTurn(gateEntity) {
  gateEntity.resolved = true;
  scene.remove(gateEntity.mesh);
  state.activeTurnGate = null;
  ui.turnPrompt.classList.remove("visible");

  // Whip camera & world 90 degrees smoothly!
  state.turnWhipAngle = gateEntity.turnDir * 0.68;
  state.score += 150;
  state.adrenaline = Math.min(100, state.adrenaline + 22);
  audio.sfxTurn();
  vibrate(45, 200);
}

function triggerJump() {
  if (state.mode !== "PLAYING") return;
  if (!state.isJumping) {
    state.isJumping = true;
    state.isSliding = false;
    state.playerVy = 11.0;
    audio.sfxJump();
    vibrate(22, 130);
  }
}

function triggerSlide() {
  if (state.mode !== "PLAYING") return;
  state.isSliding = true;
  state.slideTimer = 0.72;
  if (state.isJumping) state.playerVy = -18.5;
  audio.sfxSlide();
  vibrate(20, 110);
}

function triggerAdrenaline() {
  if (state.mode !== "PLAYING") return;
  if (state.adrenaline >= 100 && state.adrenActiveTimer <= 0) {
    state.adrenaline = 0;
    state.adrenActiveTimer = 5.0;
    state.invulnTimer = 5.0;
    state.battery = 100;
    state.chaserDist = 6.5;
    state.lightningFlash = 0.95;
    audio.sfxThunder();
    vibrate(95, 255);
    updateHud();
  }
}

function onStumble() {
  if (state.invulnTimer > 0) return;
  state.chaserDist = Math.max(1.25, state.chaserDist - 2.1);
  state.cameraShake = 0.35;
  vibrate(55, 190);
}

window.addEventListener("touchstart", (e) => {
  if (e.target.closest("button") || e.target.closest("#chapter-strip")) return;
  const t = e.changedTouches[0];
  touchX = t.clientX;
  touchY = t.clientY;
  touchHandled = false;

  const now = performance.now();
  if (now - lastTapTime < 260 && state.mode === "PLAYING") triggerAdrenaline();
  lastTapTime = now;
}, { passive: true });

window.addEventListener("touchmove", (e) => {
  if (touchHandled || state.mode !== "PLAYING") return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchX;
  const dy = t.clientY - touchY;
  if (Math.abs(dx) > 26 || Math.abs(dy) > 26) {
    if (Math.abs(dx) > Math.abs(dy)) handleHorizontalSwipe(dx > 0 ? 1 : -1);
    else if (dy < 0) triggerJump();
    else triggerSlide();
    touchHandled = true;
  }
}, { passive: true });

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") handleHorizontalSwipe(-1);
  else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") handleHorizontalSwipe(1);
  else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") triggerJump();
  else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") triggerSlide();
  else if (e.key === "Shift" || e.key === "e") triggerAdrenaline();
});

// ---- Damage, Jumpscare & Progression ----
function triggerBloodFlash() {
  ui.bloodFlash.classList.add("active");
  setTimeout(() => ui.bloodFlash.classList.remove("active"), 340);
}

function onPlayerHit(killerType) {
  if (state.invulnTimer > 0 || state.adrenActiveTimer > 0) return;
  state.lives--;
  state.chaserDist = 1.3;
  state.cameraShake = 0.78;
  triggerBloodFlash();
  updateHud();

  if (state.lives <= 0) {
    audio.sfxSlasherHit(true);
    vibrate(380, 255);
    if (killerType) setChaserType(killerType);
    state.mode = "JUMPSCARE";
    state.jumpscareTimer = 1.35;
    ui.chaseWarn.classList.remove("visible");
    ui.turnPrompt.classList.remove("visible");
  } else {
    audio.sfxSlasherHit(false);
    vibrate(180, 240);
    state.invulnTimer = 1.75;
  }
}

function persistProgress() {
  if (state.score > Save.data.highScore) Save.data.highScore = Math.floor(state.score);
  Save.data.totalVhs += state.vhsCount;
  state.vhsCount = 0;
  Save.save();
}

function finishGameOver() {
  state.mode = "GAME_OVER";
  persistProgress();
  const lvl = HORROR_LEVELS[state.levelIdx];
  openModal(
    state.endless ? `BUTCHERED AT ${Math.floor(state.distance)}M` : `SLAUGHTERED ON REEL ${lvl.id} • ${lvl.year}`,
    lvl.deathTitle,
    `${lvl.deathEpitaph}\nDistance: ${Math.floor(state.distance)}m  •  Body Count Score: ${Math.floor(state.score).toLocaleString()}`,
    "BLEED AGAIN",
    () => startNewRun(state.levelIdx, state.endless),
    "MORGUE MENU",
    () => showMainMenu(),
    lvl.deathPhoto
  );
}

function onLevelComplete() {
  audio.sfxLevelClear();
  vibrate(110, 200);
  ui.chaseWarn.classList.remove("visible");
  ui.turnPrompt.classList.remove("visible");

  if (state.levelIdx + 1 < HORROR_LEVELS.length) {
    Save.data.unlockedLevel = Math.max(Save.data.unlockedLevel, state.levelIdx + 2);
    state.selectedMenuIdx = state.levelIdx + 1;
    persistProgress();
    state.mode = "LEVEL_CLEAR";
    const nextLvl = HORROR_LEVELS[state.levelIdx + 1];
    openModal(
      `REEL ${state.levelIdx + 1} SURVIVED`,
      "OUTRAN THE BUTCHERY",
      `Bloodied & breathless, you escaped into the fog.\nNext Tape: ${nextLvl.title} (${nextLvl.year}) • ${nextLvl.mechanicBadge}`,
      `ENTER REEL ${nextLvl.id}`,
      () => startLevel(state.levelIdx + 1, false),
      "MORGUE MENU",
      () => showMainMenu(),
      "stills/survived.jpg"
    );
  } else {
    Save.data.unlockedLevel = 10;
    persistProgress();
    state.mode = "VICTORY";
    openModal(
      "DAWN HIGHWAY • 1989",
      "THE FINAL GIRL LIVES",
      `Covered in blood, you survived all 10 reels and escaped all 5 slashers!\nFinal Score: ${Math.floor(state.score).toLocaleString()}`,
      "ENDLESS SLAUGHTER",
      () => startNewRun(9, true),
      "MORGUE MENU",
      () => showMainMenu(),
      "stills/survived.jpg"
    );
  }
}

function openModal(tag, title, desc, primaryLabel, onPrimary, secondaryLabel, onSecondary, photoSrc = "stills/death_1.jpg") {
  ui.modalPhotoBg.src = photoSrc;
  // Restart Ken Burns slow horror zoom cleanly
  ui.modalPhotoBg.style.animation = "none";
  void ui.modalPhotoBg.offsetWidth;
  ui.modalPhotoBg.style.animation = "kenBurnsHorror 9s ease-out forwards";

  ui.modalTag.textContent = tag;
  ui.modalTitle.textContent = title;
  ui.modalDesc.textContent = desc;
  ui.modalPrimary.textContent = primaryLabel;
  ui.modalPrimary.onclick = onPrimary;
  ui.modalSecondary.textContent = secondaryLabel;
  ui.modalSecondary.onclick = onSecondary;
  ui.modal.classList.remove("hidden");
}

// ---- Photorealistic Gore Plaque & Blood-Splattered 35mm Reel Strip ----
function selectMenuChapter(idx) {
  state.selectedMenuIdx = idx;
  const lvl = HORROR_LEVELS[idx];
  const unlocked = lvl.id <= Save.data.unlockedLevel;

  state.levelIdx = idx;
  applyLevelTheme(lvl);

  ui.selPhotoImg.src = lvl.thumbPhoto;
  ui.selPhotoYear.textContent = `${lvl.year} TAPE`;
  ui.selTag.textContent = `REEL ${lvl.id < 10 ? "0" + lvl.id : lvl.id}`;
  ui.selMechanic.textContent = lvl.mechanicBadge;
  ui.selTitle.textContent = lvl.title;
  ui.selDesc.textContent = lvl.subtitle;
  ui.selMusic.textContent = `♪ ${lvl.musicTitle}`;
  ui.selKillers.textContent = lvl.killers.join(" • ");

  if (unlocked) {
    ui.btnPlayLabel.textContent = `ENTER REEL ${lvl.id}`;
    ui.btnPlaySelected.style.opacity = "1";
    ui.btnPlaySelected.onclick = () => startNewRun(idx, false);
  } else {
    ui.btnPlayLabel.textContent = `SEALED (SURVIVE REEL ${lvl.id - 1})`;
    ui.btnPlaySelected.style.opacity = "0.62";
    ui.btnPlaySelected.onclick = () => startNewRun(Save.data.unlockedLevel - 1, false);
  }

  Array.from(ui.chapterStrip.children).forEach((el, i) => {
    el.classList.toggle("active", i === idx);
  });
}

function renderMenuUI() {
  ui.uiBestScore.textContent = Save.data.highScore.toLocaleString();
  ui.uiUnlocked.textContent = `${Save.data.unlockedLevel}/10`;
  ui.uiVhsTotal.textContent = Save.data.totalVhs.toLocaleString();

  ui.chapterStrip.innerHTML = "";
  HORROR_LEVELS.forEach((lvl, idx) => {
    const unlocked = lvl.id <= Save.data.unlockedLevel;
    const card = document.createElement("button");
    card.className = "photo-reel-card" + (unlocked ? "" : " locked") + (idx === state.selectedMenuIdx ? " active" : "");

    const lockIcon = unlocked
      ? `<span>${lvl.year}</span>`
      : `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;

    card.innerHTML = `
      <img src="${lvl.thumbPhoto}" alt="${lvl.title}" />
      <div class="prc-content">
        <div class="prc-top"><span>REEL ${lvl.id}</span>${lockIcon}</div>
        <div class="prc-title">${lvl.title}</div>
      </div>
    `;
    card.onclick = () => {
      audio.init();
      audio.setTrack(0);
      selectMenuChapter(idx);
    };
    ui.chapterStrip.appendChild(card);
  });

  selectMenuChapter(state.selectedMenuIdx);
}

function showMainMenu() {
  state.mode = "MENU";
  audio.setTrack(0);
  clearEntities();
  ui.hud.classList.add("hidden");
  ui.modal.classList.add("hidden");
  ui.chaseWarn.classList.remove("visible");
  ui.menuScreen.classList.remove("hidden");
  renderMenuUI();
}

function updateHud() {
  const lvl = HORROR_LEVELS[state.levelIdx];
  const prog = state.endless ? 1 : Math.min(1, state.distance / lvl.targetDist);

  ui.hudLevel.textContent = state.endless
    ? `ENDLESS • ${Math.floor(state.distance)}m`
    : `REEL ${lvl.id} • ${lvl.title}`;
  ui.hudDistPct.textContent = state.endless ? "BLEED" : `${Math.floor(prog * 100)}%`;
  ui.hudProgFill.style.width = `${(prog * 100).toFixed(1)}%`;
  ui.hudScore.textContent = Math.floor(state.score).toLocaleString();

  ui.heartSvgs.forEach((svg, i) => {
    svg.classList.toggle("lost", i >= state.lives);
  });

  const adrenPct = Math.min(100, Math.floor(state.adrenaline));
  ui.hudAdrenFill.style.width = `${adrenPct}%`;
  ui.adrenLabel.textContent = adrenPct >= 100 ? "STROBE ARMED (2x TAP)" : `ADRENALINE STROBE • ${adrenPct}%`;
  ui.adrenBtn.classList.toggle("ready", adrenPct >= 100);

  if (lvl.mechanic === "BLACKOUT_BATTERY") {
    const bp = Math.max(0, Math.floor(state.battery));
    ui.batPct.textContent = `${bp}%`;
    ui.batFill.style.width = `${bp}%`;
  }
}

// ---- Button Wiring ----
ui.btnPlayEndless.onclick = () => startNewRun(9, true);
ui.adrenBtn.onclick = () => triggerAdrenaline();
ui.muteBtn.onclick = () => {
  audio.init();
  const muted = audio.toggleMute();
  ui.iconSoundOn.classList.toggle("hidden", muted);
  ui.iconSoundOff.classList.toggle("hidden", !muted);
};
ui.pauseBtn.onclick = () => {
  if (state.mode === "PLAYING") {
    state.mode = "PAUSED";
    audio.pause();
    const lvl = HORROR_LEVELS[state.levelIdx];
    openModal(
      `REEL ${lvl.id} PAUSED`,
      "HIDE IN THE SHADOWS",
      "Their blades are dripping in the dark right behind you...",
      "KEEP RUNNING",
      () => {
        ui.modal.classList.add("hidden");
        state.mode = "PLAYING";
        audio.resume();
      },
      "MORGUE MENU",
      () => {
        audio.resume();
        showMainMenu();
      },
      lvl.deathPhoto
    );
  }
};

window.onAndroidBack = function () {
  if (state.mode === "PLAYING") ui.pauseBtn.click();
  else if (state.mode === "PAUSED") ui.modalPrimary.click();
};
window.onAppPause = () => audio.pause();
window.onAppResume = () => { if (state.mode === "PLAYING") audio.resume(); };

// ---- Procedural 3D Character Animation ----
function animateHero(dt, speed) {
  state.runCycle += dt * speed * 0.52;
  const c = state.runCycle;

  const targetX = LANES[state.lane];
  const diffX = targetX - state.playerX;
  state.playerX += diffX * Math.min(1, dt * 13.5);
  hero.mesh.position.x = state.playerX;
  hero.mesh.position.y = state.playerY;
  hero.mesh.rotation.z = -diffX * 0.16;
  hero.mesh.rotation.y = -diffX * 0.14;

  if (state.isSliding) {
    hero.hips.position.y = 0.48;
    hero.torso.rotation.x = -0.85;
    hero.leftLeg.hipJoint.rotation.x = 1.15;
    hero.leftLeg.knee.rotation.x = -0.25;
    hero.rightLeg.hipJoint.rotation.x = 0.45;
    hero.rightLeg.knee.rotation.x = -1.2;
    hero.leftArm.shoulder.rotation.x = 0.5;
    hero.rightArm.shoulder.rotation.x = 0.7;
  } else if (state.isJumping) {
    hero.hips.position.y = 0.98;
    hero.torso.rotation.x = 0.22;
    hero.leftLeg.hipJoint.rotation.x = 0.68;
    hero.leftLeg.knee.rotation.x = -0.98;
    hero.rightLeg.hipJoint.rotation.x = -0.35;
    hero.rightLeg.knee.rotation.x = -0.65;
    hero.leftArm.shoulder.rotation.x = -0.82;
    hero.rightArm.shoulder.rotation.x = 0.55;
    hero.rightArm.elbow.rotation.x = 0.45;
  } else {
    const stride = Math.sin(c);
    const bounce = Math.abs(Math.cos(c)) * 0.088;
    hero.hips.position.y = 0.95 + bounce;
    hero.torso.rotation.x = 0.20 + Math.sin(c * 2) * 0.045;
    hero.torso.rotation.y = -stride * 0.15;
    hero.jacketTail.rotation.x = 0.26 + Math.abs(stride) * 0.28;

    hero.leftLeg.hipJoint.rotation.x = stride * 0.94;
    hero.leftLeg.knee.rotation.x = -Math.max(0, -stride) * 1.35 - 0.15;
    hero.rightLeg.hipJoint.rotation.x = -stride * 0.94;
    hero.rightLeg.knee.rotation.x = -Math.max(0, stride) * 1.35 - 0.15;

    hero.leftArm.shoulder.rotation.x = -stride * 0.86;
    hero.leftArm.elbow.rotation.x = 0.65;
    hero.rightArm.shoulder.rotation.x = 0.52 + Math.sin(c * 2) * 0.08;
    hero.rightArm.elbow.rotation.x = 0.52;

    // Spring-animated 80s hair locks!
    hero.hairGroup.rotation.x = 0.16 + Math.sin(c * 2) * 0.13;
    hero.hairLocks.forEach((lk, i) => {
      lk.rotation.x = 0.40 + Math.sin(c * 2 - i * 0.35) * 0.14;
    });
    hero.headGroup.rotation.y = state.chaserDist < 2.2 ? Math.sin(c * 0.35) * 0.42 : 0;
  }

  hero.mesh.visible = !(state.invulnTimer > 0 && state.adrenActiveTimer <= 0 && Math.floor(state.invulnTimer * 16) % 2 === 0);

  // Flashlight Intensity & Level 4 Blackout Battery Scaling
  const batFactor = HORROR_LEVELS[state.levelIdx].mechanic === "BLACKOUT_BATTERY"
    ? (0.18 + 0.82 * (state.battery / 100))
    : 1.0;

  const fx = state.playerX + 0.22;
  const fy = state.playerY + (state.isSliding ? 0.65 : 1.32);
  flashSpot.position.set(fx, fy, -0.25);
  flashSpot.target.position.set(state.playerX * 0.65, 0.2, -23);
  flashSpot.intensity = (state.adrenActiveTimer > 0 ? 12.0 : 5.8) * batFactor;
  flashSpot.angle = (Math.PI / 5.0) * (0.55 + 0.45 * batFactor);
  flashSpot.color.setHex(state.adrenActiveTimer > 0 ? 0xbae6fd : 0xfff4d6);
  hero.beamCone.material.opacity = 0.075 * batFactor;
  heroRim.position.set(state.playerX, state.playerY + 1.6, 1.4);
}

function animateSlasher(s, t, lunging = false) {
  const stride = Math.sin(t);
  s.hips.position.y = (0.95 + Math.abs(Math.cos(t)) * 0.06) * s.scale;
  s.leftLeg.rotation.x = stride * 0.78;
  s.rightLeg.rotation.x = -stride * 0.78;
  s.leftArm.rotation.x = -stride * 0.55;
  if (s.slashArc) s.slashArc.visible = lunging;
  if (lunging) {
    s.rightArm.rotation.x = -1.35 + Math.sin(t * 1.75) * 0.88;
  } else {
    s.rightArm.rotation.x = -0.65 + Math.sin(t) * 0.35;
  }
}

// ---- Main 120Hz Render & Gameplay Loop ----
let lastTime = performance.now();

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  const lvl = HORROR_LEVELS[state.levelIdx];
  skyDome.rotation.y += dt * 0.012;

  if (state.mode === "MENU") {
    const idleSpeed = 8.0;
    scrollWorld(dt, idleSpeed);
    animateHero(dt, idleSpeed * 0.65);
    chaser.mesh.visible = false;
    camera.position.set(Math.sin(now * 0.00045) * 1.15, 3.05, 5.15);
    camera.lookAt(0, 1.35, -13);
    composer.render();
    return;
  }

  if (state.mode === "JUMPSCARE") {
    state.jumpscareTimer -= dt;
    chaser.mesh.visible = true;
    chaser.mesh.position.set(state.playerX, 0, -1.32);
    chaser.mesh.rotation.y = 0;
    animateSlasher(chaser, now * 0.024, true);

    const shake = (Math.random() - 0.5) * 0.16;
    camera.position.set(state.playerX + shake, 1.45 * chaser.scale + shake, 0.56);
    camera.lookAt(state.playerX, 1.48 * chaser.scale, -1.32);
    flashSpot.position.set(state.playerX, 1.6, 0.8);
    flashSpot.target.position.set(state.playerX, 1.45 * chaser.scale, -1.32);
    flashSpot.intensity = 9.5;

    composer.render();
    if (state.jumpscareTimer <= 0) finishGameOver();
    return;
  }

  if (state.mode !== "PLAYING") {
    composer.render();
    return;
  }

  // ---- Active Gameplay ----
  const speedBonus = state.endless
    ? Math.min(18, state.distance * 0.012)
    : (state.distance / lvl.targetDist) * 4.6;
  const adrenBoost = state.adrenActiveTimer > 0 ? 9.5 : 0;
  const speed = lvl.baseSpeed + speedBonus + adrenBoost;

  state.distance += speed * dt * 0.42;
  state.score += speed * dt * (state.adrenActiveTimer > 0 ? 3.2 : 1.5);

  if (state.invulnTimer > 0) state.invulnTimer -= dt;
  if (state.adrenActiveTimer > 0) state.adrenActiveTimer -= dt;
  if (state.cameraShake > 0) state.cameraShake = Math.max(0, state.cameraShake - dt * 1.8);
  if (Math.abs(state.turnWhipAngle) > 0.001) {
    state.turnWhipAngle *= Math.pow(0.04, dt);
  } else {
    state.turnWhipAngle = 0;
  }

  // Level 4 Mechanic: Blackout Battery Drain & Flickering Grid
  if (lvl.mechanic === "BLACKOUT_BATTERY") {
    state.battery = Math.max(5, state.battery - dt * 6.8);
    streetLampLight.intensity = Math.sin(now * 0.017) > 0.65 ? 2.4 : 0.15;
  } else {
    streetLampLight.intensity = 3.0;
  }

  // Level 2 Mechanic: Elm Street Dream Boil Wave
  if (lvl.mechanic === "DREAM_SHIFT") {
    state.dreamTimer -= dt;
    if (state.dreamTimer <= 0) {
      state.dreamActive = 2.4;
      state.dreamTimer = 7.0;
      ui.dreamOverlay.classList.add("active");
      audio.sfxBladeScrape();
    }
    if (state.dreamActive > 0) {
      state.dreamActive -= dt;
      bloomPass.strength = lvl.bloomStrength + 0.32;
      if (state.dreamActive <= 0) {
        ui.dreamOverlay.classList.remove("active");
        bloomPass.strength = lvl.bloomStrength;
      }
    }
  }

  // Jump & Slide Physics
  if (state.isJumping || state.playerY > 0) {
    state.playerY += state.playerVy * dt;
    state.playerVy -= 29.0 * dt;
    if (state.playerY <= 0) {
      state.playerY = 0;
      state.playerVy = 0;
      state.isJumping = false;
    }
  }
  if (state.isSliding) {
    state.slideTimer -= dt;
    if (state.slideTimer <= 0) state.isSliding = false;
  }

  // Temple Run Chaser Update
  state.chaserDist = Math.min(5.8, state.chaserDist + dt * 0.36);
  chaser.mesh.visible = state.chaserDist < 4.9;
  if (chaser.mesh.visible) {
    chaser.mesh.position.set(
      chaser.mesh.position.x + (state.playerX - chaser.mesh.position.x) * Math.min(1, dt * 7),
      0,
      state.chaserDist
    );
    chaser.mesh.rotation.y = Math.PI;
    animateSlasher(chaser, state.runCycle * 1.08, state.chaserDist < 2.2);
  }
  ui.chaseWarn.classList.toggle("visible", state.chaserDist < 2.25);

  scrollWorld(dt, speed);
  animateHero(dt, speed);

  // Sky Lightning Bolts
  if (lvl.lightning) {
    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0) {
      state.lightningFlash = 1.0;
      state.lightningTimer = 4.5 + Math.random() * 6.5;
      audio.sfxThunder();
    }
  }
  if (state.lightningFlash > 0) {
    state.lightningFlash = Math.max(0, state.lightningFlash - dt * 2.8);
    moonLight.intensity = 1.55 + state.lightningFlash * 5.8;
    lightningBolt.visible = state.lightningFlash > 0.45;
  } else {
    moonLight.intensity = 1.55;
    lightningBolt.visible = false;
  }

  // Spawn Waves
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnWave(lvl);
    const baseGap = Math.max(0.58, 1.18 - state.levelIdx * 0.046);
    state.spawnTimer = baseGap + Math.random() * 0.42;
  }

  // ---- Update Entities & Per-Level Mechanics ----
  let minKillerZ = 99;
  state.activeTurnGate = null;

  for (let i = state.entities.length - 1; i >= 0; i--) {
    const e = state.entities[i];
    e.mesh.position.z += (speed + (e.speedBoost || 0)) * dt;

    // A. Collectibles (VHS, Batteries, Level 4 Glowing Pumpkins)
    if (e.category === "PICKUP") {
      e.mesh.rotation.y += dt * 3.4;
      if (Math.abs(e.mesh.position.z) < 1.15 && Math.abs(e.mesh.position.x - state.playerX) < 0.95) {
        audio.sfxPickup();
        vibrate(15, 100);
        if (e.pickupKind === "VHS") {
          state.score += 75;
          state.vhsCount++;
          state.adrenaline = Math.min(100, state.adrenaline + 8);
        } else if (e.pickupKind === "PUMPKIN") {
          state.battery = Math.min(100, state.battery + 45);
          state.adrenaline = Math.min(100, state.adrenaline + 16);
          state.score += 90;
        } else {
          state.adrenaline = Math.min(100, state.adrenaline + 38);
          state.battery = 100;
        }
        scene.remove(e.mesh);
        state.entities.splice(i, 1);
        continue;
      }
    }

    // B. Level 7 & 10: 90° Crossroads Gate Junction
    else if (e.category === "TURN_GATE") {
      if (!e.resolved && e.mesh.position.z > -28 && e.mesh.position.z < 1.2) {
        state.activeTurnGate = e;
        ui.turnPrompt.textContent = e.turnDir < 0 ? "◀ SWIPE LEFT TO TURN" : "SWIPE RIGHT TO TURN ▶";
        ui.turnPrompt.classList.add("visible");
      }
      if (!e.resolved && e.mesh.position.z >= -0.55) {
        e.resolved = true;
        ui.turnPrompt.classList.remove("visible");
        onPlayerHit(lvl.killers[0]);
      }
    }

    // C. Level 5 & 10: Swinging Butcher Pendulum Saw
    else if (e.category === "PENDULUM") {
      e.phase += dt * 2.85;
      const angle = Math.sin(e.phase) * 0.72;
      e.pivot.rotation.z = angle;
      // Compute live world X & Y of the swinging circular saw blade!
      const sawX = Math.sin(angle) * 3.05;
      const sawY = 4.45 - Math.cos(angle) * 3.05;
      if (e.mesh.position.z > -0.75 && e.mesh.position.z < 0.75) {
        const hitX = Math.abs(sawX - state.playerX) < 1.05;
        const duckedUnder = state.isSliding && sawY > 1.28;
        if (hitX && !duckedUnder && !e.hasHit) {
          e.hasHit = true;
          onPlayerHit("LEATHERFACE");
        }
      }
    }

    // D. Level 3: Shaking Good Guys Ambush Toy Crate -> Bursts into Chucky!
    else if (e.category === "TOY_CRATE") {
      if (!e.burst && e.mesh.position.z > -34) {
        e.mesh.rotation.z = Math.sin(now * 0.045) * 0.14;
      }
      if (!e.burst && e.mesh.position.z > -18) {
        e.burst = true;
        const cx = e.mesh.position.x;
        const cz = e.mesh.position.z;
        scene.remove(e.mesh);
        state.entities.splice(i, 1);

        // Spawn leaping Chucky right out of the shattered toy box!
        const chucky = createSlasher("CHUCKY");
        chucky.mesh.position.set(cx, 0, cz);
        scene.add(chucky.mesh);
        audio.sfxBladeScrape();
        state.entities.push({
          category: "SLASHER",
          killerType: "CHUCKY",
          slasherRef: chucky,
          mesh: chucky.mesh,
          lane: e.lane,
          targetLane: e.lane,
          shifted: true,
          hitRule: "JUMP",
          speedBoost: 9.5,
          soundPlayed: true,
          phase: 0
        });
        continue;
      }
    }

    // E. Level 8: Possessed 1980s Muscle Car
    else if (e.category === "POSSESSED_CAR") {
      if (!e.honked && e.mesh.position.z > -36) {
        e.honked = true;
        audio.sfxCarHorn();
      }
      if (e.mesh.position.z > -1.8 && e.mesh.position.z < 1.6) {
        if (Math.abs(e.mesh.position.x - state.playerX) < 0.92 && !e.hasHit) {
          e.hasHit = true;
          onPlayerHit(lvl.killers[0]);
        }
      }
    }

    // F. Level 9: Erupting Boiler Steam Geyser
    else if (e.category === "STEAM_GEYSER") {
      e.phase += dt * 3.8;
      const erupting = Math.sin(e.phase) > -0.15;
      e.column.visible = erupting;
      if (erupting) e.column.scale.y = 0.75 + 0.25 * Math.sin(e.phase * 3);
      if (erupting && e.mesh.position.z > -0.8 && e.mesh.position.z < 0.8) {
        if (Math.abs(e.mesh.position.x - state.playerX) < 0.85 && !e.hasHit) {
          e.hasHit = true;
          onPlayerHit("FREDDY");
        }
      }
    }

    // G. Slashers & Classic Obstacles (Including Level 1 Snapping Bear Traps!)
    else {
      if (e.hazardKind === "BEAR_TRAP" && e.mesh.userData.jawL) {
        if (!e.snapped && e.mesh.position.z > -11.5) {
          e.snapped = true;
          audio.playMetallicHit(audio.ctx ? audio.ctx.currentTime : 0, 820, 0.25);
        }
        const targetJaw = e.snapped ? 1.15 : 0.08;
        e.mesh.userData.jawL.rotation.z += (targetJaw - e.mesh.userData.jawL.rotation.z) * Math.min(1, dt * 18);
        e.mesh.userData.jawR.rotation.z += (-targetJaw - e.mesh.userData.jawR.rotation.z) * Math.min(1, dt * 18);
      }

      if (e.category === "SLASHER") {
        e.phase += dt * 11;
        const distZ = Math.abs(e.mesh.position.z);
        if (distZ < minKillerZ) minKillerZ = distZ;

        if (!e.shifted && e.targetLane !== e.lane && e.mesh.position.z > -27) {
          e.shifted = true;
          e.lane = e.targetLane;
        }
        const targetLX = LANES[e.lane];
        const lerpRate = lvl.mechanic === "DREAM_SHIFT" ? 14.0 : 6.5;
        e.mesh.position.x += (targetLX - e.mesh.position.x) * Math.min(1, dt * lerpRate);

        if (!e.soundPlayed && !e.silentStalker && e.mesh.position.z > -19) {
          e.soundPlayed = true;
          if (e.killerType === "LEATHERFACE") audio.sfxChainsaw();
          else if (e.killerType === "FREDDY" || e.killerType === "JASON") audio.sfxBladeScrape();
        }
        animateSlasher(e.slasherRef, e.phase, e.mesh.position.z > -13);
      }

      // 3D Collision Check around Z = 0
      if (e.mesh.position.z > -0.82 && e.mesh.position.z < 0.75) {
        const lateralDist = Math.abs(e.mesh.position.x - state.playerX);
        if (lateralDist < 0.84) {
          let avoided = false;
          if (e.hitRule === "JUMP" && state.playerY > 0.78) avoided = true;
          if (e.hitRule === "SLIDE" && state.isSliding && state.playerY < 0.35) avoided = true;

          if (avoided) {
            if (!e.dodgedScored) {
              e.dodgedScored = true;
              state.adrenaline = Math.min(100, state.adrenaline + 14);
              state.score += 55;
            }
          } else if (!e.hasHit) {
            e.hasHit = true;
            onPlayerHit(e.killerType || lvl.killers[0]);
          }
        } else if (lateralDist < 2.4 && !e.nearMissScored && e.category === "SLASHER") {
          e.nearMissScored = true;
          state.adrenaline = Math.min(100, state.adrenaline + 7);
        }
      }
    }

    if (e.mesh.position.z > 9.5) {
      scene.remove(e.mesh);
      state.entities.splice(i, 1);
    }
  }

  if (!state.activeTurnGate) ui.turnPrompt.classList.remove("visible");

  const prox = minKillerZ < 24 ? (1 - minKillerZ / 24) : 0;
  const chaseProx = state.chaserDist < 2.5 ? 0.35 : 0;
  audio.tension = Math.min(1, (state.levelIdx / 9) * 0.42 + prox * 0.4 + chaseProx);

  // Dynamic Temple Run Behind-the-Back Chase Camera (+ 90° Crossroads Whip Feedback!)
  const camTargetX = state.playerX * 0.72 + Math.sin(state.turnWhipAngle) * 3.4;
  const camTargetY = 2.92 + state.playerY * 0.38 - (state.isSliding ? 0.44 : 0);
  const camTargetZ = state.adrenActiveTimer > 0 ? 5.75 : 4.82;
  camera.position.x += (camTargetX - camera.position.x) * Math.min(1, dt * 8.8);
  camera.position.y += (camTargetY - camera.position.y) * Math.min(1, dt * 8.8);
  camera.position.z += (camTargetZ - camera.position.z) * Math.min(1, dt * 6.2);

  if (state.cameraShake > 0) {
    camera.position.x += (Math.random() - 0.5) * state.cameraShake;
    camera.position.y += (Math.random() - 0.5) * state.cameraShake;
  }
  camera.lookAt(state.playerX * 0.45, 1.25 + state.playerY * 0.2, -11.5);
  camera.rotation.z = -state.turnWhipAngle * 0.22;

  updateHud();

  if (!state.endless && state.distance >= lvl.targetDist && state.mode === "PLAYING") {
    onLevelComplete();
  }

  composer.render();
}

function scrollWorld(dt, speed) {
  for (const c of roadChunks) {
    c.group.position.z += speed * dt;
    if (c.group.position.z > CHUNK_LEN) {
      c.group.position.z -= NUM_CHUNKS * CHUNK_LEN;
    }
  }

  streetLampLight.position.z += speed * dt;
  if (streetLampLight.position.z > 6) {
    streetLampLight.position.z = -24;
    streetLampLight.position.x = -streetLampLight.position.x;
  }

  if (rainPoints.visible) {
    const arr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      arr[i * 3 + 1] -= 26 * dt;
      arr[i * 3 + 2] += speed * 0.85 * dt;
      if (arr[i * 3 + 1] < 0 || arr[i * 3 + 2] > 7) {
        arr[i * 3] = (Math.random() - 0.5) * 18;
        arr[i * 3 + 1] = 10 + Math.random() * 5;
        arr[i * 3 + 2] = -46 + Math.random() * 36;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;
  }

  if (emberPoints.visible) {
    const arr = emberGeo.attributes.position.array;
    for (let i = 0; i < emberCount; i++) {
      arr[i * 3] += Math.sin(lastTime * 0.002 + i) * dt * 0.8;
      arr[i * 3 + 1] += 1.6 * dt;
      arr[i * 3 + 2] += speed * 0.55 * dt;
      if (arr[i * 3 + 1] > 8 || arr[i * 3 + 2] > 6) {
        arr[i * 3] = (Math.random() - 0.5) * 14;
        arr[i * 3 + 1] = 0.2 + Math.random() * 2;
        arr[i * 3 + 2] = -44 + Math.random() * 28;
      }
    }
    emberGeo.attributes.position.needsUpdate = true;
  }
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

renderMenuUI();
requestAnimationFrame(tick);
