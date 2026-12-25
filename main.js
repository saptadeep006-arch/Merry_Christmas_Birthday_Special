import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ZONES,
  MOODS,
  SPOTIFY_PRESETS,
  loadProfile,
  saveProfile,
  buildShareUrl,
  parseSpotifyEmbedUrl,
} from './config.js';
import { createAtmosphere } from './atmosphere.js';
import { createTerrainAndWorld, getTerrainHeight } from './terrain.js';
import { createChristmasTree } from './tree.js';
import { createSnowmanScene } from './snowman.js';
import { createCakePavilion } from './cake.js';
import { createSpotifyLounge } from './lounge.js';
import { AudioEngine } from './audio.js';

// ── State & Personalization ─────────────────────────────────────────
let profile = loadProfile();
const moodOrder = ['aurora', 'midnight', 'dusk'];
let currentMoodIdx = 0;
let activeZone = 'overview';
let entered = false;
let micActive = false;
let manualBlowing = false;
let micBlowLevel = 0;

const audio = new AudioEngine();

// ── Renderer & Scene Setup ──────────────────────────────────────────
const canvas = document.getElementById('world-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const initialMood = MOODS[moodOrder[currentMoodIdx]];
scene.fog = new THREE.FogExp2(initialMood.fogColor, initialMood.fogDensity);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.15, 190);
camera.position.set(...ZONES.overview.cameraPos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minPolarAngle = 0.16;
controls.minDistance = 2.6;
controls.maxDistance = 30;
controls.target.set(...ZONES.overview.target);
controls.update();

// ── Lighting ────────────────────────────────────────────────────────
const hemiLight = new THREE.HemisphereLight(
  initialMood.hemiSky,
  initialMood.hemiGround,
  initialMood.hemiIntensity
);
scene.add(hemiLight);

const ambientLight = new THREE.AmbientLight(0xd9e8ff, initialMood.ambientIntensity);
scene.add(ambientLight);

const moonLight = new THREE.DirectionalLight(initialMood.moonColor, initialMood.moonIntensity);
moonLight.position.set(-18, 26, -24);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.near = 4;
moonLight.shadow.camera.far = 75;
const sd = 24;
moonLight.shadow.camera.left = -sd;
moonLight.shadow.camera.right = sd;
moonLight.shadow.camera.top = sd;
moonLight.shadow.camera.bottom = -sd;
moonLight.shadow.bias = -0.0005;
scene.add(moonLight);

// Soft warm front fill so gifts, snowman, and cake pop richly
const warmFill = new THREE.DirectionalLight(0xffdfb0, 0.42);
warmFill.position.set(10, 12, 20);
scene.add(warmFill);

// ── Build 3D World Modules ──────────────────────────────────────────
const atmosphere = createAtmosphere(scene, initialMood);
const terrain = createTerrainAndWorld(scene, initialMood);

const tree = createChristmasTree(scene, (note) => {
  audio.playGiftSparkle();
  atmosphere.launchFirework(new THREE.Vector3(0, 8.8, -2), note.ribbon, 60);
  updateGiftBadge();
  openNoteModal(note.title, note.tag, note.message);
});

const snowman = createSnowmanScene(scene);

const cake = createCakePavilion(scene, {
  onAllCandlesOut: () => {
    audio.playCakeFanfare();
    atmosphere.launchCelebrationSalvo(new THREE.Vector3(6.5, 0, -2.5));
    showToast(`All candles blown out! Happy Birthday, ${profile.name}!`);
    if (activeZone === 'cake') refreshCakeStats();
  },
  onCakeCut: () => {
    audio.playGiftSparkle();
    atmosphere.launchFirework(new THREE.Vector3(9.4, 7.6, 3.0), 0xffd166, 85);
    showToast('A sweet slice saved just for you!');
    if (activeZone === 'cake') refreshCakeStats();
  },
});

const lounge = createSpotifyLounge(scene);

// ── Camera Smooth Glide ─────────────────────────────────────────────
let cameraGoal = null;
function flyToZone(zoneId, openPanel = true) {
  const z = ZONES[zoneId];
  if (!z) return;
  activeZone = zoneId;
  cameraGoal = {
    pos: new THREE.Vector3(...z.cameraPos),
    target: new THREE.Vector3(...z.target),
  };

  document.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.zone === zoneId);
  });

  if (zoneId === 'snowman') {
    snowman.wave();
  }

  if (openPanel && zoneId !== 'overview') {
    renderZonePanel(zoneId);
  } else {
    hideZonePanel();
  }
}

