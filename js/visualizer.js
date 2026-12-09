/* ==========================================
   BEATGLOW 6.0
   OPTIMIZED MUSIC REACTIVE VISUALIZER
   PART 1 OF 3
   ========================================== */

import * as THREE from "three";

import { EffectComposer }
    from "three/addons/postprocessing/EffectComposer.js";

import { RenderPass }
    from "three/addons/postprocessing/RenderPass.js";

import { UnrealBloomPass }
    from "three/addons/postprocessing/UnrealBloomPass.js";

import { OutputPass }
    from "three/addons/postprocessing/OutputPass.js";

import audio from "./audio.js";

/* ==========================================
   ALL 25 ORIGINAL GRAPHICS MODES
   ========================================== */

const MODE_LOADERS = {

    // Immersive

    infinity: () => import("./modes/infinity.js"),
    inferno: () => import("./modes/inferno.js"),
    holographic: () => import("./modes/holographic.js"),
    explosion: () => import("./modes/explosion.js"),
    portal: () => import("./modes/portal.js"),

    // Kids

    fruit: () => import("./modes/kids/fruit.js"),
    animal: () => import("./modes/kids/animal.js"),
    ocean: () => import("./modes/kids/ocean.js"),
    toys: () => import("./modes/kids/toys.js"),
    sky: () => import("./modes/kids/sky.js"),

    // Relaxation

    rain: () => import("./modes/relaxing/rain.js"),
    waterfall: () => import("./modes/relaxing/waterfall.js"),
    aurora: () => import("./modes/relaxing/aurora.js"),
    zen: () => import("./modes/relaxing/zen.js"),
    sunset: () => import("./modes/relaxing/sunset.js"),

    // Fantasy

    candy: () => import("./modes/fantasy/candy.js"),
    unicorn: () => import("./modes/fantasy/unicorn.js"),
    fairy: () => import("./modes/fantasy/fairy.js"),
    chocolate: () => import("./modes/fantasy/chocolate.js"),
    rainbow: () => import("./modes/fantasy/rainbow.js"),

    // Learning

    alphabet: () => import("./modes/learning/alphabet.js"),
    numbers: () => import("./modes/learning/numbers.js"),
    colours: () => import("./modes/learning/colours.js"),
    shapes: () => import("./modes/learning/shapes.js"),
    solar: () => import("./modes/learning/solar.js")

};

/* ==========================================
   MODE CATEGORIES
   ========================================== */

const CATEGORIES = {

    immersive: [
        "infinity",
        "inferno",
        "holographic",
        "explosion",
        "portal"
    ],

    kids: [
        "fruit",
        "animal",
        "ocean",
        "toys",
        "sky"
    ],

    relaxing: [
        "rain",
        "waterfall",
        "aurora",
        "zen",
        "sunset"
    ],

    fantasy: [
        "candy",
        "unicorn",
        "fairy",
        "chocolate",
        "rainbow"
    ],

    learning: [
        "alphabet",
        "numbers",
        "colours",
        "shapes",
        "solar"
    ]

};

const MODE_CATEGORIES = {};

for (const [category, modes] of Object.entries(CATEGORIES)) {

    for (const mode of modes) {

        MODE_CATEGORIES[mode] = category;

    }

}

/* ==========================================
   GRAPHICS QUALITY SETTINGS
   ========================================== */

const QUALITIES = {

    low: {

        pixelRatio: 0.75,
        particles: 1000,
        fps: 30,
        bloom: false

    },

    medium: {

        pixelRatio: 1,
        particles: 3000,
        fps: 60,
        bloom: true

    },

    high: {

        pixelRatio: 1.5,
        particles: 6000,
        fps: 60,
        bloom: true

    },

    ultra: {

        pixelRatio: 2,
        particles: 12000,
        fps: 60,
        bloom: true

    }

};

/* ==========================================
   INTERNAL SMART DANCE ENGINE

   These settings are used internally.

   No manual Dance Intensity controls.

   No manual Camera Movement controls.

   Parent Gentle Motion remains supported.
   ========================================== */

const DANCE_LEVELS = {

    gentle: {

        speed: 0.65,
        movement: 0.45,
        camera: 0.25

    },

    normal: {

        speed: 1,
        movement: 1,
        camera: 0.65

    },

    energetic: {

        speed: 1.4,
        movement: 1.35,
        camera: 1

    }

};

/* ==========================================
   VISUALIZER CLASS
   ========================================== */

class Visualizer {

    constructor() {

        /* DOM ELEMENTS */

        this.canvas =
            document.getElementById("visualizer");

        this.container =
            this.canvas?.parentElement;

        this.placeholder =
            document.getElementById(
                "visualizerPlaceholder"
            );

        this.fpsCounter =
            document.getElementById("fpsCounter");

        this.qualityStatus =
            document.getElementById("qualityStatus");

        /* THREE.JS OBJECTS */

        this.renderer = null;

        this.scene = null;

        this.camera = null;

        /* POST PROCESSING */

        this.composer = null;

        this.renderPass = null;

        this.bloom = null;

        this.outputPass = null;

        /* GRAPHICS MODE STATE */

        this.mode = null;

        this.modeName = null;

        this.requestedMode = null;

        this.pendingMode = null;

        this.pendingPromise = null;

        /* DEFAULT GRAPHICS SETTINGS */

        this.category = "kids";

        this.quality = "high";

        /*
           Automatic dance intensity.

           Gentle Motion is enabled by default.
        */

        this.danceLevel = "gentle";

        /*
           Disable music-reactive camera movement.
        */

        this.cameraMovement = false;

        /* ENGINE STATE */

        this.initialized = false;

        this.running = false;

        this.contextLost = false;

        this.recovering = false;

        this.resumeAfterRecovery = false;

        /* ANIMATION MANAGEMENT */

        this.animationId = null;

        this.resizeAnimationId = null;

        this.requestId = 0;

        this.lastFrame = 0;

        this.lastRender = 0;

        this.time = 0;

        this.realTime = 0;

        /* FPS TRACKING */

        this.frameCount = 0;

        this.fpsTime = 0;

        /* MUSIC RESPONSE */

        this.visualIntensity = 0;

        this.visualBeat = 0;

        this.visualSpeed = 0;

        this.glowStrength = 0;

        /* SMART DANCE ENGINE */

        this.dancePhase = 0;

        this.danceAmount = 0;

        /* GRAPHICS MODE CACHE */

        this.modeCache = new Map();

        /* OPTIMIZED RESIZE TRACKING */

        this.lastWidth = 0;

        this.lastHeight = 0;

        this.lastRatio = 0;

        this.composerRatio = 0;

        this.lastResizedMode = null;

        /* PARENT PREFERENCES */

        this.parentPreferences = {

            gentleMotion: true,

            reducedBrightness: true

        };

        /* SYSTEM REDUCED MOTION PREFERENCE */

        this.motionQuery = window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        );

        /*
           Retain camera objects for compatibility
           with the existing graphics engine.
        */

        this.cameraBasePosition =
            new THREE.Vector3();

        this.cameraBaseQuaternion =
            new THREE.Quaternion();

        this.cameraOffset =
            new THREE.Vector3();

