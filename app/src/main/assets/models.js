// Final Girl 3D v3.0 — High-Detail PBR Character, Slasher, Set-Piece & Unique Level Mechanic Builders
import * as THREE from "three";

function capsuleGeo(r, len, cs = 7, rs = 14) {
  return THREE.CapsuleGeometry
    ? new THREE.CapsuleGeometry(r, len, cs, rs)
    : new THREE.CylinderGeometry(r, r * 0.9, len + r * 2, rs);
}

function makeCanvasTex(w, h, drawFn, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const CustomTextures = {
  cache: {},
  getFreddySweater() {
    if (this.cache.freddy) return this.cache.freddy;
    this.cache.freddy = makeCanvasTex(256, 256, (ctx, w, h) => {
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#7a1118" : "#183322";
        ctx.fillRect(0, (i * h) / 8, w, h / 8);
      }
      for (let i = 0; i < 1100; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(0,0,0,0.3)" : "rgba(255,210,190,0.07)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 2);
      }
    });
    return this.cache.freddy;
  },
  getChuckyStripes() {
    if (this.cache.chucky) return this.cache.chucky;
    this.cache.chucky = makeCanvasTex(256, 256, (ctx, w, h) => {
      const cols = ["#dc2626", "#2563eb", "#16a34a", "#eab308", "#ef4444", "#f8fafc"];
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect(0, (i * h) / 12, w, h / 12);
      }
    });
    return this.cache.chucky;
  },
  getToyCrateTex() {
    if (this.cache.toyCrate) return this.cache.toyCrate;
    this.cache.toyCrate = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 18;
      ctx.strokeRect(9, 9, w - 18, h - 18);
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(24, 92, w - 48, 72);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("GOOD GUYS", w / 2, 140);
    });
    return this.cache.toyCrate;
  },
  getHockeyMask() {
    if (this.cache.jasonMask) return this.cache.jasonMask;
    this.cache.jasonMask = makeCanvasTex(256, 256, (ctx, w, h) => {
      const grd = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.55);
      grd.addColorStop(0, "#e7e1d2");
      grd.addColorStop(1, "#8d8677");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "#b91c1c";
      const tri = (pts) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
        ctx.lineTo(pts[1][0] * w, pts[1][1] * h);
        ctx.lineTo(pts[2][0] * w, pts[2][1] * h);
        ctx.closePath();
        ctx.fill();
      };
      tri([[0.44, 0.24], [0.56, 0.24], [0.50, 0.36]]);
      tri([[0.25, 0.52], [0.37, 0.57], [0.27, 0.62]]);
      tri([[0.75, 0.52], [0.63, 0.57], [0.73, 0.62]]);

      ctx.fillStyle = "#040406";
      ctx.beginPath(); ctx.ellipse(w * 0.36, h * 0.44, 19, 13, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(w * 0.64, h * 0.44, 19, 13, -0.1, 0, Math.PI * 2); ctx.fill();

      [[0.5, 0.16], [0.43, 0.19], [0.57, 0.19], [0.45, 0.66], [0.55, 0.66], [0.42, 0.74], [0.5, 0.75], [0.58, 0.74]].forEach(([hx, hy]) => {
        ctx.beginPath(); ctx.arc(w * hx, h * hy, 4.2, 0, Math.PI * 2); ctx.fill();
      });

      ctx.fillStyle = "rgba(145, 10, 20, 0.68)";
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        ctx.arc(w * (0.2 + Math.random() * 0.6), h * (0.2 + Math.random() * 0.65), 2 + Math.random() * 7, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    return this.cache.jasonMask;
  },
  getBloodyApron() {
    if (this.cache.apron) return this.cache.apron;
    this.cache.apron = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#bdb097";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(135,10,18,0.58)" : "rgba(50,38,26,0.36)";
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 26, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    return this.cache.apron;
  },
  getLeatherJacket() {
    if (this.cache.jacket) return this.cache.jacket;
    this.cache.jacket = makeCanvasTex(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#a81428");
      g.addColorStop(0.5, "#7c0e1d");
      g.addColorStop(1, "#4c0711");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,180,190,0.16)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.28, 0); ctx.lineTo(w * 0.32, h);
      ctx.moveTo(w * 0.72, 0); ctx.lineTo(w * 0.68, h);
      ctx.stroke();
    });
    return this.cache.jacket;
  },
  getDenim() {
    if (this.cache.denim) return this.cache.denim;
    this.cache.denim = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#24406b";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.13)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 5);
      }
    });
    return this.cache.denim;
  },
  getMistSprite() {
    if (this.cache.mist) return this.cache.mist;
    this.cache.mist = makeCanvasTex(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(235,245,255,0.42)");
      g.addColorStop(0.5, "rgba(195,215,240,0.16)");
      g.addColorStop(1, "rgba(180,200,225,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    return this.cache.mist;
  },
  getTurnArrowSign(dir) {
    const key = "arrow_" + dir;
    if (this.cache[key]) return this.cache[key];
    this.cache[key] = makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = "#081410";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 10;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = "#4ade80";
      ctx.font = "900 54px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(dir < 0 ? "<<< TURN" : "TURN >>>", w / 2, 82);
    });
    return this.cache[key];
  }
};

