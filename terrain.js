import * as THREE from 'three';
import {
  createGlowTexture,
  createSignTexture,
  createSmokeTexture,
  createSnowSurfaceTexture,
  createWindowTexture,
  createWoodTexture,
} from './textures.js';
import { MOODS } from './config.js';

// Smooth deterministic ground elevation so the main clearing is flat & walkable
// while the perimeter rises into cozy snowy valley hills.
export function getTerrainHeight(x, z) {
  const dist = Math.hypot(x, z);
  const flatZone = THREE.MathUtils.smoothstep(dist, 15.5, 32.0);
  const hill =
    flatZone *
    (3.2 +
      Math.sin(x * 0.14 + 0.6) * Math.cos(z * 0.13) * 2.4 +
      Math.sin((x + z) * 0.08) * 1.8);

  // Subtle dip for the frozen pond basin centered at (0, -14.2)
  const pd = Math.hypot(x * 0.85, (z + 14.2) * 1.15);
  const pondDip = (1 - THREE.MathUtils.smoothstep(pd, 3.8, 6.2)) * 0.42;

  return Math.max(-0.45, hill - pondDip);
}

function createForestPine(height, snowMat, pineMat, trunkMat) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * (height / 5), 0.25 * (height / 5), height * 0.26, 7),
    trunkMat
  );
  trunk.position.y = height * 0.13;
  trunk.castShadow = true;
  group.add(trunk);

  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const radius = (height * 0.34) * (1 - t * 0.64);
    const coneH = height * (0.34 - t * 0.05);
    const y = height * 0.22 + i * height * 0.19;

    const foliage = new THREE.Mesh(new THREE.ConeGeometry(radius, coneH, 8), pineMat);
    foliage.position.y = y + coneH * 0.4;
    foliage.rotation.y = i * 0.7;
    foliage.castShadow = true;
    foliage.receiveShadow = true;
    group.add(foliage);

    // Snow cap rim
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.82, coneH * 0.42, 8),
      snowMat
    );
    cap.position.y = y + coneH * 0.66;
    cap.rotation.y = i * 0.7 + 0.15;
    group.add(cap);
  }
  return group;
}

