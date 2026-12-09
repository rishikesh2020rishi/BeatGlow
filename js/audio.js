
/* =========================================
   BEATGLOW 5.1
   OPTIMIZED SMART AUDIO REACTIVE ENGINE
   ========================================= */

class AudioEngine {

    constructor() {

        this.audio = document.getElementById("audioPlayer");

        this.context = null;
        this.source = null;
        this.analyser = null;

        this.frequencyData = new Uint8Array(1024);
        this.waveformData = new Uint8Array(2048);

        this.file = null;
        this.url = null;

        /* Playlist */

        this.playlist = [];
        this.currentIndex = -1;

        this.shuffle = false;
        this.shuffleQueue = [];
        this.repeatMode = "off";

        this.songCounter = 0;

        /* Parent volume control */

        this.maxVolume = 0.5;
        this.requestedVolume = 0.5;

        this.audio.volume = 0.5;

        /* Performance optimization */

        this.frequencyBands = new Map();

        this.previousSpectrum = new Float32Array(160);
        this.spectrumInitialized = false;

        this.buffersCleared = false;

        this.lastAnalysisTime = -1;

        this.playbackRequest = 0;

        this.resetAnalysis();

    }

    /* =====================================
       UTILITY FUNCTIONS
       ===================================== */

    clamp(value, min = 0, max = 1) {

        return Math.min(max, Math.max(min, value));

    }

    smooth(current, target, speed, dt) {

        return current +
            (target - current) *
            (1 - Math.exp(-speed * dt));

    }

    /* =====================================
       VALIDATE AUDIO FILE
       ===================================== */

    validate(file) {

        if (!file) {

            throw new Error("No audio file selected.");

        }

        if (file.size === 0) {

            throw new Error("The audio file is empty.");

        }

        const supported =
            /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i;

        const validType =
            file.type?.startsWith("audio/");

        if (!validType && !supported.test(file.name)) {

            throw new Error("Unsupported audio format.");

        }

        return true;

    }

    getSongName(file) {

        return file.name.replace(/\.[^.]+$/, "");

    }

    /* =====================================
       LOAD AUDIO FILE
       ===================================== */

    load(file) {

        this.validate(file);

        this.pause();

        const previousURL = this.url;

        this.file = file;

        this.url = URL.createObjectURL(file);

        this.audio.src = this.url;

        this.audio.load();

        if (previousURL) {

            URL.revokeObjectURL(previousURL);

        }

        this.resetAnalysis();

        this.applyVolumeLimit();

        return this.getSongName(file);

    }

    /* =====================================
       INITIALIZE WEB AUDIO API

       Original FFT quality preserved.
       ===================================== */

    async enableAnalysis() {

        if (!this.context) {

            const AudioContextClass =

                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContextClass) {

                throw new Error(
                    "Web Audio API is not supported."
                );

            }

            this.context = new AudioContextClass();

        }

        if (!this.source) {

            this.source =
                this.context.createMediaElementSource(
                    this.audio
                );

        }

        if (!this.analyser) {

            this.analyser =
                this.context.createAnalyser();

            this.analyser.fftSize = 2048;

            this.analyser.smoothingTimeConstant = 0.65;

            this.analyser.minDecibels = -90;

            this.analyser.maxDecibels = -10;

            this.frequencyData = new Uint8Array(
                this.analyser.frequencyBinCount
            );

            this.waveformData = new Uint8Array(
                this.analyser.fftSize
            );

            this.frequencyBands.clear();

            this.previousSpectrum = new Float32Array(
                Math.min(160, this.frequencyData.length)
            );

            this.spectrumInitialized = false;

            this.buffersCleared = false;

            this.source.connect(this.analyser);

            this.analyser.connect(
                this.context.destination
            );

            /* Precalculate frequency ranges */

            this.prepareFrequencyBand(20, 60);
            this.prepareFrequencyBand(20, 250);
            this.prepareFrequencyBand(250, 2000);
            this.prepareFrequencyBand(2000, 12000);

        }