        this.cameraRotation =
            new THREE.Quaternion();

        this.cameraEuler =
            new THREE.Euler();

        this.cameraAnimated = false;

        /* INTERACTIVE LEARNING */

        this.raycaster =
            new THREE.Raycaster();

        this.pointer =
            new THREE.Vector2();

        this.pointerDown = null;

        /* RESIZE OBSERVER */

        this.resizeObserver = null;

        /* BIND ENGINE METHODS */

        this.animate =
            this.animate.bind(this);

        this.resize =
            this.resize.bind(this);

        this.scheduleResize =
            this.scheduleResize.bind(this);

    }

    /* ======================================
       UTILITY FUNCTIONS
       ====================================== */

    clamp(value, min = 0, max = 1) {

        return Math.min(

            max,

            Math.max(min, value)

        );

    }

    safeNumber(value, fallback = 0) {

        return Number.isFinite(value)

            ? value

            : fallback;

    }

    smooth(current, target, speed, dt) {

        return current +

            (target - current) *

            (1 - Math.exp(-speed * dt));

    }

    /* ======================================
       INITIALIZE THREE.JS
       ====================================== */

    init() {

        if (this.initialized) {

            return true;

        }

        /* CHECK REQUIRED ELEMENTS */

        if (!this.canvas || !this.container) {

            console.error(

                "BeatGlow visualizer canvas not found."

            );

            return false;

        }

        try {

            /* CREATE SCENE */

            this.scene = new THREE.Scene();

            this.scene.background =
                new THREE.Color("#080F29");

            /* CREATE CAMERA */

            this.camera =
                new THREE.PerspectiveCamera(

                    65,

                    1,

                    0.1,

                    500

                );

            this.camera.position.set(

                0,

                0,

                10

            );

            /* CREATE WEBGL RENDERER */

            this.renderer = new THREE.WebGLRenderer({

                canvas: this.canvas,

                antialias: true,

                alpha: false,

                powerPreference: "high-performance"

            });

            /* COLOUR MANAGEMENT */

            this.renderer.outputColorSpace =
                THREE.SRGBColorSpace;

            this.renderer.toneMapping =
                THREE.ACESFilmicToneMapping;

            this.renderer.toneMappingExposure = 0.85;

            /* REGISTER RESIZE OBSERVER */

            if (typeof ResizeObserver !== "undefined") {

                this.resizeObserver =
                    new ResizeObserver(

                        this.scheduleResize

                    );

                this.resizeObserver.observe(

                    this.container

                );

            }

            /* REGISTER WINDOW RESIZE EVENT */

            window.addEventListener(

                "resize",

                this.scheduleResize

            );

            /* INITIALIZE INTERACTIVE LEARNING */

            this.setupInteraction();

            /* INITIALIZE WEBGL RECOVERY */

            this.setupContextEvents();

            this.initialized = true;

            /* APPLY GRAPHICS PREFERENCES */

            this.applyGraphicsSettings();

            this.resize();

            return true;

        } catch (error) {

            this.dispose();

            this.fail(error);

            return false;

        }

    }

    /* ======================================
       OPTIMIZED POST-PROCESSING

       Bloom resources are created only
       when required by graphics settings.
       ====================================== */

    createComposer() {

        if (

            this.composer ||

            !this.renderer ||

            this.contextLost

        ) {

            return;

        }

        /* CREATE EFFECT COMPOSER */

        this.composer =
            new EffectComposer(this.renderer);

        /* CREATE RENDER PASS */

        this.renderPass =
            new RenderPass(

                this.scene,

                this.camera

            );

        this.composer.addPass(

            this.renderPass

        );

        /* CREATE BLOOM EFFECT */

        this.bloom = new UnrealBloomPass(

            new THREE.Vector2(1, 1),

            0.4,

            0.4,

            0.85

        );

        this.bloom.strength =

            0.25 + this.glowStrength;

        this.composer.addPass(

            this.bloom

        );

        /* CREATE OUTPUT PASS */

        this.outputPass =
            new OutputPass();

        this.composer.addPass(

            this.outputPass

        );

        /* SYNCHRONIZE PIXEL RATIO */

        this.composerRatio =
            this.renderer.getPixelRatio();

        /* SET COMPOSER SIZE */

        this.composer.setSize(

            Math.max(

                1,

                this.container.clientWidth

            ),

            Math.max(

                1,

                this.container.clientHeight

            )

        );

    }

    /* ======================================
       DISPOSE POST-PROCESSING RESOURCES
       ====================================== */

    disposeComposer() {

        this.bloom?.dispose();

        this.outputPass?.dispose();

        this.renderPass?.dispose?.();

        this.composer?.dispose();

        this.composer = null;

        this.renderPass = null;

        this.bloom = null;

        this.outputPass = null;

        this.composerRatio = 0;

    }

    /* ======================================
       OPTIMIZED RESIZE SCHEDULING
       ====================================== */

    scheduleResize() {

        if (

            this.resizeAnimationId !== null ||

            this.contextLost

        ) {

            return;

        }

        this.resizeAnimationId =
            requestAnimationFrame(() => {

                this.resizeAnimationId = null;

                this.resize();

            });

    }

    /* ======================================
       OPTIMIZED RESPONSIVE CANVAS
       ====================================== */

    resize() {

        if (

            !this.renderer ||

            !this.camera ||

            !this.container ||

            this.contextLost

        ) {

            return;

        }

        /* GET CONTAINER DIMENSIONS */

        const width = Math.max(

            1,

            this.container.clientWidth

        );

        const height = Math.max(

            1,

            this.container.clientHeight

        );

        /* GET CURRENT GRAPHICS QUALITY */

        const quality =
            QUALITIES[this.quality];

        /*
           Limit rendering resolution to avoid
           unnecessary GPU usage.
        */

        const resolutionLimit = Math.sqrt(

            (3840 * 2160) / (width * height)

        );

        /* CALCULATE PIXEL RATIO */

        const ratio = Math.min(

            window.devicePixelRatio || 1,

            quality.pixelRatio,

            resolutionLimit

        );

        /* CHECK WHETHER RESIZE IS REQUIRED */

        const changed =

            this.lastWidth !== width ||

            this.lastHeight !== height ||

            this.lastRatio !== ratio;

        if (changed) {

            this.lastWidth = width;

            this.lastHeight = height;

            this.lastRatio = ratio;

            /* UPDATE RENDERER PIXEL RATIO */

            if (

                this.renderer.getPixelRatio() !== ratio

            ) {

                this.renderer.setPixelRatio(ratio);

            }

            /* UPDATE RENDERER SIZE */

            this.renderer.setSize(

                width,

                height,

                false

            );

            /* UPDATE CAMERA ASPECT RATIO */

            this.camera.aspect = width / height;

            this.camera.updateProjectionMatrix();

            /* UPDATE POST-PROCESSING SIZE */

            if (this.composer) {

                if (this.composerRatio !== ratio) {

                    this.composer.setPixelRatio(ratio);

                    this.composerRatio = ratio;

                }

                this.composer.setSize(

                    width,

                    height

                );

            }

        }

        /* RESIZE CURRENT GRAPHICS MODE */

        if (

            changed ||

            this.lastResizedMode !== this.mode

        ) {

            this.mode?.resize?.(

                width,

                height

            );

            this.lastResizedMode = this.mode;

        }

    }

    /* ======================================
       GRAPHICS QUALITY CONTROL
       ====================================== */

    setQuality(quality) {

        /* VALIDATE QUALITY SETTING */

        if (!Object.hasOwn(QUALITIES, quality)) {

            return this.quality;

        }

        const changed =
            this.quality !== quality;

        if (!changed) {

            return this.quality;

        }

        this.quality = quality;

        /* UPDATE QUALITY STATUS */

        if (this.qualityStatus) {

            this.qualityStatus.textContent =
                quality.toUpperCase();

        }

        /* WAIT FOR WEBGL RECOVERY IF REQUIRED */

        if (this.contextLost) {

            return this.quality;

        }

        /* APPLY NEW QUALITY SETTINGS */

        this.applyGraphicsSettings();

        this.resize();

        /* RELOAD CURRENT GRAPHICS MODE */

        const target =

            this.requestedMode ||

            this.modeName;

        if (target) {

            this.setMode(target, true)

                .catch(error => this.fail(error));

        }

        return this.quality;

    }

    /* ======================================
       APPLY GRAPHICS SETTINGS
       ====================================== */

    applyGraphicsSettings() {

        if (

            !this.renderer ||

            this.contextLost

        ) {

            return;

        }

        const quality =
            QUALITIES[this.quality];

        const reducedBrightness =

            this.parentPreferences.reducedBrightness;

        /* APPLY PARENT BRIGHTNESS LIMIT */

        this.renderer.toneMappingExposure =

            reducedBrightness

                ? 0.65

                : 0.85;

        /* ENABLE BLOOM WHEN ALLOWED */

        const bloomEnabled =

            quality.bloom &&

            !reducedBrightness;

        if (bloomEnabled) {

            this.createComposer();

            if (this.bloom) {

                this.bloom.enabled = true;

            }

        } else if (this.composer) {

            this.disposeComposer();

        }

    }

    /* ======================================
       AUTOMATIC SMART DANCE ENGINE

       Preserve compatibility with main.js.

       Gentle Motion ON  = Gentle animations.

       Gentle Motion OFF = Normal animations.
       ====================================== */

    setDanceIntensity(level) {

        if (Object.hasOwn(DANCE_LEVELS, level)) {

            this.danceLevel =

                this.parentPreferences.gentleMotion

                    ? "gentle"

                    : level;

        }

        return this.danceLevel;

    }

    /* GET CURRENT INTERNAL DANCE INTENSITY */

    getDanceIntensity() {

        return this.danceLevel;

    }

    /* ======================================
       DISABLED MUSIC-REACTIVE CAMERA

       Preserve this method for compatibility.

       Camera movement cannot be enabled
       through the Smart Dance Engine.
       ====================================== */

    setCameraMovement(enabled) {

        this.cameraMovement = false;

        this.restoreCamera();

        return false;

    }

    /* ======================================
       PARENT SETTINGS
       ====================================== */

    setParentPreferences(preferences = {}) {

        const previousBrightness =

            this.parentPreferences.reducedBrightness;

        /* UPDATE PARENT PREFERENCES */

        Object.assign(

            this.parentPreferences,

            preferences

        );

        /* AUTOMATIC DANCE INTENSITY */

        this.danceLevel =

            this.parentPreferences.gentleMotion

                ? "gentle"

                : "normal";

        /* KEEP CAMERA MOVEMENT DISABLED */

        this.cameraMovement = false;

        this.restoreCamera();

        /* APPLY BRIGHTNESS CHANGES */

        if (

            previousBrightness !==

            this.parentPreferences.reducedBrightness

        ) {

            this.applyGraphicsSettings();

        }

    }

    /* ======================================
       OPTIMIZED MOTION LIMIT
       ====================================== */

    getMotionLimit() {

        /*
           Respect the device's reduced-motion
           accessibility preference.
        */

        if (this.motionQuery.matches) {

            return 0.15;

        }

        /* RESPECT PARENT GENTLE MOTION */

        if (this.parentPreferences.gentleMotion) {

            return 0.45;

        }

        /* CATEGORY-SPECIFIC MOTION LIMITS */

        switch (this.category) {

            case "relaxing":

                return 0.45;

            case "learning":

                return 0.75;

            default:

                return 1;

        }

    }

    /* ======================================
       CATEGORY MANAGEMENT
       ====================================== */

    getCategory(modeName) {

        return Object.hasOwn(

            MODE_CATEGORIES,

            modeName

        )

            ? MODE_CATEGORIES[modeName]

            : null;

    }

    getModes(category) {

        if (category) {

            return [

                ...(CATEGORIES[category] || [])

            ];

        }

        return Object.keys(MODE_LOADERS);

    }

    /* ======================================
       OPTIMIZED DYNAMIC MODE LOADING
       ====================================== */

    async loadMode(name) {

        /* REUSE CACHED GRAPHICS MODULE */

        if (this.modeCache.has(name)) {

            return this.modeCache.get(name);

        }

        /* VALIDATE GRAPHICS MODE */

        const loader = MODE_LOADERS[name];

        if (!Object.hasOwn(MODE_LOADERS, name)) {

            throw new Error(

                `Unknown graphics mode: ${name}`

            );

        }

        /* LOAD GRAPHICS MODULE */

        const promise = loader().then(module => {

            const Mode = module.default;

            if (typeof Mode !== "function") {

                throw new Error(

                    `Invalid graphics mode: ${name}`

                );

            }

            return Mode;

        });

        /* CACHE GRAPHICS MODULE */

        this.modeCache.set(

            name,

            promise

        );

        try {

            return await promise;

        } catch (error) {

            /* REMOVE FAILED MODULE FROM CACHE */

            if (

                this.modeCache.get(name) === promise

            ) {

                this.modeCache.delete(name);

            }

            throw error;

        }

    }

    /* ======================================
       CHANGE GRAPHICS MODE

       Prevent duplicate loading requests.
       ====================================== */

    async setMode(name, force = false) {

        /* VALIDATE REQUESTED MODE */

        if (!Object.hasOwn(MODE_LOADERS, name)) {

            return false;

        }

        this.requestedMode = name;

        /* INITIALIZE GRAPHICS IF REQUIRED */

        if (

            !this.initialized &&

            !this.init()

        ) {

            return false;

        }

        /* WAIT FOR WEBGL RECOVERY */

        if (this.contextLost) {

            return false;

        }

        /* REUSE PENDING MODE REQUEST */

        if (

            !force &&

            this.pendingMode === name &&

            this.pendingPromise

        ) {

            return this.pendingPromise;

        }

        /* AVOID RELOADING CURRENT MODE */

        if (

            !force &&

            this.modeName === name &&

            this.mode

        ) {

            this.requestId++;

            this.pendingMode = null;

            this.pendingPromise = null;

            return true;

        }

        /* CREATE NEW MODE REQUEST */

        const request = ++this.requestId;

        this.pendingMode = name;

        const promise =

            this.activateMode(

                name,

                request

            );

        this.pendingPromise = promise;

        try {

            return await promise;

        } finally {

            if (this.pendingPromise === promise) {

                this.pendingMode = null;

                this.pendingPromise = null;

            }

        }

    }

    /* ======================================
       ACTIVATE GRAPHICS MODE
       ====================================== */

    async activateMode(name, request) {

        try {

            /* LOAD REQUESTED GRAPHICS MODULE */

            const Mode = await this.loadMode(name);

            /* VALIDATE CURRENT REQUEST */

            if (

                request !== this.requestId ||

                this.contextLost ||

                !this.initialized

            ) {

                return false;

            }

            /* RESTORE ORIGINAL CAMERA */

            this.restoreCamera();

            /* CLEAN PREVIOUS GRAPHICS MODE */

            this.disposeMode();

            this.clearScene();

            this.resetCamera();

            /* UPDATE GRAPHICS CATEGORY */

            this.category =

                this.getCategory(name) || "kids";

            /* CREATE NEW GRAPHICS MODE */

            this.mode = new Mode(

                this.scene,

                this.camera,

                QUALITIES[this.quality]

            );

            this.modeName = name;

            /* RESET ANIMATION TIMING */

            this.time = 0;

            this.realTime = 0;

            /* RESET SMART DANCE ENGINE */

            this.dancePhase = 0;

            this.danceAmount = 0;

            /* RESET MUSIC RESPONSE */

            this.visualIntensity = 0;

            this.visualBeat = 0;

            this.visualSpeed = 0;

            /* DISABLE MUSIC-REACTIVE CAMERA */

            this.cameraMovement = false;

            this.cameraAnimated = false;

            /* APPLY GRAPHICS SETTINGS */

            this.applyGraphicsSettings();

            this.resize();

            /* UPDATE INTERACTIVE LEARNING CURSOR */

            this.canvas.style.cursor =

                this.category === "learning"

                    ? "pointer"

                    : "default";

            /* HIDE VISUALIZER PLACEHOLDER */

            if (this.placeholder) {

                this.placeholder.hidden = true;

            }

            return true;

        } catch (error) {

            if (request === this.requestId) {

                this.disposeMode();

                this.clearScene();

                this.fail(error);

            }

            return false;

        }

    }

    /* ======================================
       RESET CAMERA
       ====================================== */

    resetCamera() {

        this.camera.position.set(

            0,

            0,

            10

        );

        this.camera.rotation.set(

            0,

            0,

            0

        );

        this.camera.scale.set(

            1,

            1,

            1

        );

        this.camera.fov = 65;

        this.camera.near = 0.1;

        this.camera.far = 500;

        this.camera.zoom = 1;

        this.camera.updateProjectionMatrix();

        this.cameraAnimated = false;

        this.scene.background =

            new THREE.Color("#080F29");

        this.scene.fog = null;

    }

    /* ======================================
       END OF PART 1

       BEATGLOW 6.0

       PASTE PART 2 BELOW THIS LINE
       ====================================== */
    /* ======================================
       BEATGLOW 6.0
       VISUALIZER - PART 2 OF 3
       ====================================== */

    /* ======================================
       AUTOMATIC MUSIC RESPONSE
       ====================================== */

    updateAudioResponse(data = {}, dt = 1 / 60) {

        const active = audio.isPlaying();

        const motionLimit = this.getMotionLimit();

        const dance = DANCE_LEVELS[this.danceLevel]
            || DANCE_LEVELS.gentle;

        /* NORMALIZE AUDIO VALUES */

        const bass = active
            ? this.clamp(this.safeNumber(data.bass))
            : 0;

        const mid = active
            ? this.clamp(this.safeNumber(data.mid))
            : 0;

        const treble = active
            ? this.clamp(this.safeNumber(data.treble))
            : 0;

        const energy = active
            ? this.clamp(
                this.safeNumber(
                    data.energy,
                    (bass + mid + treble) / 3
                )
            )
            : 0;

        const beat = active
            ? this.clamp(
                Number(data.beat) || 0
            )
            : 0;

        /* AUTOMATIC MUSIC INTENSITY */

        const targetIntensity = this.clamp(

            bass * 0.45 +
            mid * 0.25 +
            treble * 0.10 +
            energy * 0.20

        );

        /* SMOOTH AUDIO RESPONSE */

        this.visualIntensity = this.smooth(

            this.visualIntensity,

            targetIntensity,

            active ? 8 : 4,

            dt

        );

        /* SMOOTH BEAT RESPONSE */

        this.visualBeat = this.smooth(

            this.visualBeat,

            beat,

            beat > this.visualBeat ? 18 : 6,

            dt

        );

        /* AUTOMATIC ANIMATION SPEED */

        const targetSpeed = active

            ? (0.35 + energy * 0.65)
                * dance.speed

            : 0.15;

        this.visualSpeed = this.smooth(

            this.visualSpeed,

            targetSpeed,

            4,

            dt

        );

        /* ==================================
           SMART DANCE ENGINE
           ================================== */

        const targetDance = this.clamp(

            (
                bass * 0.45 +
                energy * 0.35 +
                this.visualBeat * 0.20
            )

            * dance.movement

            * motionLimit

        );

        this.danceAmount = this.smooth(

            this.danceAmount,

            targetDance,

            7,

            dt

        );

        /* DETERMINE MUSIC TEMPO */

        const bpm = this.clamp(

            this.safeNumber(data.bpm, 100),

            40,

            200

        );

        /* UPDATE INTERNAL DANCE PHASE */

        this.dancePhase +=

            dt *

            (bpm / 60) *

            Math.PI * 2 *

            dance.speed;

        this.dancePhase %= Math.PI * 2;

        /* SMOOTH DANCE MOVEMENTS */

        const bounce =

            Math.sin(this.dancePhase) *

            this.danceAmount;

        const sway =

            Math.sin(this.dancePhase * 0.5) *

            this.danceAmount;

        const pulse =

            this.visualBeat *

            motionLimit;

        /* ==================================
           AUTOMATIC GLOW RESPONSE
           ================================== */

        const brightnessLimit =

            this.parentPreferences.reducedBrightness

                ? 0.35

                : 0.85;

        const targetGlow = this.clamp(

            this.visualIntensity * 0.6 +

            this.visualBeat * 0.4

        ) * brightnessLimit;

        this.glowStrength = this.smooth(

            this.glowStrength,

            targetGlow,

            5,

            dt

        );

        /* UPDATE BLOOM EFFECT */

        if (this.bloom) {

            this.bloom.strength =

                0.25 + this.glowStrength;

        }

        /* ==================================
           CATEGORY-SPECIFIC AUDIO RESPONSE
           ================================== */

        let categoryIntensity = 1;

        switch (this.category) {

            case "immersive":

                categoryIntensity = 1;

                break;

            case "kids":

                categoryIntensity = 0.85;

                break;

            case "relaxing":

                categoryIntensity = 0.40;

                break;

            case "fantasy":

                categoryIntensity = 0.75;

                break;

            case "learning":

                categoryIntensity = 0.55;

                break;

        }

        const intensity = this.clamp(

            this.visualIntensity *

            categoryIntensity *

            motionLimit

        );

        /* ==================================
           DISABLE AUTOMATIC CAMERA MOVEMENT
           ================================== */

        this.cameraMovement = false;

        /* ==================================
           RETURN MUSIC DATA TO GRAPHICS MODE
           ================================== */

        return {

            ...data,

            bass,

            mid,

            treble,

            energy,

            beat,

            bpm,

            active,

            playing: active,

            isPlaying: active,

            intensity,

            visualIntensity: intensity,

            visualBeat: this.visualBeat,

            visualSpeed: this.visualSpeed,

            glowStrength: this.glowStrength,

            motionLimit,

            danceAmount: this.danceAmount,

            dancePhase: this.dancePhase,

            bounce,

            sway,

            pulse,

            danceIntensity: this.danceLevel,

            cameraMovement: false,

            gentleMotion:
                this.parentPreferences.gentleMotion,

            reducedBrightness:
                this.parentPreferences.reducedBrightness,

            dance: {

                amount: this.danceAmount,

                phase: this.dancePhase,

                bounce,

                sway,

                pulse,

                speed: dance.speed,

                movement: dance.movement,

                camera: 0

            }

        };

    }

    /* ======================================
       RESTORE ORIGINAL CAMERA POSITION
       ====================================== */

    restoreCamera() {

        if (

            !this.camera ||

            !this.cameraAnimated

        ) {

            return;

        }

        this.camera.position.copy(

            this.cameraBasePosition

        );

        this.camera.quaternion.copy(

            this.cameraBaseQuaternion

        );

        this.camera.updateMatrixWorld();

        this.cameraAnimated = false;

    }

    /* ======================================
       DISABLED SMART CAMERA ENGINE

       Preserve method compatibility without
       adding automatic camera rotation.
       ====================================== */

    updateCamera(data) {

        this.cameraMovement = false;

        this.restoreCamera();

    }

    /* ======================================
       START GRAPHICS ANIMATION
       ====================================== */

    start() {

        if (!this.initialized) {

            if (!this.init()) {

                return false;

            }

        }

        /* WAIT FOR WEBGL RECOVERY */

        if (

            this.contextLost ||

            this.recovering

        ) {

            this.resumeAfterRecovery = true;

            return false;

        }

        /* PREVENT DUPLICATE ANIMATION LOOPS */

        if (this.running) {

            return true;

        }

        /* CHECK GRAPHICS MODE */

        if (!this.mode) {

            return false;

        }

        /* RESET ANIMATION TIMING */

        this.running = true;

        this.lastFrame = 0;

        this.lastRender = 0;

        this.frameCount = 0;

        this.fpsTime = 0;

        /* KEEP CAMERA MOVEMENT DISABLED */

        this.cameraMovement = false;

        this.restoreCamera();

        /* START ANIMATION LOOP */

        this.animationId =

            requestAnimationFrame(this.animate);

        return true;

    }

    /* ======================================
       STOP GRAPHICS ANIMATION
       ====================================== */

    stop(preserveRecovery = false) {

        this.running = false;

        if (!preserveRecovery) {

            this.resumeAfterRecovery = false;

        }

        /* CANCEL ANIMATION FRAME */

        if (this.animationId !== null) {

            cancelAnimationFrame(

                this.animationId

            );

            this.animationId = null;

        }

        /* RESTORE CAMERA */

        this.restoreCamera();

        /* RESET FRAME TIMING */

        this.lastFrame = 0;

        this.lastRender = 0;

        this.frameCount = 0;

        this.fpsTime = 0;

        /* RESET FPS DISPLAY */

        if (this.fpsCounter) {

            this.fpsCounter.textContent = "0 FPS";

        }

    }

    /* ======================================
       OPTIMIZED GRAPHICS ANIMATION LOOP
       ====================================== */

    animate(timestamp) {

        this.animationId = null;

        /* VALIDATE GRAPHICS ENGINE */

        if (

            !this.running ||

            !this.initialized ||

            this.contextLost ||

            this.recovering ||

            !this.renderer ||

            !this.mode

        ) {

            return;

        }

        /* BACKGROUND TAB OPTIMIZATION */

        if (document.hidden) {

            this.stop(true);

            return;

        }

        /* GET CURRENT GRAPHICS QUALITY */

        const quality =

            QUALITIES[this.quality] ||

            QUALITIES.high;

        /* CALCULATE TARGET FRAME INTERVAL */

        const targetFPS = quality.fps || 60;

        const frameInterval = 1000 / targetFPS;

        /* INITIAL FRAME */

        if (!this.lastFrame) {

            this.lastFrame = timestamp;

            this.lastRender = timestamp;

            this.animationId =

                requestAnimationFrame(this.animate);

            return;

        }

        /* CALCULATE ELAPSED TIME */

        const elapsed =

            timestamp - this.lastRender;

        /* ==================================
           FRAME RATE LIMITER
           ================================== */

        if (elapsed < frameInterval - 1) {

            this.animationId =

                requestAnimationFrame(this.animate);

            return;

        }

        /* PREVENT LARGE ANIMATION JUMPS */

        const dt = this.clamp(

            (timestamp - this.lastFrame) / 1000,

            0.001,

            0.1

        );

        this.lastFrame = timestamp;

        this.lastRender =

            timestamp - (elapsed % frameInterval);

        try {

            /* ==============================
               GET MUSIC FREQUENCY DATA
               ============================== */

            const rawAudio =

                audio.update(dt) || {};

            /* PROCESS MUSIC RESPONSE */

            const audioData =

                this.updateAudioResponse(

                    rawAudio,

                    dt

                );

            /* ==============================
               UPDATE ANIMATION TIMING
               ============================== */

            this.realTime += dt;

            const motionLimit =

                this.getMotionLimit();

            const animationSpeed =

                Math.max(

                    0.08,

                    this.visualSpeed * motionLimit

                );

            this.time +=

                dt * animationSpeed;

            /* ==============================
               UPDATE CURRENT GRAPHICS MODE
               ============================== */

            if (typeof this.mode.update === "function") {

                this.mode.update(

                    dt,

                    this.time,

                    audioData

                );

            }

            /* ==============================
               CAMERA MOVEMENT DISABLED
               ============================== */

            this.updateCamera(audioData);

            /* ==============================
               RENDER GRAPHICS FRAME
               ============================== */

            this.render();

            /* ==============================
               UPDATE FPS DISPLAY
               ============================== */

            this.updateFPS(elapsed);

        } catch (error) {

            this.stop();

            this.fail(error);

            return;

        }

        /* SCHEDULE NEXT ANIMATION FRAME */

        if (

            this.running &&

            !this.contextLost &&

            !this.recovering

        ) {

            this.animationId =

                requestAnimationFrame(this.animate);

        }

    }

    /* ======================================
       OPTIMIZED GRAPHICS RENDERING
       ====================================== */

    render() {

        if (

            !this.renderer ||

            !this.scene ||

            !this.camera ||

            this.contextLost ||

            this.recovering

        ) {

            return;

        }

        /* GET GRAPHICS QUALITY */

        const quality =

            QUALITIES[this.quality] ||

            QUALITIES.high;

        /* CHECK WHETHER BLOOM IS ALLOWED */

        const useComposer =

            Boolean(this.composer) &&

            quality.bloom &&

            !this.parentPreferences.reducedBrightness;

        /* RENDER WITH POST-PROCESSING */

        if (useComposer) {

            this.composer.render();

        } else {

            /* DIRECT WEBGL RENDERING */

            this.renderer.render(

                this.scene,

                this.camera

            );

        }

    }

    /* ======================================
       OPTIMIZED FPS TRACKING

       Update the display once per second
       instead of updating every frame.
       ====================================== */

    updateFPS(elapsed) {

        this.frameCount++;

        this.fpsTime += elapsed;

        /* WAIT FOR ONE SECOND */

        if (this.fpsTime < 1000) {

            return;

        }

        const fps = Math.round(

            this.frameCount *

            1000 /

            this.fpsTime

        );

        /* UPDATE FPS COUNTER */

        if (this.fpsCounter) {

            const text = `${fps} FPS`;

            if (

                this.fpsCounter.textContent !== text

            ) {

                this.fpsCounter.textContent = text;

            }

        }

        /* RESET FPS MEASUREMENT */

        this.frameCount = 0;

        this.fpsTime = 0;

    }

    /* ======================================
       END OF PART 2

       BEATGLOW 6.0

       PASTE PART 3 BELOW THIS LINE
       ====================================== */
    /* ======================================
       BEATGLOW 6.0
       VISUALIZER - PART 3 OF 3
       ====================================== */

    /* ======================================
       INTERACTIVE 3D LEARNING
       ====================================== */

    setupInteraction() {

        /* DETECT POINTER DOWN */

        this.onPointerDown = event => {

            if (this.category !== "learning") {

                return;

            }

            this.pointerDown = {

                x: event.clientX,

                y: event.clientY

            };

        };

        /* HANDLE CANCELLED POINTER EVENTS */

        this.onPointerCancel = () => {

            this.pointerDown = null;

        };

        /* DETECT POINTER UP */

        this.onPointerUp = event => {

            if (!this.pointerDown) {

                return;

            }

            /* CALCULATE POINTER MOVEMENT */

            const distance = Math.hypot(

                event.clientX - this.pointerDown.x,

                event.clientY - this.pointerDown.y

            );

            this.pointerDown = null;

            /*
               Treat small pointer movements
               as object selection.
            */

            if (distance <= 10) {

                this.handleInteraction(event);

            }

        };

        /* REGISTER POINTER EVENTS */

        this.canvas.addEventListener(

            "pointerdown",

            this.onPointerDown

        );

        this.canvas.addEventListener(

            "pointercancel",

            this.onPointerCancel

        );

        this.canvas.addEventListener(

            "pointerup",

            this.onPointerUp

        );

    }

    /* ======================================
       HANDLE INTERACTIVE LEARNING OBJECTS
       ====================================== */

    handleInteraction(event) {

        /* VALIDATE LEARNING MODE */

        if (

            this.category !== "learning" ||

            !this.mode ||

            !this.running ||

            this.contextLost ||

            this.recovering

        ) {

            return;

        }

        /* GET CANVAS POSITION */

        const rect =

            this.canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) {

            return;

        }

        /* CONVERT POINTER TO THREE.JS COORDINATES */

        this.pointer.x =

            (

                (event.clientX - rect.left) /

                rect.width

            ) * 2 - 1;

        this.pointer.y =

            -(

                (event.clientY - rect.top) /

                rect.height

            ) * 2 + 1;

        /* UPDATE CAMERA AND SCENE MATRICES */

        this.camera.updateMatrixWorld();

        this.scene.updateMatrixWorld(true);

        /* CREATE RAYCASTER */

        this.raycaster.setFromCamera(

            this.pointer,

            this.camera

        );

        /* DETECT INTERSECTED 3D OBJECTS */

        const intersections =

            this.raycaster.intersectObjects(

                this.scene.children,

                true

            );

        /* FIND INTERACTIVE LEARNING OBJECT */

        for (const hit of intersections) {

            let object = hit.object;

            while (object) {

                const item =

                    object.userData?.learning;

                if (item?.name) {

                    /* SEND LEARNING DATA TO MAIN.JS */

                    document.dispatchEvent(

                        new CustomEvent(

                            "beatglow:learn",

                            {

                                detail: {

                                    name: item.name,

                                    symbol:

                                        item.symbol ||

                                        item.name,

                                    description:

                                        item.description ||

                                        item.name,

                                    mode: this.modeName

                                }

                            }

                        )

                    );

                    /*
                       Allow mode-specific object
                       selection animations.
                    */

                    this.mode.onSelect?.(

                        object,

                        item

                    );

                    return;

                }

                /* CHECK PARENT OBJECT */

                object = object.parent;

            }

        }

    }

    /* ======================================
       AUTOMATIC WEBGL GRAPHICS RECOVERY

       Preserve selected graphics mode,
       quality and music playback.
       ====================================== */

    setupContextEvents() {

        /* ==================================
           HANDLE WEBGL CONTEXT LOSS
           ================================== */

        this.onContextLost = event => {

            event.preventDefault();

            /* REMEMBER PREVIOUS RUNNING STATE */

            if (!this.contextLost) {

                this.resumeAfterRecovery =

                    this.running ||

                    this.resumeAfterRecovery;

            }

            /* UPDATE GRAPHICS STATE */

            this.contextLost = true;

            this.recovering = false;

            /* INVALIDATE PENDING MODE REQUESTS */

            this.requestId++;

            this.pendingMode = null;

            this.pendingPromise = null;

            /* STOP GRAPHICS ANIMATION */

            this.stop(true);

            /* CANCEL PENDING RESIZE REQUEST */

            if (this.resizeAnimationId !== null) {

                cancelAnimationFrame(

                    this.resizeAnimationId

                );

                this.resizeAnimationId = null;

            }

            /* RESET FPS DISPLAY */

            if (this.fpsCounter) {

                this.fpsCounter.textContent =

                    "0 FPS";

            }

            /* DISPLAY RECOVERY MESSAGE */

            this.showMessage(

                "Graphics temporarily unavailable. " +

                "Waiting for recovery..."

            );

            console.warn(

                "BeatGlow: WebGL context lost."

            );

        };

        /* ==================================
           HANDLE WEBGL CONTEXT RESTORATION
           ================================== */

        this.onContextRestored = async () => {

            if (!this.initialized) {

                return;

            }

            this.contextLost = false;

            this.recovering = true;

            /* REMEMBER SELECTED GRAPHICS MODE */

            const targetMode =

                this.requestedMode ||

                this.modeName;

            this.showMessage(

                "Restoring your magical world..."

            );

            try {

                /* REBUILD GPU POST-PROCESSING */

                this.disposeComposer();

                /* RESET RESIZE TRACKING */

                this.lastWidth = 0;

                this.lastHeight = 0;

                this.lastRatio = 0;

                this.lastResizedMode = null;

                /* KEEP CAMERA MOVEMENT DISABLED */

                this.cameraMovement = false;

                this.restoreCamera();

                /* RESTORE AUTOMATIC DANCE INTENSITY */

                this.danceLevel =

                    this.parentPreferences.gentleMotion

                        ? "gentle"

                        : "normal";

                /* RESTORE GRAPHICS SETTINGS */

                this.applyGraphicsSettings();

                this.resize();

                /* RELOAD SELECTED GRAPHICS MODE */

                let loaded = false;

                if (targetMode) {

                    loaded = await this.setMode(

                        targetMode,

                        true

                    );

                }

                /* CHECK WHETHER RECOVERY IS VALID */

                if (

                    this.contextLost ||

                    !this.initialized

                ) {

                    return;

                }

                /* CHECK WHETHER GRAPHICS SHOULD RESUME */

                const shouldResume =

                    this.resumeAfterRecovery &&

                    !document.hidden;

                this.recovering = false;

                this.resumeAfterRecovery = false;

                /* RESUME GRAPHICS ANIMATION */

                if (loaded && shouldResume) {

                    this.start();

                }

                if (loaded) {

                    console.info(

                        "BeatGlow: Graphics restored."

                    );

                }

                /* NOTIFY MAIN APPLICATION */

                document.dispatchEvent(

                    new CustomEvent(

                        "beatglow:graphicsrestored",

                        {

                            detail: {

                                mode: this.modeName,

                                quality: this.quality,

                                restored: loaded

                            }

                        }

                    )

                );

            } catch (error) {

                this.recovering = false;

                this.fail(error);

            }

        };

        /* REGISTER WEBGL CONTEXT EVENTS */

        this.canvas.addEventListener(

            "webglcontextlost",

            this.onContextLost

        );

        this.canvas.addEventListener(

            "webglcontextrestored",

            this.onContextRestored

        );

    }

    /* ======================================
       OPTIMIZED GPU RESOURCE COLLECTION
       ====================================== */

    collectResources() {

        /* CREATE UNIQUE RESOURCE COLLECTIONS */

        const resources = {

            geometries: new Set(),

            materials: new Set(),

            textures: new Set(),

            skeletons: new Set()

        };

        if (!this.scene) {

            return resources;

        }

        /* ==================================
           COLLECT TEXTURE RESOURCES
           ================================== */

        const collectTexture = value => {

            if (value?.isTexture) {

                resources.textures.add(value);

            } else if (Array.isArray(value)) {

                for (const item of value) {

                    if (item?.isTexture) {

                        resources.textures.add(item);

                    }

                }

            }

        };

        /* ==================================
           TRAVERSE ALL THREE.JS OBJECTS
           ================================== */

        this.scene.traverse(object => {

            /* COLLECT GEOMETRY */

            if (object.geometry) {

                resources.geometries.add(

                    object.geometry

                );

            }

            /* COLLECT SKELETON */

            if (object.skeleton) {

                resources.skeletons.add(

                    object.skeleton

                );

            }

            /* CHECK MATERIAL AVAILABILITY */

            if (!object.material) {

                return;

            }

            /* SUPPORT MULTIPLE MATERIALS */

            const materials =

                Array.isArray(object.material)

                    ? object.material

                    : [object.material];

            /* COLLECT MATERIAL RESOURCES */

            for (const material of materials) {

                if (

                    !material ||

                    resources.materials.has(material)

                ) {

                    continue;

                }

                resources.materials.add(material);

                /* COLLECT MATERIAL TEXTURES */

                for (

                    const value of Object.values(material)

                ) {

                    collectTexture(value);

                }

                /* COLLECT SHADER UNIFORM TEXTURES */

                if (material.uniforms) {

                    for (

                        const uniform of Object.values(

                            material.uniforms

                        )

                    ) {

                        collectTexture(

                            uniform?.value

                        );

                    }

                }

            }

        });

        /* COLLECT SCENE TEXTURES */

        collectTexture(

            this.scene.background

        );

        collectTexture(

            this.scene.environment

        );

        return resources;

    }

    /* ======================================
       OPTIMIZED GPU RESOURCE DISPOSAL

       Prevent unnecessary GPU memory usage.
       ====================================== */

    disposeResources(resources) {

        if (!resources) {

            return;

        }

        /* DISPOSE RESOURCE COLLECTION */

        const disposeSet = items => {

            for (const item of items) {

                try {

                    item.dispose?.();

                } catch (error) {

                    console.warn(

                        "GPU cleanup warning:",

                        error

                    );

                }

            }

            items.clear();

        };

        /* RELEASE SKELETON RESOURCES */

        disposeSet(

            resources.skeletons

        );

        /* RELEASE GEOMETRY RESOURCES */

        disposeSet(

            resources.geometries

        );

        /* RELEASE MATERIAL RESOURCES */

        disposeSet(

            resources.materials

        );

        /* RELEASE TEXTURE RESOURCES */

        disposeSet(

            resources.textures

        );

    }

    /* ======================================
       DISPOSE CURRENT GRAPHICS MODE

       Collect resources before removing
       objects from the scene.
       ====================================== */

    disposeMode() {

        /* COLLECT CURRENT GRAPHICS RESOURCES */

        const resources =

            this.collectResources();

        /* TRACK ALREADY DISPOSED RESOURCES */

        const disposed = new Set();

        const onDispose = event => {

            disposed.add(

                event.target

            );

        };

        /* ALL RESOURCE COLLECTIONS */

        const resourceSets = [

            resources.geometries,

            resources.materials,

            resources.textures,

            resources.skeletons

        ];

        /* ==================================
           TRACK MODE-SPECIFIC DISPOSAL
           ================================== */

        for (const items of resourceSets) {

            for (const item of items) {

                item.addEventListener?.(

                    "dispose",

                    onDispose

                );

            }

        }

        try {

            /* DISPOSE CURRENT GRAPHICS MODE */

            this.mode?.dispose?.();

        } catch (error) {

            console.warn(

                "Mode cleanup error:",

                error

            );

        } finally {

            /* ==================================
               REMOVE RESOURCE EVENT LISTENERS
               ================================== */

            for (const items of resourceSets) {

                for (const item of items) {

                    item.removeEventListener?.(

                        "dispose",

                        onDispose

                    );

                    /*
                       Avoid disposing the same
                       GPU resource twice.
                    */

                    if (disposed.has(item)) {

                        items.delete(item);

                    }

                }

            }

            /* DISPOSE REMAINING RESOURCES */

            this.disposeResources(resources);

            /* RESET GRAPHICS MODE STATE */

            this.mode = null;

            this.modeName = null;

            this.lastResizedMode = null;

            this.pointerDown = null;

            /* RESET SMART DANCE ENGINE */

            this.dancePhase = 0;

            this.danceAmount = 0;

            /* KEEP CAMERA MOVEMENT DISABLED */

            this.cameraMovement = false;

            /* CLEAR CURRENT SCENE */

            if (this.scene) {

                this.scene.clear();

                this.scene.background =

                    new THREE.Color("#080F29");

                this.scene.environment = null;

                this.scene.fog = null;

            }

            /* CLEAR WEBGL RENDER LISTS */

            this.renderer?.renderLists?.dispose();

        }

    }

    /* ======================================
       CLEAN REMAINING SCENE RESOURCES
       ====================================== */

    clearScene() {

        if (!this.scene) {

            return;

        }

        /* COLLECT REMAINING RESOURCES */

        const resources =

            this.collectResources();

        /* RELEASE GPU RESOURCES */

        this.disposeResources(resources);

        /* REMOVE ALL SCENE OBJECTS */

        this.scene.clear();

        /* RESTORE DEFAULT BACKGROUND */

        this.scene.background =

            new THREE.Color("#080F29");

        /* RESET ENVIRONMENT AND FOG */

        this.scene.environment = null;

        this.scene.fog = null;

    }

    /* ======================================
       DISPLAY GRAPHICS STATUS MESSAGE
       ====================================== */

    showMessage(message) {

        if (!this.placeholder) {

            return;

        }

        /* SHOW VISUALIZER PLACEHOLDER */

        this.placeholder.hidden = false;

        /* GET PLACEHOLDER ELEMENTS */

        const heading =

            this.placeholder.querySelector("h3");

        const paragraph =

            this.placeholder.querySelector("p");

        /* UPDATE PLACEHOLDER HEADING */

        if (heading) {

            heading.textContent = "BeatGlow";

        }

        /* UPDATE STATUS MESSAGE */

        if (paragraph) {

            paragraph.textContent = message;

        }

    }

    /* ======================================
       GRAPHICS ERROR HANDLING
       ====================================== */

    fail(error) {

        /* DISPLAY ERROR IN BROWSER CONSOLE */

        console.error(

            "BeatGlow Visualizer Error:",

            error

        );

        /* STOP GRAPHICS ENGINE */

        this.stop();

        /* DISPLAY USER-FRIENDLY MESSAGE */

        this.showMessage(

            "Unable to display this world. " +

            "Try selecting another mode or lowering " +

            "the graphics quality."

        );

    }

    /* ======================================
       GRAPHICS PERFORMANCE INFORMATION
       ====================================== */

    getPerformanceInfo() {

        return {

            /* CURRENT GRAPHICS MODE */

            mode: this.modeName,

            /* CURRENT GRAPHICS QUALITY */

            quality: this.quality,

            /* GRAPHICS RUNNING STATE */

            running: this.running,

            /* WEBGL STATUS */

            contextLost: this.contextLost,

            recovering: this.recovering,

            /* AUTOMATIC SMART DANCE ENGINE */

            danceLevel: this.danceLevel,

            danceAmount: this.danceAmount,

            /* CAMERA MOVEMENT STATUS */

            cameraMovement: false,

            /* PARENT MOTION PREFERENCE */

            gentleMotion:

                this.parentPreferences.gentleMotion,

            /* RENDERER PIXEL RATIO */

            pixelRatio:

                this.renderer?.getPixelRatio() || 0,

            /* GPU GEOMETRY COUNT */

            geometries:

                this.renderer?.info.memory.geometries || 0,

            /* GPU TEXTURE COUNT */

            textures:

                this.renderer?.info.memory.textures || 0,

            /* WEBGL DRAW CALLS */

            drawCalls:

                this.renderer?.info.render.calls || 0,

            /* RENDERED TRIANGLE COUNT */

            triangles:

                this.renderer?.info.render.triangles || 0

        };

    }

    /* ======================================
       COMPLETE GRAPHICS ENGINE CLEANUP
       ====================================== */

    dispose() {

        /* STOP ANIMATION */

        this.stop();

        /* INVALIDATE PENDING GRAPHICS REQUESTS */

        this.requestId++;

        this.pendingMode = null;

        this.pendingPromise = null;

        this.requestedMode = null;

        /* CANCEL PENDING RESIZE ANIMATION */

        if (this.resizeAnimationId !== null) {

            cancelAnimationFrame(

                this.resizeAnimationId

            );

            this.resizeAnimationId = null;

        }

        /* RESTORE CAMERA */

        this.restoreCamera();

        /* DISPOSE GRAPHICS MODE */

        this.disposeMode();

        /* RELEASE REMAINING SCENE RESOURCES */

        this.clearScene();

        /* DISCONNECT RESIZE OBSERVER */

        this.resizeObserver?.disconnect();

        /* REMOVE WINDOW RESIZE EVENT */

        window.removeEventListener(

            "resize",

            this.scheduleResize

        );

        /* ==================================
           REMOVE INTERACTIVE LEARNING EVENTS
           ================================== */

        this.canvas?.removeEventListener(

            "pointerdown",

            this.onPointerDown

        );

        this.canvas?.removeEventListener(

            "pointercancel",

            this.onPointerCancel

        );

        this.canvas?.removeEventListener(

            "pointerup",

            this.onPointerUp

        );

        /* ==================================
           REMOVE WEBGL RECOVERY EVENTS
           ================================== */

        this.canvas?.removeEventListener(

            "webglcontextlost",

            this.onContextLost

        );

        this.canvas?.removeEventListener(

            "webglcontextrestored",

            this.onContextRestored

        );

        /* ==================================
           DISPOSE POST-PROCESSING RESOURCES
           ================================== */

        this.disposeComposer();

        /* RELEASE WEBGL RENDERER */

        this.renderer?.dispose();

        /* CLEAR GRAPHICS MODULE CACHE */

        this.modeCache.clear();

        /* ==================================
           RESET THREE.JS OBJECTS
           ================================== */

        this.renderer = null;

        this.scene = null;

        this.camera = null;

        this.resizeObserver = null;

        /* RESET GRAPHICS MODE STATE */

        this.mode = null;

        this.modeName = null;

        this.pointerDown = null;

        /* RESET RESIZE TRACKING */

        this.lastWidth = 0;

        this.lastHeight = 0;

        this.lastRatio = 0;

        this.composerRatio = 0;

        this.lastResizedMode = null;

        /* RESET ANIMATION TIMING */

        this.animationId = null;

        this.resizeAnimationId = null;

        this.lastFrame = 0;

        this.lastRender = 0;

        this.time = 0;

        this.realTime = 0;

        /* RESET FPS TRACKING */

        this.frameCount = 0;

        this.fpsTime = 0;

        /* RESET MUSIC RESPONSE */

        this.visualIntensity = 0;

        this.visualBeat = 0;

        this.visualSpeed = 0;

        this.glowStrength = 0;

        /* RESET AUTOMATIC SMART DANCE ENGINE */

        this.dancePhase = 0;

        this.danceAmount = 0;

        this.danceLevel =

            this.parentPreferences.gentleMotion

                ? "gentle"

                : "normal";

        /* KEEP CAMERA MOVEMENT DISABLED */

        this.cameraMovement = false;

        this.cameraAnimated = false;

        /* RESET WEBGL RECOVERY STATE */

        this.contextLost = false;

        this.recovering = false;

        this.resumeAfterRecovery = false;

        /* RESET ENGINE STATE */

        this.running = false;

        this.initialized = false;

        /* RESET FPS DISPLAY */

        if (this.fpsCounter) {

            this.fpsCounter.textContent = "0 FPS";

        }

    }

}

/* ==========================================
   EXPORT OPTIMIZED VISUALIZER

   BEATGLOW 6.0

   25 GRAPHICS MODES
   5 MAGICAL WORLDS
   AUTOMATIC SMART DANCE ENGINE
   ========================================== */

export default new Visualizer();

/* ==========================================
   END OF PART 3

   BEATGLOW 6.0
   DYNAMIC ISLAND EDITION

   VISUALIZER.JS COMPLETE
   ========================================== */