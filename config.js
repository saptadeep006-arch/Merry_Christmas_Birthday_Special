export const ZONES = {
  overview: {
    id: 'overview',
    label: 'Clearing',
    short: 'Clearing',
    cameraPos: [0, 7.2, 20.5],
    target: [0, 2.2, -1.5],
  },
  tree: {
    id: 'tree',
    label: 'Tree & Gifts',
    short: 'Tree',
    cameraPos: [2.8, 3.8, 8.8],
    target: [0, 2.8, -2.0],
    radius: 5.2,
    center: [0, -2.0],
  },
  snowman: {
    id: 'snowman',
    label: 'Snowman',
    short: 'Snowman',
    cameraPos: [-3.4, 2.25, 6.4],
    target: [-5.6, 1.55, 1.4],
    radius: 3.4,
    center: [-5.6, 1.4],
  },
  cake: {
    id: 'cake',
    label: 'Cake Pavilion',
    short: 'Cake',
    cameraPos: [7.85, 2.52, 7.65],
    target: [9.85, 1.62, 2.95],
    radius: 4.5,
    center: [9.4, 3.0],
  },
  spotify: {
    id: 'spotify',
    label: 'Spotify Lounge',
    short: 'Music',
    cameraPos: [-9.2, 2.7, 8.4],
    target: [-9.6, 1.55, 3.2],
    radius: 4.5,
    center: [-9.6, 3.2],
  },
  pond: {
    id: 'pond',
    label: 'Wish Pond',
    short: 'Wishes',
    cameraPos: [2.6, 2.15, -5.2],
    target: [0.35, 3.2, -16.0],
    radius: 4.6,
    center: [0, -11.4],
  },
};

export const MOODS = {
  aurora: {
    id: 'aurora',
    label: 'Aurora Night',
    skyTop: 0x07142b,
    skyMid: 0x102a4e,
    skyHorizon: 0x1e4369,
    fogColor: 0x132b4a,
    fogDensity: 0.0155,
    hemiSky: 0x8cb8ea,
    hemiGround: 0x3b4d66,
    hemiIntensity: 0.85,
    moonColor: 0xdbeaff,
    moonIntensity: 1.05,
    ambientIntensity: 0.45,
    auroraOpacity: 0.85,
    auroraColorA: 0x2de1a8,
    auroraColorB: 0x45c4df,
    auroraColorC: 0xe8d58f,
    starIntensity: 1.0,
    pondTint: 0x163150,
  },
  midnight: {
    id: 'midnight',
    label: 'Starlit Midnight',
    skyTop: 0x030814,
    skyMid: 0x09162e,
    skyHorizon: 0x132440,
    fogColor: 0x0a162b,
    fogDensity: 0.017,
    hemiSky: 0x6c96c9,
    hemiGround: 0x28364a,
    hemiIntensity: 0.65,
    moonColor: 0xe8f2ff,
    moonIntensity: 1.25,
    ambientIntensity: 0.35,
    auroraOpacity: 0.2,
    auroraColorA: 0x3ba8b8,
    auroraColorB: 0x2762a3,
    auroraColorC: 0xffe4aa,
    starIntensity: 1.35,
    pondTint: 0x0c1b33,
  },
  dusk: {
    id: 'dusk',
    label: 'Rose Snow Dusk',
    skyTop: 0x16254a,
    skyMid: 0x3a3b68,
    skyHorizon: 0xc27c7a,
    fogColor: 0x5c4764,
    fogDensity: 0.0145,
    hemiSky: 0xffcfb8,
    hemiGround: 0x4d4363,
    hemiIntensity: 0.95,
    moonColor: 0xffe5c8,
    moonIntensity: 0.95,
    ambientIntensity: 0.55,
    auroraOpacity: 0.4,
    auroraColorA: 0xffb38a,
    auroraColorB: 0x73c2be,
    auroraColorC: 0xffe6a7,
    starIntensity: 0.65,
    pondTint: 0x3d3a59,
  },
};

