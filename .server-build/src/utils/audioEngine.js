"use strict";
/**
 * Procedural Web Audio engine for background tracks and sound effects.
 * Zero external audio file / 404 dependencies.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.audioEngine = exports.PLAYLIST = void 0;
exports.PLAYLIST = [
    {
        id: 'bed_peace_vibe',
        title: 'Bed Peace & Sweet Herbs',
        genre: 'Soulful Chill R&B',
        tempoBpm: 72,
        description: 'Silky warm electric piano, acoustic guitar harmonics, and smooth 9th chords inspired by Jhené Aiko.',
    },
    {
        id: 'lofi_pulse',
        title: 'Midnight Lo-fi Pulse',
        genre: 'Lo-Fi Chillhop',
        tempoBpm: 78,
        description: 'Warm electric piano chords, gentle vinyl hum, and sub-bass for relaxing together.',
    },
    {
        id: 'cyber_rave',
        title: 'Cyberpunk Nightclub Rave',
        genre: 'Synthwave / Techno',
        tempoBpm: 124,
        description: 'High-energy driving bassline, neon laser synth arpeggios, and party kick drums.',
    },
    {
        id: 'sunset_balcony',
        title: 'Sunset Balcony Stargaze',
        genre: 'Ambient Dreamscape',
        tempoBpm: 60,
        description: 'Lush atmospheric pads, shimmering harmonic chimes, and deep tranquil resonance.',
    },
    {
        id: 'chaos_groove',
        title: 'Quantum Chaos Funk',
        genre: 'Glitch Electro',
        tempoBpm: 110,
        description: 'Bouncy syncopated rhythms, playful sweeps, and cosmic sound effects.',
    },
];
class AudioEngine {
    ctx = null;
    analyser = null;
    masterGain = null;
    isPlaying = false;
    isMuted = false;
    volume = 0.55;
    pitchFactor = 1.0;
    lastScratchSoundTime = 0;
    currentTrackId = 'lofi_pulse';
    loopInterval = null;
    freqData = null;
    initContext() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
                this.analyser = this.ctx.createAnalyser();
                this.analyser.fftSize = 64;
                this.analyser.smoothingTimeConstant = 0.8;
                this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
                this.analyser.connect(this.masterGain);
                this.masterGain.connect(this.ctx.destination);
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
    }
    playTrack(trackId) {
        this.initContext();
        if (!this.ctx || !this.analyser)
            return;
        this.stopTrack();
        this.currentTrackId = trackId;
        this.isPlaying = true;
        const track = exports.PLAYLIST.find((t) => t.id === trackId) || exports.PLAYLIST[0];
        const beatIntervalMs = (60 / track.tempoBpm) * 1000;
        let step = 0;
        this.loopInterval = window.setInterval(() => {
            if (!this.ctx || !this.isPlaying || !this.analyser)
                return;
            const now = this.ctx.currentTime;
            // Pattern generator based on track
            if (trackId === 'cyber_rave') {
                // 4 on the floor kick
                if (step % 2 === 0) {
                    this.triggerKick(now, 130, 0.25, 0.8);
                }
                // Hi hat
                if (step % 2 === 1) {
                    this.triggerHat(now, 0.08, 0.3);
                }
                // Rolling bass
                const bassNotes = [55, 55, 65.4, 73.4, 55, 55, 82.4, 98.0];
                const freq = bassNotes[step % bassNotes.length];
                this.triggerSynth(now, freq, 'sawtooth', 0.2, 0.35);
            }
            else if (trackId === 'sunset_balcony') {
                // Slow ambient chords
                if (step % 8 === 0) {
                    this.triggerPad(now, [220, 277.18, 329.63, 440], 2.5, 0.25);
                }
                else if (step % 8 === 4) {
                    this.triggerPad(now, [196, 246.94, 293.66, 392], 2.5, 0.25);
                }
                if (step % 4 === 2) {
                    this.triggerBell(now, 587.33, 0.8, 0.15);
                }
            }
            else if (trackId === 'chaos_groove') {
                // Playful syncopated funk
                if (step % 4 === 0 || step % 8 === 3) {
                    this.triggerKick(now, 140, 0.2, 0.7);
                }
                if (step % 4 === 2) {
                    this.triggerSnare(now, 0.15, 0.5);
                }
                const funkNotes = [110, 130.8, 146.8, 164.8, 196, 220];
                const note = funkNotes[Math.floor(Math.random() * funkNotes.length)];
                this.triggerSynth(now, note, 'triangle', 0.18, 0.4);
            }
            else if (trackId === 'bed_peace_vibe') {
                // Jhené Aiko Bed Peace inspired soulful R&B groove
                if (step % 8 === 0 || step % 8 === 6) {
                    this.triggerKick(now, 85, 0.35, 0.65);
                }
                if (step % 8 === 4) {
                    this.triggerSnare(now, 0.22, 0.38);
                }
                if (step % 2 === 1) {
                    this.triggerHat(now, 0.05, 0.12);
                }
                // Soulful warm 9th chords & acoustic guitar harmonics
                if (step % 16 === 0) {
                    this.triggerPad(now, [174.61, 220.0, 261.63, 329.63, 392.0], 3.2, 0.28); // Fmaj9
                }
                else if (step % 16 === 8) {
                    this.triggerPad(now, [146.83, 174.61, 220.0, 261.63, 329.63], 3.2, 0.28); // Dm9
                }
                if (step % 4 === 3) {
                    this.triggerBell(now, 523.25, 0.6, 0.12); // mellow harmonic chime
                }
            }
            else {
                // Lo-fi Pulse
                if (step % 4 === 0) {
                    this.triggerKick(now, 100, 0.3, 0.6);
                }
                if (step % 4 === 2) {
                    this.triggerSnare(now, 0.2, 0.35);
                }
                if (step % 2 === 1) {
                    this.triggerHat(now, 0.06, 0.15);
                }
                if (step % 8 === 0) {
                    this.triggerPad(now, [130.81, 164.81, 196.0, 246.94], 1.8, 0.3); // Cmaj7
                }
                else if (step % 8 === 4) {
                    this.triggerPad(now, [110.0, 138.59, 164.81, 207.65], 1.8, 0.3); // Am7
                }
            }
            step = (step + 1) % 32;
        }, beatIntervalMs / 2);
    }
    stopTrack() {
        this.isPlaying = false;
        if (this.loopInterval !== null) {
            clearInterval(this.loopInterval);
            this.loopInterval = null;
        }
    }
    togglePlay() {
        if (this.isPlaying) {
            this.stopTrack();
        }
        else {
            this.playTrack(this.currentTrackId);
        }
        return this.isPlaying;
    }
    setVolume(val) {
        this.volume = Math.max(0, Math.min(1, val));
        if (this.masterGain && this.ctx && !this.isMuted) {
            this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        }
    }
    setMute(muted) {
        this.isMuted = muted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(muted ? 0 : this.volume, this.ctx.currentTime);
        }
    }
    getCurrentTrack() {
        return exports.PLAYLIST.find((t) => t.id === this.currentTrackId) || exports.PLAYLIST[0];
    }
    getIsPlaying() {
        return this.isPlaying;
    }
    getIsMuted() {
        return this.isMuted;
    }
    getVolume() {
        return this.volume;
    }
    setPitchFactor(val) {
        this.pitchFactor = Math.max(0.7, Math.min(1.35, val));
    }
    getPitchFactor() {
        return this.pitchFactor;
    }
    /**
     * Real-time turntable drag pitch-bend & vinyl scratch sound physics.
     */
    scratchTurntable(angularDelta) {
        this.initContext();
        if (!this.ctx || !this.masterGain)
            return;
        const now = this.ctx.currentTime;
        // Clamp pitch multiplier between 0.65x and 1.45x based on scrub velocity
        const velocity = Math.max(-25, Math.min(25, angularDelta));
        this.pitchFactor = Math.max(0.65, Math.min(1.45, 1 + velocity * 0.018));
        // Emit crisp analog vinyl needle scratch sweep throttled to ~55ms
        if (Math.abs(velocity) > 2.2 && now - this.lastScratchSoundTime > 0.055) {
            this.lastScratchSoundTime = now;
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            const baseFreq = velocity > 0 ? 420 : 210;
            osc.frequency.setValueAtTime(baseFreq, now);
            osc.frequency.exponentialRampToValueAtTime(Math.max(90, baseFreq + velocity * 28), now + 0.06);
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1100, now);
            gain.gain.setValueAtTime(0.14 * (this.isMuted ? 0 : this.volume), now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.07);
        }
    }
    releaseTurntableScratch() {
        this.pitchFactor = 1.0;
    }
    /**
     * Returns normalized audio spectrum values [0, 1] for 3D reactive rendering.
     */
    getAudioMetrics() {
        if (!this.analyser || !this.freqData || !this.isPlaying) {
            return { bass: 0.05, mid: 0.05, treble: 0.05, beatPulse: 0.05 };
        }
        this.analyser.getByteFrequencyData(this.freqData);
        const len = this.freqData.length;
        const third = Math.floor(len / 3);
        let bSum = 0;
        for (let i = 0; i < third; i++)
            bSum += this.freqData[i];
        let mSum = 0;
        for (let i = third; i < third * 2; i++)
            mSum += this.freqData[i];
        let tSum = 0;
        for (let i = third * 2; i < len; i++)
            tSum += this.freqData[i];
        const bass = bSum / (third * 255);
        const mid = mSum / (third * 255);
        const treble = tSum / ((len - third * 2) * 255);
        const beatPulse = Math.max(0, (bass * 1.5 - 0.2));
        return { bass, mid, treble, beatPulse };
    }
    // SOUND SYNTHESIS HELPERS
    triggerKick(time, freq, decay, gainVol) {
        if (!this.ctx || !this.analyser)
            return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(30, time + decay);
        gain.gain.setValueAtTime(gainVol, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
        osc.connect(gain);
        gain.connect(this.analyser);
        osc.start(time);
        osc.stop(time + decay);
    }
    triggerSnare(time, decay, gainVol) {
        if (!this.ctx || !this.analyser)
            return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, time);
        osc.frequency.exponentialRampToValueAtTime(80, time + decay);
        gain.gain.setValueAtTime(gainVol, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
        osc.connect(gain);
        gain.connect(this.analyser);
        osc.start(time);
        osc.stop(time + decay);
    }
    triggerHat(time, decay, gainVol) {
        if (!this.ctx || !this.analyser)
            return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(9000, time);
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(7000, time);
        gain.gain.setValueAtTime(gainVol, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.analyser);
        osc.start(time);
        osc.stop(time + decay);
    }
    triggerSynth(time, freq, type, decay, gainVol) {
        if (!this.ctx || !this.analyser)
            return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq * this.pitchFactor, time);
        gain.gain.setValueAtTime(gainVol, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
        osc.connect(gain);
        gain.connect(this.analyser);
        osc.start(time);
        osc.stop(time + decay);
    }
    triggerPad(time, freqs, decay, gainVol) {
        if (!this.ctx || !this.analyser)
            return;
        for (const f of freqs) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f * this.pitchFactor, time);
            gain.gain.setValueAtTime(0.001, time);
            gain.gain.linearRampToValueAtTime(gainVol / freqs.length, time + 0.3);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
            osc.connect(gain);
            gain.connect(this.analyser);
            osc.start(time);
            osc.stop(time + decay);
        }
    }
    triggerBell(time, freq, decay, gainVol) {
        if (!this.ctx || !this.analyser)
            return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(gainVol, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
        osc.connect(gain);
        gain.connect(this.analyser);
        osc.start(time);
        osc.stop(time + decay);
    }
    playSfx(type) {
        this.initContext();
        if (!this.ctx || !this.masterGain)
            return;
        const now = this.ctx.currentTime;
        if (type === 'pop') {
            this.triggerKick(now, 450, 0.08, 0.4);
        }
        else if (type === 'laser') {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(900, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.18);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.18);
        }
        else if (type === 'purr') {
            this.triggerSynth(now, 85, 'triangle', 0.4, 0.2);
        }
        else if (type === 'portal') {
            this.triggerPad(now, [440, 554, 659, 880], 1.2, 0.3);
        }
        else if (type === 'bell') {
            this.triggerBell(now, 659.25, 0.8, 0.25);
        }
        else if (type === 'scratch') {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.linearRampToValueAtTime(1200, now + 0.06);
            osc.frequency.linearRampToValueAtTime(250, now + 0.14);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.15);
        }
    }
}
exports.audioEngine = new AudioEngine();
