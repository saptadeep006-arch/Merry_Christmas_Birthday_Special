import * as THREE from 'three';
import { createGlowTexture, createSnowflakeTexture } from './textures.js';
import { MOODS } from './config.js';

export function createAtmosphere(scene, initialMood = MOODS.aurora) {
  const glowTex = createGlowTexture('rgba(255,248,220,1)', 'rgba(255,210,130,0.5)');
  const snowTex = createSnowflakeTexture();

  // ── Gradient Sky Dome ─────────────────────────────────────────────
  const skyUniforms = {
    topColor: { value: new THREE.Color(initialMood.skyTop) },
    midColor: { value: new THREE.Color(initialMood.skyMid) },
    horizonColor: { value: new THREE.Color(initialMood.skyHorizon) },
  };
  const skyGeo = new THREE.SphereGeometry(115, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        float t1 = smoothstep(-0.08, 0.25, h);
        float t2 = smoothstep(0.18, 0.78, h);
        vec3 col = mix(horizonColor, midColor, t1);
        col = mix(col, topColor, t2);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // ── Twinkling Stars ───────────────────────────────────────────────
  const starCount = 1100;
  const starPos = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  const starPhases = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.12 + Math.random() * 0.88);
    const r = 88 + Math.random() * 14;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    starSizes[i] = 1.2 + Math.random() * 2.8;
    starPhases[i] = Math.random() * Math.PI * 2;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
  const starUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: initialMood.starIntensity },
  };
  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: starUniforms,
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vTwinkle = 0.55 + 0.45 * sin(uTime * (1.2 + fract(aPhase) * 1.8) + aPhase * 6.28);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (1.0 + vTwinkle * 0.45);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float alpha = smoothstep(0.5, 0.08, d) * vTwinkle * uOpacity;
        vec3 col = mix(vec3(0.82, 0.91, 1.0), vec3(1.0, 0.95, 0.82), vTwinkle);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ── Full Moon & Soft Halo ─────────────────────────────────────────
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-28, 36, -62);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff8e7 })
  );
  moonGroup.add(moonMesh);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(235,245,255,0.75)', 'rgba(180,215,255,0.28)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.72,
    })
  );
  moonHalo.scale.set(22, 22, 1);
  moonGroup.add(moonHalo);
  scene.add(moonGroup);

  // ── Aurora Borealis Ribbons ───────────────────────────────────────
  const auroraUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: initialMood.auroraOpacity },
    uColorA: { value: new THREE.Color(initialMood.auroraColorA) },
    uColorB: { value: new THREE.Color(initialMood.auroraColorB) },
    uColorC: { value: new THREE.Color(initialMood.auroraColorC) },
  };
  const auroraMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: auroraUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.y += sin(p.x * 0.08 + uTime * 0.35) * 2.2;
        p.z += cos(p.x * 0.065 + uTime * 0.25) * 3.8;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;
      varying vec2 vUv;
      void main() {
        float wave1 = sin(vUv.x * 16.0 + uTime * 0.42) * 0.5 + 0.5;
        float wave2 = sin(vUv.x * 29.0 - uTime * 0.28) * 0.5 + 0.5;
        float curtains = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float edges = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        float streak = mix(0.45, 1.0, wave1 * 0.65 + wave2 * 0.35);
        vec3 col = mix(uColorA, uColorB, vUv.y * 0.85 + wave2 * 0.25);
        col = mix(col, uColorC, smoothstep(0.65, 1.0, vUv.y) * 0.35 * wave1);
        float alpha = curtains * edges * streak * 0.34 * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const auroraSpecs = [
    { pos: [-6, 23, -46], rotY: 0.16, rotX: 0.2, w: 78, h: 16 },
    { pos: [14, 27, -54], rotY: -0.28, rotX: 0.14, w: 68, h: 14 },
    { pos: [-20, 29, -40], rotY: 0.52, rotX: 0.24, w: 56, h: 12 },
  ];
  for (const spec of auroraSpecs) {
    const geo = new THREE.PlaneGeometry(spec.w, spec.h, 64, 1);
    const mesh = new THREE.Mesh(geo, auroraMat);
    mesh.position.set(...spec.pos);
    mesh.rotation.y = spec.rotY;
    mesh.rotation.x = spec.rotX;
    scene.add(mesh);
  }

  // ── Multi-Layered Snowfall ────────────────────────────────────────
  function createSnowLayer(count, size, speedBase, spread) {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = Math.random() * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
      seeds[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf4f9ff,
      map: snowTex,
      size,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    return { geo, positions, seeds, count, speedBase, spread };
  }

  const snowLayers = [
    createSnowLayer(1500, 0.22, 1.05, 58),
    createSnowLayer(750, 0.42, 1.55, 48),
  ];

  // Ground crystal sparkles
  const sparkleCount = 260;
  const sparklePos = new Float32Array(sparkleCount * 3);
  const sparklePhases = new Float32Array(sparkleCount);
  for (let i = 0; i < sparkleCount; i++) {
    const r = 2 + Math.random() * 21;
    const a = Math.random() * Math.PI * 2;
    sparklePos[i * 3] = Math.cos(a) * r;
    sparklePos[i * 3 + 1] = 0.08 + Math.random() * 0.14;
    sparklePos[i * 3 + 2] = Math.sin(a) * r;
    sparklePhases[i] = Math.random() * Math.PI * 2;
  }
  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
  sparkleGeo.setAttribute('aPhase', new THREE.BufferAttribute(sparklePhases, 1));
  const sparkleUniforms = { uTime: { value: 0 } };
  const sparkleMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: sparkleUniforms,
    vertexShader: `
      attribute float aPhase;
      uniform float uTime;
      varying float vGlow;
      void main() {
        float s = sin(uTime * 2.2 + aPhase * 6.0);
        vGlow = pow(max(0.0, s), 6.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = 3.0 + vGlow * 5.0;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vGlow;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float a = smoothstep(0.5, 0.0, d) * vGlow * 0.9;
        gl_FragColor = vec4(1.0, 0.97, 0.9, a);
      }
    `,
  });
  scene.add(new THREE.Points(sparkleGeo, sparkleMat));

  // ── Floating Wish Sky Lanterns ────────────────────────────────────
  const lanterns = [];
  const lanternBodyGeo = new THREE.CylinderGeometry(0.24, 0.17, 0.44, 10, 1, true);
  const lanternCapGeo = new THREE.CircleGeometry(0.24, 10);

  function spawnLantern(x, y, z, message = '', isUser = false) {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color: isUser ? 0xffdfa0 : 0xffbe6b,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });
    const body = new THREE.Mesh(lanternBodyGeo, mat);
    group.add(body);
    const topCap = new THREE.Mesh(
      lanternCapGeo,
      new THREE.MeshBasicMaterial({ color: 0xffd088, side: THREE.DoubleSide })
    );
    topCap.rotation.x = -Math.PI / 2;
    topCap.position.y = 0.22;
    group.add(topCap);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: isUser ? 0xffe4a0 : 0xffb860,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: isUser ? 0.95 : 0.72,
      })
    );
    glow.scale.set(isUser ? 2.4 : 1.7, isUser ? 2.4 : 1.7, 1);
    group.add(glow);

    group.position.set(x, y, z);
    if (isUser) {
      group.scale.setScalar(1.3);
    }
    scene.add(group);

    lanterns.push({
      group,
      baseX: x,
      speedY: isUser ? 1.15 : 0.28 + Math.random() * 0.22,
      swaySeed: Math.random() * Math.PI * 2,
      swayAmp: 0.45 + Math.random() * 0.55,
      isUser,
      message,
      age: 0,
    });
    return group;
  }

  // Pre-seed serene drifting lanterns over the frozen pond & sky
  const seedCoords = [
    [-5.5, 4.5, -16],
    [4.2, 7.2, -18],
    [-1.2, 9.8, -22],
    [8.5, 11.4, -20],
    [-9.2, 8.6, -21],
    [2.5, 14.5, -24],
    [-4.0, 13.0, -25],
    [6.0, 5.2, -17],
  ];
  for (const [x, y, z] of seedCoords) spawnLantern(x, y, z);

  // ── Fireworks & Spark Bursts ──────────────────────────────────────
  const bursts = [];
  const sparkPalette = [0xffd87a, 0xff8c94, 0x8ef6d6, 0x9bd2ff, 0xfff3d4];

  function launchFirework(origin = new THREE.Vector3(0, 12, -10), colorHex = null, count = 90) {
    const color = new THREE.Color(
      colorHex !== null ? colorHex : sparkPalette[Math.floor(Math.random() * sparkPalette.length)]
    );
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const speed = 2.6 + Math.random() * 4.8;
      velocities.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 1.1,
          Math.sin(phi) * Math.sin(theta) * speed
        )
      );
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color,
      map: glowTex,
      size: 0.62,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    bursts.push({ points, geo, mat, positions, velocities, age: 0, life: 2.2 + Math.random() * 0.7 });
  }

  function launchCelebrationSalvo(center = new THREE.Vector3(0, 0, -6)) {
    const offsets = [
      [0, 11.5, -4, 0xffd87a],
      [-5.5, 13.0, -7, 0xff8ea1],
      [6.0, 12.2, -5, 0x7ef5d0],
      [-2.5, 14.8, -10, 0xa8d5ff],
      [3.5, 14.0, -9, 0xffe4a0],
    ];
    offsets.forEach(([ox, oy, oz, col], idx) => {
      setTimeout(() => {
        launchFirework(new THREE.Vector3(center.x + ox, oy, center.z + oz), col, 105);
      }, idx * 280);
    });
  }

  function setMood(mood) {
    skyUniforms.topColor.value.setHex(mood.skyTop);
    skyUniforms.midColor.value.setHex(mood.skyMid);
    skyUniforms.horizonColor.value.setHex(mood.skyHorizon);
    auroraUniforms.uOpacity.value = mood.auroraOpacity;
    auroraUniforms.uColorA.value.setHex(mood.auroraColorA);
    auroraUniforms.uColorB.value.setHex(mood.auroraColorB);
    auroraUniforms.uColorC.value.setHex(mood.auroraColorC);
    starUniforms.uOpacity.value = mood.starIntensity;
  }

  let snowEnabled = true;
  function setSnowEnabled(flag) {
    snowEnabled = flag;
    snowLayers.forEach((l) => {
      // toggle parent points opacity smoothly via material
    });
  }

  function update(dt, elapsed) {
    starUniforms.uTime.value = elapsed;
    auroraUniforms.uTime.value = elapsed;
    sparkleUniforms.uTime.value = elapsed;

    // Gentle snow fall & swirling breeze
    const wind = Math.sin(elapsed * 0.32) * 0.55 + Math.cos(elapsed * 0.14) * 0.25;
    for (const layer of snowLayers) {
      const pos = layer.positions;
      const half = layer.spread / 2;
      for (let i = 0; i < layer.count; i++) {
        const s = layer.seeds[i];
        pos[i * 3 + 1] -= (layer.speedBase + Math.sin(s * 5) * 0.25) * dt * (snowEnabled ? 1 : 0.18);
        pos[i * 3] += (wind + Math.sin(elapsed * 0.8 + s) * 0.38) * dt;
        pos[i * 3 + 2] += Math.cos(elapsed * 0.6 + s * 1.4) * 0.22 * dt;

        if (pos[i * 3 + 1] < 0.05) {
          pos[i * 3 + 1] = 24 + Math.random() * 4;
          pos[i * 3] = (Math.random() - 0.5) * layer.spread;
          pos[i * 3 + 2] = (Math.random() - 0.5) * layer.spread;
        }
        if (pos[i * 3] > half) pos[i * 3] = -half;
        if (pos[i * 3] < -half) pos[i * 3] = half;
        if (pos[i * 3 + 2] > half) pos[i * 3 + 2] = -half;
        if (pos[i * 3 + 2] < -half) pos[i * 3 + 2] = half;
      }
      layer.geo.attributes.position.needsUpdate = true;
    }

    // Update sky lanterns
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.age += dt;
      l.group.position.y += l.speedY * dt;
      l.group.position.x = l.baseX + Math.sin(elapsed * 0.5 + l.swaySeed) * l.swayAmp;
      l.group.rotation.y += dt * 0.25;
      if (l.isUser && l.group.position.y > 38) {
        l.group.scale.multiplyScalar(0.985);
        if (l.group.scale.x < 0.05) {
          scene.remove(l.group);
          lanterns.splice(i, 1);
        }
      } else if (!l.isUser && l.group.position.y > 26) {
        l.group.position.y = 3.2 + Math.random() * 2;
      }
    }

    // Update fireworks
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      const t = b.age / b.life;
      if (t >= 1) {
        scene.remove(b.points);
        b.geo.dispose();
        b.mat.dispose();
        bursts.splice(i, 1);
        continue;
      }
      const pos = b.positions;
      for (let j = 0; j < b.velocities.length; j++) {
        const v = b.velocities[j];
        v.y -= 3.6 * dt;
        v.multiplyScalar(0.984);
        pos[j * 3] += v.x * dt;
        pos[j * 3 + 1] += v.y * dt;
        pos[j * 3 + 2] += v.z * dt;
      }
      b.geo.attributes.position.needsUpdate = true;
      b.mat.opacity = Math.pow(1 - t, 1.4);
      b.mat.size = 0.65 * (1 - t * 0.45);
    }
  }

  return {
    update,
    setMood,
    setSnowEnabled,
    launchFirework,
    launchCelebrationSalvo,
    releaseWishLantern: (message) =>
      spawnLantern((Math.random() - 0.5) * 1.4, 1.6, -13.1, message, true),
    getLanternCount: () => lanterns.length,
  };
}