export function createTerrainAndWorld(scene, initialMood = MOODS.aurora) {
  const snowTex = createSnowSurfaceTexture();
  const woodTex = createWoodTexture('#6b482f', '#462b1a', 6);
  const darkWoodTex = createWoodTexture('#4c3221', '#2c1b11', 5);
  const glowTex = createGlowTexture('rgba(255,244,204,1)', 'rgba(255,198,110,0.42)');
  const smokeTex = createSmokeTexture();

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xeaf2fb,
    map: snowTex,
    roughness: 0.88,
    metalness: 0.02,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x9b7252,
    map: woodTex,
    roughness: 0.82,
    metalness: 0.04,
  });

  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x7a5438,
    map: darkWoodTex,
    roughness: 0.85,
  });

  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x1e4d3a,
    roughness: 0.9,
    metalness: 0.02,
  });

  // ── Ground Mesh ───────────────────────────────────────────────────
  const groundGeo = new THREE.PlaneGeometry(110, 110, 96, 96);
  groundGeo.rotateX(-Math.PI / 2);
  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, getTerrainHeight(x, z));
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, snowMat);
  ground.receiveShadow = true;
  scene.add(ground);

  // ── Distant Mountain Silhouettes ──────────────────────────────────
  const mtnMat = new THREE.MeshStandardMaterial({
    color: 0x1c3556,
    roughness: 0.95,
    metalness: 0.05,
  });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.12;
    const dist = 56 + Math.random() * 14;
    const h = 14 + Math.random() * 16;
    const r = 14 + Math.random() * 10;
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mtnMat);
    mtn.position.set(Math.cos(a) * dist, h * 0.36 - 1.5, Math.sin(a) * dist);
    mtn.rotation.y = Math.random() * Math.PI;
    scene.add(mtn);
  }

  // ── Frozen Reflecting Pond ────────────────────────────────────────
  const pondMat = new THREE.MeshStandardMaterial({
    color: initialMood.pondTint,
    roughness: 0.09,
    metalness: 0.68,
    emissive: new THREE.Color(0x0b223d),
    emissiveIntensity: 0.35,
  });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(6.2, 48), pondMat);
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(1.22, 0.85, 1);
  pond.position.set(0, -0.08, -14.2);
  pond.receiveShadow = true;
  scene.add(pond);

  // Frost rim rocks around pond edge
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5c6b7c, roughness: 0.88 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    // Leave dock entrance gap at South side (sin ≈ +1)
    if (Math.sin(a) > 0.72 && Math.abs(Math.cos(a)) < 0.45) continue;
    const rx = Math.cos(a) * 7.25;
    const rz = -14.2 + Math.sin(a) * 5.1;
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.4 + Math.random() * 0.45, 0),
      rockMat
    );
    rock.position.set(rx, 0.06, rz);
    rock.scale.set(1.2, 0.65, 1.0);
    rock.rotation.y = Math.random() * Math.PI;
    scene.add(rock);

    const snowCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.32 + Math.random() * 0.18, 8, 6),
      snowMat
    );
    snowCap.position.set(rx, 0.25, rz);
    snowCap.scale.set(1.2, 0.38, 1.0);
    scene.add(snowCap);
  }

  // ── Wooden Wishing Dock over Pond ─────────────────────────────────
  const dockGroup = new THREE.Group();
  dockGroup.position.set(0, 0.22, -10.8);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 4.6), woodMat);
  deck.receiveShadow = true;
  deck.castShadow = true;
  dockGroup.add(deck);

  for (const sx of [-1.18, 1.18]) {
    for (const sz of [-2.05, 0, 2.05]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.15, 8), darkWoodMat);
      post.position.set(sx, 0.4, sz);
      post.castShadow = true;
      dockGroup.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 4.2), woodMat);
    rail.position.set(sx, 0.88, 0);
    dockGroup.add(rail);
  }

  // Dock corner warm lanterns
  const dockLampMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
  for (const sx of [-1.18, 1.18]) {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 4), darkWoodMat);
    cap.position.set(sx, 1.24, -2.05);
    dockGroup.add(cap);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), dockLampMat);
    bulb.position.set(sx, 1.08, -2.05);
    dockGroup.add(bulb);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffcf7e,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.72,
      })
    );
    glow.scale.set(1.5, 1.5, 1);
    glow.position.set(sx, 1.08, -2.05);
    dockGroup.add(glow);
  }
  const dockLight = new THREE.PointLight(0xffcb78, 2.2, 8.5, 1.6);
  dockLight.position.set(0, 1.4, -2.0);
  dockGroup.add(dockLight);
  scene.add(dockGroup);

  // ── Stepping-Stone Paths Connecting All Zones ─────────────────────
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x8e99a8,
    roughness: 0.9,
    metalness: 0.05,
  });
  function layPath(points, spacing = 0.95) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, z]) => new THREE.Vector3(x, 0.04, z))
    );
    const len = curve.getLength();
    const count = Math.floor(len / spacing);
    for (let i = 0; i <= count; i++) {
      const pt = curve.getPoint(i / count);
      const stone = new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.34 + Math.random() * 0.12,
          0.38 + Math.random() * 0.12,
          0.08,
          7
        ),
        stoneMat
      );
      stone.position.set(pt.x + (Math.random() - 0.5) * 0.18, getTerrainHeight(pt.x, pt.z) + 0.02, pt.z);
      stone.rotation.y = Math.random() * Math.PI;
      stone.scale.set(1.1, 1, 0.85);
      stone.receiveShadow = true;
      scene.add(stone);
    }
  }
  // Entrance -> Central tree plaza
  layPath([
    [0, 13.5],
    [0.4, 9.2],
    [0, 4.2],
  ]);
  // Central plaza -> Cake Pavilion
  layPath([
    [2.6, 1.2],
    [5.8, 2.2],
    [8.2, 3.0],
  ]);
  // Central plaza -> Spotify Lounge
  layPath([
    [-2.8, 1.2],
    [-5.8, 2.8],
    [-8.0, 3.2],
  ]);
  // Central plaza -> Wishing Dock
  layPath([
    [0.2, -4.8],
    [-0.2, -7.2],
    [0, -8.8],
  ]);

  // ── Welcome Archway & Directional Signpost ────────────────────────
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, 12.2);
  for (const sx of [-2.4, 2.4]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.4, 8), darkWoodMat);
    pillar.position.set(sx, 1.7, 0);
    pillar.castShadow = true;
    archGroup.add(pillar);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.24, 0.28), darkWoodMat);
  beam.position.set(0, 3.35, 0);
  beam.castShadow = true;
  archGroup.add(beam);

  const archSnow = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.14, 0.34), snowMat);
  archSnow.position.set(0, 3.52, 0);
  archGroup.add(archSnow);

  const archSignTex = createSignTexture('DEC 25', 'A STARLIGHT BIRTHDAY');
  const archSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.96, 0.12),
    [darkWoodMat, darkWoodMat, darkWoodMat, darkWoodMat, new THREE.MeshStandardMaterial({ map: archSignTex, roughness: 0.6 }), darkWoodMat]
  );
  archSign.position.set(0, 2.75, 0.14);
  archGroup.add(archSign);

  // Arch warm lanterns
  for (const sx of [-2.0, 2.0]) {
    const lamp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffd27a,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.85,
      })
    );
    lamp.position.set(sx, 2.95, 0.22);
    lamp.scale.set(1.25, 1.25, 1);
    archGroup.add(lamp);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), dockLampMat);
    bulb.position.set(sx, 2.95, 0.18);
    archGroup.add(bulb);
  }
  const archLight = new THREE.PointLight(0xffcb78, 2.1, 8.5, 1.6);
  archLight.position.set(0, 2.9, 1.2);
  archGroup.add(archLight);
  scene.add(archGroup);

  // Small directional signpost beside the tree plaza
  const dirGroup = new THREE.Group();
  dirGroup.position.set(3.25, 0, 5.1);
  dirGroup.rotation.y = -0.28;
  const dirPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.25, 7), darkWoodMat);
  dirPost.position.y = 1.12;
  dirPost.castShadow = true;
  dirGroup.add(dirPost);
  const signCake = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.38, 0.06),
    new THREE.MeshStandardMaterial({ map: createSignTexture('CAKE PAVILION →', '', '#523422'), roughness: 0.65 })
  );
  signCake.position.set(0.45, 1.9, 0.12);
  signCake.rotation.z = -0.05;
  dirGroup.add(signCake);
  const signMusic = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.38, 0.06),
    new THREE.MeshStandardMaterial({ map: createSignTexture('← MUSIC LOUNGE', '', '#433022'), roughness: 0.65 })
  );
  signMusic.position.set(-0.45, 1.44, 0.12);
  signMusic.rotation.z = 0.04;
  dirGroup.add(signMusic);
  scene.add(dirGroup);

  // ── Fairy-Lit Timber Posts & Catenary String Lights ───────────────
  const stringLightSprites = [];
  const lampPostCoords = [
    [-3.2, 8.2],
    [3.2, 8.2],
    [5.8, 6.2],
    [7.2, -1.2],
    [-6.0, 6.4],
    [-7.4, -1.0],
    [-3.6, -7.2],
    [3.6, -7.2],
  ];
  const postTops = lampPostCoords.map(([x, z]) => {
    const y0 = getTerrainHeight(x, z);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 2.4, 7), darkWoodMat);
    p.position.set(x, y0 + 1.2, z);
    p.castShadow = true;
    scene.add(p);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), dockLampMat);
    bulb.position.set(x, y0 + 2.46, z);
    scene.add(bulb);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffd584,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.78,
      })
    );
    glow.position.set(x, y0 + 2.46, z);
    glow.scale.set(1.25, 1.25, 1);
    scene.add(glow);
    stringLightSprites.push({ sprite: glow, phase: Math.random() * 6.28, base: 0.78 });
    return new THREE.Vector3(x, y0 + 2.34, z);
  });

  const wireMat = new THREE.LineBasicMaterial({ color: 0x2c3442, transparent: true, opacity: 0.65 });
  const pairs = [
    [0, 1],
    [1, 2],
    [0, 4],
    [2, 3],
    [4, 5],
    [3, 7],
    [5, 6],
  ];
  for (const [ia, ib] of pairs) {
    const a = postTops[ia];
    const b = postTops[ib];
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= 0.55;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const pts = curve.getPoints(18);
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    for (let k = 1; k < 7; k++) {
      const p = curve.getPoint(k / 7);
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: k % 2 === 0 ? 0xffe09c : 0xffb86b,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0.72,
        })
      );
      s.position.copy(p);
      s.scale.set(0.42, 0.42, 1);
      scene.add(s);
      stringLightSprites.push({ sprite: s, phase: Math.random() * 6.28, base: 0.7 });
    }
  }

  // ── Outer Pine Forest Ring ────────────────────────────────────────
  const treeCount = 44;
  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
    const radius = 16.5 + Math.random() * 14.0;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    // Keep front spawn view and pond horizon clear
    if (z > 13 && Math.abs(x) < 5.5) continue;
    if (z < -10 && z > -22 && Math.abs(x) < 8.5) continue;
    // Keep northeast cabin footprint clear
    if (Math.hypot(x - 13.5, z + 10.5) < 4.5) continue;

    const h = 4.2 + Math.random() * 4.6;
    const tree = createForestPine(h, snowMat, pineMat, darkWoodMat);
    tree.position.set(x, getTerrainHeight(x, z) - 0.12, z);
    tree.rotation.y = Math.random() * Math.PI * 2;
    scene.add(tree);
  }

  // ── Cozy Alpine Chimney Cabin (scenic ridge anchor) ───────────────
  const cabinGroup = new THREE.Group();
  const cx = 13.5;
  const cz = -10.5;
  cabinGroup.position.set(cx, getTerrainHeight(cx, cz) - 0.1, cz);
  cabinGroup.rotation.y = -0.62;

  const walls = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.7, 4.0), woodMat);
  walls.position.y = 1.35;
  walls.castShadow = true;
  walls.receiveShadow = true;
  cabinGroup.add(walls);

  // Pitched roof
  const roofGeo = new THREE.ConeGeometry(4.35, 2.5, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, darkWoodMat);
  roof.scale.set(1.12, 1, 0.92);
  roof.position.y = 3.8;
  roof.castShadow = true;
  cabinGroup.add(roof);

  const roofSnow = new THREE.Mesh(roofGeo, snowMat);
  roofSnow.scale.set(1.15, 0.88, 0.95);
  roofSnow.position.y = 3.98;
  cabinGroup.add(roofSnow);

  // Warm paned windows
  const winMat = new THREE.MeshBasicMaterial({ map: createWindowTexture() });
  const winL = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), winMat);
  winL.position.set(-1.35, 1.55, 2.02);
  cabinGroup.add(winL);
  const winR = winL.clone();
  winR.position.x = 1.35;
  cabinGroup.add(winR);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.75, 0.12), darkWoodMat);
  door.position.set(0, 0.88, 2.02);
  cabinGroup.add(door);

  const cabinGlow = new THREE.PointLight(0xffbe66, 3.2, 11, 1.5);
  cabinGlow.position.set(0, 1.7, 3.2);
  cabinGroup.add(cabinGlow);

  // Stone chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 2.1, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x5c6370, roughness: 0.95 })
  );
  chimney.position.set(1.55, 4.3, -0.5);
  chimney.castShadow = true;
  cabinGroup.add(chimney);

  scene.add(cabinGroup);

  // Rising chimney smoke puffs
  const smokePuffs = [];
  const chimneyWorld = new THREE.Vector3(1.55, 5.45, -0.5);
  cabinGroup.localToWorld(chimneyWorld);
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );
    const t = i / 12;
    s.position.copy(chimneyWorld).add(new THREE.Vector3(t * 1.4, t * 4.5, -t * 0.6));
    s.scale.setScalar(0.6 + t * 1.8);
    scene.add(s);
    smokePuffs.push({ sprite: s, t });
  }

  function setMood(mood) {
    pondMat.color.setHex(mood.pondTint);
  }

  function update(dt, elapsed) {
    // Twinkle fairy lights subtly
    for (const item of stringLightSprites) {
      item.sprite.material.opacity =
        item.base * (0.78 + 0.22 * Math.sin(elapsed * 2.4 + item.phase));
    }
    // Rise chimney smoke puffs
    for (const puff of smokePuffs) {
      puff.t = (puff.t + dt * 0.14) % 1;
      puff.sprite.position.set(
        chimneyWorld.x + puff.t * 1.8 + Math.sin(elapsed * 0.8 + puff.t * 4) * 0.28,
        chimneyWorld.y + puff.t * 4.8,
        chimneyWorld.z - puff.t * 0.65
      );
      const scale = 0.55 + puff.t * 2.1;
      puff.sprite.scale.set(scale, scale, 1);
      puff.sprite.material.opacity = Math.sin(puff.t * Math.PI) * 0.42;
    }
  }

  return {
    ground,
    update,
    setMood,
  };
}
