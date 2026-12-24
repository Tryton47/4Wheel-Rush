(function (global) {
  'use strict';

  const FourWheel = (global.FourWheel = global.FourWheel || {});

  const RIG_CATALOG = [
    {
      id: 'classic',
      name: 'Classic Steel',
      desc: 'Rangka baja seimbang, mantap untuk segala rintangan.',
      cost: 0,
      frameColor: 0xe2e8f0,
      accentColor: 0x38bdf8,
      stats: { topSpeed: 14.5, accel: 26, turnRate: 2.65, jumpVel: 12.6, boostMult: 1.3, boostDrain: 28 },
      bars: { speed: 68, handling: 76, boost: 65 },
    },
    {
      id: 'sport',
      name: 'Turbo Sport',
      desc: 'Roda miring balap ringan, lincah bermanuver di jembatan sempit.',
      cost: 120,
      frameColor: 0x1e293b,
      accentColor: 0x22c55e,
      stats: { topSpeed: 15.5, accel: 30, turnRate: 2.9, jumpVel: 12.9, boostMult: 1.33, boostDrain: 26 },
      bars: { speed: 82, handling: 92, boost: 74 },
    },
    {
      id: 'gamer',
      name: 'Gamer RGB',
      desc: 'Sandaran tinggi ergonomis dengan tangki turbo ekstra hemat.',
      cost: 260,
      frameColor: 0x0f172a,
      accentColor: 0xec4899,
      stats: { topSpeed: 16.0, accel: 29, turnRate: 2.75, jumpVel: 13.1, boostMult: 1.35, boostDrain: 21 },
      bars: { speed: 85, handling: 82, boost: 90 },
    },
    {
      id: 'rocket',
      name: 'Rocket Rig',
      desc: 'Dua pendorong jet belakang untuk lompatan dan tanjakan ekstrem.',
      cost: 450,
      frameColor: 0xf97316,
      accentColor: 0xfacc15,
      stats: { topSpeed: 16.6, accel: 32, turnRate: 2.65, jumpVel: 13.6, boostMult: 1.38, boostDrain: 24 },
      bars: { speed: 94, handling: 75, boost: 96 },
    },
    {
      id: 'gold',
      name: 'Golden Throne',
      desc: 'Kursi roda emas elite dengan performa puncak di semua medan.',
      cost: 750,
      frameColor: 0xfbbf24,
      accentColor: 0xffffff,
      stats: { topSpeed: 17.2, accel: 34, turnRate: 2.85, jumpVel: 13.8, boostMult: 1.4, boostDrain: 20 },
      bars: { speed: 98, handling: 90, boost: 98 },
    },
    {
      id: 'cyber',
      name: 'Cyber Hover',
      desc: 'Rangka futuristik ringan dengan kestabilan udara luar biasa.',
      cost: 350,
      frameColor: 0x0f172a,
      accentColor: 0x06b6d4,
      stats: { topSpeed: 16.2, accel: 31, turnRate: 2.95, jumpVel: 13.4, boostMult: 1.36, boostDrain: 23 },
      bars: { speed: 88, handling: 94, boost: 86 },
    },
    {
      id: 'tank',
      name: 'Monster Tank',
      desc: 'Bodi baja tebal, sangat stabil saat menabrak rintangan dan lumpur.',
      cost: 550,
      frameColor: 0x3f6212,
      accentColor: 0xfacc15,
      stats: { topSpeed: 15.8, accel: 34, turnRate: 2.6, jumpVel: 13.5, boostMult: 1.37, boostDrain: 19 },
      bars: { speed: 84, handling: 78, boost: 92 },
    },
    {
      id: 'neon',
      name: 'Neon Drift',
      desc: 'Dirancang khusus untuk tikungan tajam dan drift berkecepatan tinggi.',
      cost: 650,
      frameColor: 0x311042,
      accentColor: 0xd946ef,
      stats: { topSpeed: 17.0, accel: 33, turnRate: 3.05, jumpVel: 13.4, boostMult: 1.39, boostDrain: 22 },
      bars: { speed: 95, handling: 98, boost: 88 },
    },
  ];

  const DRIVER_HATS = [
    { id: 'none', name: 'Polos', cost: 0 },
    { id: 'cap', name: 'Topi Balap', cost: 80 },
    { id: 'horns', name: 'Tanduk Turbo', cost: 150 },
    { id: 'crown', name: 'Mahkota', cost: 240 },
  ];

  const DRIVER_COLORS = [
    { id: 'orange', name: 'Oranye', hex: 0xff6b2b, css: '#ff6b2b' },
    { id: 'cyan', name: 'Biru Siber', hex: 0x00d2ff, css: '#00d2ff' },
    { id: 'lime', name: 'Hijau Neon', hex: 0x22c55e, css: '#22c55e' },
    { id: 'pink', name: 'Pink', hex: 0xec4899, css: '#ec4899' },
    { id: 'violet', name: 'Ungu', hex: 0x8b5cf6, css: '#8b5cf6' },
    { id: 'yellow', name: 'Kuning', hex: 0xeab308, css: '#eab308' },
  ];

  let _flameGlowTex = null;
  function getFlameGlowTexture() {
    if (_flameGlowTex) return _flameGlowTex;
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 224, 0.95)');
    grad.addColorStop(0.45, 'rgba(251, 146, 60, 0.55)');
    grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    _flameGlowTex = new THREE.CanvasTexture(canvas);
    _flameGlowTex.encoding = THREE.sRGBEncoding;
    return _flameGlowTex;
  }

  function getRigDef(id) {
    return RIG_CATALOG.find((r) => r.id === id) || RIG_CATALOG[0];
  }

  function createCapsule(radius, totalLen) {
    const bodyLen = Math.max(0.01, totalLen - radius * 2);
    if (THREE.CapsuleGeometry) {
      return new THREE.CapsuleGeometry(radius, bodyLen, 6, 14);
    }
    return new THREE.CylinderGeometry(radius, radius, totalLen, 14);
  }

  function createSmoothBox(w, h, d, radius, bevel) {
    const b = Math.min(bevel || 0.05, h * 0.35, w * 0.2, d * 0.2);
    const iw = Math.max(0.02, w - 2 * b);
    const id = Math.max(0.02, d - 2 * b);
    const r = Math.min(radius || 0.16, iw * 0.42, id * 0.42);
    const hw = iw * 0.5;
    const hd = id * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw + r, -hd);
    shape.lineTo(hw - r, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
    shape.lineTo(hw, hd - r);
    shape.quadraticCurveTo(hw, hd, hw - r, hd);
    shape.lineTo(-hw + r, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
    shape.lineTo(-hw, -hd + r);
    shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, h - 2 * b),
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: b,
      bevelThickness: b,
      curveSegments: 8,
    });
    geo.center();
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }

  function createWheel(radius, tireColor, rimColor, camberAngle, glowRim, enableShadow) {
    const holder = new THREE.Group();
    holder.rotation.z = camberAngle || 0;

    const spinGroup = new THREE.Group();
    holder.add(spinGroup);

    const tireGeo = new THREE.TorusGeometry(radius, 0.085, 10, 22);
    const tireMat = new THREE.MeshStandardMaterial({ color: tireColor, roughness: 0.75, metalness: 0.1 });
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = enableShadow !== false;
    spinGroup.add(tire);

    const rimGeo = new THREE.TorusGeometry(radius * 0.78, 0.028, 10, 22);
    const rimMat = new THREE.MeshStandardMaterial({
      color: rimColor,
      emissive: glowRim ? rimColor : 0x000000,
      emissiveIntensity: glowRim ? 0.35 : 0,
      roughness: 0.25,
      metalness: 0.72,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.y = Math.PI / 2;
    spinGroup.add(rim);

    // Hub + 6 sleek radial spokes + outer push handrim
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.16, 12),
      rimMat
    );
    hub.rotation.z = Math.PI / 2;
    spinGroup.add(hub);

    const spokeGeo = new THREE.CylinderGeometry(0.018, 0.018, radius * 1.78, 8);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(spokeGeo, rimMat);
      spoke.rotation.x = (i * Math.PI) / 6;
      spinGroup.add(spoke);
    }

    return { holder, spinGroup };
  }

  function createLedSpinner(radius, rimColor, camberAngle, glowRim) {
    const holder = new THREE.Group();
    holder.rotation.z = camberAngle || 0;

    const spinGroup = new THREE.Group();
    holder.add(spinGroup);

    const rimGeo = new THREE.TorusGeometry(radius, 0.022, 8, 22);
    const rimMat = new THREE.MeshStandardMaterial({
      color: rimColor,
      emissive: glowRim ? rimColor : 0x000000,
      emissiveIntensity: glowRim ? 0.55 : 0.12,
      roughness: 0.24,
      metalness: 0.78,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.y = Math.PI / 2;
    spinGroup.add(rim);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.08, 12),
      rimMat
    );
    hub.rotation.z = Math.PI / 2;
    spinGroup.add(hub);

    const spokeGeo = new THREE.CylinderGeometry(0.014, 0.014, radius * 1.92, 6);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(spokeGeo, rimMat);
      spoke.rotation.x = (i * Math.PI) / 6;
      spinGroup.add(spoke);
    }

    return { holder, spinGroup };
  }

  class WheelchairMesh {
    constructor(rigId, driverColorHex, enableShadow) {
      this.root = new THREE.Group();
      this.tiltPivot = new THREE.Group();
      this.tiltPivot.position.set(0, 0.54, 0.2); // Pivot near rear axle for authentic wheelies
      this.root.add(this.tiltPivot);

      this.chassis = new THREE.Group();
      this.chassis.position.set(0, -0.54, -0.2);
      this.tiltPivot.add(this.chassis);

      this.wheelAngle = 0;
      this.flames = [];
      this.rigId = rigId || 'classic';
      this.driverColor = driverColorHex || 0xff6b2b;
      this.hatId = arguments[3] || 'none';
      this.enableShadow = enableShadow !== false;
      this.driverModelId = arguments[4] || 'char_male';
      this.charTorsoBone = null;
      this.charArmLBone = null;
      this.charArmRBone = null;
      this.charHeadBone = null;
      this.charWrapper = null;

      // Ground contact blob shadow
      const shadowGeo = new THREE.CircleGeometry(0.95, 18);
      const shadowMat = new THREE.MeshBasicMaterial({
        color: 0x090d16,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      this.blobShadow = new THREE.Mesh(shadowGeo, shadowMat);
      this.blobShadow.rotation.x = -Math.PI / 2;
      this.blobShadow.position.y = 0.03;
      this.root.add(this.blobShadow);

      // Smooth underglow halo ring beneath chassis
      const auraGeo = new THREE.RingGeometry(0.88, 1.12, 24);
      const auraMat = new THREE.MeshBasicMaterial({
        color: getRigDef(this.rigId).accentColor,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.auraRing = new THREE.Mesh(auraGeo, auraMat);
      this.auraRing.rotation.x = -Math.PI / 2;
      this.auraRing.position.y = 0.04;
      this.root.add(this.auraRing);

      this._buildModel();
    }

    _disposeNode(node) {
      if (!node) return;
      const disposedGeos = new Set();
      const disposedMats = new Set();
      node.traverse((obj) => {
        if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData.sharedAsset) && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m || (m.userData && m.userData.sharedAsset) || disposedMats.has(m)) return;
            disposedMats.add(m);
            if (m.map && m.map !== _flameGlowTex && !(m.map.userData && m.map.userData.sharedAsset)) {
              m.map.dispose();
            }
            m.dispose();
          });
        }
      });
    }

    setAppearance(rigId, driverColorHex, hatId, driverModelId) {
      const nextHat = hatId !== undefined ? hatId : this.hatId;
      const nextChar = driverModelId !== undefined ? driverModelId : this.driverModelId;
      if (this.rigId === rigId && this.driverColor === driverColorHex && this.hatId === nextHat && this.driverModelId === nextChar) return;
      this.rigId = rigId;
      this.driverColor = driverColorHex;
      this.hatId = nextHat;
      this.driverModelId = nextChar;
      this._disposeNode(this.chassis);
      while (this.chassis.children.length > 0) {
        this.chassis.remove(this.chassis.children[0]);
      }
      this.flames = [];
      this.charTorsoBone = null;
      this.charArmLBone = null;
      this.charArmRBone = null;
      this.charHeadBone = null;
      this.charWrapper = null;
      if (this.auraRing && this.auraRing.material) {
        this.auraRing.material.color.setHex(getRigDef(this.rigId).accentColor);
      }
      this._buildModel();
    }

    dispose() {
      this._disposeNode(this.root);
    }

    _attachHatMesh(parent, yTop, zOff, scaleFactor, facingSign) {
      const s = scaleFactor || 1;
      const dir = facingSign !== undefined ? facingSign : 1;
      if (this.hatId === 'crown') {
        const crownMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.78, roughness: 0.22 });
        const base = new THREE.Mesh(new THREE.TorusGeometry(0.16 * s, 0.044 * s, 12, 22), crownMat);
        base.rotation.x = Math.PI / 2;
        base.position.set(0, yTop, zOff);
        parent.add(base);
        for (let i = 0; i < 4; i++) {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.048 * s, 12, 10), crownMat);
          const ang = (i * Math.PI) / 2;
          orb.position.set(Math.cos(ang) * 0.15 * s, yTop + 0.06 * s, zOff + Math.sin(ang) * 0.15 * s);
          parent.add(orb);
        }
      } else if (this.hatId === 'horns') {
        const hornMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.2, roughness: 0.28 });
        const hornL = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.036 * s, 10, 16, Math.PI * 0.7), hornMat);
        hornL.position.set(-0.16 * s, yTop - 0.015 * s, zOff);
        hornL.rotation.z = 2.1;
        parent.add(hornL);
        const hornR = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.036 * s, 10, 16, Math.PI * 0.7), hornMat);
        hornR.position.set(0.16 * s, yTop - 0.015 * s, zOff);
        hornR.rotation.z = -0.3;
        parent.add(hornR);
      } else if (this.hatId === 'cap') {
        const capMat = new THREE.MeshStandardMaterial({ color: this.driverColor || 0x0ea5e9, roughness: 0.35 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.195 * s, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), capMat);
        dome.scale.set(1.22, 0.95, 1.02);
        dome.position.set(0, yTop - 0.11 * s, zOff);
        parent.add(dome);
        const brim = new THREE.Mesh(new THREE.SphereGeometry(0.165 * s, 16, 12), capMat);
        brim.scale.set(1.15, 0.18, 0.9);
        brim.position.set(0, yTop - 0.05 * s, zOff + dir * 0.18 * s);
        parent.add(brim);
      }
    }

    _buildModel() {
      const rig = getRigDef(this.rigId);
      const metalness = this.rigId === 'gold' ? 0.85 : 0.55;
      const roughness = this.rigId === 'gold' ? 0.22 : 0.36;

      const modelsLib = FourWheel.models;
      const wcKey =
        this.rigId === 'rocket'
          ? 'wheelchair_power_deluxe'
          : this.rigId === 'cyber' || this.rigId === 'tank'
          ? 'wheelchair_power'
          : this.rigId === 'gamer' || this.rigId === 'gold'
          ? 'wheelchair_deluxe'
          : 'wheelchair_classic';

      const useGlbHero = modelsLib && modelsLib.has(wcKey) && modelsLib.has(this.driverModelId);

      const frameMat = new THREE.MeshStandardMaterial({
        color: rig.frameColor,
        roughness,
        metalness,
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: rig.accentColor,
        roughness: 0.35,
        metalness: 0.4,
        emissive: this.rigId === 'gamer' ? rig.accentColor : 0x000000,
        emissiveIntensity: this.rigId === 'gamer' ? 0.35 : 0,
      });
      const cushionMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

      if (useGlbHero) {
        // Real CC0 Kenney Wheelchair GLB + Aligned Spinning Neon Spokes + Posed CC0 Driver
        const wcMesh = modelsLib.clone(wcKey, {
          targetHeight: wcKey === 'wheelchair_power_deluxe' ? 1.18 : 1.08,
          rotY: Math.PI,
          castShadow: this.enableShadow,
          receiveShadow: this.enableShadow,
        });
        this.chassis.add(wcMesh);

        // Color-coded front sport bumper matching equipped rig
        const bumper = new THREE.Mesh(createCapsule(0.045, 0.74), accentMat);
        bumper.rotation.z = Math.PI / 2;
        bumper.position.set(0, 0.28, -0.58);
        bumper.castShadow = this.enableShadow;
        this.chassis.add(bumper);

        const hubCfg =
          wcKey === 'wheelchair_deluxe'
            ? { x: 0.64, y: 0.40, z: -0.01, r: 0.32 }
            : wcKey === 'wheelchair_classic'
            ? { x: 0.56, y: 0.32, z: 0.14, r: 0.28 }
            : { x: 0.54, y: 0.37, z: 0.11, r: 0.30 };

        const camber = this.rigId === 'sport' ? 0.08 : 0.02;
        const rearRimColor = this.rigId === 'gold' ? 0xfef08a : rig.accentColor;
        const hasLedRim = ['gamer', 'cyber', 'neon', 'rocket', 'gold'].includes(this.rigId);
        const leftRear = createLedSpinner(hubCfg.r, rearRimColor, camber, hasLedRim);
        leftRear.holder.position.set(-hubCfg.x, hubCfg.y, hubCfg.z);
        this.chassis.add(leftRear.holder);
        this.leftWheel = leftRear.spinGroup;

        const rightRear = createLedSpinner(hubCfg.r, rearRimColor, -camber, hasLedRim);
        rightRear.holder.position.set(hubCfg.x, hubCfg.y, hubCfg.z);
        this.chassis.add(rightRear.holder);
        this.rightWheel = rightRear.spinGroup;

        // Compact caster pivots for steering animation
        const casterGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10);
        const casterMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
        this.casterL = new THREE.Group();
        this.casterL.position.set(-0.38, 0.11, -0.44);
        const cwl = new THREE.Mesh(casterGeo, casterMat);
        cwl.rotation.z = Math.PI / 2;
        this.casterL.add(cwl);
        this.chassis.add(this.casterL);

        this.casterR = new THREE.Group();
        this.casterR.position.set(0.38, 0.11, -0.44);
        this.casterR.add(cwl.clone());
        this.chassis.add(this.casterR);

        // Dual/Single Thruster Nozzles & Plasma Flames
        const nozzleCount = this.rigId === 'rocket' ? 2 : 1;
        const nozzleGeo = new THREE.CylinderGeometry(0.085, 0.115, 0.32, 16);
        const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.25 });
        const flameGeo = createCapsule(0.11, 0.54);
        const flameMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a });
        for (let i = 0; i < nozzleCount; i++) {
          const offsetX = nozzleCount === 2 ? (i === 0 ? -0.22 : 0.22) : 0;
          const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
          nozzle.rotation.x = Math.PI / 2;
          nozzle.position.set(offsetX, 0.48, 0.62);
          nozzle.castShadow = this.enableShadow;
          this.chassis.add(nozzle);

          const flame = new THREE.Mesh(flameGeo, flameMat);
          flame.rotation.x = Math.PI / 2;
          flame.position.set(offsetX, 0.48, 1.02);
          flame.visible = false;
          const glow = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: getFlameGlowTexture(),
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          glow.scale.set(0.95, 1.1, 1);
          flame.add(glow);
          this.chassis.add(flame);
          this.flames.push(flame);
        }

        // Seated CC0 Character Driver snugly resting on 0.38m wheelchair cushion
        this.driverGroup = new THREE.Group();
        this.driverGroup.position.set(0, 0.05, 0.03);
        this.chassis.add(this.driverGroup);

        const charMesh = modelsLib.clone(this.driverModelId, {
          targetHeight: 1.32,
          rotY: Math.PI,
          castShadow: this.enableShadow,
          receiveShadow: this.enableShadow,
        });
        this.driverGroup.add(charMesh);
        this.charWrapper = charMesh;

        const legL = modelsLib.findNode(charMesh, 'leg-left');
        const legR = modelsLib.findNode(charMesh, 'leg-right');
        const torsoB = modelsLib.findNode(charMesh, 'torso');
        const armL = modelsLib.findNode(charMesh, 'arm-left');
        const armR = modelsLib.findNode(charMesh, 'arm-right');
        const headB = modelsLib.findNode(charMesh, 'head');

        if (legL) legL.rotation.x = -1.35;
        if (legR) legR.rotation.x = -1.35;
        if (armL) {
          armL.rotation.x = -0.82;
          armL.rotation.z = 0.18;
        }
        if (armR) {
          armR.rotation.x = -0.82;
          armR.rotation.z = -0.18;
        }
        if (torsoB) {
          const scarf = new THREE.Mesh(
            new THREE.TorusGeometry(0.112, 0.026, 10, 20),
            new THREE.MeshStandardMaterial({ color: this.driverColor, roughness: 0.38 })
          );
          scarf.rotation.x = Math.PI / 2;
          scarf.position.set(0, 0.15, 0.015);
          torsoB.add(scarf);
        }

        this.charTorsoBone = torsoB;
        this.charArmLBone = armL;
        this.charArmRBone = armR;
        this.charHeadBone = headB;
        this.torsoPivot = torsoB || new THREE.Group();
        this.leftArm = armL || new THREE.Group();
        this.rightArm = armR || new THREE.Group();

        // Mount sunglasses & selectable hat cleanly on character head bone
        if (headB) {
          if (modelsLib.has('sunglasses') && this.hatId === 'none') {
            const shades = modelsLib.clone('sunglasses', {
              scale: 1.02,
              groundY: false,
              centerXZ: false,
              castShadow: this.enableShadow,
            });
            shades.position.set(0, 0.145, 0.095);
            headB.add(shades);
          }
          if (this.hatId !== 'none') {
            this._attachHatMesh(headB, 0.32, 0.0, 0.88, 1);
          }
        }
        return;
      }

      // Seat & Smooth Tubular Base Frame
      const seat = new THREE.Mesh(createSmoothBox(0.84, 0.14, 0.84, 0.2, 0.05), cushionMat);
      seat.position.set(0, 0.66, 0.02);
      seat.castShadow = this.enableShadow;
      seat.receiveShadow = this.enableShadow;
      this.chassis.add(seat);

      const frameGeo = createCapsule(0.052, 1.08);
      const frameLeft = new THREE.Mesh(frameGeo, frameMat);
      frameLeft.rotation.x = Math.PI / 2;
      frameLeft.position.set(-0.42, 0.56, -0.02);
      frameLeft.castShadow = this.enableShadow;
      this.chassis.add(frameLeft);

      const frameRight = frameLeft.clone();
      frameRight.position.x = 0.42;
      this.chassis.add(frameRight);

      // Rounded Footrest
      const footrest = new THREE.Mesh(createSmoothBox(0.68, 0.08, 0.34, 0.12, 0.03), frameMat);
      footrest.position.set(0, 0.28, -0.58);
      footrest.rotation.x = 0.16;
      footrest.castShadow = this.enableShadow;
      this.chassis.add(footrest);

      // Plush Rounded Backrest
      const backHeight = this.rigId === 'gamer' ? 0.96 : 0.72;
      const backWidth = this.rigId === 'gamer' ? 0.86 : 0.78;
      const backrest = new THREE.Mesh(createSmoothBox(backWidth, backHeight, 0.13, 0.22, 0.05), cushionMat);
      backrest.position.set(0, 0.68 + backHeight * 0.5, 0.42);
      backrest.rotation.x = 0.14;
      backrest.castShadow = this.enableShadow;
      backrest.receiveShadow = this.enableShadow;
      this.chassis.add(backrest);

      const backAccent = new THREE.Mesh(createCapsule(0.075, backWidth + 0.08), accentMat);
      backAccent.rotation.z = Math.PI / 2;
      backAccent.position.set(0, 0.68 + backHeight * 0.84, 0.45);
      backAccent.rotation.x = 0.14;
      backAccent.castShadow = this.enableShadow;
      this.chassis.add(backAccent);

      // Iconic 4Wheel-Challenge Rear Push Handles (L & R)
      const gripMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
      const handleGeo = createCapsule(0.036, 0.28);
      [-backWidth * 0.42, backWidth * 0.42].forEach((hx) => {
        const handle = new THREE.Mesh(handleGeo, gripMat);
        handle.rotation.x = Math.PI / 2 + 0.25;
        handle.position.set(hx, 0.68 + backHeight + 0.03, 0.56);
        handle.castShadow = this.enableShadow;
        this.chassis.add(handle);
      });

      // Smooth Capsule Armrests
      const armGeo = createCapsule(0.048, 0.66);
      const armL = new THREE.Mesh(armGeo, accentMat);
      armL.rotation.x = Math.PI / 2;
      armL.position.set(-0.45, 0.86, 0.08);
      armL.castShadow = this.enableShadow;
      this.chassis.add(armL);
      const armR = armL.clone();
      armR.position.x = 0.45;
      this.chassis.add(armR);

      // Rear Main Wheels
      const camber = this.rigId === 'sport' ? 0.14 : 0.05;
      const rearRimColor = this.rigId === 'gold' ? 0xfef08a : rig.accentColor;
      const hasLedRim = ['gamer', 'cyber', 'neon', 'rocket', 'gold'].includes(this.rigId);
      const leftRear = createWheel(0.54, 0x111827, rearRimColor, camber, hasLedRim, this.enableShadow);
      leftRear.holder.position.set(-0.56, 0.54, 0.2);
      this.chassis.add(leftRear.holder);
      this.leftWheel = leftRear.spinGroup;

      const rightRear = createWheel(0.54, 0x111827, rearRimColor, -camber, hasLedRim, this.enableShadow);
      rightRear.holder.position.set(0.56, 0.54, 0.2);
      this.chassis.add(rightRear.holder);
      this.rightWheel = rightRear.spinGroup;

      // Front Caster Wheels
      const casterGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.09, 14);
      const casterMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
      this.casterL = new THREE.Group();
      this.casterL.position.set(-0.38, 0.18, -0.52);
      const casterWheelL = new THREE.Mesh(casterGeo, casterMat);
      casterWheelL.rotation.z = Math.PI / 2;
      casterWheelL.castShadow = this.enableShadow;
      this.casterL.add(casterWheelL);
      this.chassis.add(this.casterL);

      this.casterR = new THREE.Group();
      this.casterR.position.set(0.38, 0.18, -0.52);
      const casterWheelR = casterWheelL.clone();
      this.casterR.add(casterWheelR);
      this.chassis.add(this.casterR);

      // Thrusters (smooth rounded plasma flames, zero pointy cones)
      const nozzleCount = this.rigId === 'rocket' ? 2 : 1;
      const nozzleGeo = new THREE.CylinderGeometry(0.095, 0.13, 0.34, 16);
      const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.25 });
      const flameGeo = createCapsule(0.12, 0.58);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a });

      for (let i = 0; i < nozzleCount; i++) {
        const offsetX = nozzleCount === 2 ? (i === 0 ? -0.22 : 0.22) : 0;
        const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
        nozzle.rotation.x = Math.PI / 2;
        nozzle.position.set(offsetX, 0.56, 0.66);
        nozzle.castShadow = this.enableShadow;
        this.chassis.add(nozzle);

        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.rotation.x = Math.PI / 2;
        flame.position.set(offsetX, 0.56, 1.08);
        flame.visible = false;
        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: getFlameGlowTexture(),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        glow.scale.set(0.95, 1.1, 1);
        flame.add(glow);
        this.chassis.add(flame);
        this.flames.push(flame);
      }

      // Stylized 4Wheel-Challenge Toy Driver Character
      this.driverGroup = new THREE.Group();
      this.driverGroup.position.set(0, 0.72, 0.08);
      this.chassis.add(this.driverGroup);

      const suitMat = new THREE.MeshStandardMaterial({ color: this.driverColor, roughness: 0.42 });
      const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c7a1, roughness: 0.45 });
      const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });

      // Legs (blue denim + white rounded sneakers)
      const legGeo = createCapsule(0.095, 0.52);
      const shoeGeo = new THREE.SphereGeometry(0.115, 14, 12);
      [-0.18, 0.18].forEach((lx) => {
        const leg = new THREE.Mesh(legGeo, pantsMat);
        leg.rotation.x = Math.PI / 2;
        leg.position.set(lx, 0.08, -0.25);
        leg.castShadow = this.enableShadow;
        this.driverGroup.add(leg);

        const shoe = new THREE.Mesh(shoeGeo, shoeMat);
        shoe.scale.set(0.95, 0.85, 1.35);
        shoe.position.set(lx, 0.06, -0.52);
        shoe.castShadow = this.enableShadow;
        this.driverGroup.add(shoe);
      });

      // Upper body pivot so torso leans dynamically
      this.torsoPivot = new THREE.Group();
      this.torsoPivot.position.set(0, 0.12, 0.04);
      this.driverGroup.add(this.torsoPivot);

      const torso = new THREE.Mesh(createCapsule(0.22, 0.56), suitMat);
      torso.scale.set(1.12, 1.0, 0.72);
      torso.position.set(0, 0.28, 0);
      torso.castShadow = this.enableShadow;
      this.torsoPivot.add(torso);

      // Cute Rounded Toy Head, Eyes, Sunglasses/Beanie
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16), skinMat);
      head.position.set(0, 0.72, -0.02);
      head.castShadow = this.enableShadow;
      this.torsoPivot.add(head);

      const eyeGeo = new THREE.SphereGeometry(0.032, 10, 8);
      [-0.08, 0.08].forEach((ex) => {
        const eye = new THREE.Mesh(eyeGeo, darkMat);
        eye.position.set(ex, 0.74, -0.22);
        this.torsoPivot.add(eye);
      });

      if (this.hatId === 'none') {
        const beanieMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
        const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.238, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), beanieMat);
        beanie.position.set(0, 0.75, -0.02);
        this.torsoPivot.add(beanie);
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.036, 10, 22), beanieMat);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.set(0, 0.78, -0.02);
        this.torsoPivot.add(cuff);
      } else if (this.hatId === 'crown') {
        const crownMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.22 });
        const base = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 12, 22), crownMat);
        base.rotation.x = Math.PI / 2;
        base.position.set(0, 0.96, -0.02);
        this.torsoPivot.add(base);
        for (let i = 0; i < 4; i++) {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), crownMat);
          const ang = (i * Math.PI) / 2;
          orb.position.set(Math.cos(ang) * 0.16, 1.03, -0.02 + Math.sin(ang) * 0.16);
          this.torsoPivot.add(orb);
        }
      } else if (this.hatId === 'horns') {
        const hornMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28 });
        const hornL = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.042, 10, 16, Math.PI * 0.7), hornMat);
        hornL.position.set(-0.18, 0.94, -0.02);
        hornL.rotation.z = 2.1;
        this.torsoPivot.add(hornL);
        const hornR = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.042, 10, 16, Math.PI * 0.7), hornMat);
        hornR.position.set(0.18, 0.94, -0.02);
        hornR.rotation.z = -0.3;
        this.torsoPivot.add(hornR);
      } else if (this.hatId === 'cap') {
        const capMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
        dome.position.set(0, 0.77, -0.02);
        this.torsoPivot.add(dome);
        const brim = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), capMat);
        brim.scale.set(1.05, 0.18, 0.85);
        brim.position.set(0, 0.85, -0.22);
        this.torsoPivot.add(brim);
      }

      // Smooth Capsule Arms with Toy Hands
      const armDriverGeo = createCapsule(0.075, 0.42);
      const handGeo = new THREE.SphereGeometry(0.082, 12, 10);
      this.leftArm = new THREE.Mesh(armDriverGeo, suitMat);
      this.leftArm.position.set(-0.32, 0.34, -0.08);
      this.leftArm.rotation.x = 0.72;
      this.leftArm.castShadow = this.enableShadow;
      const handL = new THREE.Mesh(handGeo, skinMat);
      handL.position.set(0, -0.22, 0);
      this.leftArm.add(handL);
      this.torsoPivot.add(this.leftArm);

      this.rightArm = new THREE.Mesh(armDriverGeo, suitMat);
      this.rightArm.position.set(0.32, 0.34, -0.08);
      this.rightArm.rotation.x = 0.72;
      this.rightArm.castShadow = this.enableShadow;
      const handR = new THREE.Mesh(handGeo, skinMat);
      handR.position.set(0, -0.22, 0);
      this.rightArm.add(handR);
      this.torsoPivot.add(this.rightArm);
    }

    sync(phys, dt, inputSteer, simTime) {
      this.root.position.copy(phys.pos);
      this.root.rotation.y = phys.yaw;

      // Wheelie pitch & mid-air flip
      const totalPitch = phys.wheeliePitch + phys.airFlipAngle;
      this.tiltPivot.rotation.x = totalPitch;

      // Chassis squash & lean
      const invSqrt = 1 / Math.sqrt(Math.max(0.5, phys.squash));
      this.chassis.scale.set(invSqrt, phys.squash, invSqrt);

      if (phys.tumbleTimer > 0) {
        this.chassis.rotation.z += 11 * dt;
        this.chassis.rotation.x += 7 * dt;
      } else {
        this.chassis.rotation.z = FourWheel.physics.lerp(this.chassis.rotation.z, -phys.visualRoll, Math.min(1, dt * 12));
        this.chassis.rotation.x = FourWheel.physics.lerp(this.chassis.rotation.x, 0, Math.min(1, dt * 12));
      }

      // Spin rear wheels based on forward velocity + turn differential
      const fx = -Math.sin(phys.yaw);
      const fz = -Math.cos(phys.yaw);
      const fwdSpeed = phys.vel.x * fx + phys.vel.z * fz;
      const wheelSpin = (fwdSpeed / 0.54) * dt;
      this.leftWheel.rotation.x -= wheelSpin - phys.angularYaw * 0.4 * dt;
      this.rightWheel.rotation.x -= wheelSpin + phys.angularYaw * 0.4 * dt;

      // Caster swivel
      const targetCaster = -(inputSteer || 0) * 0.5;
      this.casterL.rotation.y = FourWheel.physics.lerp(this.casterL.rotation.y, targetCaster, Math.min(1, dt * 14));
      this.casterR.rotation.y = this.casterL.rotation.y;

      // Driver expressive leaning & arm pumping
      const pump = phys.grounded && Math.abs(fwdSpeed) > 2 ? Math.sin(simTime * 14) * 0.16 : 0;
      if (this.charTorsoBone) {
        if (phys.finished) {
          if (this.charArmLBone) this.charArmLBone.rotation.x = -2.6;
          if (this.charArmRBone) this.charArmRBone.rotation.x = -2.6;
          this.charTorsoBone.rotation.x = Math.sin(simTime * 8) * 0.1;
        } else if (!phys.grounded) {
          if (this.charArmLBone) this.charArmLBone.rotation.x = -2.2;
          if (this.charArmRBone) this.charArmRBone.rotation.x = -2.2;
          this.charTorsoBone.rotation.x = 0.22;
        } else {
          if (this.charArmLBone) this.charArmLBone.rotation.x = -0.82 + pump;
          if (this.charArmRBone) this.charArmRBone.rotation.x = -0.82 - pump;
          this.charTorsoBone.rotation.x = phys.isBoosting ? -0.18 : FourWheel.physics.clamp(fwdSpeed * 0.01, -0.12, 0.22);
        }
        this.charTorsoBone.rotation.z = (inputSteer || 0) * 0.16;
      } else {
        if (phys.finished) {
          this.leftArm.rotation.x = -2.4;
          this.rightArm.rotation.x = -2.4;
          this.torsoPivot.rotation.x = Math.sin(simTime * 8) * 0.1;
        } else if (!phys.grounded) {
          this.leftArm.rotation.x = -1.7;
          this.rightArm.rotation.x = -1.7;
          this.torsoPivot.rotation.x = -0.18;
        } else {
          this.leftArm.rotation.x = 0.72 + pump;
          this.rightArm.rotation.x = 0.72 - pump;
          this.torsoPivot.rotation.x = phys.isBoosting ? 0.22 : FourWheel.physics.clamp(-fwdSpeed * 0.012, -0.3, 0.15);
        }
        this.torsoPivot.rotation.z = -(inputSteer || 0) * 0.18;
      }

      // Thruster flames
      const showFlame = phys.isBoosting || phys.boostPadTimer > 0;
      for (let i = 0; i < this.flames.length; i++) {
        const f = this.flames[i];
        f.visible = showFlame;
        if (showFlame) {
          const pulse = 0.85 + Math.sin(simTime * 42 + i) * 0.25;
          f.scale.set(1, pulse * (phys.boostPadTimer > 0 ? 1.45 : 1.0), 1);
        }
      }

      // Blob shadow & underglow aura visibility & scale
      this.blobShadow.visible = phys.respawnTimer <= 0;
      const heightFade = phys.grounded ? 1 : 0.45;
      this.blobShadow.material.opacity = 0.32 * heightFade;
      const s = phys.grounded ? 1 : 0.82;
      this.blobShadow.scale.set(s, s, 1);

      if (this.auraRing) {
        this.auraRing.visible = phys.respawnTimer <= 0;
        const pulse = showFlame ? 1.16 + Math.sin(simTime * 22) * 0.08 : 0.96 + Math.sin(simTime * 4) * 0.04;
        this.auraRing.scale.set(pulse, pulse, 1);
        this.auraRing.material.opacity = (showFlame ? 0.65 : 0.24) * heightFade;
      }
    }
  }

  class ParticleSystem {
    constructor(scene, maxParticles) {
      this.scene = scene;
      this.particles = [];
      this.rings = [];

      const geo = new THREE.SphereGeometry(0.15, 10, 8);
      const count = maxParticles || 120;
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false;
        scene.add(mesh);
        this.particles.push({
          mesh,
          vel: new THREE.Vector3(),
          life: 0,
          maxLife: 1,
          gravity: 12,
          spin: new THREE.Vector3(),
        });
      }

      const ringGeo = new THREE.TorusGeometry(1, 0.12, 8, 28);
      for (let i = 0; i < 8; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
        const mesh = new THREE.Mesh(ringGeo, mat);
        mesh.rotation.x = Math.PI / 2;
        mesh.visible = false;
        scene.add(mesh);
        this.rings.push({ mesh, life: 0, maxLife: 0.45, maxScale: 6 });
      }
      this.cursor = 0;
      this.ringCursor = 0;
    }

    emit(pos, vel, color, size, life, gravity) {
      const p = this.particles[this.cursor];
      this.cursor = (this.cursor + 1) % this.particles.length;

      p.mesh.position.copy(pos);
      p.mesh.scale.setScalar(size || 1);
      p.mesh.material.color.setHex(color || 0xffffff);
      p.mesh.material.opacity = 1;
      p.mesh.visible = true;

      p.vel.copy(vel);
      p.life = life || 0.5;
      p.maxLife = p.life;
      p.gravity = gravity !== undefined ? gravity : 12;
      p.spin.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    }

    emitBurst(pos, count, colors, speed, gravity) {
      const palette = colors || [0xfbbf24, 0x38bdf8, 0xff6b2b];
      const spd = speed || 8;
      const v = new THREE.Vector3();
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const up = 0.35 + Math.random() * 0.85;
        const mag = spd * (0.4 + Math.random() * 0.7);
        v.set(Math.cos(ang) * mag, up * mag, Math.sin(ang) * mag);
        const col = palette[i % palette.length];
        this.emit(pos, v, col, 0.7 + Math.random() * 0.7, 0.45 + Math.random() * 0.45, gravity !== undefined ? gravity : 16);
      }
    }

    emitDust(pos, color) {
      const v = new THREE.Vector3((Math.random() - 0.5) * 2.5, 1 + Math.random() * 2, (Math.random() - 0.5) * 2.5);
      this.emit(pos, v, color || 0xe2e8f0, 0.65, 0.35, 3);
    }

    emitDriftSpark(pos, yaw) {
      const rx = Math.cos(yaw) * 0.55;
      const rz = -Math.sin(yaw) * 0.55;
      const bx = Math.sin(yaw) * 0.45;
      const bz = Math.cos(yaw) * 0.45;
      const side = Math.random() < 0.5 ? -1 : 1;
      const spawn = new THREE.Vector3(pos.x + rx * side + bx, pos.y + 0.18, pos.z + rz * side + bz);
      const vel = new THREE.Vector3(
        bx * 3.5 + (Math.random() - 0.5) * 2.4,
        1.8 + Math.random() * 2.2,
        bz * 3.5 + (Math.random() - 0.5) * 2.4
      );
      this.emit(spawn, vel, Math.random() < 0.5 ? 0xfbbf24 : 0x38bdf8, 0.48, 0.24, 9);
    }

    emitWheelTrail(pos, yaw, color) {
      const rx = Math.cos(yaw) * 0.52;
      const rz = -Math.sin(yaw) * 0.52;
      const bx = Math.sin(yaw) * 0.45;
      const bz = Math.cos(yaw) * 0.45;
      const v = new THREE.Vector3(bx * 3 + (Math.random() - 0.5) * 1.4, 1.2 + Math.random() * 1.2, bz * 3 + (Math.random() - 0.5) * 1.4);
      const leftPos = new THREE.Vector3(pos.x - rx + bx, pos.y + 0.25, pos.z - rz + bz);
      const rightPos = new THREE.Vector3(pos.x + rx + bx, pos.y + 0.25, pos.z + rz + bz);
      this.emit(leftPos, v, color || 0xf97316, 0.55, 0.28, 2);
      this.emit(rightPos, v, color || 0xf97316, 0.55, 0.28, 2);
    }

    emitConfetti(pos, count) {
      const palette = [0xfbbf24, 0x22c55e, 0x38bdf8, 0xec4899, 0xa855f7, 0xff6b2b];
      const v = new THREE.Vector3();
      const total = count || 45;
      for (let i = 0; i < total; i++) {
        const ang = Math.random() * Math.PI * 2;
        const mag = 4 + Math.random() * 9;
        v.set(Math.cos(ang) * mag, 6 + Math.random() * 9, Math.sin(ang) * mag);
        this.emit(pos, v, palette[i % palette.length], 0.85 + Math.random() * 0.5, 1.4 + Math.random() * 0.8, 7.5);
      }
    }

    emitShockwave(pos, maxRadius, color) {
      const r = this.rings[this.ringCursor];
      this.ringCursor = (this.ringCursor + 1) % this.rings.length;
      r.mesh.position.set(pos.x, pos.y + 0.35, pos.z);
      r.mesh.scale.setScalar(0.3);
      r.mesh.material.color.setHex(color || 0x38bdf8);
      r.mesh.material.opacity = 0.95;
      r.mesh.visible = true;
      r.life = 0.42;
      r.maxLife = 0.42;
      r.maxScale = maxRadius || 6.5;
    }

    emitLandingRing(pos, intensity, color) {
      const r = this.rings[this.ringCursor];
      this.ringCursor = (this.ringCursor + 1) % this.rings.length;
      const strength = Math.max(0.35, Math.min(1, intensity || 0.6));
      r.mesh.position.set(pos.x, pos.y + 0.12, pos.z);
      r.mesh.scale.setScalar(0.35);
      r.mesh.material.color.setHex(color || 0xe2e8f0);
      r.mesh.material.opacity = 0.65 * strength;
      r.mesh.visible = true;
      r.life = 0.34;
      r.maxLife = 0.34;
      r.maxScale = 1.8 + strength * 1.9;
    }

    emitTrailBurst(pos, yaw, color) {
      const bx = Math.sin(yaw) * 0.65;
      const bz = Math.cos(yaw) * 0.65;
      const origin = new THREE.Vector3(pos.x + bx, pos.y + 0.42, pos.z + bz);
      this.emitBurst(origin, 8, [color || 0xf97316, 0xfef08a, 0xffffff], 7.5, 4);
    }

    update(dt) {
      const shrink = Math.pow(0.4, dt);
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (p.life <= 0) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.mesh.visible = false;
          continue;
        }
        p.vel.y -= p.gravity * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += p.spin.x * dt;
        p.mesh.rotation.y += p.spin.y * dt;
        const t = p.life / p.maxLife;
        p.mesh.material.opacity = t;
        p.mesh.scale.multiplyScalar(shrink);
      }

      for (let i = 0; i < this.rings.length; i++) {
        const r = this.rings[i];
        if (r.life <= 0) continue;
        r.life -= dt;
        if (r.life <= 0) {
          r.mesh.visible = false;
          continue;
        }
        const progress = 1 - r.life / r.maxLife;
        const scale = 0.4 + progress * r.maxScale;
        r.mesh.scale.setScalar(scale);
        r.mesh.material.opacity = (1 - progress) * 0.9;
      }
    }
  }

  FourWheel.wheelchair = {
    RIG_CATALOG,
    DRIVER_COLORS,
    DRIVER_HATS,
    getRigDef,
    WheelchairMesh,
    ParticleSystem,
  };
})(window);