controls.addEventListener('start', () => {
  cameraGoal = null;
});

// ── Keyboard Walking (WASD / Arrow Keys + Space to Blow) ────────────
const pressedKeys = new Set();
window.addEventListener('keydown', (e) => {
  const tag = e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  const key = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    pressedKeys.add(key);
    cameraGoal = null;
  }
  if (e.code === 'Space' && entered && activeZone === 'cake' && !manualBlowing) {
    e.preventDefault();
    manualBlowing = true;
    audio.playBlowWhoosh();
    updateBlowButtonState();
  }
  if (key === 'escape') {
    hideNoteModal();
    hidePersonalizeModal();
  }
});

window.addEventListener('keyup', (e) => {
  pressedKeys.delete(e.key.toLowerCase());
  if (e.code === 'Space') {
    manualBlowing = false;
    updateBlowButtonState();
  }
});

// ── Raycasting Interactions (Click Gifts, Cake, Vinyl, Snowman) ─────
const raycaster = new THREE.Raycaster();
const pointerDown = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', (e) => {
  pointerDown.x = e.clientX;
  pointerDown.y = e.clientY;
});

canvas.addEventListener('pointerup', (e) => {
  if (!entered) return;
  const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
  if (dist > 6) return; // user was orbiting camera

  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((e.clientX - rect.left) / rect.width) * 2 - 1,
    -((e.clientY - rect.top) / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);

  // Gifts
  const giftHits = raycaster.intersectObjects(tree.giftHitMeshes, false);
  if (giftHits.length > 0) {
    const idx = giftHits[0].object.userData.noteIndex;
    tree.openGift(idx);
    return;
  }

  // Cake or Candles
  const cakeHits = raycaster.intersectObjects(cake.cakeHitMeshes, false);
  if (cakeHits.length > 0) {
    flyToZone('cake', true);
    if (cakeHits[0].object.userData.type === 'candle') {
      cake.extinguishNextCandle();
      audio.playBlowWhoosh();
      refreshCakeStats();
    }
    return;
  }

  // Vinyl Turntable
  const spotifyHits = raycaster.intersectObjects(lounge.hitMeshes, false);
  if (spotifyHits.length > 0) {
    flyToZone('spotify', true);
    return;
  }

  // Snowman wave
  const snowHits = raycaster.intersectObjects(snowman.group.children, true);
  if (snowHits.length > 0) {
    snowman.wave();
    audio.playBell(660, 0.45, 0.05);
    showToast('Your snowman says Merry Christmas & Happy Birthday!');
    return;
  }
});

// ── UI Elements & Helpers ───────────────────────────────────────────
const welcomeOverlay = document.getElementById('welcome-overlay');
const hudTop = document.getElementById('hud-top');
const zoneDock = document.getElementById('zone-dock');
const zonePanel = document.getElementById('zone-panel');
const panelKicker = document.getElementById('panel-kicker');
const panelTitle = document.getElementById('panel-title');
const panelBody = document.getElementById('panel-body');
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3600);
}

function applyProfileToUI() {
  document.getElementById('welcome-name').textContent = profile.name;
  document.getElementById('welcome-date').textContent = profile.dateLabel;
  document.getElementById('hud-date').textContent = profile.dateLabel;
  document.getElementById('hud-title').textContent = `Happy Birthday, ${profile.name}`;
  document.title = `${profile.dateLabel} · Happy Birthday, ${profile.name}`;
}

function updateGiftBadge() {
  document.getElementById('gift-progress').textContent = `${tree.getOpenedCount()}/${tree.getGiftCount()}`;
}

function hideZonePanel() {
  zonePanel.classList.add('hidden');
}

function openNoteModal(title, tag, body) {
  document.getElementById('note-tag').textContent = tag;
  document.getElementById('note-title').textContent = title;
  document.getElementById('note-body').textContent = body;
  document.getElementById('note-modal').classList.remove('hidden');
}

function hideNoteModal() {
  document.getElementById('note-modal').classList.add('hidden');
}

function openPersonalizeModal() {
  document.getElementById('input-name').value = profile.name;
  document.getElementById('input-date').value = profile.dateLabel;
  document.getElementById('input-spotify').value = profile.spotifyUrl || '';
  document.getElementById('input-letter').value = profile.letter;
  document.getElementById('personalize-modal').classList.remove('hidden');
}