// ==================== 1. THE FINAL GIRL (Sculpted 3D Heroine) ====================
export function createFinalGirl() {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b698, roughness: 0.52 });
  const jacketMat = new THREE.MeshStandardMaterial({
    map: CustomTextures.getLeatherJacket(),
    roughness: 0.28,
    metalness: 0.14
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe5e5e0, roughness: 0.78 });
  const jeansMat = new THREE.MeshStandardMaterial({
    map: CustomTextures.getDenim(),
    roughness: 0.78
  });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.3 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x452415, roughness: 0.40, metalness: 0.06 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.94 });

  const hips = new THREE.Group();
  hips.position.y = 0.96;
  root.add(hips);

  const pelvis = new THREE.Mesh(capsuleGeo(0.155, 0.10, 7, 14), jeansMat);
  pelvis.rotation.z = Math.PI / 2;
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Leather belt + silver buckle on back/front
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.165, 0.055, 16), beltMat);
  belt.position.y = 0.08;
  hips.add(belt);

  const torso = new THREE.Group();
  torso.position.y = 0.12;
  hips.add(torso);

  const chest = new THREE.Mesh(capsuleGeo(0.172, 0.30, 8, 16), jacketMat);
  chest.position.y = 0.24;
  chest.scale.set(1.08, 1, 0.78);
  chest.castShadow = true;
  torso.add(chest);

  // Swinging lower biker jacket tail flap visible from behind!
  const jacketTail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.045), jacketMat);
  jacketTail.position.set(0, 0.05, 0.14);
  jacketTail.rotation.x = 0.22;
  torso.add(jacketTail);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.148, 0.12, 14, 1, true), jacketMat);
  collar.position.set(0, 0.45, 0);
  torso.add(collar);

  const tee = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.265), shirtMat);
  tee.position.set(0, 0.23, -0.02);
  torso.add(tee);

  // Head & Layered Flowing 1980s Feathered Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0);
  torso.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 12), skinMat);
  neck.position.y = -0.03;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.136, 18, 16), skinMat);
  head.position.y = 0.09;
  head.scale.set(0.92, 1.05, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  const hairGroup = new THREE.Group();
  hairGroup.position.y = 0.10;
  headGroup.add(hairGroup);

  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.152, 18, 14), hairMat);
  hairCrown.position.set(0, 0.03, 0.02);
  hairCrown.scale.set(1.08, 1.04, 1.14);
  hairCrown.castShadow = true;
  hairGroup.add(hairCrown);

  const hairLocks = [];
  for (let i = -3; i <= 3; i++) {
    const lock = new THREE.Mesh(capsuleGeo(0.042, 0.21, 5, 10), hairMat);
    lock.position.set(i * 0.038, -0.10, 0.105 + Math.abs(i) * 0.008);
    lock.rotation.x = 0.42;
    lock.rotation.z = -i * 0.09;
    lock.castShadow = true;
    hairGroup.add(lock);
    hairLocks.push(lock);
  }

  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.225, 0.40, 0);
    const upper = new THREE.Mesh(capsuleGeo(0.055, 0.22, 6, 12), jacketMat);
    upper.position.y = -0.13;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.26;
    shoulder.add(elbow);

    const lower = new THREE.Mesh(capsuleGeo(0.047, 0.20, 6, 12), jacketMat);
    lower.position.y = -0.11;
    lower.castShadow = true;
    elbow.add(lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), skinMat);
    hand.position.y = -0.23;
    elbow.add(hand);

    torso.add(shoulder);
    return { shoulder, elbow, hand };
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Chrome 1980s Flashlight + Dual Volumetric HDR Beam Cones
  const flashlight = new THREE.Group();
  flashlight.position.set(0, -0.23, -0.05);
  flashlight.rotation.x = -1.12;
  rightArm.elbow.add(flashlight);

  const flBody = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.23, 14), chromeMat);
  flBody.rotation.x = Math.PI / 2;
  flashlight.add(flBody);

  const flLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.034, 14),
    new THREE.MeshBasicMaterial({ color: 0xfffbeb })
  );
  flLens.position.z = -0.118;
  flLens.rotation.y = Math.PI;
  flashlight.add(flLens);

  const coneGeo = new THREE.ConeGeometry(1.75, 10.5, 24, 1, true);
  coneGeo.translate(0, -5.25, 0);
  coneGeo.rotateX(Math.PI / 2);
  const beamCone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({
      color: 0xfff1c2,
      transparent: true,
      opacity: 0.07,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  beamCone.position.z = -0.12;
  flashlight.add(beamCone);

  function makeLeg(side) {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.106, -0.04, 0);

    const thigh = new THREE.Mesh(capsuleGeo(0.078, 0.34, 6, 12), jeansMat);
    thigh.position.y = -0.20;
    thigh.castShadow = true;
    hipJoint.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.40;
    hipJoint.add(knee);

    const shin = new THREE.Mesh(capsuleGeo(0.063, 0.34, 6, 12), jeansMat);
    shin.position.y = -0.20;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Group();
    shoe.position.set(0, -0.42, -0.04);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.095, 0.25), shoeMat);
    sole.castShadow = true;
    shoe.add(sole);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.026, 0.19), stripeMat);
    stripe.position.y = -0.01;
    shoe.add(stripe);
    knee.add(shoe);

    hips.add(hipJoint);
    return { hipJoint, knee, shoe };
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return {
    mesh: root,
    hips,
    torso,
    jacketTail,
    headGroup,
    hairGroup,
    hairLocks,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    flashlight,
    beamCone
  };
}

