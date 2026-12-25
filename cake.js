import * as THREE from 'three';
import { createGlowTexture, createSignTexture, createSmokeTexture, createWoodTexture } from './textures.js';

export function createCakePavilion(scene, { onAllCandlesOut, onCakeCut } = {}) {
  const pavilion = new THREE.Group();
  pavilion.position.set(9.4, 0, 3.0);
  pavilion.rotation.y = -0.35;
  scene.add(pavilion);

  const glowTex = createGlowTexture('rgba(255,244,204,1)', 'rgba(255,190,95,0.48)');
  const smokeTex = createSmokeTexture();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x8f6647,
    map: createWoodTexture('#785236', '#4a301c', 6),
    roughness: 0.78,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x563924,
    roughness: 0.85,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef5fc, roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xedc165,
    metalness: 0.72,
    roughness: 0.25,
  });

  // ── Octagonal Timber Gazebo ───────────────────────────────────────
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(3.25, 3.45, 0.22, 8),
    woodMat
  );
  floor.position.y = 0.11;
  floor.receiveShadow = true;
  floor.castShadow = true;
  pavilion.add(floor);

  const pillarRadius = 2.75;
  const eaveY = 3.25;
  const lampLights = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * pillarRadius;
    const pz = Math.sin(a) * pillarRadius;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, eaveY, 8), darkWoodMat);
    pillar.position.set(px, eaveY / 2 + 0.12, pz);
    pillar.castShadow = true;
    pavilion.add(pillar);

    // Fairy light cluster under eave corner
    const fairy = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffe09c,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.85,
      })
    );
    fairy.position.set(px * 0.96, eaveY + 0.02, pz * 0.96);
    fairy.scale.set(0.65, 0.65, 1);
    pavilion.add(fairy);
    lampLights.push({ sprite: fairy, phase: i * 1.1 });
  }

  // Eave fascia ring + fairy bulbs
  const eaveRing = new THREE.Mesh(
    new THREE.TorusGeometry(pillarRadius, 0.1, 8, 24),
    darkWoodMat
  );
  eaveRing.rotation.x = Math.PI / 2;
  eaveRing.position.y = eaveY + 0.05;
  pavilion.add(eaveRing);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: i % 2 === 0 ? 0xffe5a8 : 0xffba73,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.72,
      })
    );
    s.position.set(Math.cos(a) * (pillarRadius + 0.06), eaveY - 0.06, Math.sin(a) * (pillarRadius + 0.06));
    s.scale.set(0.38, 0.38, 1);
    pavilion.add(s);
    lampLights.push({ sprite: s, phase: i * 0.5 });
  }

  // Low festive railing between back pillars (leaves front opening completely clear)
  for (let i = 3; i < 6; i++) {
    const a1 = (i / 6) * Math.PI * 2;
    const a2 = ((i + 1) / 6) * Math.PI * 2;
    const p1 = new THREE.Vector3(Math.cos(a1) * pillarRadius, 0.85, Math.sin(a1) * pillarRadius);
    const p2 = new THREE.Vector3(Math.cos(a2) * pillarRadius, 0.85, Math.sin(a2) * pillarRadius);
    const mid = p1.clone().lerp(p2, 0.5);
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(p1.distanceTo(p2), 0.1, 0.1),
      woodMat
    );
    rail.position.copy(mid);
    rail.lookAt(p2.x + pavilion.position.x, mid.y, p2.z + pavilion.position.z);
    pavilion.add(rail);
  }

  // Octagonal snow-capped roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.75, 1.85, 8), darkWoodMat);
  roof.position.y = eaveY + 0.96;
  roof.castShadow = true;
  pavilion.add(roof);

  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(3.84, 1.5, 8), snowMat);
  roofSnow.position.y = eaveY + 1.18;
  pavilion.add(roofSnow);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), goldMat);
  finial.position.y = eaveY + 1.98;
  pavilion.add(finial);

  // Hanging central warm pendant lantern (kept high so it never overlaps the candles)
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), goldMat);
  chain.position.y = eaveY - 0.16;
  pavilion.add(chain);
  const pendant = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffeba8 })
  );
  pendant.position.y = eaveY - 0.4;
  pavilion.add(pendant);
  const pendantHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffcf7a,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.45,
    })
  );
  pendantHalo.position.y = eaveY - 0.4;
  pendantHalo.scale.set(1.25, 1.25, 1);
  pavilion.add(pendantHalo);

  const gazeboLight = new THREE.PointLight(0xffd288, 3.8, 12, 1.45);
  gazeboLight.position.set(0, 2.85, 0);
  pavilion.add(gazeboLight);

  // ── Festive Cake Table ────────────────────────────────────────────
  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.92, 16), darkWoodMat);
  tableBase.position.y = 0.66;
  tableBase.castShadow = true;
  pavilion.add(tableBase);

  const clothMat = new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.85 });
  const tablecloth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.14, 32), clothMat);
  tablecloth.position.y = 1.12;
  tablecloth.receiveShadow = true;
  tablecloth.castShadow = true;
  pavilion.add(tablecloth);

  const clothDrape = new THREE.Mesh(
    new THREE.CylinderGeometry(1.22, 1.32, 0.56, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x9b2d34, roughness: 0.88, side: THREE.DoubleSide })
  );
  clothDrape.position.y = 0.86;
  pavilion.add(clothDrape);

  const tableTrim = new THREE.Mesh(new THREE.TorusGeometry(1.21, 0.025, 8, 40), goldMat);
  tableTrim.rotation.x = Math.PI / 2;
  tableTrim.position.y = 1.18;
  pavilion.add(tableTrim);

  // Subtle plaque "25 DEC" leaning in front of the cake
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.22, 0.04),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('25 DEC', 'MAKE A WISH', '#5c262b', '#ffe8be'),
      roughness: 0.45,
    })
  );
  plaque.position.set(0, 1.31, 0.94);
  plaque.rotation.x = -0.22;
  pavilion.add(plaque);

  // ── Two-Tier Birthday Cake on Gold Pedestal ───────────────────────
  const cakeRoot = new THREE.Group();
  cakeRoot.position.set(0, 1.2, 0);
  pavilion.add(cakeRoot);

  const pedestalStem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.18, 24), goldMat);
  pedestalStem.position.y = 0.09;
  cakeRoot.add(pedestalStem);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.72, 0.05, 36),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1 })
  );
  plate.position.y = 0.2;
  plate.receiveShadow = true;
  cakeRoot.add(plate);

  const plateRim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.02, 8, 40), goldMat);
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = 0.21;
  cakeRoot.add(plateRim);

  // Frosting & sponge materials
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff5e6, roughness: 0.58 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xf7d2d4, roughness: 0.52 });
  const berryDripMat = new THREE.MeshStandardMaterial({ color: 0xc23442, roughness: 0.22, metalness: 0.08 });
  const spongeMat = new THREE.MeshStandardMaterial({ color: 0xe6b877, roughness: 0.85 });
  const jamMat = new THREE.MeshStandardMaterial({ color: 0xb82838, roughness: 0.3 });

  // Lower cake tier (with cuttable slice gap!)
  const sliceAngle = Math.PI / 4.2; // ~43 degrees wedge
  const lowerStart = sliceAngle;
  const lowerSweep = Math.PI * 2 - sliceAngle;
  const lowerR = 0.58;
  const lowerH = 0.34;
  const cakeHitMeshes = [];

  const mainLowerGeo = new THREE.CylinderGeometry(lowerR, lowerR, lowerH, 36, 1, false, lowerStart, lowerSweep);
  const mainLower = new THREE.Mesh(mainLowerGeo, creamMat);
  mainLower.position.y = 0.22 + lowerH / 2;
  mainLower.castShadow = true;
  mainLower.userData = { type: 'cake' };
  cakeRoot.add(mainLower);
  cakeHitMeshes.push(mainLower);

  // Inner exposed sponge faces when cut
  const exposedGroup = new THREE.Group();
  for (const ang of [0, lowerStart]) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(lowerR, lowerH), spongeMat);
    face.position.set(
      Math.sin(ang) * (lowerR / 2),
      0.22 + lowerH / 2,
      Math.cos(ang) * (lowerR / 2)
    );
    face.rotation.y = ang + (ang === 0 ? Math.PI / 2 : -Math.PI / 2);
    exposedGroup.add(face);

    const jamStripe = new THREE.Mesh(new THREE.PlaneGeometry(lowerR * 0.98, 0.055), jamMat);
    jamStripe.position.set(
      Math.sin(ang) * (lowerR / 2),
      0.22 + lowerH * 0.5,
      Math.cos(ang) * (lowerR / 2)
    );
    jamStripe.rotation.y = ang + (ang === 0 ? Math.PI / 2 : -Math.PI / 2);
    exposedGroup.add(jamStripe);
  }
  exposedGroup.visible = false;
  cakeRoot.add(exposedGroup);

  // Glossy berry drip rim beads around lower tier (outside slice wedge)
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const a = lowerStart + t * (lowerSweep - 0.14) + 0.07;
    const dropLen = 0.075 + (i % 3) * 0.04;
    const dx = Math.sin(a) * (lowerR + 0.008);
    const dz = Math.cos(a) * (lowerR + 0.008);
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, dropLen, 8), berryDripMat);
    drop.position.set(dx, 0.56 - dropLen / 2, dz);
    cakeRoot.add(drop);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.027, 8, 8), berryDripMat);
    bead.position.set(dx, 0.56 - dropLen, dz);
    cakeRoot.add(bead);
  }

  // Piped frosting pearls around lower base
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), blushMat);
    pearl.position.set(Math.sin(a) * (lowerR + 0.02), 0.245, Math.cos(a) * (lowerR + 0.02));
    cakeRoot.add(pearl);
  }

  // Separate movable slice group!
  const sliceGroup = new THREE.Group();
  const sliceBody = new THREE.Mesh(
    new THREE.CylinderGeometry(lowerR, lowerR, lowerH, 12, 1, false, 0, sliceAngle),
    creamMat
  );
  sliceBody.position.y = 0.22 + lowerH / 2;
  sliceBody.castShadow = true;
  sliceBody.userData = { type: 'cake' };
  sliceGroup.add(sliceBody);
  cakeHitMeshes.push(sliceBody);

  // Exposed sponge walls on the slice
  for (const ang of [0, sliceAngle]) {
    const sFace = new THREE.Mesh(new THREE.PlaneGeometry(lowerR, lowerH), spongeMat);
    sFace.position.set(
      Math.sin(ang) * (lowerR / 2),
      0.22 + lowerH / 2,
      Math.cos(ang) * (lowerR / 2)
    );
    sFace.rotation.y = ang + (ang === 0 ? -Math.PI / 2 : Math.PI / 2);
    sliceGroup.add(sFace);

    const sJam = new THREE.Mesh(new THREE.PlaneGeometry(lowerR * 0.98, 0.055), jamMat);
    sJam.position.set(
      Math.sin(ang) * (lowerR / 2),
      0.22 + lowerH * 0.5,
      Math.cos(ang) * (lowerR / 2)
    );
    sJam.rotation.y = ang + (ang === 0 ? -Math.PI / 2 : Math.PI / 2);
    sliceGroup.add(sJam);
  }
  // Plump glossy berry topper on slice
  const sliceBerry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), berryDripMat);
  sliceBerry.scale.set(0.95, 1.15, 0.95);
  sliceBerry.position.set(Math.sin(sliceAngle * 0.5) * 0.36, 0.6, Math.cos(sliceAngle * 0.5) * 0.36);
  sliceGroup.add(sliceBerry);
  cakeRoot.add(sliceGroup);

  // Dessert plate waiting for the cut slice
  const dessertPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.33, 0.035, 28),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
  );
  dessertPlate.position.set(0.7, 0.035, 0.68);
  cakeRoot.add(dessertPlate);
  const dpRim = new THREE.Mesh(new THREE.TorusGeometry(0.375, 0.014, 6, 32), goldMat);
  dpRim.rotation.x = Math.PI / 2;
  dpRim.position.set(0.7, 0.05, 0.68);
  cakeRoot.add(dpRim);

  // Upper cake tier
  const upperR = 0.39;
  const upperH = 0.28;
  const upperTier = new THREE.Mesh(
    new THREE.CylinderGeometry(upperR, upperR, upperH, 32),
    blushMat
  );
  upperTier.position.y = 0.56 + upperH / 2;
  upperTier.castShadow = true;
  upperTier.userData = { type: 'cake' };
  cakeRoot.add(upperTier);
  cakeHitMeshes.push(upperTier);

  // Frosting pearl ring around upper tier
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), creamMat);
    p.position.set(Math.sin(a) * (upperR + 0.01), 0.58, Math.cos(a) * (upperR + 0.01));
    cakeRoot.add(p);
  }
  // Plump strawberries around upper crown rim
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), berryDripMat);
    berry.scale.set(0.95, 1.15, 0.95);
    berry.position.set(Math.sin(a) * 0.33, 0.875, Math.cos(a) * 0.33);
    cakeRoot.add(berry);
  }

  // ── Golden Cake Knife (animated during ceremony) ──────────────────
  const knifeGroup = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0xf5ebd8, roughness: 0.4 })
  );
  handle.rotation.z = Math.PI / 2;
  handle.position.x = -0.18;
  knifeGroup.add(handle);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.065), goldMat);
  blade.position.x = 0.16;
  knifeGroup.add(blade);
  knifeGroup.position.set(-0.78, 0.04, 0.55);
  knifeGroup.rotation.set(0, 0.45, 0);
  cakeRoot.add(knifeGroup);

  // ── 7 Interactive Birthday Candles ────────────────────────────────
  const candleColors = [0xff8c94, 0xffd166, 0xfff0d4, 0x8be2cb, 0xff8c94, 0xffd166, 0xfff0d4];
  const candles = [];
  const smokeWisps = [];

  for (let i = 0; i < 7; i++) {
    const isCenter = i === 0;
    const a = isCenter ? 0 : ((i - 1) / 6) * Math.PI * 2;
    const rad = isCenter ? 0 : 0.21;
    const cx = Math.sin(a) * rad;
    const cz = Math.cos(a) * rad;
    const h = isCenter ? 0.28 : 0.23;

    const cGroup = new THREE.Group();
    cGroup.position.set(cx, 0.84, cz);

    const wax = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, h, 10),
      new THREE.MeshStandardMaterial({ color: candleColors[i], roughness: 0.45 })
    );
    wax.position.y = h / 2;
    wax.userData = { type: 'candle', candleIndex: i };
    cGroup.add(wax);
    cakeHitMeshes.push(wax);

    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.045, 6),
      new THREE.MeshBasicMaterial({ color: 0x241c18 })
    );
    wick.position.y = h + 0.02;
    cGroup.add(wick);

    const flamePivot = new THREE.Group();
    flamePivot.position.y = h + 0.04;
    const flameGeo = new THREE.ConeGeometry(0.026, 0.11, 8);
    flameGeo.translate(0, 0.055, 0);
    const flameMesh = new THREE.Mesh(
      flameGeo,
      new THREE.MeshBasicMaterial({ color: 0xffd970 })
    );
    flamePivot.add(flameMesh);

    const coreGeo = new THREE.ConeGeometry(0.013, 0.06, 8);
    coreGeo.translate(0, 0.035, 0);
    const core = new THREE.Mesh(
      coreGeo,
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    flamePivot.add(core);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffb84d,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.85,
      })
    );
    halo.position.y = 0.06;
    halo.scale.set(0.32, 0.32, 1);
    flamePivot.add(halo);
    cGroup.add(flamePivot);
    cakeRoot.add(cGroup);

    candles.push({
      group: cGroup,
      flamePivot,
      halo,
      lit: true,
      health: 1.0, // blown down from 1 -> 0
      seed: i * 1.47,
      topWorldOffset: new THREE.Vector3(cx, 0.84 + h + 0.08, cz),
    });
  }

  // Dedicated dynamic candle glow light right above cake
  const candleLight = new THREE.PointLight(0xffb854, 2.8, 7.5, 1.8);
  candleLight.position.set(0, 1.25, 0);
  cakeRoot.add(candleLight);

  function spawnSmoke(offsetLocal) {
    for (let k = 0; k < 4; k++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: smokeTex,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        })
      );
      s.position.copy(offsetLocal).add(new THREE.Vector3(0, k * 0.06, 0));
      s.scale.setScalar(0.14);
      cakeRoot.add(s);
      smokeWisps.push({
        sprite: s,
        age: -k * 0.12,
        life: 1.6 + Math.random() * 0.5,
        driftX: (Math.random() - 0.5) * 0.35,
        driftZ: (Math.random() - 0.5) * 0.35,
      });
    }
  }

  // ── Confetti Burst Inside Pavilion ────────────────────────────────
  const confetti = [];
  const confettiColors = [0xffd166, 0xff7b89, 0x7ef2d4, 0xfff3d9, 0x8ec5ff];
  function burstConfetti() {
    const geo = new THREE.PlaneGeometry(0.08, 0.05);
    for (let i = 0; i < 65; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: confettiColors[i % confettiColors.length],
        side: THREE.DoubleSide,
      });
      const piece = new THREE.Mesh(geo, mat);
      piece.position.set((Math.random() - 0.5) * 0.35, 0.9, (Math.random() - 0.5) * 0.35);
      cakeRoot.add(piece);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.1 + Math.random() * 2.2;
      confetti.push({
        mesh: piece,
        vel: new THREE.Vector3(Math.cos(a) * spd, 2.2 + Math.random() * 2.1, Math.sin(a) * spd),
        rot: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
        age: 0,
        life: 2.6 + Math.random() * 0.8,
      });
    }
  }

  // ── Ceremony States ───────────────────────────────────────────────
  let blowIntensity = 0; // 0..1 active blowing strength
  let cutState = 'whole'; // 'whole' | 'cutting' | 'cut'
  let cutProgress = 0;
  let allOutTriggered = false;

  function setBlowIntensity(val) {
    blowIntensity = THREE.MathUtils.clamp(val, 0, 1);
  }

  function extinguishNextCandle() {
    const lit = candles.filter((c) => c.lit);
    if (lit.length === 0) return false;
    const c = lit[Math.floor(Math.random() * lit.length)];
    c.lit = false;
    c.health = 0;
    c.flamePivot.visible = false;
    spawnSmoke(c.topWorldOffset);
    const remaining = candles.filter((x) => x.lit).length;
    if (remaining === 0 && !allOutTriggered) {
      allOutTriggered = true;
      burstConfetti();
      if (onAllCandlesOut) onAllCandlesOut();
    }
    return true;
  }

  function blowAllCandles() {
    let anyExtinguished = false;
    for (const c of candles) {
      if (c.lit) {
        c.lit = false;
        c.health = 0;
        c.flamePivot.visible = false;
        spawnSmoke(c.topWorldOffset);
        anyExtinguished = true;
      }
    }
    if (anyExtinguished && !allOutTriggered) {
      allOutTriggered = true;
      burstConfetti();
      if (onAllCandlesOut) onAllCandlesOut();
    }
  }

  function relightCandles() {
    for (const c of candles) {
      c.lit = true;
      c.health = 1;
      c.flamePivot.visible = true;
      c.flamePivot.scale.setScalar(1);
    }
    allOutTriggered = false;
  }

  function startCutCake() {
    if (cutState !== 'whole') {
      // reset back so user can enjoy cutting again
      cutState = 'whole';
      cutProgress = 0;
      exposedGroup.visible = false;
      sliceGroup.position.set(0, 0, 0);
      sliceGroup.rotation.set(0, 0, 0);
      knifeGroup.position.set(-0.78, 0.04, 0.55);
      knifeGroup.rotation.set(0, 0.45, 0);
      return 'reset';
    }
    cutState = 'cutting';
    cutProgress = 0;
    exposedGroup.visible = true;
    return 'cutting';
  }

  function update(dt, elapsed) {
    // Twinkle gazebo fairy lights
    for (const l of lampLights) {
      l.sprite.material.opacity = 0.65 + 0.25 * Math.sin(elapsed * 2.1 + l.phase);
    }

    // Candle flames & blowing physics
    let litCount = 0;
    for (const c of candles) {
      if (!c.lit) continue;
      litCount++;

      // Reduce candle health while blowing
      if (blowIntensity > 0.16) {
        c.health -= dt * (0.45 + blowIntensity * 1.65) * (0.8 + Math.sin(c.seed) * 0.25);
        if (c.health <= 0) {
          c.lit = false;
          c.health = 0;
          c.flamePivot.visible = false;
          spawnSmoke(c.topWorldOffset);
          litCount--;
          continue;
        }
      } else {
        c.health = Math.min(1, c.health + dt * 0.25);
      }

      const flicker = 0.9 + Math.sin(elapsed * 16 + c.seed) * 0.1 + Math.cos(elapsed * 27 + c.seed) * 0.06;
      const sc = THREE.MathUtils.lerp(0.35, 1.0, c.health) * flicker;
      c.flamePivot.scale.set(sc, sc * (1 + blowIntensity * 0.28), sc);
      c.flamePivot.rotation.z =
        Math.sin(elapsed * 9 + c.seed) * (0.08 + blowIntensity * 0.55) + blowIntensity * 0.62;
      c.halo.material.opacity = (0.72 + Math.sin(elapsed * 12 + c.seed) * 0.12) * Math.max(0.25, c.health);
    }

    if (litCount === 0 && !allOutTriggered) {
      allOutTriggered = true;
      burstConfetti();
      if (onAllCandlesOut) onAllCandlesOut();
    }

    // Smooth candle point light intensity
    const targetIntensity = (litCount / candles.length) * 2.9 * (0.94 + Math.sin(elapsed * 11) * 0.06);
    candleLight.intensity = THREE.MathUtils.lerp(candleLight.intensity, targetIntensity, Math.min(1, dt * 8));

    // Cake cutting animation timeline
    if (cutState === 'cutting') {
      cutProgress = Math.min(1, cutProgress + dt * 0.55);
      if (cutProgress < 0.45) {
        // Lift & plunge knife into cake edge
        const p = cutProgress / 0.45;
        const ease = 1 - Math.pow(1 - p, 3);
        knifeGroup.position.set(
          THREE.MathUtils.lerp(-0.78, 0.28, ease),
          THREE.MathUtils.lerp(0.04, 0.92, Math.sin(p * Math.PI * 0.72)) * (1 - p * 0.48) + 0.26 * p,
          THREE.MathUtils.lerp(0.55, 0.34, ease)
        );
        knifeGroup.rotation.set(0, THREE.MathUtils.lerp(0.45, -1.05, ease), THREE.MathUtils.lerp(0, -0.3, ease));
      } else {
        // Slide slice gracefully onto dessert plate and rotate to show sponge layers
        const p = (cutProgress - 0.45) / 0.55;
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        sliceGroup.position.set(ease * 0.54, Math.sin(p * Math.PI) * 0.14 - ease * 0.16, ease * 0.52);
        sliceGroup.rotation.y = ease * -1.15;
        knifeGroup.position.set(
          THREE.MathUtils.lerp(0.28, -0.78, ease),
          THREE.MathUtils.lerp(0.45, 0.04, ease),
          THREE.MathUtils.lerp(0.34, 0.55, ease)
        );
        knifeGroup.rotation.set(0, THREE.MathUtils.lerp(-1.05, 0.45, ease), THREE.MathUtils.lerp(-0.3, 0, ease));
      }
      if (cutProgress >= 1) {
        cutState = 'cut';
        burstConfetti();
        if (onCakeCut) onCakeCut();
      }
    }

    // Smoke wisps
    for (let i = smokeWisps.length - 1; i >= 0; i--) {
      const w = smokeWisps[i];
      w.age += dt;
      if (w.age < 0) continue;
      const t = w.age / w.life;
      if (t >= 1) {
        cakeRoot.remove(w.sprite);
        w.sprite.material.dispose();
        smokeWisps.splice(i, 1);
        continue;
      }
      w.sprite.position.y += dt * 0.45;
      w.sprite.position.x += dt * w.driftX;
      w.sprite.position.z += dt * w.driftZ;
      const s = 0.14 + t * 0.52;
      w.sprite.scale.set(s, s, 1);
      w.sprite.material.opacity = Math.sin(t * Math.PI) * 0.48;
    }

    // Confetti physics
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.age += dt;
      if (c.age >= c.life) {
        cakeRoot.remove(c.mesh);
        c.mesh.material.dispose();
        confetti.splice(i, 1);
        continue;
      }
      c.vel.y -= 2.9 * dt;
      c.vel.multiplyScalar(0.985);
      c.mesh.position.addScaledVector(c.vel, dt);
      c.mesh.rotation.x += c.rot.x * dt;
      c.mesh.rotation.y += c.rot.y * dt;
      c.mesh.rotation.z += c.rot.z * dt;
    }
  }

  return {
    group: pavilion,
    cakeHitMeshes,
    setBlowIntensity,
    extinguishNextCandle,
    blowAllCandles,
    relightCandles,
    startCutCake,
    getLitCandleCount: () => candles.filter((c) => c.lit).length,
    getTotalCandles: () => candles.length,
    getCutState: () => cutState,
    worldCenter: new THREE.Vector3(9.4, 2.0, 3.0),
    update,
  };
}