function hidePersonalizeModal() {
  document.getElementById('personalize-modal').classList.add('hidden');
}

function updateBlowButtonState() {
  const blowBtn = document.getElementById('btn-hold-blow');
  if (blowBtn) blowBtn.classList.toggle('holding', manualBlowing);
}

function refreshCakeStats() {
  const litCount = cake.getLitCandleCount();
  const total = cake.getTotalCandles();
  const countEl = document.getElementById('candle-count-val');
  if (countEl) countEl.textContent = litCount === 0 ? 'All out! Wish made' : `${litCount} / ${total} lit`;

  const cutBtn = document.getElementById('btn-cut-cake');
  if (cutBtn) {
    cutBtn.textContent = cake.getCutState() === 'whole' ? 'Cut the Cake' : 'Reset Cake';
  }
}

function renderZonePanel(zoneId) {
  zonePanel.classList.remove('hidden');

  if (zoneId === 'cake') {
    panelKicker.textContent = 'Cake Pavilion';
    panelTitle.textContent = 'Candles & Cake';
    const lit = cake.getLitCandleCount();
    const total = cake.getTotalCandles();
    panelBody.innerHTML = `
      <p>Make a birthday wish on this snowy December 25th! Hold to blow out the candles, use your microphone, or click straight on any flame.</p>
      <div class="panel-stat">
        <span>Candles</span>
        <strong id="candle-count-val">${lit === 0 ? 'All out! Wish made' : `${lit} / ${total} lit`}</strong>
      </div>
      <div class="breath-track" aria-label="Breath strength meter">
        <div class="breath-fill" id="breath-fill"></div>
      </div>
      <div class="btn-stack">
        <button id="btn-hold-blow" class="primary-btn" type="button">Hold to Blow Candles</button>
        <div class="btn-row">
          <button id="btn-mic-blow" class="secondary-btn ${micActive ? 'active' : ''}" type="button">
            ${micActive ? 'Mic Listening' : 'Use Microphone'}
          </button>
          <button id="btn-blow-all" class="secondary-btn" type="button">Blow All</button>
        </div>
        <div class="btn-row">
          <button id="btn-cut-cake" class="primary-btn" type="button">
            ${cake.getCutState() === 'whole' ? 'Cut the Cake' : 'Reset Cake'}
          </button>
          <button id="btn-relight" class="secondary-btn" type="button">Relight</button>
        </div>
      </div>
      <p class="panel-note">Tip: Hold <strong>Spacebar</strong> while standing here to blow gently.</p>
    `;

    const holdBtn = document.getElementById('btn-hold-blow');
    const startBlow = (e) => {
      e.preventDefault();
      manualBlowing = true;
      audio.playBlowWhoosh();
      updateBlowButtonState();
    };
    const stopBlow = () => {
      manualBlowing = false;
      updateBlowButtonState();
    };
    holdBtn.addEventListener('pointerdown', startBlow);
    holdBtn.addEventListener('pointerup', stopBlow);
    holdBtn.addEventListener('pointercancel', stopBlow);
    holdBtn.addEventListener('pointerleave', stopBlow);

    document.getElementById('btn-blow-all').addEventListener('click', () => {
      audio.playBlowWhoosh();
      cake.blowAllCandles();
      refreshCakeStats();
    });

    document.getElementById('btn-relight').addEventListener('click', () => {
      cake.relightCandles();
      refreshCakeStats();
      showToast('All 7 candles relit!');
    });

    document.getElementById('btn-cut-cake').addEventListener('click', () => {
      const state = cake.startCutCake();
      if (state === 'cutting') {
        audio.playBell(587.3, 0.45, 0.055);
        showToast('Slicing the birthday cake...');
      } else {
        showToast('Cake reset — ready to cut again!');
      }
      refreshCakeStats();
    });

    document.getElementById('btn-mic-blow').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      if (micActive) {
        audio.stopMicBlow();
        micActive = false;
        micBlowLevel = 0;
        btn.classList.remove('active');
        btn.textContent = 'Use Microphone';
        return;
      }
      const ok = await audio.startMicBlow((level) => {
        micBlowLevel = level;
      });
      if (ok) {
        micActive = true;
        btn.classList.add('active');
        btn.textContent = 'Mic Listening';
        showToast('Blow softly into your mic to snuff out the flames!');
      } else {
        showToast('Mic unavailable — hold the Blow button or Spacebar instead.');
      }
    });
    return;
  }

  if (zoneId === 'spotify') {
    panelKicker.textContent = 'Music Lounge';
    panelTitle.textContent = 'Listen on Spotify';
    const parsed = parseSpotifyEmbedUrl(profile.spotifyUrl) || parseSpotifyEmbedUrl(SPOTIFY_PRESETS[1].url);
    panelBody.innerHTML = `
      <p>Warm up by the firepit and spin your favorite song through Spotify — or paste any track or playlist link below.</p>
      <div class="spotify-frame-wrap">
        <iframe
          id="spotify-iframe"
          src="${parsed.embedUrl}"
          title="Spotify Music Player"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        ></iframe>
      </div>
      <div class="preset-chips">
        ${SPOTIFY_PRESETS.map(
          (p) => `<button type="button" class="chip-btn" data-spotify-url="${p.url}">${p.label}</button>`
        ).join('')}
      </div>
      <form id="spotify-url-form" class="inline-input-row">
        <input id="spotify-custom-input" class="text-input" type="text" placeholder="Paste Spotify track/playlist link" value="${profile.spotifyUrl || ''}" />
        <button class="spotify-btn" type="submit">Load</button>
      </form>
      <div class="btn-row">
        <a id="spotify-open-link" class="secondary-btn" href="${parsed.openUrl}" target="_blank" rel="noopener noreferrer">Open in Spotify</a>
        <button id="panel-musicbox-btn" class="secondary-btn ${audio.musicPlaying ? 'active' : ''}" type="button">
          ${audio.musicPlaying ? 'Stop Chimes' : 'Music Box'}
        </button>
      </div>
    `;

    const applySpotify = (raw) => {
      const next = parseSpotifyEmbedUrl(raw);
      if (!next) {
        showToast('Please enter a valid Spotify track, album, or playlist link.');
        return;
      }
      profile.spotifyUrl = next.openUrl;
      saveProfile(profile);
      document.getElementById('spotify-iframe').src = next.embedUrl;
      document.getElementById('spotify-open-link').href = next.openUrl;
      document.getElementById('spotify-custom-input').value = next.openUrl;
      lounge.setMusicActive(true);
      showToast('Spotify track updated!');
    };

    panelBody.querySelectorAll('.chip-btn').forEach((chip) => {
      chip.addEventListener('click', () => applySpotify(chip.dataset.spotifyUrl));
    });

    document.getElementById('spotify-url-form').addEventListener('submit', (e) => {
      e.preventDefault();
      applySpotify(document.getElementById('spotify-custom-input').value);
    });

    document.getElementById('panel-musicbox-btn').addEventListener('click', (e) => {
      const on = audio.toggleMusicBox();
      document.getElementById('btn-musicbox').classList.toggle('active', on);
      e.currentTarget.classList.toggle('active', on);
      e.currentTarget.textContent = on ? 'Stop Chimes' : 'Music Box';
    });
    return;
  }

  if (zoneId === 'tree') {
    panelKicker.textContent = 'Central Plaza';
    panelTitle.textContent = 'Tree & Gift Boxes';
    panelBody.innerHTML = `
      <p>Six wrapped keepsakes sit beneath the starlit Christmas tree. Click any box in the 3D scene to lift its lid and open a birthday note.</p>
      <div class="panel-stat">
        <span>Gifts Opened</span>
        <strong>${tree.getOpenedCount()} / ${tree.getGiftCount()}</strong>
      </div>
      <div class="btn-row">
        <button id="btn-next-gift" class="primary-btn" type="button">Open Next Gift</button>
        <button id="btn-tree-fireworks" class="secondary-btn" type="button">Sparkles</button>
      </div>
    `;
    document.getElementById('btn-next-gift').addEventListener('click', () => {
      const nextIdx = tree.getOpenedCount() % tree.getGiftCount();
      tree.openGift(nextIdx);
      renderZonePanel('tree');
    });
    document.getElementById('btn-tree-fireworks').addEventListener('click', () => {
      atmosphere.launchCelebrationSalvo(new THREE.Vector3(0, 0, -3));
      audio.playCakeFanfare();
    });
    return;
  }

  if (zoneId === 'snowman') {
    panelKicker.textContent = 'Winter Corner';
    panelTitle.textContent = 'Your Snowman Friend';
    panelBody.innerHTML = `
      <p>Wrapped in a knitted crimson scarf and top hat, your cheerful snowman stands guard over the clearing with his wooden sled.</p>
      <button id="btn-wave-snowman" class="primary-btn" type="button">Say Hello</button>
      <p class="panel-note">Tip: You can also click directly on the snowman anytime to make him wave!</p>
    `;
    document.getElementById('btn-wave-snowman').addEventListener('click', () => {
      snowman.wave();
      audio.playBell(784, 0.55, 0.055);
      showToast('He waves his mitten right back at you!');
    });
    return;
  }

  if (zoneId === 'pond') {
    panelKicker.textContent = 'Starlight Dock';
    panelTitle.textContent = 'Release a Wish Lantern';
    panelBody.innerHTML = `
      <p>Write a silent wish for the year ahead and send a glowing sky lantern floating across the frozen pond into the northern lights.</p>
      <form id="lantern-form" class="btn-stack">
        <input id="wish-input" class="text-input" type="text" maxlength="100" placeholder="Write your birthday wish..." />
        <button class="primary-btn" type="submit">Release Sky Lantern</button>
      </form>
      <div class="panel-stat">
        <span>Lanterns Drifting</span>
        <strong id="lantern-count-val">${atmosphere.getLanternCount()}</strong>
      </div>
    `;
    document.getElementById('lantern-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('wish-input');
      const wish = input.value.trim() || 'Health, laughter & bright adventures';
      atmosphere.releaseWishLantern(wish);
      audio.playLanternChime();
      input.value = '';
      document.getElementById('lantern-count-val').textContent = atmosphere.getLanternCount();
      showToast(`Wish released: "${wish}"`);
    });
  }
}

