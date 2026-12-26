// Detailed 3D PBR Character, Slasher & Environment Prop Builders (Three.js r160)
(function () {
  function capsuleGeo(r, len, cs = 6, rs = 12) {
    return THREE.CapsuleGeometry
      ? new THREE.CapsuleGeometry(r, len, cs, rs)
      : new THREE.CylinderGeometry(r, r * 0.9, len + r * 2, rs);
  }

  // High-res procedural CanvasTextures for iconic 80s character details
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

  const CustomTextures = {
    cache: {},
    getFreddySweater() {
      if (this.cache.freddy) return this.cache.freddy;
      this.cache.freddy = makeCanvasTex(256, 256, (ctx, w, h) => {
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = i % 2 === 0 ? "#6e1116" : "#1a3322";
          ctx.fillRect(0, (i * h) / 8, w, h / 8);
        }
        // Knitted grime & burn marks
        for (let i = 0; i < 900; i++) {
          ctx.fillStyle = Math.random() > 0.5 ? "rgba(0,0,0,0.28)" : "rgba(255,200,180,0.06)";
          ctx.fillRect(Math.random() * w, Math.random() * h, 3, 2);
        }
      });
      return this.cache.freddy;
    },
    getChuckyStripes() {
      if (this.cache.chucky) return this.cache.chucky;
      this.cache.chucky = makeCanvasTex(256, 256, (ctx, w, h) => {
        const cols = ["#b91c1c", "#1d4ed8", "#15803d", "#eab308", "#dc2626", "#f3f4f6"];
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = cols[i % cols.length];
          ctx.fillRect(0, (i * h) / 12, w, h / 12);
        }
      });
      return this.cache.chucky;
    },
    getHockeyMask() {
      if (this.cache.jasonMask) return this.cache.jasonMask;
      this.cache.jasonMask = makeCanvasTex(256, 256, (ctx, w, h) => {
        // Aged dirty fiberglass bone-white
        const grd = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.55);
        grd.addColorStop(0, "#ded8c8");
        grd.addColorStop(1, "#8f8878");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);

        // Red chevrons
        ctx.fillStyle = "#991b1b";
        ctx.beginPath();
        ctx.moveTo(w * 0.44, h * 0.24);
        ctx.lineTo(w * 0.56, h * 0.24);
        ctx.lineTo(w * 0.5, h * 0.36);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(w * 0.25, h * 0.52);
        ctx.lineTo(w * 0.37, h * 0.57);
        ctx.lineTo(w * 0.27, h * 0.62);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(w * 0.75, h * 0.52);
        ctx.lineTo(w * 0.63, h * 0.57);
        ctx.lineTo(w * 0.73, h * 0.62);
        ctx.closePath();
        ctx.fill();

        // Dark hollow eye holes
        ctx.fillStyle = "#050507";
        ctx.beginPath();
        ctx.ellipse(w * 0.36, h * 0.44, 19, 13, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w * 0.64, h * 0.44, 19, 13, -0.1, 0, Math.PI * 2);
        ctx.fill();

        // Ventilation holes & blood spatter
        const holes = [
          [0.5, 0.16], [0.43, 0.19], [0.57, 0.19],
          [0.45, 0.66], [0.55, 0.66], [0.42, 0.74], [0.5, 0.75], [0.58, 0.74],
          [0.46, 0.82], [0.54, 0.82]
        ];
        holes.forEach(([hx, hy]) => {
          ctx.beginPath();
          ctx.arc(w * hx, h * hy, 4.2, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.fillStyle = "rgba(130, 10, 18, 0.65)";
        for (let i = 0; i < 16; i++) {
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
        ctx.fillStyle = "#b5a78c";
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 45; i++) {
          ctx.fillStyle = i % 2 === 0 ? "rgba(120,12,18,0.55)" : "rgba(55,40,28,0.35)";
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
        g.addColorStop(0, "#8f1322");
        g.addColorStop(0.5, "#6b0d18");
        g.addColorStop(1, "#4a0810");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        // Subtle seams & folds
        ctx.strokeStyle = "rgba(25,0,5,0.45)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w * 0.3, 0); ctx.lineTo(w * 0.34, h);
        ctx.moveTo(w * 0.7, 0); ctx.lineTo(w * 0.66, h);
        ctx.stroke();
      });
      return this.cache.jacket;
    },
    getDenim() {
      if (this.cache.denim) return this.cache.denim;
      this.cache.denim = makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = "#233c63";
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 1200; i++) {
          ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.12)";
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 5);
        }
      });
      return this.cache.denim;
    },
    getMistSprite() {
      if (this.cache.mist) return this.cache.mist;
      this.cache.mist = makeCanvasTex(128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        g.addColorStop(0, "rgba(210,225,245,0.32)");
        g.addColorStop(0.55, "rgba(180,200,225,0.12)");
        g.addColorStop(1, "rgba(180,200,225,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      return this.cache.mist;
    }
  };

  // ==================== 1. THE FINAL GIRL (Temple Run Third-Person Heroine) ====================
  function createFinalGirl() {
    const root = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b193, roughness: 0.58 });
    const jacketMat = new THREE.MeshStandardMaterial({
      map: CustomTextures.getLeatherJacket(),
      roughness: 0.34,
      metalness: 0.08
    });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.78 });
    const jeansMat = new THREE.MeshStandardMaterial({
      map: CustomTextures.getDenim(),
      roughness: 0.82
    });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.6 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2014, roughness: 0.48 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.9 });

    const hips = new THREE.Group();
    hips.position.y = 0.96;
    root.add(hips);

    // Pelvis / Jeans waist
    const pelvis = new THREE.Mesh(capsuleGeo(0.155, 0.10, 6, 12), jeansMat);
    pelvis.rotation.z = Math.PI / 2;
    pelvis.castShadow = true;
    hips.add(pelvis);

    // Upper Torso (80s Red Leather Jacket + White Graphic Tee)
    const torso = new THREE.Group();
    torso.position.y = 0.12;
    hips.add(torso);

    const chest = new THREE.Mesh(capsuleGeo(0.17, 0.30, 8, 14), jacketMat);
    chest.position.y = 0.24;
    chest.scale.set(1.06, 1, 0.78);
    chest.castShadow = true;
    torso.add(chest);

    // Popped 80s jacket collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.11, 12, 1, true), jacketMat);
    collar.position.set(0, 0.45, 0);
    torso.add(collar);

    // Inner tee strip visible in front
    const tee = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.26), shirtMat);
    tee.position.set(0, 0.23, -0.02);
    torso.add(tee);

    // Head & Layered 1980s Feathered Hair (bounces as she sprints!)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.56, 0);
    torso.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 10), skinMat);
    neck.position.y = -0.03;
    headGroup.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), skinMat);
    head.position.y = 0.09;
    head.scale.set(0.92, 1.05, 0.96);
    head.castShadow = true;
    headGroup.add(head);

    const hairGroup = new THREE.Group();
    hairGroup.position.y = 0.10;
    headGroup.add(hairGroup);

    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.148, 16, 12), hairMat);
    hairCrown.position.set(0, 0.03, 0.02);
    hairCrown.scale.set(1.05, 1.02, 1.12);
    hairCrown.castShadow = true;
    hairGroup.add(hairCrown);

    // Flowing back hair locks visible from Temple Run behind-camera!
    for (let i = -2; i <= 2; i++) {
      const lock = new THREE.Mesh(capsuleGeo(0.048, 0.18, 5, 8), hairMat);
      lock.position.set(i * 0.045, -0.09, 0.10 + Math.abs(i) * 0.01);
      lock.rotation.x = 0.38;
      lock.rotation.z = -i * 0.1;
      lock.castShadow = true;
      hairGroup.add(lock);
    }

    // Articulated Arms
    function makeArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.22, 0.40, 0);
      const upper = new THREE.Mesh(capsuleGeo(0.054, 0.22, 5, 10), jacketMat);
      upper.position.y = -0.13;
      upper.castShadow = true;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.y = -0.26;
      shoulder.add(elbow);

      const lower = new THREE.Mesh(capsuleGeo(0.046, 0.20, 5, 10), jacketMat);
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

    // Heavy Chrome 1980s Flashlight in Right Hand + Volumetric Beam Cone
    const flashlight = new THREE.Group();
    flashlight.position.set(0, -0.23, -0.05);
    flashlight.rotation.x = -1.12;
    rightArm.elbow.add(flashlight);

    const flBody = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.22, 12), chromeMat);
    flBody.rotation.x = Math.PI / 2;
    flashlight.add(flBody);

    const flLensMat = new THREE.MeshBasicMaterial({ color: 0xfff6cc });
    const flLens = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), flLensMat);
    flLens.position.z = -0.112;
    flLens.rotation.y = Math.PI;
    flashlight.add(flLens);

    // Translucent volumetric beam cone projecting forward into the dark fog
    const coneGeo = new THREE.ConeGeometry(1.65, 9.5, 20, 1, true);
    coneGeo.translate(0, -4.75, 0);
    coneGeo.rotateX(Math.PI / 2);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xfff2cc,
      transparent: true,
      opacity: 0.075,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const beamCone = new THREE.Mesh(coneGeo, coneMat);
    beamCone.position.z = -0.12;
    flashlight.add(beamCone);

    // Articulated Legs (High-waisted 80s Blue Jeans + White High-Top Sneakers)
    function makeLeg(side) {
      const hipJoint = new THREE.Group();
      hipJoint.position.set(side * 0.105, -0.04, 0);

      const thigh = new THREE.Mesh(capsuleGeo(0.076, 0.34, 6, 12), jeansMat);
      thigh.position.y = -0.20;
      thigh.castShadow = true;
      hipJoint.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.40;
      hipJoint.add(knee);

      const shin = new THREE.Mesh(capsuleGeo(0.062, 0.34, 6, 12), jeansMat);
      shin.position.y = -0.20;
      shin.castShadow = true;
      knee.add(shin);

      // 80s White High-Top Sneaker
      const shoe = new THREE.Group();
      shoe.position.set(0, -0.42, -0.04);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.24), shoeMat);
      sole.castShadow = true;
      shoe.add(sole);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.025, 0.18), stripeMat);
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
      headGroup,
      hairGroup,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      flashlight,
      beamCone
    };
  }

  // ==================== 2. THE 5 ICONIC 1980s SLASHERS (Detailed 3D) ====================
  function createSlasher(type) {
    const root = new THREE.Group();
    const isChucky = type === "CHUCKY";
    const scale = isChucky ? 0.58 : (type === "JASON" || type === "LEATHERFACE" ? 1.16 : 1.08);

    const hips = new THREE.Group();
    hips.position.y = 0.96 * scale;
    root.add(hips);

    // Palette & Materials per Killer
    let coatMat, shirtMat, pantsMat, headMat;
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.7 });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xe5e7eb,
      roughness: 0.16,
      metalness: 0.94,
      emissive: 0x1f2937,
      emissiveIntensity: 0.25
    });
    const bloodSteelMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.22,
      metalness: 0.88,
      emissive: 0x450a0a,
      emissiveIntensity: 0.35
    });

    if (type === "JASON") {
      coatMat = new THREE.MeshStandardMaterial({ color: 0x262f26, roughness: 0.86 });
      shirtMat = new THREE.MeshStandardMaterial({ color: 0x171b1c, roughness: 0.9 });
      pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.88 });
      headMat = new THREE.MeshStandardMaterial({ color: 0x3f3a34, roughness: 0.85 });
    } else if (type === "FREDDY") {
      coatMat = new THREE.MeshStandardMaterial({ map: CustomTextures.getFreddySweater(), roughness: 0.85 });
      shirtMat = coatMat;
      pantsMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
      headMat = new THREE.MeshStandardMaterial({ color: 0x8c4a3c, roughness: 0.72 });
    } else if (type === "CHUCKY") {
      coatMat = new THREE.MeshStandardMaterial({ map: CustomTextures.getChuckyStripes(), roughness: 0.75 });
      shirtMat = new THREE.MeshStandardMaterial({ map: CustomTextures.getDenim(), roughness: 0.8 });
      pantsMat = shirtMat;
      headMat = new THREE.MeshStandardMaterial({ color: 0xe7b594, roughness: 0.42 });
    } else if (type === "MICHAEL") {
      coatMat = new THREE.MeshStandardMaterial({ color: 0x172336, roughness: 0.84 });
      shirtMat = coatMat;
      pantsMat = coatMat;
      headMat = new THREE.MeshStandardMaterial({ color: 0xdcdad3, roughness: 0.55 });
    } else {
      // LEATHERFACE
      coatMat = new THREE.MeshStandardMaterial({ map: CustomTextures.getBloodyApron(), roughness: 0.78 });
      shirtMat = new THREE.MeshStandardMaterial({ color: 0x6b6356, roughness: 0.88 });
      pantsMat = new THREE.MeshStandardMaterial({ color: 0x262320, roughness: 0.88 });
      headMat = new THREE.MeshStandardMaterial({ color: 0x9e7b60, roughness: 0.78 });
    }

    const bodyGroup = new THREE.Group();
    bodyGroup.scale.setScalar(scale);
    hips.add(bodyGroup);

    // Torso
    const torsoWidth = (type === "JASON" || type === "LEATHERFACE") ? 1.24 : 1.05;
    const torso = new THREE.Mesh(capsuleGeo(0.20, 0.34, 7, 12), coatMat);
    torso.position.y = 0.28;
    torso.scale.set(torsoWidth, 1, 0.86);
    torso.castShadow = true;
    bodyGroup.add(torso);

    if (type === "CHUCKY") {
      // Blue denim overalls bib with red buttons
      const bib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.33), shirtMat);
      bib.position.set(0, 0.22, 0);
      bodyGroup.add(bib);
    }

    // Head + Iconic Mask / Hat / Hair
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.66, 0);
    bodyGroup.add(headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), headMat);
    skull.scale.set(0.95, 1.08, 0.98);
    skull.castShadow = true;
    headGroup.add(skull);

    // Menacing eye glow so slashers are chillingly readable in fog
    const eyeMat = new THREE.MeshBasicMaterial({
      color: type === "CHUCKY" ? 0x38bdf8 : 0xff2222
    });
    [-0.052, 0.052].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
      eye.position.set(ex, 0.02, 0.14);
      headGroup.add(eye);
    });

    if (type === "JASON") {
      // Curved 3D Hockey Mask on front (+Z faces toward the player running toward him!)
      const maskGeo = new THREE.SphereGeometry(0.163, 16, 14, 0, Math.PI, 0.18, Math.PI * 0.68);
      const maskMat = new THREE.MeshStandardMaterial({
        map: CustomTextures.getHockeyMask(),
        roughness: 0.42
      });
      const mask = new THREE.Mesh(maskGeo, maskMat);
      mask.rotation.y = 0; // hemisphere faces +Z
      headGroup.add(mask);
    } else if (type === "FREDDY") {
      // Iconic Battered Dark Brown Fedora
      const hatMat = new THREE.MeshStandardMaterial({ color: 0x291a12, roughness: 0.88 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.022, 18), hatMat);
      brim.position.y = 0.10;
      brim.rotation.x = 0.12;
      headGroup.add(brim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.155, 0.15, 16), hatMat);
      crown.position.y = 0.17;
      headGroup.add(crown);
    } else if (type === "CHUCKY") {
      // Wild Fiery Orange Killer Doll Hair
      const cHairMat = new THREE.MeshStandardMaterial({ color: 0xd9480f, roughness: 0.55 });
      for (let i = 0; i < 9; i++) {
        const tuft = new THREE.Mesh(capsuleGeo(0.055, 0.14, 4, 8), cHairMat);
        const ang = (i / 9) * Math.PI * 1.4 - Math.PI * 0.7;
        tuft.position.set(Math.sin(ang) * 0.13, 0.05, -Math.cos(ang) * 0.10);
        tuft.rotation.z = -Math.sin(ang) * 0.6;
        headGroup.add(tuft);
      }
    } else if (type === "MICHAEL") {
      // Dark matted hair atop stark white Boogeyman mask + hollow dark eye sockets
      const mHair = new THREE.Mesh(new THREE.SphereGeometry(0.162, 14, 12), new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.9 }));
      mHair.position.set(0, 0.035, -0.025);
      headGroup.add(mHair);
    } else if (type === "LEATHERFACE") {
      const lHair = new THREE.Mesh(new THREE.SphereGeometry(0.162, 12, 10), new THREE.MeshStandardMaterial({ color: 0x1f1712, roughness: 0.95 }));
      lHair.position.set(0, 0.04, -0.02);
      headGroup.add(lHair);
      // Dark tie
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.03), bootMat);
      tie.position.set(0, 0.34, 0.18);
      bodyGroup.add(tie);
    }

    // Arms + Signature Slasher Weapons
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.25 * torsoWidth, 0.44, 0);
    const lLimb = new THREE.Mesh(capsuleGeo(0.062, 0.36, 5, 10), shirtMat);
    lLimb.position.y = -0.20;
    lLimb.castShadow = true;
    leftArm.add(lLimb);
    bodyGroup.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.25 * torsoWidth, 0.44, 0);
    const rLimb = new THREE.Mesh(capsuleGeo(0.062, 0.36, 5, 10), shirtMat);
    rLimb.position.y = -0.20;
    rLimb.castShadow = true;
    rightArm.add(rLimb);
    bodyGroup.add(rightArm);

    // Weapon attached to right hand
    const weaponGroup = new THREE.Group();
    weaponGroup.position.set(0, -0.40, 0.08);
    rightArm.add(weaponGroup);

    if (type === "JASON") {
      // Long Blood-Stained Machete
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.16, 8), bootMat);
      handle.rotation.x = Math.PI / 2;
      weaponGroup.add(handle);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, 0.72), bloodSteelMat);
      blade.position.z = 0.42;
      blade.castShadow = true;
      weaponGroup.add(blade);
    } else if (type === "FREDDY") {
      // 4-Bladed Razor Glove
      const leatherGlove = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), new THREE.MeshStandardMaterial({ color: 0x452615 }));
      weaponGroup.add(leatherGlove);
      for (let b = -1.5; b <= 1.5; b += 1) {
        const claw = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.024, 0.34), steelMat);
        claw.position.set(b * 0.024, 0.01, 0.19);
        claw.rotation.x = 0.14;
        weaponGroup.add(claw);
      }
    } else if (type === "CHUCKY" || type === "MICHAEL") {
      // Gleaming Butcher / Chef's Knife
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.14), bootMat);
      weaponGroup.add(handle);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.095, 0.40), steelMat);
      blade.position.z = 0.25;
      weaponGroup.add(blade);
    } else if (type === "LEATHERFACE") {
      // Roaring Yellow & Steel Motorized Chainsaw
      const motorMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.3 });
      const motor = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 0.28), motorMat);
      motor.position.z = 0.10;
      weaponGroup.add(motor);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.12, 0.78), bloodSteelMat);
      bar.position.z = 0.60;
      weaponGroup.add(bar);
    }

    // Legs
    function makeKillerLeg(side) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.12, 0, 0);
      const limb = new THREE.Mesh(capsuleGeo(0.078, 0.64, 5, 10), pantsMat);
      limb.position.y = -0.38;
      limb.castShadow = true;
      leg.add(limb);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.26), bootMat);
      boot.position.set(0, -0.80, 0.04);
      boot.castShadow = true;
      leg.add(boot);
      bodyGroup.add(leg);
      return leg;
    }

    const leftLeg = makeKillerLeg(-1);
    const rightLeg = makeKillerLeg(1);

    // Subtle sinister rim point-light on killer weapon so it glints in the dark
    const glint = new THREE.PointLight(type === "CHUCKY" ? 0xa855f7 : 0xef4444, 1.3, 4.5);
    glint.position.set(0, 1.2 * scale, 0.5);
    root.add(glint);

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
      weaponGroup
    };
  }

  // ==================== 3. 3D LANE HAZARDS & PICKUPS ====================
  function createHazard(kind, mats) {
    const g = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.88 });
    const rust = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.82, metalness: 0.4 });
    const warnGlow = new THREE.MeshBasicMaterial({ color: 0xff3b30 });

    if (kind === "BEAR_TRAP") {
      // Jumpable low hazard: wide rusted steel jaws with glinting spikes
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 8, 20), steel);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.08;
      ring.castShadow = true;
      g.add(ring);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), steel);
        tooth.position.set(Math.cos(ang) * 0.56, 0.19, Math.sin(ang) * 0.56);
        g.add(tooth);
      }
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 12), warnGlow);
      plate.position.y = 0.06;
      g.add(plate);
    } else if (kind === "FALLEN_LOG") {
      // Jumpable low hazard: mossy wet pine trunk across lane
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 2.05, 14), mats.bark);
      log.rotation.z = Math.PI / 2;
      log.position.y = 0.38;
      log.castShadow = true;
      log.receiveShadow = true;
      g.add(log);
    } else if (kind === "OVERHEAD_HOOKS") {
      // Slide-under high hazard: Slaughterhouse / Camp crossbar with swinging meat hooks & chainsaws!
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 0.16), mats.wood);
      postL.position.set(-0.98, 1.35, 0);
      postL.castShadow = true;
      const postR = postL.clone();
      postR.position.x = 0.98;
      g.add(postL, postR);

      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.36, 0.32), mats.wood);
      beam.position.y = 2.35;
      beam.castShadow = true;
      g.add(beam);

      // Hanging saw blades & hooks down to y = 1.18 (must SLIDE under!)
      const dangerPlate = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.92, 0.14), rust);
      dangerPlate.position.y = 1.68;
      dangerPlate.castShadow = true;
      g.add(dangerPlate);

      for (let x = -0.65; x <= 0.65; x += 0.325) {
        const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14), steel);
        blade.rotation.z = Math.PI / 2;
        blade.position.set(x, 1.24, 0);
        g.add(blade);
      }
      // Subtle red emergency beacon on beam
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), warnGlow);
      beacon.position.set(0, 2.6, 0.12);
      g.add(beacon);
    } else if (kind === "TOMBSTONE_CRYPT") {
      // Full-lane blocker: tall gothic stone monument (must switch lanes!)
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

  function createPickup(kind) {
    const g = new THREE.Group();
    if (kind === "VHS") {
      // Glowing 1980s VHS Tape collectible
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.34, 0.10),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3, metalness: 0.5 })
      );
      const label = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.18, 0.11),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      g.add(body, label);
    } else {
      // Flashlight Battery / Adrenaline Charge
      const cell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.48, 14),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.85,
          roughness: 0.2,
          metalness: 0.7
        })
      );
      g.add(cell);
    }
    return g;
  }

  // ==================== 4. ROADSIDE 3D ARCHITECTURE & FOREST SCENERY ====================
  function populateSideScenery(group, theme, mats) {
    while (group.children.length) group.remove(group.children[0]);

    const darkFoliage = new THREE.MeshStandardMaterial({ color: 0x0c1c14, roughness: 0.92 });
    const warmWindow = new THREE.MeshBasicMaterial({ color: 0xff9933 });
    const neonPink = new THREE.MeshBasicMaterial({ color: 0xe879f9 });
    const neonCyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5, metalness: 0.8 });

    [-1, 1].forEach((side) => {
      const baseX = side * 5.2;

      if (theme === "forest_camp" || theme === "halloween_suburb" || theme === "drive_in") {
        // Towering 3D Pine Trees
        for (let z = -8; z <= 8; z += 5.2) {
          const tx = baseX + side * (Math.random() * 2.4);
          const tree = new THREE.Group();
          tree.position.set(tx, 0, z + (Math.random() - 0.5) * 1.5);
          const h = 4.8 + Math.random() * 2.8;
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.30, h * 0.5, 8), mats.bark);
          trunk.position.y = h * 0.25;
          trunk.castShadow = true;
          tree.add(trunk);
          for (let layer = 0; layer < 3; layer++) {
            const cone = new THREE.Mesh(
              new THREE.ConeGeometry(1.55 - layer * 0.32, h * 0.42, 9),
              darkFoliage
            );
            cone.position.y = h * 0.42 + layer * (h * 0.22);
            cone.castShadow = true;
            tree.add(cone);
          }
          group.add(tree);
        }
      }

      if (theme === "forest_camp" || theme === "slaughterhouse" || theme === "pier") {
        // Weathered 1980s Camp Cabin / Slaughterhouse Shack
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.0, 4.4), mats.wood);
        cabin.position.set(side * 7.6, 1.5, 0);
        cabin.castShadow = true;
        cabin.receiveShadow = true;
        group.add(cabin);

        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), warmWindow);
        win.position.set(side * 5.88, 1.65, 0);
        win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(win);
      }

      if (theme === "suburb" || theme === "halloween_suburb") {
        // 1980s Two-Story Suburban House + Jack-o'-lanterns
        const house = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.8, 5.6), mats.wood);
        house.position.set(side * 8.3, 2.4, -1);
        house.castShadow = true;
        group.add(house);

        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.05), warmWindow);
        win.position.set(side * 6.18, 2.6, -1);
        win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(win);

        if (theme === "halloween_suburb") {
          const pumpkin = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 12, 10),
            new THREE.MeshStandardMaterial({ color: 0xea580c, emissive: 0xff6600, emissiveIntensity: 0.65 })
          );
          pumpkin.position.set(side * 4.25, 0.26, 2.0);
          group.add(pumpkin);
        }
      }

      if (theme === "neon_alley" || theme === "boiler" || theme === "asylum") {
        // Tall Enclosed Wet Brick / Gothic Stone Corridor Walls
        const wall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6.4, 19.8), mats.stone);
        wall.position.set(side * 5.4, 3.2, 0);
        wall.receiveShadow = true;
        group.add(wall);

        if (theme === "neon_alley") {
          const sign = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.85, 2.6),
            side > 0 ? neonPink : neonCyan
          );
          sign.position.set(side * 4.52, 3.6, 0);
          group.add(sign);
        }
      }

      if (theme === "cemetery" || theme === "asylum") {
        // Wrought-iron spikes + gothic stone pillars
        for (let z = -7.5; z <= 7.5; z += 5.0) {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.6, 0.65), mats.stone);
          pillar.position.set(side * 4.35, 1.3, z);
          pillar.castShadow = true;
          group.add(pillar);
        }
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.5, 19.5), ironMat);
        rail.position.set(side * 4.35, 0.9, 0);
        group.add(rail);
      }

      // Streetlamp / Camp Lantern Post along the road edge
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.1, 8), ironMat);
      pole.position.set(side * 4.05, 2.05, -4.0 * side);
      group.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.07), ironMat);
      arm.position.set(side * 3.65, 4.05, -4.0 * side);
      group.add(arm);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), warmWindow);
      bulb.position.set(side * 3.28, 3.95, -4.0 * side);
      group.add(bulb);
    });
  }

  window.HorrorModels = {
    CustomTextures,
    createFinalGirl,
    createSlasher,
    createHazard,
    createPickup,
    populateSideScenery
  };
})();