        if (this.context.state === "suspended" ||
            this.context.state === "interrupted") {

            await this.context.resume();

        }

        return this.context.state === "running";

    }

    /* =====================================
       PLAYBACK CONTROLS
       ===================================== */

    async play() {

        if (!this.file) {

            return false;

        }

        const request = ++this.playbackRequest;

        try {

            this.applyVolumeLimit();

            await this.enableAnalysis();

            if (request !== this.playbackRequest ||
                !this.file) {

                return false;

            }

            await this.audio.play();

            return request === this.playbackRequest &&
                this.isPlaying();

        } catch (error) {

            if (request === this.playbackRequest) {

                console.error(
                    "BeatGlow playback error:",
                    error
                );

            }

            return false;

        }

    }

    pause() {

        this.playbackRequest++;

        this.audio.pause();

        return false;

    }

    async toggle() {

        if (this.audio.paused) {

            return await this.play();

        }

        return this.pause();

    }

    isPlaying() {

        return Boolean(

            this.file &&
            !this.audio.paused &&
            !this.audio.ended

        );

    }

    restart() {

        this.seek(0);

    }

    seek(seconds) {

        const duration = this.duration();

        if (!duration || !Number.isFinite(seconds)) {

            return;

        }

        this.audio.currentTime = this.clamp(

            seconds,
            0,
            duration

        );

        this.resetAnalysis();

    }

    currentTime() {

        return Number.isFinite(this.audio.currentTime)

            ? this.audio.currentTime

            : 0;

    }

    duration() {

        return Number.isFinite(this.audio.duration)

            ? this.audio.duration

            : 0;

    }

    progress() {

        const duration = this.duration();

        return duration > 0

            ? this.currentTime() / duration * 100

            : 0;

    }

    formatTime(seconds) {

        seconds = Number.isFinite(seconds)

            ? Math.max(0, Math.floor(seconds))

            : 0;

        const minutes = Math.floor(seconds / 60);

        const remaining = seconds % 60;

        return `${minutes}:${String(remaining).padStart(2, "0")}`;

    }

    /* =====================================
       PARENT VOLUME CONTROL
       ===================================== */

    setMaxVolume(value) {

        const number = Number(value);

        if (!Number.isFinite(number)) {

            return this.maxVolume;

        }

        this.maxVolume = this.clamp(number);

        this.applyVolumeLimit();

        return this.maxVolume;

    }

    getMaxVolume() {

        return this.maxVolume;

    }

    applyVolumeLimit() {

        const targetVolume = Math.min(

            this.requestedVolume,
            this.maxVolume

        );

        /* Avoid unnecessary volume updates */

        if (this.audio.volume !== targetVolume) {

            this.audio.volume = targetVolume;

        }

        return this.audio.volume;

    }

    setVolume(value) {

        const number = Number(value);

        if (!Number.isFinite(number)) {

            return this.getVolume();

        }

        this.requestedVolume =
            this.clamp(number);

        this.audio.muted = false;

        return this.applyVolumeLimit();

    }

    getVolume() {

        return this.audio.volume;

    }

    setMuted(value) {

        const muted = Boolean(value);

        if (this.audio.muted !== muted) {

            this.audio.muted = muted;

        }

        this.applyVolumeLimit();

        return this.audio.muted;

    }

    toggleMute() {

        return this.setMuted(!this.audio.muted);

    }

    isMuted() {

        return this.audio.muted;

    }

    /* =====================================
       OPTIMIZED PLAYLIST
       ===================================== */

    getFileKey(file) {

        return JSON.stringify([

            file.name,
            file.size,
            file.lastModified

        ]);

    }

    addSongs(files) {

        const added = [];
        const rejected = [];

        const existingFiles = new Set(

            this.playlist.map(
                song => this.getFileKey(song.file)
            )

        );

        for (const file of Array.from(files || [])) {

            try {

                this.validate(file);

                const key = this.getFileKey(file);

                if (existingFiles.has(key)) {

                    rejected.push({

                        name: file.name,
                        reason: "Already in playlist"

                    });

                    continue;

                }

                const song = {

                    id: ++this.songCounter,

                    name: this.getSongName(file),

                    file: file,

                    size: file.size

                };

                this.playlist.push(song);

                added.push(song);

                existingFiles.add(key);

            } catch (error) {

                rejected.push({

                    name: file?.name || "Unknown file",

                    reason: error.message

                });

            }

        }

        this.resetShuffleQueue();

        return {

            added,

            rejected,

            total: this.playlist.length

        };

    }

    getPlaylist() {

        return [...this.playlist];

    }

    getCurrentSong() {

        return this.playlist[this.currentIndex] || null;

    }

    getCurrentIndex() {

        return this.currentIndex;

    }

    getPlaylistCount() {

        return this.playlist.length;

    }

    /* =====================================
       SELECT AND PLAY SONG
       ===================================== */

    selectSong(index) {

        if (!Number.isInteger(index) ||

            index < 0 ||

            index >= this.playlist.length) {

            return null;

        }

        const song = this.playlist[index];

        this.load(song.file);

        this.currentIndex = index;

        const queueIndex =
            this.shuffleQueue.indexOf(song.id);

        if (queueIndex >= 0) {

            this.shuffleQueue.splice(queueIndex, 1);

        }

        return song;

    }

    async playSong(index) {

        const song = this.selectSong(index);

        if (!song) {

            return null;

        }

        const playing = await this.play();

        return {

            ...song,

            playing

        };

    }

    async playAll() {

        if (!this.playlist.length) {

            return null;

        }

        this.resetShuffleQueue();

        if (this.shuffle) {

            const id = this.shuffleQueue.shift();

            const index = this.playlist.findIndex(

                song => song.id === id

            );

            if (index >= 0) {

                return await this.playSong(index);

            }

        }

        return await this.playSong(0);

    }

    /* =====================================
       OPTIMIZED SHUFFLE SYSTEM
       ===================================== */

    resetShuffleQueue() {

        const currentId = this.getCurrentSong()?.id;

        this.shuffleQueue.length = 0;

        for (const song of this.playlist) {

            if (song.id !== currentId) {

                this.shuffleQueue.push(song.id);

            }

        }

        /* Fisher-Yates shuffle */

        for (

            let i = this.shuffleQueue.length - 1;

            i > 0;

            i--

        ) {

            const j = Math.floor(
                Math.random() * (i + 1)
            );

            const temporary = this.shuffleQueue[i];

            this.shuffleQueue[i] =
                this.shuffleQueue[j];

            this.shuffleQueue[j] =
                temporary;

        }

    }

    setShuffle(enabled) {

        this.shuffle = Boolean(enabled);

        this.resetShuffleQueue();

        return this.shuffle;

    }

    toggleShuffle() {

        return this.setShuffle(!this.shuffle);

    }

    /* =====================================
       REPEAT MODE
       ===================================== */

    setRepeatMode(mode) {

        this.repeatMode =

            mode === "one" || mode === "all"

                ? mode

                : "off";

        this.audio.loop =
            this.repeatMode === "one";

        return this.repeatMode;

    }

    /* =====================================
       NEXT SONG
       ===================================== */

    async nextSong(automatic = false) {

        if (!this.playlist.length) {

            return null;

        }

        if (automatic &&

            this.repeatMode === "one" &&

            this.currentIndex >= 0) {

            this.restart();

            const playing = await this.play();

            return {

                ...this.getCurrentSong(),

                playing

            };

        }

        if (this.shuffle) {

            if (!this.shuffleQueue.length) {

                if (automatic &&
                    this.repeatMode !== "all") {

                    return null;

                }

                this.resetShuffleQueue();

            }

            const id = this.shuffleQueue.shift();

            const index = this.playlist.findIndex(

                song => song.id === id

            );

            if (index >= 0) {

                return await this.playSong(index);

            }

            if (this.playlist.length === 1 &&

                (!automatic ||
                    this.repeatMode === "all")) {

                return await this.playSong(0);

            }

            return null;

        }

        let next = this.currentIndex + 1;

        if (next >= this.playlist.length) {

            if (this.repeatMode === "all" ||
                !automatic) {

                next = 0;

            } else {

                return null;

            }

        }

        return await this.playSong(next);

    }

    /* =====================================
       PREVIOUS SONG
       ===================================== */

    async previousSong() {

        if (!this.playlist.length) {

            return null;

        }

        if (this.currentTime() > 3) {

            this.restart();

            const playing = await this.play();

            return {

                ...this.getCurrentSong(),

                playing

            };

        }

        let previous = this.currentIndex - 1;

        if (previous < 0) {

            previous = this.repeatMode === "all"

                ? this.playlist.length - 1

                : 0;

        }

        return await this.playSong(previous);

    }

    /* =====================================
       RELEASE CURRENT AUDIO FILE
       ===================================== */

    releaseCurrentFile() {

        this.pause();

        this.audio.removeAttribute("src");

        this.audio.load();

        if (this.url) {

            URL.revokeObjectURL(this.url);

        }

        this.url = null;
        this.file = null;
        this.currentIndex = -1;

        this.resetAnalysis();

    }

    /* =====================================
       REMOVE SONG
       ===================================== */

    removeSong(index) {

        if (!Number.isInteger(index) ||

            index < 0 ||

            index >= this.playlist.length) {

            return false;

        }

        const removed = this.playlist[index];

        const removingCurrent =
            index === this.currentIndex;

        this.playlist.splice(index, 1);

        if (removingCurrent) {

            this.releaseCurrentFile();

        } else if (index < this.currentIndex) {

            this.currentIndex--;

        }

        const queueIndex =
            this.shuffleQueue.indexOf(removed.id);

        if (queueIndex >= 0) {

            this.shuffleQueue.splice(queueIndex, 1);

        }

        return true;

    }

    /* =====================================
       CLEAR PLAYLIST
       ===================================== */

    clearPlaylist() {

        this.releaseCurrentFile();

        this.playlist.length = 0;

        this.shuffleQueue.length = 0;

    }

    /* =====================================
       OPTIMIZED FREQUENCY BAND CACHE

       Calculate frequency ranges once.
       ===================================== */

    prepareFrequencyBand(minHz, maxHz) {

        if (!this.context || !this.analyser) {

            return null;

        }

        const binSize =

            this.context.sampleRate /

            this.analyser.fftSize;

        const start = Math.max(

            0,

            Math.ceil(minHz / binSize)

        );

        const end = Math.min(

            this.frequencyData.length - 1,

            Math.floor(maxHz / binSize)

        );

        const count = Math.max(

            0,

            end - start + 1

        );

        const band = {

            start,

            end,

            count,

            divisor: count * 255

        };

        const key = `${minHz}:${maxHz}`;

        this.frequencyBands.set(key, band);

        return band;

    }

    getFrequencyBand(minHz, maxHz) {

        if (!this.context || !this.analyser) {

            return 0;

        }

        const key = `${minHz}:${maxHz}`;

        const band =

            this.frequencyBands.get(key) ||

            this.prepareFrequencyBand(minHz, maxHz);

        if (!band || band.count === 0) {

            return 0;

        }

        let sum = 0;

        const data = this.frequencyData;

        /* Normalize once instead of every bin */

        for (let i = band.start; i <= band.end; i++) {

            sum += data[i];

        }

        return sum / band.divisor;

    }

    /* =====================================
       OPTIMIZED REAL-TIME LOUDNESS

       Original RMS calculation preserved.
       ===================================== */

    calculateLoudness() {

        const data = this.waveformData;

        const length = data.length;

        if (!length) {

            return 0;

        }

        let sum = 0;

        for (let i = 0; i < length; i++) {

            const sample = data[i] - 128;

            sum += sample * sample;

        }

        const rms = Math.sqrt(sum / length) / 128;

        return this.clamp(rms * 3);

    }

    /* =====================================
       OPTIMIZED SPECTRAL FLUX

       Reuse existing typed array.
       ===================================== */

    calculateSpectralFlux() {

        const data = this.frequencyData;

        const limit = Math.min(160, data.length);

        if (this.previousSpectrum.length !== limit) {

            this.previousSpectrum =
                new Float32Array(limit);

            this.spectrumInitialized = false;

        }

        const previous = this.previousSpectrum;

        if (!this.spectrumInitialized) {

            for (let i = 0; i < limit; i++) {

                previous[i] = data[i] / 255;

            }

            this.spectrumInitialized = true;

            return 0;

        }

        let flux = 0;

        for (let i = 1; i < limit; i++) {

            const current = data[i] / 255;

            const difference = current - previous[i];

            if (difference > 0) {

                flux += difference;

            }

            previous[i] = current;

        }

        const count = limit - 1;

        return count > 0

            ? this.clamp(flux / count * 8)

            : 0;

    }

    /* =====================================
       SMART BEAT DETECTION

       Original sensitivity preserved.
       ===================================== */

    detectBeat(rawBass, flux, dt, active) {

        const now = this.currentTime();

        this.beatPulse *= Math.exp(-7 * dt);

        this.beatStrength *= Math.exp(-5 * dt);

        if (!active) {

            return false;

        }

        /* Handle native audio repeat */

        if (now < this.lastBeatTime) {

            this.lastBeatTime = -Infinity;

        }

        const threshold = Math.max(

            0.12,

            this.bassAverage * 1.18

        );

        const bassRise =

            rawBass - this.previousBass;

        const enoughTime =

            now - this.lastBeatTime > 0.23;

        const bassBeat =

            rawBass > threshold &&

            bassRise > 0.025;

        const transientBeat =

            flux > 0.12 &&

            rawBass > 0.12;

        const beat =

            enoughTime &&

            (bassBeat || transientBeat);

        this.bassAverage = this.smooth(

            this.bassAverage,

            rawBass,

            1.8,

            dt

        );

        this.previousBass = rawBass;

        if (beat) {

            const interval =

                now - this.lastBeatTime;

            if (Number.isFinite(interval) &&

                interval >= 0.3 &&

                interval <= 1.5) {

                this.beatIntervals.push(interval);

                if (this.beatIntervals.length > 12) {

                    this.beatIntervals.shift();

                }

                this.calculateBPM();

            }

            this.lastBeatTime = now;

            this.beatStrength = this.clamp(

                rawBass * 0.75 +

                flux * 0.65

            );

            this.beatPulse = Math.max(

                0.35,

                this.beatStrength

            );

        }

        return beat;

    }

    /* =====================================
       MUSIC TEMPO ESTIMATION
       ===================================== */

    calculateBPM() {

        if (this.beatIntervals.length < 3) {

            return;

        }

        const sorted =

            [...this.beatIntervals].sort(

                (a, b) => a - b

            );

        const length = sorted.length;

        const middle = Math.floor(length / 2);

        const median = length % 2

            ? sorted[middle]

            : (sorted[middle - 1] + sorted[middle]) / 2;

        let detectedBPM = 60 / median;

        while (detectedBPM < 60) {

            detectedBPM *= 2;

        }

        while (detectedBPM > 180) {

            detectedBPM /= 2;

        }

        this.bpm = this.smooth(

            this.bpm,

            detectedBPM,

            3,

            0.1

        );

        let deviation = 0;

        for (let i = 0; i < length; i++) {

            deviation += Math.abs(

                sorted[i] - median

            );

        }

        deviation /= length;

        this.tempoConfidence = this.clamp(

            (1 - deviation / median) *

            Math.min(1, length / 8)

        );

    }

    /* =====================================
       CLEAR ANALYSIS BUFFERS ONLY ONCE
       ===================================== */

    clearAnalysisBuffers() {

        if (!this.buffersCleared) {

            this.frequencyData.fill(0);

            this.waveformData.fill(128);

            this.buffersCleared = true;

        }

        this.spectrumInitialized = false;

    }

    /* =====================================
       OPTIMIZED REAL-TIME AUDIO ANALYSIS
       ===================================== */

    update(dt = 1 / 60) {

        dt = Number.isFinite(dt)

            ? this.clamp(dt, 0, 0.1)

            : 1 / 60;

        const playing = this.isPlaying();

        const ready = Boolean(

            this.analyser &&

            this.context?.state === "running"

        );

        const volume = this.audio.muted

            ? 0

            : this.audio.volume;

        let rawBass = 0;
        let rawSubBass = 0;
        let rawMid = 0;
        let rawTreble = 0;

        let rawLoudness = 0;
        let rawEnergy = 0;
        let flux = 0;

        /* Read actual song frequencies */

        if (playing && ready) {

            const now = this.currentTime();

            if (now < this.lastAnalysisTime) {

                this.spectrumInitialized = false;

                this.lastBeatTime = -Infinity;

            }

            this.lastAnalysisTime = now;

            this.analyser.getByteFrequencyData(

                this.frequencyData

            );

            this.analyser.getByteTimeDomainData(

                this.waveformData

            );

            this.buffersCleared = false;

            rawSubBass = this.getFrequencyBand(20, 60);

            rawBass = this.getFrequencyBand(20, 250);

            rawMid = this.getFrequencyBand(250, 2000);

            rawTreble = this.getFrequencyBand(2000, 12000);

            rawLoudness = this.calculateLoudness();

            flux = this.calculateSpectralFlux();

            rawEnergy = this.clamp(

                rawBass * 0.45 +

                rawMid * 0.30 +

                rawTreble * 0.10 +

                rawLoudness * 0.15

            );

        } else {

            this.clearAnalysisBuffers();

        }

        /* Original silence detection */

        const hasSignal =

            rawLoudness > 0.008 ||

            rawEnergy > 0.025;

        if (playing && ready && hasSignal) {

            this.silentTime = 0;

        } else {

            this.silentTime += dt;

        }

        const isSilent =

            !playing ||

            !ready ||

            this.silentTime > 0.35;

        const active =

            playing &&

            ready &&

            volume > 0 &&

            !isSilent;

        /* =================================
           OPTIMIZED SMOOTHING

           Reuse identical smoothing factors.
           ================================= */

        const smooth8 = 1 - Math.exp(-8 * dt);

        const smooth10 = 1 - Math.exp(-10 * dt);

        const smooth12 = 1 - Math.exp(-12 * dt);

        const smooth14 = 1 - Math.exp(-14 * dt);

        this.subBass +=

            ((active ? rawSubBass : 0) -

                this.subBass) * smooth12;

        this.bass +=

            ((active ? rawBass : 0) -

                this.bass) * smooth14;

        this.mid +=

            ((active ? rawMid : 0) -

                this.mid) * smooth10;

        this.treble +=

            ((active ? rawTreble : 0) -

                this.treble) * smooth10;

        this.energy +=

            ((active ? rawEnergy : 0) -

                this.energy) * smooth8;

        this.loudness +=

            ((active ? rawLoudness : 0) -

                this.loudness) * smooth10;

        /* Detect musical beats */

        const beat = this.detectBeat(

            rawBass,

            flux,

            dt,

            active

        );

        /* Original visual intensity */

        const targetIntensity = active

            ? this.clamp(

                this.bass * 0.40 +

                this.mid * 0.20 +

                this.treble * 0.10 +

                this.loudness * 0.20 +

                this.beatPulse * 0.10

            )

            : 0;

        this.intensity +=

            (targetIntensity - this.intensity) *

            smooth8;

        /* =================================
           ORIGINAL ADAPTIVE ANIMATION SPEED
           ================================= */

        const tempoFactor =

            this.tempoConfidence > 0.4

                ? this.clamp(

                    this.bpm / 110,

                    0.6,

                    1.65

                )

                : 1;

        const targetSpeed = active

            ? this.clamp(

                (

                    0.55 +

                    this.intensity * 1.1 +

                    this.beatPulse * 0.35

                ) * tempoFactor,

                0.45,

                2.2

            )

            : 0;

        const smooth7 = 1 - Math.exp(-7 * dt);

        const speedFactor = active

            ? 1 - Math.exp(-5 * dt)

            : smooth7;

        this.motionSpeed +=

            (targetSpeed - this.motionSpeed) *

            speedFactor;

        /* Original dance intensity */

        const targetDance = active

            ? this.clamp(

                0.15 +

                this.intensity * 0.65 +

                this.beatPulse * 0.2

            )

            : 0;

        this.danceIntensity +=

            (targetDance - this.danceIntensity) *

            smooth7;

        /* Beat strength classification */

        let beatLevel = "low";

        if (this.beatStrength > 0.7) {

            beatLevel = "high";

        } else if (this.beatStrength > 0.35) {

            beatLevel = "medium";

        }

        /* =================================
           SEND DATA TO ALL 25 GRAPHICS MODES

           Existing data interface preserved.
           ================================= */

        return {

            bass: this.bass,

            subBass: this.subBass,

            mid: this.mid,

            treble: this.treble,

            energy: this.energy,

            loudness: this.loudness,

            volume: volume,

            intensity: this.intensity,

            beat: beat,

            beatStrength: this.beatStrength,

            beatPulse: this.beatPulse,

            beatLevel: beatLevel,

            strongBeat:

                beat && this.beatStrength > 0.7,

            playing: playing,

            active: active,

            isSilent: isSilent,

            frequency: this.frequencyData,

            waveform: this.waveformData,

            motionSpeed: this.motionSpeed,

            bpm: Math.round(this.bpm),

            tempoConfidence: this.tempoConfidence,

            danceIntensity: this.danceIntensity,

            spectralFlux: active ? flux : 0,

            animationSpeed: this.motionSpeed,

            visualIntensity: this.intensity,

            visualBeat: this.beatPulse,

            visualSpeed: this.motionSpeed,

            bounce: this.beatPulse,

            sway: this.mid,

            rotation: this.treble,

            movement: this.danceIntensity,

            deltaTime: dt,

            analyserReady: ready

        };

    }

    /* =====================================
       RESET AUDIO ANALYSIS
       ===================================== */

    resetAnalysis() {

        this.bass = 0;
        this.subBass = 0;
        this.mid = 0;
        this.treble = 0;

        this.energy = 0;
        this.loudness = 0;
        this.intensity = 0;

        this.beatPulse = 0;
        this.beatStrength = 0;

        this.bassAverage = 0;
        this.previousBass = 0;

        this.lastBeatTime = -Infinity;

        this.lastAnalysisTime = -1;

        if (this.beatIntervals) {

            this.beatIntervals.length = 0;

        } else {

            this.beatIntervals = [];

        }

        this.bpm = 100;

        this.tempoConfidence = 0;

        this.motionSpeed = 0;

        this.danceIntensity = 0;

        this.silentTime = 0;

        this.spectrumInitialized = false;

        this.buffersCleared = false;

        this.clearAnalysisBuffers();

    }

    /* =====================================
       AUDIO PERFORMANCE INFORMATION
       ===================================== */

    getPerformanceInfo() {

        return {

            playing: this.isPlaying(),

            analyserReady:

                this.context?.state === "running" &&
                Boolean(this.analyser),

            fftSize: this.analyser?.fftSize || 0,

            frequencyBins: this.frequencyData.length,

            cachedBands: this.frequencyBands.size,

            bpm: Math.round(this.bpm),

            tempoConfidence: this.tempoConfidence,

            playlistCount: this.playlist.length,

            contextState:

                this.context?.state || "inactive"

        };

    }

    /* =====================================
       RELEASE AUDIO RESOURCES
       ===================================== */

    async dispose() {

        this.clearPlaylist();

        if (this.source) {

            this.source.disconnect();

        }

        if (this.analyser) {

            this.analyser.disconnect();

        }

        if (this.context &&

            this.context.state !== "closed") {

            await this.context.close();

        }

        this.frequencyBands.clear();

        this.analyser = null;

        this.source = null;

        this.context = null;

    }

}

/* =========================================
   EXPORT OPTIMIZED AUDIO ENGINE
   ========================================= */

export default new AudioEngine();