// ==================== 2. THE 5 ICONIC 1980s SLASHERS (With HDR Eyes & Weapon Slash Trails) ====================
export function createSlasher(type) {
  const root = new THREE.Group();
  const isChucky = type === "CHUCKY";
  const scale = isChucky ? 0.60 : (type === "JASON" || type === "LEATHERFACE" ? 1.18 : 1.10);

  const hips = new THREE.Group();
  hips.position.y = 0.96 * scale;
  root.add(hips);

  let coatMat, shirtMat, pantsMat, headMat;
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.65 });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.12,
    metalness: 0.96,
    emissive: 0x334155,
    emissiveIntensity: 0.35
  });
  const bloodSteelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.90,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.55
  });

  if (type === "JASON") {
    coatMat = new THREE.MeshStandardMaterial({ color: 0x263127, roughness: 0.84 });
    shirtMat = new THREE.MeshStandardMaterial({ color: 0x141819, roughness: 0.9 });
    pantsMat = new THREE.MeshStandardMaterial({ color: 0x1c232b, roughness: 0.86 });
    headMat = new THREE.MeshStandardMaterial({ color: 0x3f3a34, roughness: 0.85 });
  } else if (type === "FREDDY") {
    coatMat = new THREE.MeshStandardMaterial({ map: CustomTextures.getFreddySweater(), roughness: 0.82 });
    shirtMat = coatMat;
    pantsMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
    headMat = new THREE.MeshStandardMaterial({ color: 0x8f493a, roughness: 0.68 });
  } else if (type === "CHUCKY") {
    coatMat = new THREE.MeshStandardMaterial({ map: CustomTextures.getChuckyStripes(), roughness: 0.72 });
    shirtMat = new THREE.MeshStandardMaterial({ map: CustomTextures.getDenim(), roughness: 0.78 });
    pantsMat = shirtMat;
    headMat = new THREE.MeshStandardMaterial({ color: 0xebb898, roughness: 0.38 });
  } else if (type === "MICHAEL") {
    coatMat = new THREE.MeshStandardMaterial({ color: 0x18263b, roughness: 0.82 });
    shirtMat = coatMat;
    pantsMat = coatMat;
    headMat = new THREE.MeshStandardMaterial({ color: 0xe5e3dc, roughness: 0.50 });
  } else {
    coatMat = new THREE.MeshStandardMaterial({ map: CustomTextures.getBloodyApron(), roughness: 0.74 });
    shirtMat = new THREE.MeshStandardMaterial({ color: 0x6e6658, roughness: 0.86 });
    pantsMat = new THREE.MeshStandardMaterial({ color: 0x24211e, roughness: 0.88 });
    headMat = new THREE.MeshStandardMaterial({ color: 0xa17d62, roughness: 0.76 });
  }

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scale);
  hips.add(bodyGroup);

  const torsoWidth = (type === "JASON" || type === "LEATHERFACE") ? 1.26 : 1.06;
  const torso = new THREE.Mesh(capsuleGeo(0.20, 0.34, 8, 14), coatMat);
  torso.position.y = 0.28;
  torso.scale.set(torsoWidth, 1, 0.86);
  torso.castShadow = true;
  bodyGroup.add(torso);

  if (type === "CHUCKY") {
    const bib = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.32, 0.34), shirtMat);
    bib.position.set(0, 0.22, 0);
    bodyGroup.add(bib);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.66, 0);
  bodyGroup.add(headGroup);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.156, 18, 16), headMat);
  skull.scale.set(0.95, 1.08, 0.98);
  skull.castShadow = true;
  headGroup.add(skull);

  // HDR Blooming Slasher Eyes
  const eyeColor = type === "CHUCKY" ? 0x38bdf8 : 0xff2a2a;
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });
  [-0.052, 0.052].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eye.position.set(ex, 0.02, 0.142);
    headGroup.add(eye);
  });

  if (type === "JASON") {
    const maskGeo = new THREE.SphereGeometry(0.165, 18, 16, 0, Math.PI, 0.18, Math.PI * 0.68);
    const mask = new THREE.Mesh(
      maskGeo,
      new THREE.MeshStandardMaterial({ map: CustomTextures.getHockeyMask(), roughness: 0.38 })
    );
    headGroup.add(mask);
  } else if (type === "FREDDY") {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x261710, roughness: 0.86 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.022, 20), hatMat);
    brim.position.y = 0.10;
    brim.rotation.x = 0.12;
    headGroup.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.158, 0.15, 18), hatMat);
    crown.position.y = 0.17;
    headGroup.add(crown);
  } else if (type === "CHUCKY") {
    const cHairMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.50 });
    for (let i = 0; i < 10; i++) {
      const tuft = new THREE.Mesh(capsuleGeo(0.055, 0.15, 4, 8), cHairMat);
      const ang = (i / 10) * Math.PI * 1.4 - Math.PI * 0.7;
      tuft.position.set(Math.sin(ang) * 0.13, 0.05, -Math.cos(ang) * 0.10);
      tuft.rotation.z = -Math.sin(ang) * 0.65;
      headGroup.add(tuft);
    }
  } else if (type === "MICHAEL" || type === "LEATHERFACE") {
    const mHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.163, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x241811, roughness: 0.92 })
    );
    mHair.position.set(0, 0.038, -0.025);
    headGroup.add(mHair);
  }

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.25 * torsoWidth, 0.44, 0);
  const lLimb = new THREE.Mesh(capsuleGeo(0.064, 0.36, 5, 10), shirtMat);
  lLimb.position.y = -0.20;
  lLimb.castShadow = true;
  leftArm.add(lLimb);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.25 * torsoWidth, 0.44, 0);
  const rLimb = new THREE.Mesh(capsuleGeo(0.064, 0.36, 5, 10), shirtMat);
  rLimb.position.y = -0.20;
  rLimb.castShadow = true;
  rightArm.add(rLimb);
  bodyGroup.add(rightArm);

  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.40, 0.08);
  rightArm.add(weaponGroup);

  if (type === "JASON") {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.17, 8), bootMat);
    handle.rotation.x = Math.PI / 2;
    weaponGroup.add(handle);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.085, 0.76), bloodSteelMat);
    blade.position.z = 0.44;
    weaponGroup.add(blade);
  } else if (type === "FREDDY") {
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), new THREE.MeshStandardMaterial({ color: 0x452615 }));
    weaponGroup.add(glove);
    for (let b = -1.5; b <= 1.5; b += 1) {
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.026, 0.36), steelMat);
      claw.position.set(b * 0.024, 0.01, 0.20);
      claw.rotation.x = 0.14;
      weaponGroup.add(claw);
    }
  } else if (type === "CHUCKY" || type === "MICHAEL") {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.14), bootMat);
    weaponGroup.add(handle);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.10, 0.44), steelMat);
    blade.position.z = 0.27;
    weaponGroup.add(blade);
  } else if (type === "LEATHERFACE") {
    const motor = new THREE.Mesh(
      new THREE.BoxGeometry(0.21, 0.21, 0.30),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4, metalness: 0.35 })
    );
    motor.position.z = 0.10;
    weaponGroup.add(motor);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.13, 0.82), bloodSteelMat);
    bar.position.z = 0.62;
    weaponGroup.add(bar);
  }

  // Glowing HDR Weapon Motion-Arc Trail
  const arcGeo = new THREE.TorusGeometry(0.52, 0.018, 6, 18, Math.PI * 0.65);
  const arcMat = new THREE.MeshBasicMaterial({
    color: type === "CHUCKY" ? 0xc084fc : 0xff3b30,
    transparent: true,
    opacity: 0.65
  });
  const slashArc = new THREE.Mesh(arcGeo, arcMat);
  slashArc.rotation.y = Math.PI / 2;
  slashArc.position.set(0, 0, 0.38);
  weaponGroup.add(slashArc);

  function makeKillerLeg(side) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.12, 0, 0);
    const limb = new THREE.Mesh(capsuleGeo(0.08, 0.64, 5, 10), pantsMat);
    limb.position.y = -0.38;
    limb.castShadow = true;
    leg.add(limb);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.12, 0.27), bootMat);
    boot.position.set(0, -0.80, 0.04);
    boot.castShadow = true;
    leg.add(boot);
    bodyGroup.add(leg);
    return leg;
  }

  const leftLeg = makeKillerLeg(-1);
  const rightLeg = makeKillerLeg(1);

  return {
    mesh: root,
    type,
    scale,
    hips,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weaponGroup,
    slashArc
  };
}

