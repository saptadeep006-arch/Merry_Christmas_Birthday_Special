import * as THREE from 'three';
import { createWoodTexture } from './textures.js';

export function createSnowmanScene(scene) {
  const group = new THREE.Group();
  group.position.set(-5.6, 0, 1.4);
  group.rotation.y = 0.62;
  scene.add(group);

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.78,
    metalness: 0.03,
  });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.6 });
  const redWoolMat = new THREE.MeshStandardMaterial({ color: 0xc2343d, roughness: 0.92 });
  const creamWoolMat = new THREE.MeshStandardMaterial({ color: 0xf5ecd9, roughness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x6a442a,
    map: createWoodTexture('#6b462b', '#3f2716', 4),
    roughness: 0.86,
  });
  const twigMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1c, roughness: 0.95 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xe66f24, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8be62, metalness: 0.55, roughness: 0.35 });

  // Packed snow mound base
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1.55, 24, 16), snowMat);
  mound.scale.set(1.25, 0.22, 1.25);
  mound.position.y = -0.04;
  mound.receiveShadow = true;
  group.add(mound);

  // Bottom snowball
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.84, 24, 20), snowMat);
  bottom.position.y = 0.72;
  bottom.scale.set(1.04, 0.92, 1.02);
  bottom.castShadow = true;
  bottom.receiveShadow = true;
  group.add(bottom);

  // Middle torso snowball
  const middle = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 20), snowMat);
  middle.position.y = 1.78;
  middle.scale.set(1.02, 0.94, 0.98);
  middle.castShadow = true;
  middle.receiveShadow = true;
  group.add(middle);

  // Coal buttons on torso
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), coalMat);
    const angleY = 0.26 - i * 0.38;
    btn.position.set(0, 1.78 + Math.sin(angleY) * 0.55, Math.cos(angleY) * 0.58);
    group.add(btn);
  }

  // Head snowball
  const headGroup = new THREE.Group();
  headGroup.position.y = 2.66;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.43, 24, 20), snowMat);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // Eyes with tiny glint
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const sx of [-0.15, 0.15]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), coalMat);
    eye.position.set(sx, 0.1, 0.39);
    headGroup.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), glintMat);
    glint.position.set(sx + 0.018, 0.12, 0.43);
    headGroup.add(glint);
  }

  // Rosy cold cheeks
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xe8908e, roughness: 0.9, transparent: true, opacity: 0.55 });
  for (const sx of [-0.23, 0.23]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), cheekMat);
    cheek.scale.set(1.2, 0.72, 0.35);
    cheek.position.set(sx, 0.0, 0.37);
    headGroup.add(cheek);
  }

  // Carrot nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.42, 12), carrotMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.01, 0.56);
  nose.castShadow = true;
  headGroup.add(nose);

  // Cheerful smiling coal pebbles
  for (let i = -2; i <= 2; i++) {
    const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), coalMat);
    pebble.position.set(i * 0.09, -0.14 + Math.abs(i) * 0.025, 0.38 - Math.abs(i) * 0.02);
    headGroup.add(pebble);
  }

  // Classic Top Hat with gold ribbon & holly sprig
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0.02, 0.35, -0.02);
  hatGroup.rotation.z = -0.12;
  hatGroup.rotation.x = -0.06;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.51, 0.065, 24), coalMat);
  brim.castShadow = true;
  hatGroup.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.29, 0.52, 24), coalMat);
  crown.position.y = 0.29;
  crown.castShadow = true;
  hatGroup.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.298, 0.095, 24), redWoolMat);
  band.position.y = 0.12;
  hatGroup.add(band);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.03), goldMat);
  buckle.position.set(0, 0.12, 0.305);
  hatGroup.add(buckle);

  // Holly leaf & berries on hat
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x267047, roughness: 0.7 });
  for (const s of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), leafMat);
    leaf.scale.set(1.5, 0.3, 0.7);
    leaf.position.set(0.24 + s * 0.06, 0.14, 0.18);
    leaf.rotation.z = s * 0.4;
    hatGroup.add(leaf);
  }
  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), redWoolMat);
  berry.position.set(0.24, 0.16, 0.21);
  hatGroup.add(berry);

  headGroup.add(hatGroup);
  group.add(headGroup);

  // Cozy knitted striped scarf
  const scarfTorus = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.095, 12, 28), redWoolMat);
  scarfTorus.rotation.x = Math.PI / 2;
  scarfTorus.position.y = 2.27;
  group.add(scarfTorus);

  const scarfStripe = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.045, 10, 28), creamWoolMat);
  scarfStripe.rotation.x = Math.PI / 2;
  scarfStripe.position.y = 2.27;
  group.add(scarfStripe);

  // Swaying scarf tail
  const scarfTailPivot = new THREE.Group();
  scarfTailPivot.position.set(0.24, 2.24, 0.34);
  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.065), redWoolMat);
  tail1.position.set(0, -0.26, 0);
  tail1.rotation.z = -0.18;
  scarfTailPivot.add(tail1);
  const tailStripe = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.11, 0.07), creamWoolMat);
  tailStripe.position.set(0.03, -0.34, 0);
  tailStripe.rotation.z = -0.18;
  scarfTailPivot.add(tailStripe);
  const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.42, 0.06), redWoolMat);
  tail2.position.set(-0.08, -0.19, 0.05);
  tail2.rotation.z = 0.22;
  scarfTailPivot.add(tail2);
  group.add(scarfTailPivot);

  // Twig arms with cute red mittens
  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.5, 1.96, 0);
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 1.05, 7), twigMat);
    branch.rotation.z = side * -1.08;
    branch.position.set(side * 0.46, 0.2, 0);
    branch.castShadow = true;
    pivot.add(branch);

    // Mitten at end
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), redWoolMat);
    mitten.scale.set(1.1, 0.9, 0.78);
    mitten.position.set(side * 0.92, 0.41, 0);
    pivot.add(mitten);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 10), creamWoolMat);
    cuff.rotation.z = side * -1.08;
    cuff.position.set(side * 0.82, 0.37, 0);
    pivot.add(cuff);
    return pivot;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  group.add(leftArm);
  group.add(rightArm);

  // Stacked spare snowballs beside snowman
  const snowballCoords = [
    [-1.25, 0.24, 0.55, 0.26],
    [-1.02, 0.19, 0.88, 0.21],
    [-1.38, 0.18, 0.92, 0.19],
    [-1.18, 0.48, 0.76, 0.16],
  ];
  for (const [x, y, z, r] of snowballCoords) {
    const sb = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), snowMat);
    sb.position.set(x, y, z);
    sb.castShadow = true;
    group.add(sb);
  }

  // Cute vintage wooden sled leaning nearby
  const sled = new THREE.Group();
  sled.position.set(1.88, 0.42, -0.18);
  sled.rotation.set(-0.18, -0.52, 0.36);
  const sledDeck = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 1.38), woodMat);
  sledDeck.castShadow = true;
  sled.add(sledDeck);
  const railMat = new THREE.MeshStandardMaterial({ color: 0xb83840, roughness: 0.4, metalness: 0.35 });
  for (const sx of [-0.28, 0.28]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 1.52), railMat);
    runner.position.set(sx, -0.14, 0);
    sled.add(runner);
    const strutA = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 6), railMat);
    strutA.position.set(sx, -0.06, 0.42);
    sled.add(strutA);
    const strutB = strutA.clone();
    strutB.position.z = -0.42;
    sled.add(strutB);
  }
  group.add(sled);

  // Subtle bounce & friendly wave
  let waveBoost = 0;
  function wave() {
    waveBoost = 1.0;
  }

  function update(dt, elapsed) {
    waveBoost = Math.max(0, waveBoost - dt * 0.65);
    headGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.045;
    headGroup.rotation.y = Math.sin(elapsed * 0.5) * 0.12;
    scarfTailPivot.rotation.z = Math.sin(elapsed * 2.2) * 0.09 + 0.06;
    rightArm.rotation.z = Math.sin(elapsed * (1.8 + waveBoost * 5.0)) * (0.08 + waveBoost * 0.26);
    leftArm.rotation.z = Math.sin(elapsed * 1.1) * 0.04;
  }

  return {
    group,
    wave,
    update,
  };
}