// ── Wire Global UI Events ───────────────────────────────────────────
applyProfileToUI();
updateGiftBadge();

document.getElementById('enter-btn').addEventListener('click', () => {
  entered = true;
  welcomeOverlay.classList.add('hidden');
  hudTop.classList.remove('hidden');
  zoneDock.classList.remove('hidden');
  audio.ensureContext();
  atmosphere.launchFirework(new THREE.Vector3(0, 12.2, -10), 0xffd87a, 95);
  showToast('Welcome to the clearing! Click any spot or use the dock below.');
});

document.querySelectorAll('.dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => flyToZone(btn.dataset.zone, true));
});

document.getElementById('panel-close').addEventListener('click', hideZonePanel);
document.getElementById('note-close').addEventListener('click', hideNoteModal);
document.getElementById('note-ok').addEventListener('click', hideNoteModal);
document.getElementById('btn-gifts-badge').addEventListener('click', () => flyToZone('tree', true));
document.getElementById('btn-letter').addEventListener('click', () => {
  openNoteModal(`For ${profile.name}`, profile.dateLabel, profile.letter);
});
document.getElementById('btn-personalize').addEventListener('click', openPersonalizeModal);
document.getElementById('pers-close').addEventListener('click', hidePersonalizeModal);

document.getElementById('btn-musicbox').addEventListener('click', (e) => {
  const on = audio.toggleMusicBox();
  e.currentTarget.classList.toggle('active', on);
  showToast(on ? 'Playing music-box Happy Birthday' : 'Music box paused');
});