// ==================== 3. UNIQUE PER-LEVEL 3D SET-PIECES & HAZARDS ====================
export function createHazard(kind, mats) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.20, metalness: 0.92 });
  const rust = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.80, metalness: 0.42 });
  const warnGlow = new THREE.MeshBasicMaterial({ color: 0xff3b30 });

  if (kind === "BEAR_TRAP") {
    // Animated Snapping Bear Trap (jaws close violently when player gets near!)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 14), warnGlow);
    base.position.y = 0.05;
    g.add(base);

    const jawL = new THREE.Group();
    const jawR = new THREE.Group();
    [jawL, jawR].forEach((jaw, idx) => {
      const sign = idx === 0 ? -1 : 1;
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 8, 16, Math.PI), steel);
      arc.rotation.x = Math.PI / 2;
      arc.rotation.z = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
      jaw.add(arc);
      for (let t = 0; t < 6; t++) {
        const ang = (t / 5) * Math.PI - Math.PI / 2;
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.24, 6), steel);
        tooth.position.set(sign * Math.cos(ang) * 0.54, 0.14, Math.sin(ang) * 0.54);
        jaw.add(tooth);
      }
      jaw.position.y = 0.09;
      g.add(jaw);
    });
    g.userData.jawL = jawL;
    g.userData.jawR = jawR;
  } else if (kind === "FALLEN_LOG") {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 2.1, 16), mats.bark);
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.38;
    log.castShadow = true;
    log.receiveShadow = true;
    g.add(log);
  } else if (kind === "TOY_CRATE") {
    // Level 3: Shaking Good Guys Ambush Toy Box!
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 1.32, 1.32),
      new THREE.MeshStandardMaterial({ map: CustomTextures.getToyCrateTex(), roughness: 0.45 })
    );
    box.position.y = 0.66;
    box.castShadow = true;
    g.add(box);
    g.userData.box = box;
  } else if (kind === "OVERHEAD_HOOKS") {
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.18), mats.wood);
    postL.position.set(-0.98, 1.375, 0);
    postL.castShadow = true;
    const postR = postL.clone();
    postR.position.x = 0.98;
    g.add(postL, postR);

    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.36, 0.32), mats.wood);
    beam.position.y = 2.38;
    beam.castShadow = true;
    g.add(beam);

    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.90, 0.14), rust);
    plate.position.y = 1.70;
    g.add(plate);

    for (let x = -0.65; x <= 0.65; x += 0.325) {
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.035, 16), steel);
      blade.rotation.z = Math.PI / 2;
      blade.position.set(x, 1.24, 0);
      g.add(blade);
    }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), warnGlow);
    beacon.position.set(0, 2.64, 0.14);
    g.add(beacon);
  } else if (kind === "PENDULUM_SAW") {
    // Level 5 & 10: Full-Road Overhead Gantry with Giant Swinging Bloody Saw Pendulum!
    [-3.6, 3.6].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.6, 0.32), rust);
      col.position.set(px, 2.3, 0);
      col.castShadow = true;
      g.add(col);
    });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.34, 0.34), rust);
    topBar.position.y = 4.55;
    g.add(topBar);

    const pivot = new THREE.Group();
    pivot.position.set(0, 4.45, 0);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.0, 10), steel);
    rod.position.y = -1.5;
    pivot.add(rod);

    const saw = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 24), steel);
    saw.rotation.x = Math.PI / 2;
    saw.position.y = -3.05;
    pivot.add(saw);

    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), warnGlow);
    hub.position.y = -3.05;
    pivot.add(hub);

    g.add(pivot);
    g.userData.pivot = pivot;
  } else if (kind === "ABYSS_GAP") {
    // Level 6 & 10: Collapsed Pier / Open Cemetery Abyss Chasm (Jump over!)
    const pit = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.9),
      new THREE.MeshBasicMaterial({ color: 0x010308 })
    );
    pit.rotation.x = -Math.PI / 2;
    pit.position.y = 0.025;
    g.add(pit);

    // Glowing eerie water/grave rim + wooden jump ramp lip on front edge (+Z)
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.24, 0.42), mats.wood);
    ramp.position.set(0, 0.11, 1.48);
    ramp.rotation.x = 0.28;
    g.add(ramp);

    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 2.5),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.24 })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.04;
    g.add(glow);
  } else if (kind === "POSSESSED_CAR") {
    // Level 8: Demon-Possessed 1980s Muscle Car with HDR Blazing Headlights!
    const carMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.22, metalness: 0.65 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.1, metalness: 0.9 });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.68, 3.6), carMat);
    chassis.position.y = 0.56;
    chassis.castShadow = true;
    g.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.56, 1.75), glassMat);
    cabin.position.set(0, 1.12, -0.15);
    g.add(cabin);

    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    [-0.56, 0.56].forEach((hx) => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), headlightMat);
      lamp.position.set(hx, 0.62, 1.82);
      g.add(lamp);
    });
  } else if (kind === "STEAM_GEYSER") {
    // Level 9: Molten Boiler Floor Grate Erupting Vertical Steam Jet!
    const grate = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.08, 1.75),
      new THREE.MeshBasicMaterial({ color: 0xff5500 })
    );
    grate.position.y = 0.04;
    g.add(grate);

    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.35, 3.8, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    column.position.y = 1.9;
    g.add(column);
    g.userData.column = column;
  } else if (kind === "CROSSROADS_GATE") {
    // Level 7 & 10: Temple-Run 90° Crossroads Iron Gate Blocking Straight Ahead!
    const dir = Math.random() < 0.5 ? -1 : 1; // -1 = Swipe Left, +1 = Swipe Right
    g.userData.turnDir = dir;

    const wall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.2, 0.55), mats.stone);
    wall.position.y = 2.1;
    wall.castShadow = true;
    g.add(wall);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 1.8),
      new THREE.MeshBasicMaterial({ map: CustomTextures.getTurnArrowSign(dir) })
    );
    sign.position.set(0, 2.5, 0.32);
    g.add(sign);
  } else {
    // TOMBSTONE_CRYPT
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.35, 0.75), mats.stone);
    base.position.y = 1.175;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.22), mats.stone);
    crossV.position.y = 2.7;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.22), mats.stone);
    crossH.position.y = 2.82;
    g.add(crossV, crossH);
  }

  return g;
}

