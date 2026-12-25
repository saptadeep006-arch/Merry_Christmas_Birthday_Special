import * as THREE from 'three';
import { createGlowTexture, createMusicNoteTexture, createSignTexture, createWoodTexture } from './textures.js';

export function createSpotifyLounge(scene) {
  const lounge = new THREE.Group();
  lounge.position.set(-9.6, 0, 3.2);
  lounge.rotation.y = 0.42;
  scene.add(lounge);

  const glowTex = createGlowTexture('rgba(255,244,204,1)', 'rgba(255,180,90,0.48)');
  const noteTexA = createMusicNoteTexture('♪');
  const noteTexB = createMusicNoteTexture('♫');

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x8a6142,
    map: createWoodTexture('#724d33', '#432b19', 6),
    roughness: 0.82,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4f3522, roughness: 0.88 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xedf4fc, roughness: 0.86 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe6bc62,
    metalness: 0.8,
    roughness: 0.24,
  });
  const cushionRed = new THREE.MeshStandardMaterial({ color: 0xa6323c, roughness: 0.92 });
  const cushionCream = new THREE.MeshStandardMaterial({ color: 0xf2e8d4, roughness: 0.92 });
  const spotifyGlowMat = new THREE.MeshBasicMaterial({ color: 0x2de070 });

  // ── Round Timber Deck ─────────────────────────────────────────────
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.35, 0.22, 16), woodMat);
  deck.position.y = 0.11;
  deck.receiveShadow = true;
  deck.castShadow = true;
  lounge.add(deck);

  // Rear half pergola arch framing the music lounge
  const postPositions = [
    [-2.35, -1.35],
    [2.35, -1.35],
    [-1.4, -2.45],
    [1.4, -2.45],
  ];
  for (const [px, pz] of postPositions) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.05, 8), darkWoodMat);
    post.position.set(px, 1.64, pz);
    post.castShadow = true;
    lounge.add(post);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.18, 1.6), darkWoodMat);
  topBeam.position.set(0, 3.16, -1.85);
  topBeam.castShadow = true;
  lounge.add(topBeam);

  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.16, 1.72), snowMat);
  roofSnow.position.set(0, 3.32, -1.85);
  lounge.add(roofSnow);

  // Sign mounted along pergola front beam
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.56, 0.08),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('OUR SONG', 'SPOTIFY LOUNGE', '#243a31', '#e8ffe9'),
      roughness: 0.48,
    })
  );
  sign.position.set(0, 2.75, -1.04);
  lounge.add(sign);

  // Subtle green Spotify accent bulbs along pergola
  for (let i = -3; i <= 3; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: i % 2 === 0 ? 0xffdb94 : 0x56eb8c,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.72,
      })
    );
    s.position.set(i * 0.72, 3.06, -1.05);
    s.scale.set(0.45, 0.45, 1);
    lounge.add(s);
  }

  // ── Cozy Curved Timber Bench & Cushions ───────────────────────────
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 0.72), woodMat);
  bench.position.set(0, 0.62, -1.55);
  bench.castShadow = true;
  lounge.add(bench);
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.52, 0.1), woodMat);
  backRest.position.set(0, 1.0, -1.88);
  backRest.rotation.x = -0.14;
  lounge.add(backRest);
  for (const sx of [-1.2, 1.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.6), darkWoodMat);
    leg.position.set(sx, 0.36, -1.55);
    lounge.add(leg);
  }
  // Pillows
  for (const [x, mat, rot] of [
    [-0.95, cushionRed, 0.15],
    [-0.35, cushionCream, -0.08],
    [0.85, cushionRed, -0.16],
  ]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.18), mat);
    pillow.position.set(x, 0.9, -1.62);
    pillow.rotation.set(-0.22, rot, 0);
    pillow.castShadow = true;
    lounge.add(pillow);
  }

  // ── Vintage Vinyl Turntable & Brass Gramophone Stand ──────────────
  const hitMeshes = [];
  const standGroup = new THREE.Group();
  standGroup.position.set(-0.92, 0.22, 0.38);
  standGroup.rotation.y = 0.28;
  lounge.add(standGroup);

  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.76, 12), darkWoodMat);
  tableBase.position.y = 0.38;
  tableBase.castShadow = true;
  standGroup.add(tableBase);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.86), woodMat);
  tableTop.position.y = 0.78;
  tableTop.castShadow = true;
  tableTop.userData = { type: 'spotify' };
  standGroup.add(tableTop);
  hitMeshes.push(tableTop);

  // Turntable plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.12, 0.68),
    new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.35, metalness: 0.35 })
  );
  plinth.position.y = 0.88;
  plinth.userData = { type: 'spotify' };
  standGroup.add(plinth);
  hitMeshes.push(plinth);

  // Spinning vinyl disc
  const vinylGroup = new THREE.Group();
  vinylGroup.position.set(-0.08, 0.955, 0);
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.02, 32),
    new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.2, metalness: 0.55 })
  );
  disc.userData = { type: 'spotify' };
  vinylGroup.add(disc);
  hitMeshes.push(disc);

  // Green Spotify-style center label
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.024, 20),
    new THREE.MeshStandardMaterial({
      color: 0x1db954,
      emissive: new THREE.Color(0x0b5e29),
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  );
  vinylGroup.add(label);

  // Tiny mark on disc so spin is clearly visible
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.026, 0.014), new THREE.MeshBasicMaterial({ color: 0xfff5dc }));
  mark.position.set(0.16, 0.002, 0);
  vinylGroup.add(mark);
  standGroup.add(vinylGroup);

  // Tonearm
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.32, 6), brassMat);
  arm.rotation.x = Math.PI / 2;
  arm.rotation.z = 0.32;
  arm.position.set(0.24, 0.99, -0.02);
  standGroup.add(arm);

  // Brass Gramophone Horn
  const hornStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.44, 10), brassMat);
  hornStem.position.set(0.28, 1.15, -0.18);
  standGroup.add(hornStem);
  const hornBell = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.38, 18, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xe6bc62,
      metalness: 0.82,
      roughness: 0.22,
      side: THREE.DoubleSide,
    })
  );
  hornBell.rotation.x = Math.PI * 0.42;
  hornBell.rotation.z = -0.25;
  hornBell.position.set(0.22, 1.38, -0.06);
  standGroup.add(hornBell);

  // Subtle green indicator dot on plinth front
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), spotifyGlowMat);
  led.position.set(0.32, 0.89, 0.34);
  standGroup.add(led);

  // Equalizer glow ring around turntable base
  const pulseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.018, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0x2de070, transparent: true, opacity: 0.48 })
  );
  pulseRing.rotation.x = Math.PI / 2;
  pulseRing.position.set(0, 0.93, 0);
  standGroup.add(pulseRing);

  // ── Crackling Cozy Stone Firepit ──────────────────────────────────
  const fireGroup = new THREE.Group();
  fireGroup.position.set(1.05, 0.22, 0.42);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c6470, roughness: 0.94 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stoneMat);
    stone.scale.set(1.2, 0.72, 1.0);
    stone.position.set(Math.cos(a) * 0.56, 0.14, Math.sin(a) * 0.56);
    fireGroup.add(stone);
  }
  const emberBed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.48, 0.1, 14),
    new THREE.MeshBasicMaterial({ color: 0x993412 })
  );
  emberBed.position.y = 0.06;
  fireGroup.add(emberBed);

  // Crossed logs
  for (const rot of [0.35, -0.75, 1.45]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.65, 7), darkWoodMat);
    log.rotation.z = Math.PI / 2.2;
    log.rotation.y = rot;
    log.position.y = 0.18;
    fireGroup.add(log);
  }

  // Stylized multi-layered campfire flames
  const flameFlames = [];
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.2 - i * 0.04, 0.56 - i * 0.08, 8),
      new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xff6b2b : i === 1 ? 0xffb347 : 0xfff0aa,
        transparent: true,
        opacity: 0.88,
      })
    );
    f.position.set((i - 1) * 0.08, 0.36, (i % 2) * 0.06);
    fireGroup.add(f);
    flameFlames.push({ mesh: f, seed: i * 1.9 });
  }
  const fireLight = new THREE.PointLight(0xff9a44, 3.8, 12, 1.45);
  fireLight.position.set(0, 0.9, 0);
  fireGroup.add(fireLight);

  const fireGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffa64d,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.65,
    })
  );
  fireGlow.position.y = 0.55;
  fireGlow.scale.set(2.1, 2.1, 1);
  fireGroup.add(fireGlow);
  lounge.add(fireGroup);

  // ── Floating Musical Note Sprites ─────────────────────────────────
  const notes = [];
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: i % 2 === 0 ? noteTexA : noteTexB,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    s.scale.setScalar(0.36);
    lounge.add(s);
    notes.push({
      sprite: s,
      t: i / 9,
      seed: Math.random() * Math.PI * 2,
      radius: 0.25 + Math.random() * 0.32,
    });
  }

  let musicActive = true;
  function setMusicActive(flag) {
    musicActive = flag;
    spotifyGlowMat.color.setHex(flag ? 0x2de070 : 0x6b7c74);
  }

  function update(dt, elapsed) {
    const spinSpeed = musicActive ? 1.85 : 0.28;
    vinylGroup.rotation.y -= dt * spinSpeed;

    // Equalizer pulse ring
    const beat = 1 + Math.sin(elapsed * (musicActive ? 5.2 : 1.4)) * (musicActive ? 0.1 : 0.02);
    pulseRing.scale.set(beat, beat, 1);
    pulseRing.material.opacity = musicActive ? 0.45 + Math.sin(elapsed * 5.2) * 0.22 : 0.18;

    // Fire flicker
    for (const f of flameFlames) {
      const s = 0.88 + Math.sin(elapsed * 12 + f.seed) * 0.16;
      f.mesh.scale.set(s, 0.9 + Math.cos(elapsed * 16 + f.seed) * 0.18, s);
    }
    fireLight.intensity = 3.5 + Math.sin(elapsed * 14) * 0.45 + Math.cos(elapsed * 23) * 0.2;

    // Floating musical notes drifting upward from gramophone
    for (const n of notes) {
      n.t = (n.t + dt * (musicActive ? 0.24 : 0.08)) % 1;
      n.sprite.position.set(
        -0.72 + Math.sin(elapsed * 1.4 + n.seed + n.t * 4) * n.radius,
        1.55 + n.t * 2.55,
        0.3 + Math.cos(elapsed * 1.2 + n.seed) * 0.22
      );
      const scale = 0.24 + Math.sin(n.t * Math.PI) * 0.22;
      n.sprite.scale.set(scale, scale, 1);
      n.sprite.material.opacity = Math.sin(n.t * Math.PI) * (musicActive ? 0.85 : 0.28);
    }
  }

  return {
    group: lounge,
    hitMeshes,
    setMusicActive,
    update,
  };
}
