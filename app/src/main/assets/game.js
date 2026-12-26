// Final Girl 3D: 1984 — Behind-the-Back 3D Horror Runner Engine (Temple Run Style)
(function () {
  const LANE_WIDTH = 2.25;
  const LANES = [-LANE_WIDTH, 0, LANE_WIDTH];
  const CHUNK_LEN = 20;
  const NUM_CHUNKS = 7;

  const audio = new window.HorrorAudio();

  function vibrate(ms, amp = 180) {
    try {
      if (window.AndroidBridge && window.AndroidBridge.vibrate) {
        window.AndroidBridge.vibrate(ms, amp);
      } else if (navigator.vibrate) {
        navigator.vibrate(ms);
      }
    } catch (_) {}
  }

  // Persistent save data
  const Save = {
    key: "final_girl_3d_save_v2",
    data: { unlockedLevel: 1, highScore: 0, totalVhs: 0 },
    load() {
      try {
        const raw = localStorage.getItem(this.key);
        if (raw) Object.assign(this.data, JSON.parse(raw));
      } catch (_) {}
    },
    save() {
      try {
        localStorage.setItem(this.key, JSON.stringify(this.data));
      } catch (_) {}
    }
  };
  Save.load();

  // ---- DOM UI References ----
  const ui = {
    menuScreen: document.getElementById("menu-screen"),
    levelGrid: document.getElementById("level-grid"),
    bestScoreLabel: document.getElementById("best-score-label"),
    hud: document.getElementById("hud"),
    hudLevel: document.getElementById("hud-level"),
    hudScore: document.getElementById("hud-score"),
    hudLives: document.getElementById("hud-lives"),
    hudProgFill: document.getElementById("hud-prog-fill"),
    hudAdrenFill: document.getElementById("hud-adren-fill"),
    adrenBtn: document.getElementById("adren-btn"),
    muteBtn: document.getElementById("mute-btn"),
    pauseBtn: document.getElementById("pause-btn"),
    banner: document.getElementById("level-banner"),
    bannerYear: document.getElementById("banner-year"),
    bannerTitle: document.getElementById("banner-title"),
    bannerSub: document.getElementById("banner-sub"),
    modal: document.getElementById("modal-screen"),
    modalTag: document.getElementById("modal-tag"),
    modalTitle: document.getElementById("modal-title"),
    modalDesc: document.getElementById("modal-desc"),
    modalPrimary: document.getElementById("modal-primary"),
    modalSecondary: document.getElementById("modal-secondary"),
    bloodFlash: document.getElementById("blood-flash"),
    chaseWarn: document.getElementById("chase-warning")
  };

  // ---- Three.js WebGL2 Renderer & Scene ----
  const container = document.getElementById("canvas-container");
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 2, 2.2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050912);
  scene.fog = new THREE.FogExp2(0x0c1624, 0.022);

  const camera = new THREE.PerspectiveCamera(
    64,
    window.innerWidth / window.innerHeight,
    0.1,
    130
  );
  camera.position.set(0, 3.3, 5.4);

  // ---- Load PBR Textures (Offline from APK assets/) ----
  const texLoader = new THREE.TextureLoader();
  function loadPbrSet(name, repeatX, repeatY) {
    const map = texLoader.load(`textures/${name}.jpg`);
    const norm = texLoader.load(`textures/${name}_norm.jpg`);
    const rough = texLoader.load(`textures/${name}_rough.jpg`);
    if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
    [map, norm, rough].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX, repeatY);
    });
    return new THREE.MeshStandardMaterial({
      map,
      normalMap: norm,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: rough,
      roughness: 0.85,
      metalness: 0.08
    });
  }

  const pbrMats = {
    road: loadPbrSet("road", 2, 4),
    wood: loadPbrSet("wood", 2, 4),
    stone: loadPbrSet("stone", 2, 4),
    bark: loadPbrSet("bark", 1, 2)
  };

  // ---- Dramatic 1980s Horror Lighting ----
  const hemiLight = new THREE.HemisphereLight(0x4b6b94, 0x090b10, 0.78);
  scene.add(hemiLight);

  // Overhead Moon Directional Light casting crisp 3D shadows
  const moonLight = new THREE.DirectionalLight(0xdce8f8, 1.45);
  moonLight.position.set(8, 22, -18);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.width = 1024;
  moonLight.shadow.mapSize.height = 1024;
  moonLight.shadow.camera.near = 2;
  moonLight.shadow.camera.far = 65;
  const d = 14;
  moonLight.shadow.camera.left = -d;
  moonLight.shadow.camera.right = d;
  moonLight.shadow.camera.top = d;
  moonLight.shadow.camera.bottom = -d;
  scene.add(moonLight);

  // Glowing 3D Full / Blood Moon in Sky
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xdce8f8, fog: false });
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(4.6, 24, 20), moonMat);
  moonMesh.position.set(11, 26, -88);
  scene.add(moonMesh);

  const moonHaloMat = new THREE.SpriteMaterial({
    map: window.HorrorModels.CustomTextures.getMistSprite(),
    color: 0xdce8f8,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    fog: false
  });
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.scale.set(28, 28, 1);
  moonMesh.add(moonHalo);

  // Final Girl's Real-Time 3D Flashlight SpotLight
  const flashSpot = new THREE.SpotLight(0xfff3d1, 5.2, 38, Math.PI / 5.2, 0.48, 1.2);
  flashSpot.castShadow = true;
  flashSpot.shadow.mapSize.width = 512;
  flashSpot.shadow.mapSize.height = 512;
  scene.add(flashSpot);
  scene.add(flashSpot.target);

  // Subtle rim light behind heroine so her red leather jacket & hair pop on OLED
  const heroRim = new THREE.PointLight(0xff4455, 1.1, 6.5);
  scene.add(heroRim);

  // Moving Roadside Streetlamp Light Pool
  const streetLampLight = new THREE.PointLight(0xffaa44, 2.6, 18);
  streetLampLight.position.set(3.2, 4.0, -8);
  scene.add(streetLampLight);

  // ---- Build 3D Player & Behind-the-Back Chaser Slasher ----
  const hero = window.HorrorModels.createFinalGirl();
  scene.add(hero.mesh);

  // Temple Run Chaser Slasher pursuing right behind her!
  let chaser = null;
  function setChaserType(killerType) {
    if (chaser) scene.remove(chaser.mesh);
    chaser = window.HorrorModels.createSlasher(killerType);
    // Rotate chaser Math.PI so he faces -Z (sprinting forward right behind the heroine!)
    chaser.mesh.rotation.y = Math.PI;
    scene.add(chaser.mesh);
  }
  setChaserType("JASON");

  // ---- Scrolling 3D Road Chunks & Roadside Scenery ----
  const roadChunks = [];
  const shoulderMat = new THREE.MeshStandardMaterial({ color: 0x090c0e, roughness: 0.96 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xca8a04, transparent: true, opacity: 0.42 });

  for (let i = 0; i < NUM_CHUNKS; i++) {
    const chunk = new THREE.Group();
    chunk.position.z = -i * CHUNK_LEN;

    // 3-Lane Road Surface (width 7.6m, length 20m)
    const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.6, CHUNK_LEN), pbrMats.road);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.receiveShadow = true;
    chunk.add(roadMesh);

    // Outer dark terrain shoulders
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(34, CHUNK_LEN), shoulderMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = -0.03;
    terrain.receiveShadow = true;
    chunk.add(terrain);

    // Faded 1980s lane dashed lines
    for (let z = -8; z <= 8; z += 4.5) {
      [-LANE_WIDTH * 0.5, LANE_WIDTH * 0.5].forEach((lx) => {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 1.8), lineMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(lx, 0.012, z);
        chunk.add(dash);
      });
    }

    const scenery = new THREE.Group();
    chunk.add(scenery);

    // Low drifting ground fog sprite
    const mist = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: window.HorrorModels.CustomTextures.getMistSprite(),
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.34,
        depthWrite: false
      })
    );
    mist.scale.set(11, 3.6, 1);
    mist.position.set((i % 2 === 0 ? -1 : 1) * 1.8, 1.1, 0);
    chunk.add(mist);

    scene.add(chunk);
    roadChunks.push({ group: chunk, roadMesh, scenery, mist });
  }

  // ---- Weather Particle Systems (3D Rain & Floating Nightmare Embers) ----
  const rainCount = 320;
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
    new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.11, transparent: true, opacity: 0.55 })
  );
  scene.add(rainPoints);

  const emberCount = 120;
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
    new THREE.PointsMaterial({ color: 0xf97316, size: 0.15, transparent: true, opacity: 0.8 })
  );
  scene.add(emberPoints);

  // ---- Game State ----
  const state = {
    mode: "MENU", // MENU | PLAYING | PAUSED | LEVEL_CLEAR | GAME_OVER | VICTORY | JUMPSCARE
    endless: false,
    levelIdx: 0,
    lane: 1, // 0 = Left, 1 = Center, 2 = Right
    playerX: 0,
    playerY: 0,
    playerVy: 0,
    isJumping: false,
    isSliding: false,
    slideTimer: 0,
    invulnTimer: 0,
    adrenaline: 0, // 0..100
    adrenActiveTimer: 0,
    chaserDist: 2.2, // Distance behind heroine (1.35 = breathing down neck! 6.5 = safely back)
    lives: 3,
    score: 0,
    vhsCount: 0,
    distance: 0,
    runCycle: 0,
    spawnTimer: 0.9,
    lightningTimer: 5,
    lightningFlash: 0,
    cameraShake: 0,
    jumpscareTimer: 0,
    entities: [] // active obstacles, slashers, pickups
  };

  function clearEntities() {
    for (const e of state.entities) {
      scene.remove(e.mesh);
    }
    state.entities.length = 0;
  }

  function applyLevelTheme(lvl) {
    scene.background.setHex(lvl.skyColor);
    scene.fog.color.setHex(lvl.fogColor);
    scene.fog.density = lvl.fogDensity;
    moonMat.color.setHex(lvl.moonColor);
    moonHaloMat.color.setHex(lvl.moonColor);
    moonLight.color.setHex(lvl.moonColor);
    hemiLight.color.setHex(lvl.ambientColor);
    streetLampLight.color.setHex(lvl.lampColor);

    const groundMat = pbrMats[lvl.groundTex] || pbrMats.road;
    const showLines = lvl.groundTex === "road";
    lineMat.visible = showLines;

    roadChunks.forEach((c, idx) => {
      c.group.position.z = -idx * CHUNK_LEN;
      c.roadMesh.material = groundMat;
      c.mist.material.color.setHex(lvl.moonColor);
      window.HorrorModels.populateSideScenery(c.scenery, lvl.sideTheme, pbrMats);
    });

    rainPoints.visible = !!lvl.rain;
    emberPoints.visible = !!lvl.embers;
    setChaserType(lvl.killers[0]);
  }

  function showLevelBanner(lvl, endless = false) {
    ui.bannerYear.textContent = endless ? "ENDLESS SURVIVAL • 1980s" : `LEVEL ${lvl.id} OF 10 • ${lvl.year}`;
    ui.bannerTitle.textContent = endless ? "ENDLESS SLASHER NIGHT" : lvl.title;
    ui.bannerSub.textContent = lvl.subtitle;
    ui.banner.classList.add("visible");
    setTimeout(() => ui.banner.classList.remove("visible"), 2700);
  }

  function startLevel(idx, endless = false) {
    audio.init();
    audio.resume();
    state.endless = endless;
    state.levelIdx = Math.max(0, Math.min(window.HORROR_LEVELS.length - 1, idx));
    const lvl = window.HORROR_LEVELS[state.levelIdx];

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
    state.chaserDist = 1.65; // Slasher starts right behind your back like Temple Run!
    state.distance = 0;
    state.spawnTimer = 0.9;
    state.cameraShake = 0.25;
    state.mode = "PLAYING";

    ui.menuScreen.classList.add("hidden");
    ui.modal.classList.add("hidden");
    ui.hud.classList.remove("hidden");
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

  // ---- Spawning Slashers, Temple-Run Multi-Lane Waves & Pickups ----
  function spawnWave(lvl) {
    const zSpawn = -92;
    // Choose safe lane so every wave is 100% survivable with skill!
    const lanes = [0, 1, 2];
    // Shuffle lanes
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }

    const obstacleCount = Math.random() < 0.58 ? 2 : 1;

    for (let i = 0; i < obstacleCount; i++) {
      const lane = lanes[i];
      const lx = LANES[lane];
      const roll = Math.random();

      if (roll < 0.52) {
        // Spawn an Iconic 3D Slasher!
        const killerPool = state.endless
          ? ["JASON", "FREDDY", "CHUCKY", "MICHAEL", "LEATHERFACE"]
          : lvl.killers;
        const kType = killerPool[Math.floor(Math.random() * killerPool.length)];
        const slasher = window.HorrorModels.createSlasher(kType);
        slasher.mesh.position.set(lx, 0, zSpawn - i * 2.2);
        // Face +Z toward the incoming player!
        slasher.mesh.rotation.y = 0;
        scene.add(slasher.mesh);

        // Chucky is low enough to JUMP over; tall slashers block the lane (and some stalk laterally!)
        const canShift = !isChucky(kType) && i === 0 && obstacleCount === 1 && Math.random() < 0.42;
        state.entities.push({
          category: "SLASHER",
          killerType: kType,
          slasherRef: slasher,
          mesh: slasher.mesh,
          lane,
          targetLane: canShift ? ((lane + (Math.random() < 0.5 ? 1 : 2)) % 3) : lane,
          shifted: false,
          hitRule: isChucky(kType) ? "JUMP" : "DODGE",
          speedBoost: isChucky(kType) ? 8.5 : 4.2,
          soundPlayed: false,
          phase: Math.random() * Math.PI * 2
        });
      } else if (roll < 0.72) {
        // Jumpable Low Hazard (Bear Trap or Fallen Forest Log)
        const hKind = Math.random() < 0.55 ? "BEAR_TRAP" : "FALLEN_LOG";
        const mesh = window.HorrorModels.createHazard(hKind, pbrMats);
        mesh.position.set(lx, 0, zSpawn);
        scene.add(mesh);
        state.entities.push({
          category: "HAZARD",
          hazardKind: hKind,
          mesh,
          lane,
          hitRule: "JUMP",
          speedBoost: 0
        });
      } else if (roll < 0.90) {
        // Slide-Under High Hazard (Swinging Meat Hooks / Saw Barricade)
        const mesh = window.HorrorModels.createHazard("OVERHEAD_HOOKS", pbrMats);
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
        // Full-lane Gothic Stone Crypt / Blocker
        const mesh = window.HorrorModels.createHazard("TOMBSTONE_CRYPT", pbrMats);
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

    // Spawn VHS Tape trail or Battery in the open lane!
    const safeLane = lanes[obstacleCount];
    if (safeLane !== undefined && Math.random() < 0.75) {
      const isBattery = Math.random() < 0.22;
      const count = isBattery ? 1 : 3;
      for (let c = 0; c < count; c++) {
        const pKind = isBattery ? "BATTERY" : "VHS";
        const mesh = window.HorrorModels.createPickup(pKind);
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

  function isChucky(kType) {
    return kType === "CHUCKY";
  }

  // ---- Controls: Temple Run One-Handed Swipes, Double-Tap Strobe & Keyboard ----
  let touchX = 0;
  let touchY = 0;
  let touchHandled = false;
  let lastTapTime = 0;

  function moveLane(delta) {
    if (state.mode !== "PLAYING") return;
    const next = Math.max(0, Math.min(2, state.lane + delta));
    if (next !== state.lane) {
      state.lane = next;
      audio.sfxSwipe();
      vibrate(14, 90);
    } else {
      // Grazing outer guardrail causes a Temple Run stumble — Chaser surges closer!
      onStumble();
    }
  }

  function triggerJump() {
    if (state.mode !== "PLAYING") return;
    if (!state.isJumping) {
      state.isJumping = true;
      state.isSliding = false;
      state.playerVy = 10.8;
      audio.sfxJump();
      vibrate(22, 130);
    }
  }

  function triggerSlide() {
    if (state.mode !== "PLAYING") return;
    state.isSliding = true;
    state.slideTimer = 0.72;
    if (state.isJumping) {
      // Fast slam-down like Temple Run!
      state.playerVy = -18.0;
    }
    audio.sfxSlide();
    vibrate(20, 110);
  }

  function triggerAdrenaline() {
    if (state.mode !== "PLAYING") return;
    if (state.adrenaline >= 100 && state.adrenActiveTimer <= 0) {
      state.adrenaline = 0;
      state.adrenActiveTimer = 5.0;
      state.invulnTimer = 5.0;
      state.chaserDist = 6.5;
      state.lightningFlash = 0.85;
      audio.sfxThunder();
      vibrate(95, 255);
      updateHud();
    }
  }

  function onStumble() {
    if (state.invulnTimer > 0) return;
    state.chaserDist = Math.max(1.25, state.chaserDist - 2.2);
    state.cameraShake = 0.35;
    vibrate(55, 190);
  }

  window.addEventListener("touchstart", (e) => {
    if (e.target.closest("button") || e.target.closest(".level-card")) return;
    const t = e.changedTouches[0];
    touchX = t.clientX;
    touchY = t.clientY;
    touchHandled = false;

    const now = performance.now();
    if (now - lastTapTime < 260 && state.mode === "PLAYING") {
      triggerAdrenaline();
    }
    lastTapTime = now;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (touchHandled || state.mode !== "PLAYING") return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchX;
    const dy = t.clientY - touchY;
    const threshold = 28;
    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      if (Math.abs(dx) > Math.abs(dy)) {
        moveLane(dx > 0 ? 1 : -1);
      } else {
        if (dy < 0) triggerJump();
        else triggerSlide();
      }
      touchHandled = true;
    }
  }, { passive: true });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveLane(-1);
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveLane(1);
    else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") triggerJump();
    else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") triggerSlide();
    else if (e.key === "Shift" || e.key === "e") triggerAdrenaline();
  });

  // ---- Damage, Jumpscare & Level Clear Handling ----
  function triggerBloodFlash() {
    ui.bloodFlash.classList.add("active");
    setTimeout(() => ui.bloodFlash.classList.remove("active"), 360);
  }

  function onPlayerHit(killerType) {
    if (state.invulnTimer > 0 || state.adrenActiveTimer > 0) return;
    state.lives--;
    state.chaserDist = 1.3; // Slasher surges right behind you!
    state.cameraShake = 0.75;
    triggerBloodFlash();
    updateHud();

    if (state.lives <= 0) {
      // Dramatic 3D Slasher Jumpscare Camera Spin before Game Over!
      audio.sfxSlasherHit(true);
      vibrate(380, 255);
      if (killerType) setChaserType(killerType);
      state.mode = "JUMPSCARE";
      state.jumpscareTimer = 1.35;
      ui.chaseWarn.classList.remove("visible");
    } else {
      audio.sfxSlasherHit(false);
      vibrate(180, 240);
      state.invulnTimer = 1.75;
    }
  }

  function finishGameOver() {
    state.mode = "GAME_OVER";
    if (state.score > Save.data.highScore) {
      Save.data.highScore = Math.floor(state.score);
      Save.save();
    }
    const lvl = window.HORROR_LEVELS[state.levelIdx];
    openModal(
      "CLAIMED BY THE DARK",
      "YOU WERE CAUGHT",
      `Slain on ${state.endless ? "Endless Survival" : `Level ${lvl.id}: ${lvl.title}`}\nDistance: ${Math.floor(state.distance)}m  •  Score: ${Math.floor(state.score)}`,
      "RUN AGAIN",
      () => startNewRun(state.levelIdx, state.endless),
      "MAIN MENU",
      () => showMainMenu()
    );
  }

  function onLevelComplete() {
    audio.sfxLevelClear();
    vibrate(110, 200);
    ui.chaseWarn.classList.remove("visible");

    if (state.score > Save.data.highScore) Save.data.highScore = Math.floor(state.score);

    if (state.levelIdx + 1 < window.HORROR_LEVELS.length) {
      Save.data.unlockedLevel = Math.max(Save.data.unlockedLevel, state.levelIdx + 2);
      Save.save();
      state.mode = "LEVEL_CLEAR";
      const nextLvl = window.HORROR_LEVELS[state.levelIdx + 1];
      openModal(
        `LEVEL ${state.levelIdx + 1} SURVIVED`,
        "ESCAPED THE SLASHER!",
        `Next Nightmare: Level ${nextLvl.id} — ${nextLvl.title} (${nextLvl.year})\nScore: ${Math.floor(state.score)}  •  Lives Remaining: ${state.lives}`,
        `ENTER LEVEL ${nextLvl.id}`,
        () => startLevel(state.levelIdx + 1, false),
        "MAIN MENU",
        () => showMainMenu()
      );
    } else {
      Save.data.unlockedLevel = 10;
      Save.save();
      state.mode = "VICTORY";
      openModal(
        "DAWN BREAKS • 1989",
        "THE FINAL GIRL SURVIVED!",
        `You outran Jason, Freddy, Chucky, Michael & Leatherface across all 10 horror levels!\nFinal Score: ${Math.floor(state.score)}`,
        "ENDLESS NIGHTMARE MODE",
        () => startNewRun(9, true),
        "MAIN MENU",
        () => showMainMenu()
      );
    }
  }

  function openModal(tag, title, desc, primaryLabel, onPrimary, secondaryLabel, onSecondary) {
    ui.modalTag.textContent = tag;
    ui.modalTitle.textContent = title;
    ui.modalDesc.textContent = desc;
    ui.modalPrimary.textContent = primaryLabel;
    ui.modalPrimary.onclick = onPrimary;
    ui.modalSecondary.textContent = secondaryLabel;
    ui.modalSecondary.onclick = onSecondary;
    ui.modal.classList.remove("hidden");
  }

  function showMainMenu() {
    state.mode = "MENU";
    clearEntities();
    ui.hud.classList.add("hidden");
    ui.modal.classList.add("hidden");
    ui.chaseWarn.classList.remove("visible");
    ui.menuScreen.classList.remove("hidden");
    renderMenuGrid();
  }

  function renderMenuGrid() {
    ui.bestScoreLabel.textContent = `HIGH SCORE: ${Save.data.highScore}  •  UNLOCKED: ${Save.data.unlockedLevel}/10`;
    ui.levelGrid.innerHTML = "";
    window.HORROR_LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= Save.data.unlockedLevel;
      const card = document.createElement("button");
      card.className = "level-card" + (unlocked ? "" : " locked");
      card.style.setProperty("--accent", lvl.accentHex);
      card.innerHTML = `
        <span class="lvl-num">LVL ${lvl.id} • ${lvl.year}</span>
        <span class="lvl-name">${unlocked ? lvl.title : "🔒 " + lvl.title}</span>
        <span class="lvl-killers">${lvl.killers.join(" • ")}</span>
      `;
      if (unlocked) {
        card.onclick = () => startNewRun(idx, false);
      }
      ui.levelGrid.appendChild(card);
    });
  }

  function updateHud() {
    const lvl = window.HORROR_LEVELS[state.levelIdx];
    ui.hudLevel.textContent = state.endless
      ? `ENDLESS • ${Math.floor(state.distance)}m`
      : `LVL ${lvl.id}/10 • ${lvl.title}`;
    ui.hudScore.textContent = Math.floor(state.score).toLocaleString();
    ui.hudLives.textContent = "♥".repeat(Math.max(0, state.lives)) + "♡".repeat(Math.max(0, 3 - state.lives));

    const prog = state.endless ? 1 : Math.min(1, state.distance / lvl.targetDist);
    ui.hudProgFill.style.width = `${(prog * 100).toFixed(1)}%`;
    ui.hudProgFill.style.background = lvl.accentHex;

    ui.hudAdrenFill.style.width = `${Math.min(100, state.adrenaline).toFixed(0)}%`;
    if (state.adrenaline >= 100) {
      ui.adrenBtn.classList.add("ready");
    } else {
      ui.adrenBtn.classList.remove("ready");
    }
  }

  // ---- UI Button Wiring ----
  document.getElementById("btn-play-story").onclick = () => {
    startNewRun(Save.data.unlockedLevel - 1, false);
  };
  document.getElementById("btn-play-endless").onclick = () => {
    startNewRun(9, true);
  };
  ui.adrenBtn.onclick = () => triggerAdrenaline();
  ui.muteBtn.onclick = () => {
    audio.init();
    const muted = audio.toggleMute();
    ui.muteBtn.textContent = muted ? "🔇" : "🔊";
  };
  ui.pauseBtn.onclick = () => {
    if (state.mode === "PLAYING") {
      state.mode = "PAUSED";
      audio.pause();
      openModal(
        "PAUSED",
        "CATCH YOUR BREATH",
        "They are still out there in the fog...",
        "RESUME RUN",
        () => {
          ui.modal.classList.add("hidden");
          state.mode = "PLAYING";
          audio.resume();
        },
        "QUIT TO MENU",
        () => {
          audio.resume();
          showMainMenu();
        }
      );
    }
  };

  window.onAndroidBack = function () {
    if (state.mode === "PLAYING") {
      ui.pauseBtn.click();
    } else if (state.mode === "PAUSED") {
      ui.modalPrimary.click();
    }
  };
  window.onAppPause = function () {
    audio.pause();
  };
  window.onAppResume = function () {
    if (state.mode === "PLAYING") audio.resume();
  };

  // ---- Character Procedural 3D Animation Helpers ----
  function animateHero(dt, speed) {
    state.runCycle += dt * speed * 0.52;
    const c = state.runCycle;

    // Smooth lateral lane interpolation + realistic Temple Run body lean!
    const targetX = LANES[state.lane];
    const diffX = targetX - state.playerX;
    state.playerX += diffX * Math.min(1, dt * 13.5);
    hero.mesh.position.x = state.playerX;
    hero.mesh.position.y = state.playerY;
    hero.mesh.rotation.z = -diffX * 0.16;
    hero.mesh.rotation.y = Math.PI - diffX * 0.12; // Heroine faces -Z (running forward into screen!)
    // Wait: let's check coordinate orientation!
    // In our model builder: flashlight was placed at z = -0.05 with beamCone at -Z.
    // Let's keep hero.mesh.rotation.y = -diffX * 0.14 so -Z is forward into the road!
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
      hero.leftLeg.hipJoint.rotation.x = 0.65;
      hero.leftLeg.knee.rotation.x = -0.95;
      hero.rightLeg.hipJoint.rotation.x = -0.35;
      hero.rightLeg.knee.rotation.x = -0.65;
      hero.leftArm.shoulder.rotation.x = -0.8;
      hero.rightArm.shoulder.rotation.x = 0.55;
      hero.rightArm.elbow.rotation.x = 0.45;
    } else {
      // Full athletic terror sprint!
      const stride = Math.sin(c);
      const bounce = Math.abs(Math.cos(c)) * 0.085;
      hero.hips.position.y = 0.95 + bounce;
      hero.torso.rotation.x = 0.20 + Math.sin(c * 2) * 0.04;
      hero.torso.rotation.y = -stride * 0.14;

      hero.leftLeg.hipJoint.rotation.x = stride * 0.92;
      hero.leftLeg.knee.rotation.x = -Math.max(0, -stride) * 1.35 - 0.15;
      hero.rightLeg.hipJoint.rotation.x = -stride * 0.92;
      hero.rightLeg.knee.rotation.x = -Math.max(0, stride) * 1.35 - 0.15;

      // Left arm pumps; right arm aims the 80s flashlight ahead with subtle bob!
      hero.leftArm.shoulder.rotation.x = -stride * 0.85;
      hero.leftArm.elbow.rotation.x = 0.65;
      hero.rightArm.shoulder.rotation.x = 0.52 + Math.sin(c * 2) * 0.08;
      hero.rightArm.elbow.rotation.x = 0.52;

      // Bouncing 80s feathered hair + occasional terrified glance over shoulder when chaser is close!
      hero.hairGroup.rotation.x = 0.15 + Math.sin(c * 2) * 0.12;
      hero.headGroup.rotation.y = state.chaserDist < 2.2 ? Math.sin(c * 0.35) * 0.42 : 0;
    }

    // Invulnerability / Adrenaline shimmer
    hero.mesh.visible = !(state.invulnTimer > 0 && state.adrenActiveTimer <= 0 && Math.floor(state.invulnTimer * 16) % 2 === 0);

    // Aim real 3D SpotLight from her flashlight down the wet road
    const fx = state.playerX + 0.22;
    const fy = state.playerY + (state.isSliding ? 0.65 : 1.32);
    flashSpot.position.set(fx, fy, -0.25);
    flashSpot.target.position.set(state.playerX * 0.65, 0.2, -22);
    flashSpot.intensity = state.adrenActiveTimer > 0 ? 11.5 : 5.4;
    flashSpot.color.setHex(state.adrenActiveTimer > 0 ? 0xbae6fd : 0xfff3d1);
    heroRim.position.set(state.playerX, state.playerY + 1.6, 1.4);
  }

  function animateSlasher(s, t, lunging = false) {
    const stride = Math.sin(t);
    s.hips.position.y = (0.95 + Math.abs(Math.cos(t)) * 0.06) * s.scale;
    s.leftLeg.rotation.x = stride * 0.78;
    s.rightLeg.rotation.x = -stride * 0.78;
    s.leftArm.rotation.x = -stride * 0.55;
    if (lunging) {
      // Raise machete / chainsaw / razor glove and slash downward!
      s.rightArm.rotation.x = -1.35 + Math.sin(t * 1.7) * 0.85;
    } else {
      s.rightArm.rotation.x = -0.65 + Math.sin(t) * 0.35;
    }
  }

  // ---- Main 60-120fps Render & Physics Loop ----
  let lastTime = performance.now();

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const lvl = window.HORROR_LEVELS[state.levelIdx];

    if (state.mode === "MENU") {
      // Atmospheric live 3D background preview behind menu
      const idleSpeed = 7.5;
      scrollWorld(dt, idleSpeed);
      animateHero(dt, idleSpeed * 0.6);
      chaser.mesh.visible = false;
      camera.position.set(Math.sin(now * 0.0005) * 0.9, 3.2, 5.2);
      camera.lookAt(0, 1.3, -12);
      renderer.render(scene, camera);
      return;
    }

    if (state.mode === "JUMPSCARE") {
      // Terrifying close-up 3D Slasher Jumpscare when lives hit 0!
      state.jumpscareTimer -= dt;
      chaser.mesh.visible = true;
      chaser.mesh.position.set(state.playerX, 0, -1.35);
      chaser.mesh.rotation.y = 0; // Face directly into camera!
      animateSlasher(chaser, now * 0.022, true);

      const shake = (Math.random() - 0.5) * 0.16;
      camera.position.set(
        state.playerX + shake,
        1.45 * chaser.scale + shake,
        0.55
      );
      camera.lookAt(state.playerX, 1.48 * chaser.scale, -1.35);
      flashSpot.position.set(state.playerX, 1.6, 0.8);
      flashSpot.target.position.set(state.playerX, 1.45 * chaser.scale, -1.35);
      flashSpot.intensity = 9.0;

      renderer.render(scene, camera);
      if (state.jumpscareTimer <= 0) {
        finishGameOver();
      }
      return;
    }

    if (state.mode !== "PLAYING") {
      renderer.render(scene, camera);
      return;
    }

    // ---- Active Gameplay Update ----
    const speedBonus = state.endless
      ? Math.min(18, state.distance * 0.012)
      : (state.distance / lvl.targetDist) * 4.5;
    const adrenBoost = state.adrenActiveTimer > 0 ? 9.5 : 0;
    const speed = lvl.baseSpeed + speedBonus + adrenBoost;

    state.distance += speed * dt * 0.42;
    state.score += speed * dt * (state.adrenActiveTimer > 0 ? 3.2 : 1.5);

    if (state.invulnTimer > 0) state.invulnTimer -= dt;
    if (state.adrenActiveTimer > 0) state.adrenActiveTimer -= dt;
    if (state.cameraShake > 0) state.cameraShake = Math.max(0, state.cameraShake - dt * 1.8);

    // Jump & Gravity Physics
    if (state.isJumping || state.playerY > 0) {
      state.playerY += state.playerVy * dt;
      state.playerVy -= 28.5 * dt;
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

    // Temple Run Chaser Slasher Distance & Warning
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
    if (state.chaserDist < 2.25) {
      ui.chaseWarn.classList.add("visible");
    } else {
      ui.chaseWarn.classList.remove("visible");
    }

    // Scroll 3D Road, Streetlamps & Weather
    scrollWorld(dt, speed);
    animateHero(dt, speed);

    // Lightning Storms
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
      moonLight.intensity = 1.45 + state.lightningFlash * 5.5;
    } else {
      moonLight.intensity = 1.45;
    }

    // Spawn Incoming Slashers & Obstacles
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnWave(lvl);
      const baseGap = Math.max(0.56, 1.18 - state.levelIdx * 0.048);
      state.spawnTimer = baseGap + Math.random() * 0.42;
    }

    // Update Entities & Check 3D Collisions
    let minKillerZ = 99;
    for (let i = state.entities.length - 1; i >= 0; i--) {
      const e = state.entities[i];
      e.mesh.position.z += (speed + (e.speedBoost || 0)) * dt;

      if (e.category === "PICKUP") {
        e.mesh.rotation.y += dt * 3.2;
        if (Math.abs(e.mesh.position.z) < 1.1 && Math.abs(e.mesh.position.x - state.playerX) < 0.95) {
          audio.sfxPickup();
          vibrate(15, 100);
          if (e.pickupKind === "VHS") {
            state.score += 75;
            state.vhsCount++;
            state.adrenaline = Math.min(100, state.adrenaline + 8);
          } else {
            state.adrenaline = Math.min(100, state.adrenaline + 38);
          }
          scene.remove(e.mesh);
          state.entities.splice(i, 1);
          continue;
        }
      } else {
        if (e.category === "SLASHER") {
          e.phase += dt * 11;
          const distZ = Math.abs(e.mesh.position.z);
          if (distZ < minKillerZ) minKillerZ = distZ;

          // Lateral lane-stalk ambush when 26m away!
          if (!e.shifted && e.targetLane !== e.lane && e.mesh.position.z > -28) {
            e.shifted = true;
            e.lane = e.targetLane;
          }
          const targetLX = LANES[e.lane];
          e.mesh.position.x += (targetLX - e.mesh.position.x) * Math.min(1, dt * 6.5);

          // Signature Slasher Audio Cue when closing within 18m!
          if (!e.soundPlayed && e.mesh.position.z > -19) {
            e.soundPlayed = true;
            if (e.killerType === "LEATHERFACE") audio.sfxChainsaw();
            else if (e.killerType === "FREDDY" || e.killerType === "JASON") audio.sfxBladeScrape();
          }

          animateSlasher(e.slasherRef, e.phase, e.mesh.position.z > -12);
        }

        // Precise 3D Bounding Collision Check around Z = 0
        if (e.mesh.position.z > -0.78 && e.mesh.position.z < 0.72) {
          const lateralDist = Math.abs(e.mesh.position.x - state.playerX);
          if (lateralDist < 0.82) {
            let avoided = false;
            if (e.hitRule === "JUMP" && state.playerY > 0.82) avoided = true;
            if (e.hitRule === "SLIDE" && state.isSliding && state.playerY < 0.35) avoided = true;

            if (avoided) {
              // Reward stylish jump/slide dodge with Adrenaline + Score!
              if (!e.dodgedScored) {
                e.dodgedScored = true;
                state.adrenaline = Math.min(100, state.adrenaline + 14);
                state.score += 50;
              }
            } else if (!e.hasHit) {
              e.hasHit = true;
              onPlayerHit(e.killerType || lvl.killers[0]);
            }
          } else if (lateralDist < 2.4 && !e.nearMissScored && e.category === "SLASHER") {
            // Near-miss adrenaline boost!
            e.nearMissScored = true;
            state.adrenaline = Math.min(100, state.adrenaline + 7);
          }
        }
      }

      if (e.mesh.position.z > 9) {
        scene.remove(e.mesh);
        state.entities.splice(i, 1);
      }
    }

    // Dynamic Audio Dread based on level, speed, and slasher proximity
    const prox = minKillerZ < 24 ? (1 - minKillerZ / 24) : 0;
    const chaseProx = state.chaserDist < 2.5 ? 0.35 : 0;
    audio.tension = Math.min(1, (state.levelIdx / 9) * 0.45 + prox * 0.4 + chaseProx);

    // Temple Run Dynamic Behind-the-Back 3D Chase Camera
    const camTargetX = state.playerX * 0.72;
    const camTargetY = 2.95 + state.playerY * 0.38 - (state.isSliding ? 0.45 : 0);
    const camTargetZ = state.adrenActiveTimer > 0 ? 5.75 : 4.85;
    camera.position.x += (camTargetX - camera.position.x) * Math.min(1, dt * 8.5);
    camera.position.y += (camTargetY - camera.position.y) * Math.min(1, dt * 8.5);
    camera.position.z += (camTargetZ - camera.position.z) * Math.min(1, dt * 6.0);

    if (state.cameraShake > 0) {
      camera.position.x += (Math.random() - 0.5) * state.cameraShake;
      camera.position.y += (Math.random() - 0.5) * state.cameraShake;
    }
    camera.lookAt(state.playerX * 0.45, 1.25 + state.playerY * 0.2, -11);

    updateHud();

    // Check Story Level Completion
    if (!state.endless && state.distance >= lvl.targetDist && state.mode === "PLAYING") {
      onLevelComplete();
    }

    renderer.render(scene, camera);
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
  });

  // Boot into Level 1 atmospheric 3D backdrop behind Title Screen
  applyLevelTheme(window.HORROR_LEVELS[0]);
  renderMenuGrid();
  requestAnimationFrame(tick);
})();
