import * as THREE from 'three';
import { createGlowTexture } from './textures.js';
import { GIFT_NOTES } from './config.js';

export function createChristmasTree(scene, onGiftClick) {
  const treeGroup = new THREE.Group();
  treeGroup.position.set(0, 0, -2.0);
  scene.add(treeGroup);

  const glowTex = createGlowTexture('rgba(255,248,220,1)', 'rgba(255,204,112,0.48)');

  // Round stone plaza apron underneath
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.6, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0x7c8796, roughness: 0.92 })
  );
  plaza.position.y = 0.02;
  plaza.receiveShadow = true;
  treeGroup.add(plaza);

  // Subtle woven red & gold tree skirt
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 2.0, 0.06, 28),
    new THREE.MeshStandardMaterial({ color: 0x9b2d34, roughness: 0.85 })
  );
  skirt.position.y = 0.07;
  skirt.receiveShadow = true;
  treeGroup.add(skirt);

  const skirtTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.96, 0.055, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0xf0c975, roughness: 0.4, metalness: 0.5 })
  );
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = 0.075;
  treeGroup.add(skirtTrim);

  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.42, 1.5, 10),
    new THREE.MeshStandardMaterial({ color: 0x4b2f1d, roughness: 0.92 })
  );
  trunk.position.y = 0.75;
  trunk.castShadow = true;
  treeGroup.add(trunk);

  // Lush multi-tiered pine cones with snow-frosted tips
  const pineColors = [0x174d35, 0x1e5c40, 0x1b543b, 0x226646, 0x1f6041, 0x256d4c];
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xedf4fc, roughness: 0.82 });
  const tierSpecs = [
    { y: 1.35, r: 2.38, h: 1.75 },
    { y: 2.28, r: 2.02, h: 1.62 },
    { y: 3.16, r: 1.66, h: 1.48 },
    { y: 3.98, r: 1.32, h: 1.34 },
    { y: 4.72, r: 0.98, h: 1.2 },
    { y: 5.38, r: 0.66, h: 1.05 },
  ];

  tierSpecs.forEach((tier, idx) => {
    const geo = new THREE.ConeGeometry(tier.r, tier.h, 14, 2);
    // Gentle organic branch droop & scallop
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      const z = pos.getZ(i);
      if (y < 0) {
        const angle = Math.atan2(z, x);
        const wave = 1 + Math.sin(angle * 7 + idx) * 0.08;
        pos.setX(i, x * wave);
        pos.setZ(i, z * wave);
        pos.setY(i, y + Math.cos(angle * 7) * 0.07);
      }
    }
    geo.computeVertexNormals();
    const cone = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: pineColors[idx],
        roughness: 0.82,
        metalness: 0.04,
      })
    );
    cone.position.y = tier.y + tier.h * 0.35;
    cone.castShadow = true;
    cone.receiveShadow = true;
    treeGroup.add(cone);

    // Subtle snow-frosted rim tufts
    for (let s = 0; s < 10; s++) {
      const a = (s / 10) * Math.PI * 2 + idx * 0.45;
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.16 - idx * 0.014, 7, 5), snowMat);
      tuft.scale.set(1.3, 0.42, 0.9);
      tuft.position.set(
        Math.cos(a) * (tier.r * 0.78),
        tier.y + 0.08,
        Math.sin(a) * (tier.r * 0.78)
      );
      treeGroup.add(tuft);
    }
  });

  // Helper returning tree outer radius at height y
  const radiusAtY = (y) => {
    const t = THREE.MathUtils.clamp((y - 1.15) / 4.85, 0, 1);
    return THREE.MathUtils.lerp(2.26, 0.18, Math.pow(t, 0.92));
  };

  // Golden spiral tinsel garland
  const garlandPts = [];
  const garlandTurns = 4.6;
  const gSteps = 110;
  for (let i = 0; i <= gSteps; i++) {
    const t = i / gSteps;
    const y = 1.3 + t * 4.55;
    const r = radiusAtY(y) + 0.06;
    const a = t * garlandTurns * Math.PI * 2;
    garlandPts.push(new THREE.Vector3(Math.cos(a) * r, y + Math.sin(a * 5) * 0.04, Math.sin(a) * r));
  }
  const garlandGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(garlandPts),
    120,
    0.045,
    6,
    false
  );
  const garlandMat = new THREE.MeshStandardMaterial({
    color: 0xf2c96d,
    metalness: 0.78,
    roughness: 0.25,
    emissive: new THREE.Color(0x523710),
    emissiveIntensity: 0.35,
  });
  treeGroup.add(new THREE.Mesh(garlandGeo, garlandMat));

  // Glossy metallic baubles
  const ornamentPalette = [0xc93a43, 0xf2c66d, 0xf4eee1, 0x62a8d1, 0xe88766];
  const baubleGeo = new THREE.SphereGeometry(0.115, 14, 14);
  const baubleMats = ornamentPalette.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        metalness: 0.72,
        roughness: 0.18,
      })
  );
  for (let i = 0; i < 42; i++) {
    const y = 1.45 + (i / 42) * 4.15 + (Math.random() - 0.5) * 0.16;
    const r = radiusAtY(y) + 0.04;
    const a = i * 2.39996; // golden angle for natural spacing
    const b = new THREE.Mesh(baubleGeo, baubleMats[i % baubleMats.length]);
    b.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    const sc = 0.8 + Math.random() * 0.48;
    b.scale.setScalar(sc);
    treeGroup.add(b);
  }

  // Twinkling fairy lights wrapped around the tree
  const fairyLights = [];
  const lightPalette = [0xffe09c, 0xffc169, 0xfff4d4, 0xff9d8c, 0x9de8e0];
  for (let i = 0; i < 56; i++) {
    const t = i / 55;
    const y = 1.32 + t * 4.48;
    const r = radiusAtY(y) + 0.12;
    const a = t * 5.8 * Math.PI * 2 + 0.8;
    const col = lightPalette[i % lightPalette.length];

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.046, 8, 8),
      new THREE.MeshBasicMaterial({ color: col })
    );
    bulb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    treeGroup.add(bulb);

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: col,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.9,
      })
    );
    sprite.position.copy(bulb.position);
    sprite.scale.set(0.56, 0.56, 1);
    treeGroup.add(sprite);
    fairyLights.push({ sprite, phase: i * 0.71, speed: 1.8 + (i % 5) * 0.42 });
  }

  // Multi-point glowing Star Topper
  const starGroup = new THREE.Group();
  starGroup.position.y = 6.32;
  const starShape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? 0.52 : 0.21;
    const ang = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(ang) * rad;
    const y = -Math.sin(ang) * rad;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  starGeo.center();
  const starMesh = new THREE.Mesh(
    starGeo,
    new THREE.MeshStandardMaterial({
      color: 0xffe48e,
      emissive: new THREE.Color(0xffbe4a),
      emissiveIntensity: 1.2,
      metalness: 0.65,
      roughness: 0.2,
    })
  );
  starGroup.add(starMesh);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffe296,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.92,
    })
  );
  starHalo.scale.set(2.8, 2.8, 1);
  starGroup.add(starHalo);

  const starLight = new THREE.PointLight(0xffd77e, 4.5, 16, 1.45);
  starGroup.add(starLight);
  treeGroup.add(starGroup);

  // Warm fill light bathing the gifts
  const baseGlow = new THREE.PointLight(0xffc97a, 3.4, 11, 1.5);
  baseGlow.position.set(0, 1.8, 1.4);
  treeGroup.add(baseGlow);

  // ── 6 Interactive Wrapped Gift Boxes ────────────────────────────────
  const gifts = [];
  const giftHitMeshes = [];
  const placements = [
    { x: 1.55, z: 1.45, w: 0.72, h: 0.56, d: 0.68, rot: 0.35 },
    { x: -1.48, z: 1.55, w: 0.68, h: 0.64, d: 0.64, rot: -0.45 },
    { x: 0.35, z: 2.02, w: 0.84, h: 0.48, d: 0.62, rot: 0.14 },
    { x: -0.78, z: 2.06, w: 0.58, h: 0.52, d: 0.58, rot: -0.18 },
    { x: 2.15, z: 0.25, w: 0.66, h: 0.58, d: 0.72, rot: 0.8 },
    { x: -2.05, z: 0.1, w: 0.64, h: 0.48, d: 0.64, rot: -0.65 },
  ];

  GIFT_NOTES.forEach((note, idx) => {
    const p = placements[idx];
    const boxGroup = new THREE.Group();
    boxGroup.position.set(p.x, 0.08, p.z);
    boxGroup.rotation.y = p.rot;

    const wrapMat = new THREE.MeshStandardMaterial({
      color: note.color,
      roughness: 0.48,
      metalness: 0.08,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: note.ribbon,
      roughness: 0.28,
      metalness: 0.55,
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, p.d), wrapMat);
    body.position.y = p.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData = { type: 'gift', noteIndex: idx };
    boxGroup.add(body);
    giftHitMeshes.push(body);

    // Crossed ribbons on body
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.02, p.h + 0.01, 0.09), ribbonMat);
    ribA.position.y = p.h / 2;
    boxGroup.add(ribA);
    const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.09, p.h + 0.01, p.d + 0.02), ribbonMat);
    ribB.position.y = p.h / 2;
    boxGroup.add(ribB);

    // Hinged lid group
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, p.h, -p.d / 2);

    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(p.w + 0.06, 0.13, p.d + 0.06),
      wrapMat
    );
    lid.position.set(0, 0.055, p.d / 2);
    lid.castShadow = true;
    lid.userData = { type: 'gift', noteIndex: idx };
    lidPivot.add(lid);
    giftHitMeshes.push(lid);

    const lidRibA = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.08, 0.145, 0.095), ribbonMat);
    lidRibA.position.set(0, 0.055, p.d / 2);
    lidPivot.add(lidRibA);
    const lidRibB = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.145, p.d + 0.08), ribbonMat);
    lidRibB.position.set(0, 0.055, p.d / 2);
    lidPivot.add(lidRibB);

    // Top bow loops
    for (const s of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.028, 8, 16), ribbonMat);
      loop.position.set(s * 0.09, 0.18, p.d / 2);
      loop.rotation.y = Math.PI / 4 * s;
      loop.rotation.x = Math.PI / 5;
      lidPivot.add(loop);
    }

    // Inner glowing heart/sparkle light when opened
    const innerGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffe4a0,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      })
    );
    innerGlow.position.set(0, p.h + 0.18, 0);
    innerGlow.scale.set(1.1, 1.1, 1);
    boxGroup.add(innerGlow);

    boxGroup.add(lidPivot);
    treeGroup.add(boxGroup);

    gifts.push({
      group: boxGroup,
      lidPivot,
      innerGlow,
      note,
      opened: false,
      openProgress: 0,
    });
  });

  function openGift(idx) {
    const gift = gifts[idx];
    if (!gift) return null;
    gift.opened = true;
    if (onGiftClick) onGiftClick(gift.note, idx);
    return gift.note;
  }

  function update(dt, elapsed) {
    starGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.35 + elapsed * 0.25;
    const pulse = 1 + Math.sin(elapsed * 2.1) * 0.09;
    starHalo.scale.set(2.8 * pulse, 2.8 * pulse, 1);

    for (const fl of fairyLights) {
      fl.sprite.material.opacity = 0.6 + 0.38 * (Math.sin(elapsed * fl.speed + fl.phase) * 0.5 + 0.5);
    }

    for (const g of gifts) {
      const target = g.opened ? 1 : 0;
      g.openProgress = THREE.MathUtils.lerp(g.openProgress, target, Math.min(1, dt * 4.5));
      g.lidPivot.rotation.x = -g.openProgress * 1.48;
      g.innerGlow.material.opacity = g.openProgress * (0.65 + Math.sin(elapsed * 3.5) * 0.15);
      g.innerGlow.position.y = 0.65 + g.openProgress * 0.28 + Math.sin(elapsed * 2.2) * 0.04;
    }
  }

  return {
    group: treeGroup,
    giftHitMeshes,
    openGift,
    getGiftCount: () => gifts.length,
    getOpenedCount: () => gifts.filter((g) => g.opened).length,
    update,
  };
}