export function createPickup(kind) {
  const g = new THREE.Group();
  if (kind === "VHS") {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.36, 0.11),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.6 })
    );
    const label = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.20, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xfb7185 })
    );
    g.add(body, label);
  } else if (kind === "PUMPKIN") {
    // Level 4 Glowing Jack-o'-Lantern Battery Pickup!
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xff8800 })
    );
    p.scale.set(1.1, 0.88, 1.1);
    g.add(p);
  } else {
    const cell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.50, 16),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    g.add(cell);
  }
  return g;
}

// ==================== 4. SCULPTED ROADSIDE ARCHITECTURE & HDR NEON/LANTERNS ====================
export function populateSideScenery(group, theme, mats, lampHex) {
  while (group.children.length) group.remove(group.children[0]);

  const darkFoliage = new THREE.MeshStandardMaterial({ color: 0x0b1d15, roughness: 0.90 });
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: lampHex || 0xffaa44 });
  const warmWinMat = new THREE.MeshBasicMaterial({ color: 0xff9e44 });
  const neonPink = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const neonCyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.82 });

  [-1, 1].forEach((side) => {
    const baseX = side * 5.25;

    if (theme === "forest_camp" || theme === "halloween_suburb" || theme === "drive_in") {
      for (let z = -8; z <= 8; z += 4.8) {
        const tx = baseX + side * (Math.random() * 2.5);
        const tree = new THREE.Group();
        tree.position.set(tx, 0, z + (Math.random() - 0.5) * 1.4);
        const h = 5.2 + Math.random() * 3.0;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.32, h * 0.5, 9), mats.bark);
        trunk.position.y = h * 0.25;
        trunk.castShadow = true;
        tree.add(trunk);
        for (let layer = 0; layer < 3; layer++) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6 - layer * 0.32, h * 0.42, 10), darkFoliage);
          cone.position.y = h * 0.42 + layer * (h * 0.22);
          cone.castShadow = true;
          tree.add(cone);
        }
        group.add(tree);
      }
    }

    if (theme === "forest_camp" || theme === "slaughterhouse" || theme === "pier") {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 4.6), mats.wood);
      cabin.position.set(side * 7.6, 1.6, 0);
      cabin.castShadow = true;
      cabin.receiveShadow = true;
      group.add(cabin);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.4, 4), mats.bark);
      roof.position.set(side * 7.6, 3.9, 0);
      roof.rotation.y = Math.PI / 4;
      group.add(roof);

      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), warmWinMat);
      win.position.set(side * 5.78, 1.75, 0);
      win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      group.add(win);
    }

    if (theme === "suburb" || theme === "halloween_suburb") {
      const house = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.0, 5.8), mats.wood);
      house.position.set(side * 8.4, 2.5, -1);
      house.castShadow = true;
      group.add(house);

      [-0.8, 1.2].forEach((wz) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.1), warmWinMat);
        win.position.set(side * 6.18, 2.7, wz - 1);
        win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(win);
      });

      if (theme === "halloween_suburb") {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff7700 }));
        p.position.set(side * 4.25, 0.28, 2.2);
        group.add(p);
      }
    }

    if (theme === "neon_alley" || theme === "boiler" || theme === "asylum") {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6.8, 19.9), mats.stone);
      wall.position.set(side * 5.4, 3.4, 0);
      wall.receiveShadow = true;
      group.add(wall);

      if (theme === "neon_alley") {
        const sign = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 3.0), side > 0 ? neonPink : neonCyan);
        sign.position.set(side * 4.52, 3.7, 0);
        group.add(sign);
      } else if (theme === "boiler") {
        // Overhead industrial steel pipe arch
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 9.2, 12), mats.grate);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0, 5.4, 0);
        group.add(pipe);
      }
    }

    if (theme === "cemetery" || theme === "asylum") {
      for (let z = -7.5; z <= 7.5; z += 5.0) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.8, 0.7), mats.stone);
        pillar.position.set(side * 4.35, 1.4, z);
        pillar.castShadow = true;
        group.add(pillar);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.6, 19.5), ironMat);
      rail.position.set(side * 4.35, 0.95, 0);
      group.add(rail);
    }

    // Ornate Vintage Lantern Post with HDR Blooming Lamp & Soft Halo Sprite
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 4.2, 10), ironMat);
    pole.position.set(side * 4.1, 2.1, -4.0 * side);
    group.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.08), ironMat);
    arm.position.set(side * 3.68, 4.15, -4.0 * side);
    group.add(arm);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), lampBulbMat);
    bulb.position.set(side * 3.28, 4.02, -4.0 * side);
    group.add(bulb);
  });
}