document.getElementById('btn-fireworks').addEventListener('click', () => {
  audio.playCakeFanfare();
  atmosphere.launchCelebrationSalvo(new THREE.Vector3(0, 0, -6));
  showToast('Starlight fireworks launched!');
});

document.getElementById('btn-mood').addEventListener('click', () => {
  currentMoodIdx = (currentMoodIdx + 1) % moodOrder.length;
  const mood = MOODS[moodOrder[currentMoodIdx]];
  scene.fog.color.setHex(mood.fogColor);
  scene.fog.density = mood.fogDensity;
  hemiLight.color.setHex(mood.hemiSky);
  hemiLight.groundColor.setHex(mood.hemiGround);
  hemiLight.intensity = mood.hemiIntensity;
  ambientLight.intensity = mood.ambientIntensity;
  moonLight.color.setHex(mood.moonColor);
  moonLight.intensity = mood.moonIntensity;
  atmosphere.setMood(mood);
  terrain.setMood(mood);
  showToast(`Sky mood: ${mood.label}`);
});

document.getElementById('personalize-form').addEventListener('submit', (e) => {
  e.preventDefault();
  profile.name = document.getElementById('input-name').value.trim() || 'My Special One';
  profile.dateLabel = document.getElementById('input-date').value.trim() || 'December 25';
  const rawSpot = document.getElementById('input-spotify').value.trim();
  if (rawSpot) {
    const parsed = parseSpotifyEmbedUrl(rawSpot);
    if (parsed) profile.spotifyUrl = parsed.openUrl;
  }
  profile.letter = document.getElementById('input-letter').value.trim() || profile.letter;
  saveProfile(profile);
  applyProfileToUI();
  hidePersonalizeModal();
  if (activeZone === 'spotify') renderZonePanel('spotify');
  showToast(`Saved for ${profile.name}!`);
});