export const GIFT_NOTES = [
  {
    id: 'gift-1',
    title: 'My Favorite Gift',
    tag: 'Dec 25',
    color: 0xc8434a,
    ribbon: 0xf4c973,
    message:
      'Out of every winter night and every twinkling light in the world, getting to celebrate your birthday is the warmest gift of all.',
  },
  {
    id: 'gift-2',
    title: 'Why I Adore You',
    tag: 'Always',
    color: 0x2c6b4f,
    ribbon: 0xf7e7c4,
    message:
      'Your laugh makes ordinary days feel like holidays, your kindness softens the coldest evenings, and your presence feels like home.',
  },
  {
    id: 'gift-3',
    title: 'Our Next Chapter',
    tag: '2027',
    color: 0x274c77,
    ribbon: 0xf2c166,
    message:
      'Here is to slow Sunday mornings, unexpected road trips, late-night playlists, and a hundred more memories waiting just ahead of us.',
  },
  {
    id: 'gift-4',
    title: 'Midnight Wish',
    tag: 'For You',
    color: 0xd9a14a,
    ribbon: 0xfff4df,
    message:
      'May every wish you make when the candles go out tonight find its way to you gently, brightly, and even better than you imagined.',
  },
  {
    id: 'gift-5',
    title: 'One Warm Promise',
    tag: 'Keepsake',
    color: 0x8e3b46,
    ribbon: 0xf7d8a8,
    message:
      'Redeemable anytime: one cozy dinner date, your favorite dessert, endless warm hugs, and zero alarms the next morning.',
  },
  {
    id: 'gift-6',
    title: 'Starlight Note',
    tag: 'Forever',
    color: 0xe6dac5,
    ribbon: 0xc8434a,
    message:
      'Happy Birthday on this magical 25th of December. Thank you for being exactly who you are — today and every day after.',
  },
];

export const SPOTIFY_PRESETS = [
  {
    label: 'Last Christmas',
    subtitle: 'Wham!',
    url: 'https://open.spotify.com/track/2FRnf9qhLbvw8fu4IBXx78',
  },
  {
    label: 'Snowman',
    subtitle: 'Sia',
    url: 'https://open.spotify.com/track/7uoFMmxln0GPXQ0AcCBXRq',
  },
  {
    label: 'All I Want for Christmas',
    subtitle: 'Mariah Carey',
    url: 'https://open.spotify.com/track/0bYg9bo50gSsH3LtXe2SQn',
  },
  {
    label: 'Perfect',
    subtitle: 'Ed Sheeran',
    url: 'https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v',
  },
];

export const DEFAULT_PROFILE = {
  name: 'My Special One',
  dateLabel: 'December 25',
  letter:
    'Happy Birthday! On this snowy December 25th, I built a little starlight clearing just for you. Wander beneath the northern lights, open the gifts under the tree, blow out your candles, cut a slice of cake, play your favorite song, and release a wish lantern into the sky.',
  spotifyUrl: 'https://open.spotify.com/track/7uoFMmxln0GPXQ0AcCBXRq',
};

const STORAGE_KEY = 'starlight_clearing_profile_v1';

export function parseSpotifyEmbedUrl(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();

  // spotify:track:ID or spotify:playlist:ID or spotify:album:ID
  const uriMatch = trimmed.match(/^spotify:(track|playlist|album|episode|show):([a-zA-Z0-9]+)/);
  if (uriMatch) {
    return {
      type: uriMatch[1],
      id: uriMatch[2],
      embedUrl: `https://open.spotify.com/embed/${uriMatch[1]}/${uriMatch[2]}?utm_source=generator&theme=0`,
      openUrl: `https://open.spotify.com/${uriMatch[1]}/${uriMatch[2]}`,
    };
  }

  // https://open.spotify.com/(intl-xx/)?(track|playlist|album|episode|show)/ID
  const urlMatch = trimmed.match(
    /open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(?:embed\/)?(track|playlist|album|episode|show)\/([a-zA-Z0-9]+)/
  );
  if (urlMatch) {
    return {
      type: urlMatch[1],
      id: urlMatch[2],
      embedUrl: `https://open.spotify.com/embed/${urlMatch[1]}/${urlMatch[2]}?utm_source=generator&theme=0`,
      openUrl: `https://open.spotify.com/${urlMatch[1]}/${urlMatch[2]}`,
    };
  }

  return null;
}

export function loadProfile() {
  let profile = { ...DEFAULT_PROFILE };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      profile = { ...profile, ...JSON.parse(saved) };
    }
  } catch {
    // ignore storage errors
  }

  // Check URL hash overrides so shared links work instantly
  try {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      const params = new URLSearchParams(hash);
      if (params.get('name')) profile.name = params.get('name').slice(0, 60);
      if (params.get('date')) profile.dateLabel = params.get('date').slice(0, 40);
      if (params.get('msg')) profile.letter = params.get('msg').slice(0, 600);
      if (params.get('spotify')) profile.spotifyUrl = params.get('spotify').slice(0, 220);
    }
  } catch {
    // ignore hash errors
  }
  return profile;
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function buildShareUrl(profile) {
  const params = new URLSearchParams();
  if (profile.name && profile.name !== DEFAULT_PROFILE.name) params.set('name', profile.name);
  if (profile.dateLabel && profile.dateLabel !== DEFAULT_PROFILE.dateLabel) {
    params.set('date', profile.dateLabel);
  }
  if (profile.letter && profile.letter !== DEFAULT_PROFILE.letter) params.set('msg', profile.letter);
  if (profile.spotifyUrl) params.set('spotify', profile.spotifyUrl);
  const base = window.location.href.split('#')[0];
  return params.toString() ? `${base}#${params.toString()}` : base;
}
