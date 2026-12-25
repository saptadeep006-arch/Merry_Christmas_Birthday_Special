// Synthesized Web Audio music box + festive SFX + microphone blow detector

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.musicTimer = null;
    this.musicPlaying = false;
    this.noteIdx = 0;

    // Microphone blow detection state
    this.micStream = null;
    this.micAnalyser = null;
    this.micSource = null;
    this.micRaf = null;
    this.micActive = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Gentle warm music box / celesta bell tone
  playBell(freq, duration = 0.9, gainVal = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const oscHarm = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    oscHarm.type = 'triangle';
    oscHarm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    oscHarm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + duration + 0.05);
    oscHarm.stop(now + duration + 0.05);
  }

  // Sweet music-box rendition of "Happy Birthday"
  toggleMusicBox() {
    if (this.musicPlaying) {
      this.stopMusicBox();
      return false;
    }
    this.ensureContext();
    this.musicPlaying = true;
    this.noteIdx = 0;

    // [frequency Hz, beats]
    const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.0, A4 = 440.0, Bb4 = 466.16, C5 = 523.25;
    const melody = [
      [C4, 0.75], [C4, 0.25], [D4, 1], [C4, 1], [F4, 1], [E4, 2],
      [C4, 0.75], [C4, 0.25], [D4, 1], [C4, 1], [G4, 1], [F4, 2],
      [C4, 0.75], [C4, 0.25], [C5, 1], [A4, 1], [F4, 1], [E4, 1], [D4, 1.5],
      [Bb4, 0.75], [Bb4, 0.25], [A4, 1], [F4, 1], [G4, 1], [F4, 2.2],
    ];
    const stepNext = () => {
      if (!this.musicPlaying) return;
      const [freq, beats] = melody[this.noteIdx];
      this.playBell(freq * 2, beats * 0.78, 0.065);
      this.playBell(freq, beats * 0.95, 0.032);
      this.noteIdx = (this.noteIdx + 1) % melody.length;
      const ms = beats * 460 + (this.noteIdx === 0 ? 750 : 0);
      this.musicTimer = setTimeout(stepNext, ms);
    };
    stepNext();
    return true;
  }

  stopMusicBox() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playGiftSparkle() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playBell(f, 0.65, 0.065, i * 0.075);
    });
  }

  playCakeFanfare() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playBell(f, 1.0, 0.07, i * 0.09);
    });
  }

  playLanternChime() {
    [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
      this.playBell(f, 1.2, 0.055, i * 0.11);
    });
  }

  playBlowWhoosh() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const duration = 0.55;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(540, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + duration);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  // Real microphone breath detection
  async startMicBlow(onLevel) {
    if (this.micActive) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }
    try {
      this.ensureContext();
      this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.micSource = this.ctx.createMediaStreamSource(this.micStream);
      this.micAnalyser = this.ctx.createAnalyser();
      this.micAnalyser.fftSize = 512;
      this.micAnalyser.smoothingTimeConstant = 0.45;
      this.micSource.connect(this.micAnalyser);
      this.micActive = true;

      const data = new Uint8Array(this.micAnalyser.frequencyBinCount);
      const tick = () => {
        if (!this.micActive) return;
        this.micAnalyser.getByteFrequencyData(data);
        // Breath noise concentrates nicely in bins ~4..48
        let sum = 0;
        const start = 3;
        const end = 48;
        for (let i = start; i < end; i++) sum += data[i];
        const avg = sum / (end - start) / 255;
        const normalized = Math.max(0, Math.min(1, (avg - 0.14) * 2.4));
        onLevel(normalized);
        this.micRaf = requestAnimationFrame(tick);
      };
      tick();
      return true;
    } catch {
      this.micActive = false;
      return false;
    }
  }

  stopMicBlow() {
    this.micActive = false;
    if (this.micRaf) {
      cancelAnimationFrame(this.micRaf);
      this.micRaf = null;
    }
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
  }
}