document.getElementById('btn-copy-link').addEventListener('click', async () => {
  const temp = {
    name: document.getElementById('input-name').value.trim() || profile.name,
    dateLabel: document.getElementById('input-date').value.trim() || profile.dateLabel,
    spotifyUrl: document.getElementById('input-spotify').value.trim() || profile.spotifyUrl,
    letter: document.getElementById('input-letter').value.trim() || profile.letter,
  };
  const shareUrl = buildShareUrl(temp);
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast('Personalized share link copied!');
  } catch {
    prompt('Copy your personalized link:', shareUrl);
  }
});

// Close modals when clicking backdrop
document.getElementById('note-modal').addEventListener('click', (e) => {
  if (e.target.id === 'note-modal') hideNoteModal();
});
document.getElementById('personalize-modal').addEventListener('click', (e) => {
  if (e.target.id === 'personalize-modal') hidePersonalizeModal();
});

// ── Responsive Resize ───────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ── Animation Loop ──────────────────────────────────────────────────
const clock = new THREE.Clock();
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();
const moveVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Gentle cinematic idle pan while on welcome curtain
  if (!entered) {
    const swayAngle = Math.sin(elapsed * 0.14) * 0.24;
    camera.position.set(Math.sin(swayAngle) * 20.5, 6.8 + Math.sin(elapsed * 0.25) * 0.35, Math.cos(swayAngle) * 20.5);
    controls.target.set(0, 2.3, -1.5);
  } else {
    // Smooth fly-to transition
    if (cameraGoal) {
      const alpha = 1 - Math.exp(-dt * 4.2);
      camera.position.lerp(cameraGoal.pos, alpha);
      controls.target.lerp(cameraGoal.target, alpha);
      if (
        camera.position.distanceTo(cameraGoal.pos) < 0.08 &&
        controls.target.distanceTo(cameraGoal.target) < 0.08
      ) {
        cameraGoal = null;
      }
    }

    // Free walk with WASD / Arrow Keys
    if (pressedKeys.size > 0) {
      camera.getWorldDirection(forwardVec);
      forwardVec.y = 0;
      forwardVec.normalize();
      rightVec.crossVectors(forwardVec, THREE.Object3D.DEFAULT_UP).normalize();
      moveVec.set(0, 0, 0);
      if (pressedKeys.has('w') || pressedKeys.has('arrowup')) moveVec.add(forwardVec);
      if (pressedKeys.has('s') || pressedKeys.has('arrowdown')) moveVec.sub(forwardVec);
      if (pressedKeys.has('d') || pressedKeys.has('arrowright')) moveVec.add(rightVec);
      if (pressedKeys.has('a') || pressedKeys.has('arrowleft')) moveVec.sub(rightVec);

      if (moveVec.lengthSq() > 0) {
        moveVec.normalize().multiplyScalar(6.2 * dt);
        const nextX = controls.target.x + moveVec.x;
        const nextZ = controls.target.z + moveVec.z;
        if (Math.hypot(nextX, nextZ) < 15.8) {
          camera.position.add(moveVec);
          controls.target.add(moveVec);
        }
      }
    }

    // Keep camera comfortably above snow terrain
    const minY = getTerrainHeight(camera.position.x, camera.position.z) + 0.9;
    if (camera.position.y < minY) camera.position.y = minY;
  }

  // Update candle blow intensity from manual hold or mic
  const activeBlow = manualBlowing ? 0.92 : micActive ? micBlowLevel : 0;
  cake.setBlowIntensity(activeBlow);
  const fillEl = document.getElementById('breath-fill');
  if (fillEl) {
    fillEl.style.width = `${Math.round(activeBlow * 100)}%`;
  }
  if (activeZone === 'cake' && activeBlow > 0.16) {
    refreshCakeStats();
  }

  atmosphere.update(dt, elapsed);
  terrain.update(dt, elapsed);
  tree.update(dt, elapsed);
  snowman.update(dt, elapsed);
  cake.update(dt, elapsed);
  lounge.update(dt, elapsed);

  controls.update();
  renderer.render(scene, camera);
}

animate();
