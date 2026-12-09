/* ==========================================
   BEATGLOW 6.0
   DYNAMIC ISLAND EDITION
   MAIN APPLICATION CONTROLLER
   PART 1 OF 3
   ========================================== */

import audio from "./audio.js";

/* DOM HELPERS */

const $ = id => document.getElementById(id);

const $$ = selector => [
    ...document.querySelectorAll(selector)
];

function on(id, event, callback) {
    $(id)?.addEventListener(event, callback);
}

function setText(id, value) {
    const element = $(id);
    const text = String(value);

    if (element && element.textContent !== text) {
        element.textContent = text;
    }
}

function setHidden(id, hidden) {
    const element = $(id);

    if (element && element.hidden !== hidden) {
        element.hidden = hidden;
    }
}

function setActive(element, active) {
    if (!element) return;

    element.classList.toggle("active", active);

    const value = String(active);

    if (element.getAttribute("aria-pressed") !== value) {
        element.setAttribute("aria-pressed", value);
    }
}

/* ==========================================
   GRAPHICS MODES
   ========================================== */

const categories = {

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

const modeNames = {

    infinity: "Infinity Room",
    inferno: "Inferno",
    holographic: "Holographic Dimension",
    explosion: "Colour Explosion",
    portal: "Portal X",

    fruit: "Fruit Dance World",
    animal: "Animal Kingdom",
    ocean: "Ocean Adventure",
    toys: "Toy Town",
    sky: "Magic Sky",

    rain: "Rainy Night",
    waterfall: "Peaceful Waterfall",
    aurora: "Northern Lights",
    zen: "Zen Garden",
    sunset: "Ocean Sunset",

    candy: "Candy Kingdom",
    unicorn: "Unicorn World",
    fairy: "Fairy Castle",
    chocolate: "Chocolate Land",
    rainbow: "Rainbow Wonderland",

    alphabet: "Dancing Alphabets",
    numbers: "Number World",
    colours: "Colour Kingdom",
    shapes: "Shape World",
    solar: "Solar System"
};

/* CACHE MODE CATEGORIES */

const modeCategories = {};

for (const [category, modes] of Object.entries(categories)) {

    for (const mode of modes) {

        modeCategories[mode] = category;

    }
}

function getCategory(mode) {

    return modeCategories[mode];

}

/* ==========================================
   APPLICATION STATE
   ========================================== */

let graphics = null;

let graphicsPromise = null;

let graphicsStartPromise = null;

let graphicsStartMode = null;

let selectedCategory = "kids";

let selectedMode = "fruit";

/* AUTOMATIC MOVEMENT SETTINGS */

const danceIntensity = "normal";

const cameraMovement = false;

/*
   Smart Dance Engine remains active internally.

   Manual dance intensity controls are removed.

   Automatic camera movement is disabled.

   Parent Gentle Motion preferences are respected.
*/

let busy = false;

let modeRequest = 0;

let toastTimer = null;

let sessionDeadline = null;

let sessionEnded = false;

let sessionTimer = null;

let parentAuthorized = false;

let playlistSignature = "";

let playlistRows = [];

let resumeGraphicsOnVisible = false;

/* CACHE STATIC INTERFACE ELEMENTS */

const categoryButtons = $$(".category-card");

const modeButtons = $$(".mode-card");

const modeGroups = $$(".mode-group");

const learningTabs = $$(".learning-tab");

const activityTabs = $$(".activity-tab");

/* ==========================================
   NOTIFICATIONS
   ========================================== */

function notify(message) {

    const toast = $("toast");

    if (!toast) return;

    setText("toast", message);

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);
}

function openDialog(id) {

    const dialog = $(id);

    if (dialog && !dialog.open) {

        dialog.showModal();

    }
}

function closeDialog(id) {

    if ($(id)?.open) {

        $(id).close();

    }
}

/* ==========================================
   PARENT CONTROL SETTINGS
   ========================================== */

function defaultSettings() {

    return {

        timerEnabled: true,

        minutes: 10,

        maxVolume: 50,

        allowed: {

            immersive: true,

            kids: true,

            relaxing: true,

            fantasy: true,

            learning: true

        },

        gentleMotion: true,

        reducedBrightness: true,

        voice: false,

        pin: ""

    };
}

/* LOAD SAVED PARENT SETTINGS */

function loadSettings() {

    const defaults = defaultSettings();

    try {

        const saved = JSON.parse(

            localStorage.getItem(

                "beatGlowParentSettings"

            ) || "{}"

        );

        const result = {

            ...defaults,

            ...saved,

            allowed: {

                ...defaults.allowed,

                ...saved.allowed

            }

        };

        result.minutes =

            [5, 10, 15, 20].includes(

                Number(result.minutes)

            )

                ? Number(result.minutes)

                : 10;

        result.maxVolume = Number.isFinite(

            Number(result.maxVolume)

        )

            ? Math.max(

                0,

                Math.min(

                    100,

                    Number(result.maxVolume)

                )

            )

            : 50;

        result.pin = /^\d{4}$/.test(result.pin)

            ? String(result.pin)

            : "";

        /*
           Educational voice has been removed.

           Prevent old saved settings from
           enabling voice again.
        */

        result.voice = false;

        return result;

    } catch {

        return defaults;

    }
}

let settings = loadSettings();

/* SAVE PARENT SETTINGS */

function saveSettings() {

    try {

        localStorage.setItem(

            "beatGlowParentSettings",

            JSON.stringify(settings)

        );

    } catch {

        notify(

            "Settings could not be saved permanently."

        );

    }
}

/* CHECK ALLOWED CATEGORY */

function isAllowed(category) {

    return settings.allowed[category] === true;

}

/* CHECK SESSION AVAILABILITY */

function canContinue(showNotification = true) {

    if (sessionEnded) {

        if (showNotification) {

            notify(

                "Session finished. Ask a parent to continue."

            );

        }

        return false;

    }

    if (

        sessionDeadline &&

        Date.now() >= sessionDeadline

    ) {

        endSession();

        return false;

    }

    return true;

}

/* ==========================================
   APPLY PARENT SETTINGS
   ========================================== */

function applySettings() {

    /* APPLY MAXIMUM VOLUME */

    audio.setMaxVolume(

        settings.maxVolume / 100

    );

    if ($("volumeSlider")) {

        $("volumeSlider").max =

            settings.maxVolume / 100;

    }

    /* APPLY GENTLE MOTION */

    document.body.classList.toggle(

        "gentle-motion",

        settings.gentleMotion

    );

    /* APPLY REDUCED BRIGHTNESS */

    document.body.classList.toggle(

        "reduced-brightness",

        settings.reducedBrightness

    );

    /* UPDATE CATEGORY ACCESS */

    categoryButtons.forEach(button => {

        const allowed = isAllowed(

            button.dataset.category

        );

        button.disabled = !allowed;

        button.classList.toggle(

            "locked",

            !allowed

        );

    });

    /* UPDATE GRAPHICS MODE ACCESS */

    modeButtons.forEach(button => {

        button.disabled = !isAllowed(

            getCategory(button.dataset.mode)

        );

    });

    /* UPDATE LEARNING ACCESS */

    setHidden(

        "learning",

        !isAllowed("learning")

    );

    if (!isAllowed("learning")) {

        setHidden(

            "learningOverlay",

            true

        );

    }

    /*
       Educational narration is disabled.
       Cancel any previously active speech.
    */

    window.speechSynthesis?.cancel();

    /* SELECT AN ALLOWED CATEGORY */

    if (!isAllowed(selectedCategory)) {

        const available = Object.keys(categories)

            .find(isAllowed);

        if (available) {

            selectedCategory = available;

            selectedMode = categories[available][0];

            renderCategories();

            renderModes();

            if (graphics?.initialized) {

                changeMode(selectedMode);

            }

        } else {

            audio.pause();

            graphics?.stop();

            setHidden(

                "visualizerPlaceholder",

                false

            );

        }
    }

    /* APPLY GRAPHICS SAFETY SETTINGS */

    graphics?.setParentPreferences({

        gentleMotion: settings.gentleMotion,

        reducedBrightness:

            settings.reducedBrightness

    });

    updateVolume();

    updateMovementControls();

}

/* ==========================================
   PARENT SETTINGS FORM
   ========================================== */

function populateParentForm() {

    $$('input[name="screenTime"]').forEach(input => {

        input.checked =

            Number(input.value) === settings.minutes;

    });

    $("screenTimeEnabled").checked =

        settings.timerEnabled;

    $("maxVolume").value =

        settings.maxVolume;

    setText(

        "maxVolumeValue",

        `${settings.maxVolume}%`

    );

    $$("[data-allowed-category]").forEach(input => {

        input.checked = isAllowed(

            input.dataset.allowedCategory

        );

    });

    $("gentleMotionEnabled").checked =

        settings.gentleMotion;

    $("reducedBrightnessEnabled").checked =

        settings.reducedBrightness;

    /*
       Hide the unused Educational Voice option
       when it is still present in the HTML.
    */

    const voiceControl = $("educationalVoiceEnabled");

    if (voiceControl) {

        voiceControl.checked = false;

        voiceControl.disabled = true;

        const voiceLabel = voiceControl.closest("label");

        if (voiceLabel) {

            voiceLabel.hidden = true;

            voiceLabel.style.display = "none";

        } else {

            voiceControl.hidden = true;

        }

    }

    $("parentPin").value = "";

}

/* OPEN PARENT SETTINGS */

function showParentSettings() {

    parentAuthorized = true;

    populateParentForm();

    openDialog("parentSettings");

}

/* PARENT SETTINGS BUTTON */

on("parentSettingsBtn", "click", () => {

    if (settings.pin) {

        $("verifyParentPin").value = "";

        setText(

            "parentPinError",

            ""

        );

        openDialog("parentPinDialog");

    } else {

        showParentSettings();

    }

});

/* VERIFY PARENT PIN */

on("parentPinForm", "submit", event => {

    event.preventDefault();

    if (

        $("verifyParentPin").value !== settings.pin

    ) {

        setText(

            "parentPinError",

            "Incorrect PIN."

        );

        return;

    }

    closeDialog("parentPinDialog");

    showParentSettings();

});

/* CANCEL PIN VERIFICATION */

on("cancelParentPinBtn", "click", () => {

    closeDialog("parentPinDialog");

});

/* CLOSE PARENT SETTINGS */

on("closeParentSettingsBtn", "click", () => {

    parentAuthorized = false;

    closeDialog("parentSettings");

});

on("parentSettings", "close", () => {

    parentAuthorized = false;

});

/* MAXIMUM VOLUME DISPLAY */

on("maxVolume", "input", event => {

    setText(

        "maxVolumeValue",

        `${event.target.value}%`

    );

});

/* ==========================================
   SAVE PARENT SETTINGS FORM
   ========================================== */

on("parentSettingsForm", "submit", event => {

    event.preventDefault();

    if (!parentAuthorized) return;

    const allowed = {};

    $$("[data-allowed-category]").forEach(input => {

        allowed[input.dataset.allowedCategory] =

            input.checked;

    });

    /* AT LEAST ONE CATEGORY MUST BE ENABLED */

    if (!Object.values(allowed).some(Boolean)) {

        notify(

            "Enable at least one magical world."

        );

        return;

    }

    /* VALIDATE PARENT PIN */

    const pin = $("parentPin").value.trim();

    if (pin && !/^\d{4}$/.test(pin)) {

        notify(

            "Enter a valid four-digit PIN."

        );

        return;

    }

    /* CREATE UPDATED SETTINGS */

    settings = {

        timerEnabled:

            $("screenTimeEnabled").checked,

        minutes: Number(

            document.querySelector(

                'input[name="screenTime"]:checked'

            )?.value || 10

        ),

        maxVolume:

            Number($("maxVolume").value),

        allowed,

        gentleMotion:

            $("gentleMotionEnabled").checked,

        reducedBrightness:

            $("reducedBrightnessEnabled").checked,

        voice: false,

        pin: pin || settings.pin

    };

    saveSettings();

    resetSession();

    applySettings();

    closeDialog("parentSettings");

    if (audio.isPlaying()) {

        startSession();

        startGraphics();

    }

    notify("Parent settings saved.");

});

/* ==========================================
   RESET PARENT SETTINGS
   ========================================== */

on("resetParentSettingsBtn", "click", () => {

    if (!parentAuthorized) return;

    if (!confirm("Reset all parent settings?")) {

        return;

    }

    settings = defaultSettings();

    saveSettings();

    resetSession();

    populateParentForm();

    applySettings();

    if (audio.isPlaying()) {

        startSession();

        startGraphics();

    }

    notify("Default settings restored.");

});

/* ==========================================
   OPTIMIZED SCREEN TIME MANAGEMENT
   ========================================== */

function stopSessionTimer() {

    if (sessionTimer !== null) {

        clearInterval(sessionTimer);

        sessionTimer = null;

    }

}

/* START SESSION */

function startSession() {

    if (

        !settings.timerEnabled ||

        sessionDeadline ||

        sessionEnded

    ) {

        return;

    }

    sessionDeadline =

        Date.now() +

        settings.minutes * 60 * 1000;

    setHidden(

        "sessionStatus",

        false

    );

    updateSession();

    stopSessionTimer();

    if (!sessionEnded) {

        sessionTimer = setInterval(

            updateSession,

            250

        );

    }

}

/* UPDATE REMAINING SCREEN TIME */

function updateSession() {

    if (!sessionDeadline || sessionEnded) {

        stopSessionTimer();

        return;

    }

    const remaining = Math.max(

        0,

        Math.ceil(

            (sessionDeadline - Date.now()) / 1000

        )

    );

    setText(

        "sessionTimeRemaining",

        audio.formatTime(remaining)

    );

    $("sessionStatus")?.classList.toggle(

        "warning",

        remaining <= 60

    );

    if (remaining <= 0) {

        endSession();

    }

}

/* RESET SESSION */

function resetSession() {

    stopSessionTimer();

    sessionDeadline = null;

    sessionEnded = false;

    setHidden(

        "sessionStatus",

        true

    );

    closeDialog("sessionEndDialog");

}

/* END SESSION */

function endSession() {

    if (sessionEnded) return;

    sessionEnded = true;

    sessionDeadline = null;

    stopSessionTimer();

    modeRequest++;

    resumeGraphicsOnVisible = false;

    audio.pause();

    graphics?.stop();

    window.speechSynthesis?.cancel();

    setHidden(

        "learningOverlay",

        true

    );

    setHidden(

        "sessionStatus",

        true

    );

    if (document.fullscreenElement) {

        document.exitFullscreen()

            .catch(() => {});

    }

    openDialog("sessionEndDialog");

    updatePlayer();

    updatePlaylistState();

}

/* SESSION END BUTTON */

on("endSessionBtn", "click", () => {

    closeDialog("sessionEndDialog");

    notify(

        "Ask a parent to start a new session."

    );

});

/* ==========================================
   LAZY GRAPHICS ENGINE INITIALIZATION
   ========================================== */

async function getGraphics() {

    if (graphics) return graphics;

    if (!graphicsPromise) {

        graphicsPromise = import("./visualizer.js")

            .then(module => {

                graphics = module.default;

                return graphics;

            })

            .catch(error => {

                graphicsPromise = null;

                throw error;

            });

    }

    return graphicsPromise;

}

/* ==========================================
   AUTOMATIC GRAPHICS ENGINE CONFIGURATION
   ========================================== */

function configureGraphics(engine) {

    /* GRAPHICS QUALITY */

    const quality =

        $("graphicsQuality")?.value || "high";

    if (engine.quality !== quality) {

        engine.setQuality(quality);

    }

    /* PARENT SAFETY PREFERENCES */

    engine.setParentPreferences({

        gentleMotion:

            settings.gentleMotion,

        reducedBrightness:

            settings.reducedBrightness

    });

    /*
       AUTOMATIC SMART DANCE ENGINE

       Gentle Motion ON  = Gentle animations

       Gentle Motion OFF = Normal animations

       Music-reactive graphics remain active.
    */

    const effectiveLevel =

        settings.gentleMotion

            ? "gentle"

            : danceIntensity;

    engine.setDanceIntensity(

        effectiveLevel

    );

    /*
       Camera movement is disabled.

       This prevents unnecessary automatic
       camera rotation.
    */

    engine.setCameraMovement(false);

}

/* ==========================================
   OPTIMIZED GRAPHICS STARTUP
   ========================================== */

async function initializeGraphics(mode) {

    try {

        const engine = await getGraphics();

        /* CHECK CURRENT SESSION */

        if (

            !canContinue(false) ||

            mode !== selectedMode ||

            !isAllowed(getCategory(mode))

        ) {

            return false;

        }

        /* INITIALIZE GRAPHICS ENGINE */

        if (!engine.initialized && !engine.init()) {

            notify(

                "Unable to initialize graphics."

            );

            return false;

        }

        configureGraphics(engine);

        /*
           Keep the graphics recovery message
           visible while WebGL is unavailable.
        */

        if (engine.contextLost || engine.recovering) {

            await engine.setMode(mode);

            if (

                canContinue(false) &&

                mode === selectedMode &&

                !document.hidden

            ) {

                engine.start();

            }

            return false;

        }

        /* LOAD SELECTED GRAPHICS MODE */

        if (engine.modeName !== mode) {

            const loaded = await engine.setMode(mode);

            if (!loaded) return false;

        }

        /* CHECK MODE REQUEST AGAIN */

        if (

            !canContinue(false) ||

            mode !== selectedMode ||

            !isAllowed(getCategory(mode))

        ) {

            if (sessionEnded) {

                engine.stop();

            }

            return false;

        }

        /* PREVENT STARTUP DURING WEBGL RECOVERY */

        if (engine.contextLost || engine.recovering) {

            return false;

        }

        /* SAVE PERFORMANCE IN BACKGROUND TABS */

        if (document.hidden) {

            resumeGraphicsOnVisible = true;

            return false;

        }

        /* HIDE VISUALIZER PLACEHOLDER */

        setHidden(

            "visualizerPlaceholder",

            true

        );

        /* START GRAPHICS ANIMATION */

        if (!engine.running) {

            engine.start();

        }

        return engine.running;

    } catch (error) {

        console.error(

            "Graphics error:",

            error

        );

        notify(

            "Unable to start graphics."

        );

        return false;

    }

}

/* ==========================================
   GRAPHICS STARTUP REQUEST MANAGEMENT
   ========================================== */

async function startGraphics() {

    if (

        !canContinue(false) ||

        !isAllowed(selectedCategory)

    ) {

        return false;

    }

    const mode = selectedMode;

    /*
       Reuse the pending startup operation
       when the same mode is requested.
    */

    if (

        graphicsStartPromise &&

        graphicsStartMode === mode

    ) {

        return graphicsStartPromise;

    }

    graphicsStartMode = mode;

    const task = initializeGraphics(mode);

    graphicsStartPromise = task;

    try {

        return await task;

    } finally {

        if (graphicsStartPromise === task) {

            graphicsStartPromise = null;

            graphicsStartMode = null;

        }

    }

}

/* ==========================================
   AUTOMATIC GRAPHICS RECOVERY
   ========================================== */

document.addEventListener(

    "beatglow:graphicsrestored",

    async event => {

        if (!graphics) return;

        /* CHECK SESSION AND CATEGORY */

        if (

            !canContinue(false) ||

            !isAllowed(selectedCategory)

        ) {

            graphics.stop();

            return;

        }

        /* BACKGROUND TAB OPTIMIZATION */

        if (document.hidden) {

            resumeGraphicsOnVisible = true;

            graphics.stop();

            return;

        }

        const restored = event.detail?.restored;

        /* RESTORE EXISTING GRAPHICS */

        if (

            restored &&

            graphics.modeName === selectedMode &&

            !graphics.contextLost &&

            !graphics.recovering

        ) {

            configureGraphics(graphics);

            setHidden(

                "visualizerPlaceholder",

                true

            );

            if (!graphics.running) {

                graphics.start();

            }

        } else if (!graphics.contextLost) {

            await startGraphics();

        }

        /* FINAL SESSION SAFETY CHECK */

        if (!canContinue(false)) {

            graphics.stop();

        }

    }

);

/* ==========================================
   END OF PART 1

   BEATGLOW 6.0

   PASTE PART 2 BELOW THIS LINE
   ========================================== */
/* ==========================================
   BEATGLOW 6.0
   MAIN APPLICATION CONTROLLER
   PART 2 OF 3
   ========================================== */

/* ==========================================
   CATEGORY AND MODE SELECTION
   ========================================== */

function renderCategories() {

    categoryButtons.forEach(button => {

        setActive(
            button,
            button.dataset.category === selectedCategory
        );

    });

    modeGroups.forEach(group => {

        const hidden =
            group.dataset.group !== selectedCategory;

        if (group.hidden !== hidden) {

            group.hidden = hidden;

        }

    });

}

function renderModes() {

    modeButtons.forEach(button => {

        setActive(
            button,
            button.dataset.mode === selectedMode
        );

    });

    setText(
        "currentMode",
        modeNames[selectedMode]
    );

}

/* CHANGE GRAPHICS MODE */

async function changeMode(mode, forceStart = false) {

    const category = getCategory(mode);

    if (!category || !canContinue()) {

        return false;

    }

    if (!isAllowed(category)) {

        notify(
            "This world is restricted by parent settings."
        );

        return false;

    }

    const request = ++modeRequest;

    selectedCategory = category;

    selectedMode = mode;

    renderCategories();

    renderModes();

    setHidden("learningOverlay", true);

    if (
        audio.file ||
        forceStart ||
        graphics?.initialized
    ) {

        if (forceStart || audio.isPlaying()) {

            startSession();

        }

        const success = await startGraphics();

        if (request !== modeRequest) {

            return false;

        }

        return success;

    }

    return true;

}

/* CATEGORY BUTTON EVENTS */

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        const category = button.dataset.category;

        if (!isAllowed(category)) {

            notify(
                "Enable this world in Parent Settings."
            );

            return;

        }

        if (category === selectedCategory) {

            renderCategories();

            return;

        }

        changeMode(categories[category][0]);

    });

});

/* GRAPHICS MODE BUTTON EVENTS */

modeButtons.forEach(button => {

    button.addEventListener("click", () => {

        changeMode(button.dataset.mode);

    });

});

/* ==========================================
   AUTOMATIC SMART DANCE ENGINE
   ========================================== */

/*
   Manual movement controls have been removed.

   Smart Dance Engine continues to respond
   automatically to music.

   Parent Gentle Motion settings determine
   the animation intensity.

   Camera movement remains disabled.
*/

function updateMovementControls() {

    const effectiveLevel =
        settings.gentleMotion
            ? "gentle"
            : danceIntensity;

    graphics?.setDanceIntensity(
        effectiveLevel
    );

    graphics?.setCameraMovement(
        cameraMovement
    );

    /*
       Keep legacy hidden controls synchronized
       if they are still present in index.html.
    */

    const intensityControl = $("danceIntensity");

    if (intensityControl) {

        intensityControl.value = effectiveLevel;

        intensityControl.disabled = true;

    }

    const cameraControl = $("cameraMovement");

    if (cameraControl) {

        cameraControl.checked = false;

        cameraControl.disabled = true;

    }

    $$("[data-dance]").forEach(button => {

        button.disabled = true;

        setActive(
            button,
            button.dataset.dance === effectiveLevel
        );

    });

    setText(
        "danceStatus",
        effectiveLevel.toUpperCase()
    );

}

/* ==========================================
   GRAPHICS QUALITY CONTROL
   ========================================== */

on("graphicsQuality", "change", event => {

    graphics?.setQuality(
        event.target.value
    );

    setText(
        "qualityStatus",
        event.target.value.toUpperCase()
    );

});

/* ==========================================
   OPTIMIZED PLAYLIST STATE
   ========================================== */

function updatePlaylistState() {

    const currentIndex = audio.getCurrentIndex();

    const playing = audio.isPlaying();

    playlistRows.forEach((row, index) => {

        const active = index === currentIndex;

        row.item.classList.toggle(
            "active",
            active
        );

        const icon =
            active && playing
                ? "❚❚"
                : "▶";

        if (row.playButton.textContent !== icon) {

            row.playButton.textContent = icon;

        }

    });

}

/* ==========================================
   OPTIMIZED PLAYLIST RENDERING
   ========================================== */

function renderPlaylist() {

    const songs = audio.getPlaylist();

    const container = $("playlistItems");

    setText(
        "playlistCount",
        songs.length
    );

    setHidden(
        "playlistEmpty",
        songs.length !== 0
    );

    if (!container) return;

    const signature = JSON.stringify(
        songs.map(song => song.id)
    );

    /*
       Rebuild the playlist only when
       songs are added or removed.
    */

    if (signature === playlistSignature) {

        updatePlaylistState();

        return;

    }

    playlistSignature = signature;

    playlistRows = [];

    const fragment =
        document.createDocumentFragment();

    songs.forEach((song, index) => {

        /* CREATE PLAYLIST ITEM */

        const item =
            document.createElement("li");

        item.className = "playlist-item";

        /* CREATE PLAY BUTTON */

        const playButton =
            document.createElement("button");

        playButton.type = "button";

        playButton.textContent = "▶";

        playButton.setAttribute(
            "aria-label",
            `Play ${song.name}`
        );

        playButton.addEventListener("click", () => {

            if (
                index === audio.getCurrentIndex() &&
                audio.isPlaying()
            ) {

                audio.pause();

            } else {

                runPlayback(() =>

                    index === audio.getCurrentIndex()

                        ? audio.play()

                        : audio.playSong(index)

                );

            }

        });

        /* CREATE SONG INFORMATION */

        const info =
            document.createElement("div");

        info.className = "playlist-song-info";

        const title =
            document.createElement("strong");

        title.textContent = song.name;

        const size =
            document.createElement("small");

        size.textContent =
            `${(song.size / 1048576).toFixed(1)} MB`;

        info.append(
            title,
            size
        );

        /* CREATE REMOVE BUTTON */

        const remove =
            document.createElement("button");

        remove.type = "button";

        remove.className = "playlist-remove";

        remove.textContent = "✕";

        remove.setAttribute(
            "aria-label",
            `Remove ${song.name}`
        );

        remove.addEventListener("click", () => {

            if (busy) return;

            audio.removeSong(index);

            renderPlaylist();

            updatePlayer();

        });

        /* APPEND PLAYLIST ELEMENTS */

        item.append(
            playButton,
            info,
            remove
        );

        fragment.appendChild(item);

        playlistRows.push({

            item,

            playButton

        });

    });

    container.replaceChildren(fragment);

    updatePlaylistState();

}

/* ==========================================
   MUSIC AND GRAPHICS SYNCHRONIZATION
   ========================================== */

async function runPlayback(action) {

    if (busy || !canContinue()) {

        return;

    }

    if (!isAllowed(selectedCategory)) {

        notify(
            "Select an allowed magical world."
        );

        return;

    }

    busy = true;

    try {

        const result = await action();

        if (!canContinue(false)) {

            audio.pause();

            graphics?.stop();

            return;

        }

        if (audio.isPlaying()) {

            startSession();

            await startGraphics();

            /*
               Automatically synchronize music
               and Smart Dance Engine.
            */

            updateMovementControls();

        } else if (

            result === false ||

            result?.playing === false

        ) {

            notify(
                "Unable to play this audio file."
            );

        }

    } catch (error) {

        console.error(
            "Playback error:",
            error
        );

        notify(
            "Music playback failed."
        );

    } finally {

        busy = false;

        updatePlayer();

        renderPlaylist();

    }

}

/* ==========================================
   ADD SONGS TO PLAYLIST
   ========================================== */

async function addMusic(files) {

    if (busy || !canContinue()) return;

    const result = audio.addSongs(files);

    renderPlaylist();

    if (result.added.length) {

        notify(
            `${result.added.length} song(s) added.`
        );

    }

    if (result.rejected.length) {

        notify(
            `${result.rejected.length} file(s) skipped.`
        );

    }

    if (

        result.added.length &&

        audio.getCurrentIndex() === -1

    ) {

        await runPlayback(
            () => audio.playAll()
        );

    }

}

/* AUDIO FILE UPLOAD */

on("audioFile", "change", async event => {

    const files = [...event.target.files];

    event.target.value = "";

    await addMusic(files);

});

/* ==========================================
   DRAG AND DROP MUSIC UPLOAD
   ========================================== */

on("dropZone", "dragover", event => {

    event.preventDefault();

    $("dropZone")?.classList.add(
        "dragover"
    );

});

on("dropZone", "dragleave", () => {

    $("dropZone")?.classList.remove(
        "dragover"
    );

});

on("dropZone", "drop", async event => {

    event.preventDefault();

    $("dropZone")?.classList.remove(
        "dragover"
    );

    await addMusic(
        event.dataTransfer.files
    );

});

/* ==========================================
   MUSIC PLAYER CONTROLS
   ========================================== */

/* PLAY AND PAUSE */

function togglePlayback() {

    if (!canContinue()) return;

    if (audio.isPlaying()) {

        audio.pause();

        updatePlayer();

        return;

    }

    if (!audio.file) {

        if (audio.getPlaylistCount()) {

            runPlayback(
                () => audio.playAll()
            );

        } else {

            $("audioFile")?.click();

        }

        return;

    }

    runPlayback(
        () => audio.play()
    );

}

/* PLAY / PAUSE BUTTON */

on(
    "playPauseBtn",
    "click",
    togglePlayback
);

/* PLAY COMPLETE PLAYLIST */

on("playPlaylistBtn", "click", () => {

    runPlayback(
        () => audio.playAll()
    );

});

/* NEXT SONG */

on("nextSongBtn", "click", () => {

    runPlayback(
        () => audio.nextSong()
    );

});

/* PREVIOUS SONG */

on("previousSongBtn", "click", () => {

    runPlayback(
        () => audio.previousSong()
    );

});

/* RESTART CURRENT SONG */

on("restartBtn", "click", () => {

    if (!canContinue()) return;

    audio.restart();

    updatePlayer();

});

/* BACKWARD 10 SECONDS */

on("backwardBtn", "click", () => {

    if (!canContinue()) return;

    audio.seek(
        audio.currentTime() - 10
    );

    updatePlayer();

});

/* FORWARD 10 SECONDS */

on("forwardBtn", "click", () => {

    if (!canContinue()) return;

    audio.seek(
        audio.currentTime() + 10
    );

    updatePlayer();

});

/* MUSIC PROGRESS SEEK */

on("progressBar", "input", event => {

    if (!canContinue()) return;

    audio.seek(

        audio.duration() *

        Number(event.target.value) / 100

    );

    updatePlayer();

});

/* CLEAR PLAYLIST */

on("clearPlaylistBtn", "click", () => {

    if (busy) return;

    audio.clearPlaylist();

    renderPlaylist();

    updatePlayer();

    notify(
        "Playlist cleared."
    );

});

/* ==========================================
   SHUFFLE AND REPEAT CONTROLS
   ========================================== */

function updateRepeatControls() {

    setActive(

        $("shuffleBtn"),

        audio.shuffle

    );

    setActive(

        $("loopBtn"),

        audio.repeatMode !== "off"

    );

    if ($("repeatMode")) {

        $("repeatMode").value =
            audio.repeatMode;

    }

}

/* SHUFFLE BUTTON */

on("shuffleBtn", "click", () => {

    audio.toggleShuffle();

    updateRepeatControls();

    notify(

        audio.shuffle

            ? "Shuffle enabled."

            : "Shuffle disabled."

    );

});

/* REPEAT MODE CYCLING */

function cycleRepeat() {

    const modes = [

        "off",

        "one",

        "all"

    ];

    const next =

        (modes.indexOf(audio.repeatMode) + 1) % 3;

    audio.setRepeatMode(
        modes[next]
    );

    updateRepeatControls();

    notify(
        `Repeat: ${modes[next]}`
    );

}

/* REPEAT BUTTON */

on(
    "loopBtn",
    "click",
    cycleRepeat
);

/* REPEAT DROPDOWN */

on("repeatMode", "change", event => {

    audio.setRepeatMode(
        event.target.value
    );

    updateRepeatControls();

});

/* ==========================================
   VOLUME CONTROL
   ========================================== */

function updateVolume() {

    const volume = audio.getVolume();

    const slider = $("volumeSlider");

    if (

        slider &&

        Number(slider.value) !== volume

    ) {

        slider.value = volume;

    }

    setText(

        "volumeValue",

        `${Math.round(volume * 100)}%`

    );

    setText(

        "volumeIcon",

        audio.isMuted() || volume === 0

            ? "🔇"

            : volume < 0.5

                ? "🔉"

                : "🔊"

    );

    setActive(

        $("muteBtn"),

        audio.isMuted()

    );

}

/* VOLUME SLIDER */

on("volumeSlider", "input", event => {

    if (!canContinue()) return;

    audio.setVolume(

        Number(event.target.value)

    );

    updateVolume();

});

/* MUTE AND UNMUTE */

function toggleMute() {

    audio.toggleMute();

    updateVolume();

}

on(
    "muteBtn",
    "click",
    toggleMute
);

/* ==========================================
   OPTIMIZED MUSIC PROGRESS
   ========================================== */

function updateProgress() {

    /* CURRENT PLAYBACK TIME */

    setText(

        "currentTime",

        audio.formatTime(
            audio.currentTime()
        )

    );

    /* TOTAL SONG DURATION */

    setText(

        "duration",

        audio.formatTime(
            audio.duration()
        )

    );

    /* UPDATE PROGRESS SLIDER */

    const progressBar = $("progressBar");

    if (progressBar) {

        const progress = audio.progress();

        const step =

            Number(progressBar.step) || 0.1;

        const rounded =

            Math.round(progress / step) * step;

        if (

            Math.abs(

                Number(progressBar.value) - rounded

            ) >= step / 2

        ) {

            progressBar.value = rounded;

        }

    }

}

/* ==========================================
   UPDATE MUSIC PLAYER INTERFACE
   ========================================== */

function updatePlayer() {

    const song = audio.getCurrentSong();

    const playing = audio.isPlaying();

    /* UPDATE SONG NAME */

    setText(

        "songName",

        song?.name ||

        (
            audio.file

                ? audio.getSongName(audio.file)

                : "No Music Selected"
        )

    );

    /* UPDATE SONG STATUS */

    setText(

        "songStatus",

        playing

            ? "Music Playing"

            : audio.file

                ? "Paused"

                : "Choose a favourite song"

    );

    /* UPDATE PLAY BUTTON ICON */

    setText(

        "playIcon",

        playing ? "❚❚" : "▶"

    );

    /* UPDATE PLAYLIST TRACK POSITION */

    setText(

        "trackPosition",

        `${audio.getCurrentIndex() + 1} / ` +

        `${audio.getPlaylistCount()}`

    );

    updateProgress();

}

/* ==========================================
   OPTIMIZED AUDIO EVENTS
   ========================================== */

/* UPDATE PLAYBACK PROGRESS */

audio.audio.addEventListener(

    "timeupdate",

    updateProgress

);

/* AUDIO METADATA LOADED */

audio.audio.addEventListener(

    "loadedmetadata",

    updatePlayer

);

/* ==========================================
   AUDIO PLAY EVENT
   ========================================== */

audio.audio.addEventListener("play", () => {

    if (

        !canContinue(false) ||

        !isAllowed(selectedCategory)

    ) {

        audio.pause();

        return;

    }

    startSession();

    updatePlayer();

    updatePlaylistState();

    if (!busy) {

        startGraphics();

    }

});

/* ==========================================
   AUDIO PAUSE EVENT
   ========================================== */

audio.audio.addEventListener("pause", () => {

    updatePlayer();

    updatePlaylistState();

    /*
       Keep the graphics loop active.

       Existing animations gradually slow down
       according to the audio engine.

       Smart Dance Engine remains active
       without manual movement controls.
    */

});

/* ==========================================
   AUDIO ENDED EVENT
   ========================================== */

audio.audio.addEventListener("ended", () => {

    updatePlayer();

    updatePlaylistState();

    if (canContinue(false)) {

        runPlayback(

            () => audio.nextSong(true)

        );

    }

});

/* ==========================================
   AUDIO VOLUME CHANGE EVENT
   ========================================== */

audio.audio.addEventListener("volumechange", () => {

    /*
       Enforce the maximum volume selected
       through Parent Settings.
    */

    if (

        audio.audio.volume >

        audio.getMaxVolume()

    ) {

        audio.applyVolumeLimit();

    }

    updateVolume();

});

/* ==========================================
   AUDIO ERROR HANDLING
   ========================================== */

audio.audio.addEventListener("error", () => {

    if (audio.file) {

        notify(

            "This audio file could not be played."

        );

    }

    updatePlayer();

    updatePlaylistState();

});

/* ==========================================
   END OF PART 2

   BEATGLOW 6.0

   PASTE PART 3 BELOW THIS LINE
   ========================================== */
/* ==========================================
   BEATGLOW 6.0
   MAIN APPLICATION CONTROLLER
   PART 3 OF 3
   ========================================== */

/* ==========================================
   INTERACTIVE LEARNING DATA
   ========================================== */

const alphabetWords = [
    ["Apple", "🍎"],
    ["Ball", "⚽"],
    ["Cat", "🐱"],
    ["Dog", "🐶"],
    ["Elephant", "🐘"],
    ["Fish", "🐟"],
    ["Grapes", "🍇"],
    ["House", "🏠"],
    ["Ice Cream", "🍦"],
    ["Juice", "🧃"],
    ["Kite", "🪁"],
    ["Lion", "🦁"],
    ["Monkey", "🐵"],
    ["Nest", "🪺"],
    ["Orange", "🍊"],
    ["Parrot", "🦜"],
    ["Queen", "👑"],
    ["Rabbit", "🐰"],
    ["Sun", "☀️"],
    ["Tiger", "🐯"],
    ["Umbrella", "☂️"],
    ["Van", "🚐"],
    ["Watermelon", "🍉"],
    ["Xylophone", "🎵"],
    ["Yo-yo", "🪀"],
    ["Zebra", "🦓"]
];

const numberWords = [
    "Zero",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten"
];

/* ==========================================
   EDUCATIONAL LESSONS
   ========================================== */

const lessons = {

    alphabet: alphabetWords.map(
        ([name, illustration], index) => {

            const letter =
                String.fromCharCode(65 + index);

            return {

                symbol:
                    letter + letter.toLowerCase(),

                name,

                illustration,

                description:
                    `${letter} is for ${name}.`,

                answer: letter

            };

        }
    ),

    numbers: numberWords.map((name, index) => ({

        symbol: String(index),

        name,

        illustration:
            index ? "⭐".repeat(index) : "—",

        description:
            `${index} means ${name}.`,

        answer: String(index)

    })),

    colours: [

        ["Red", "🔴"],
        ["Blue", "🔵"],
        ["Green", "🟢"],
        ["Yellow", "🟡"],
        ["Orange", "🟠"],
        ["Purple", "🟣"],
        ["Brown", "🟤"],
        ["White", "⚪"],
        ["Black", "⚫"]

    ].map(([name, illustration]) => ({

        symbol: illustration,

        name,

        illustration,

        description:
            `This colour is ${name}.`,

        answer: name

    })),

    shapes: [

        [
            "Circle",
            "●",
            "A circle is round."
        ],

        [
            "Square",
            "■",
            "A square has four equal sides."
        ],

        [
            "Triangle",
            "▲",
            "A triangle has three sides."
        ],

        [
            "Rectangle",
            "▬",
            "A rectangle has four right angles."
        ],

        [
            "Diamond",
            "◆",
            "This diamond has four equal sides."
        ],

        [
            "Star",
            "★",
            "This star has five points."
        ]

    ].map(([name, symbol, description]) => ({

        symbol,

        name,

        illustration: symbol,

        description,

        answer: name

    })),

    solar: [

        [
            "Mercury",
            "🪐",
            "Mercury is closest to the Sun."
        ],

        [
            "Venus",
            "🪐",
            "Venus is the hottest planet."
        ],

        [
            "Earth",
            "🌍",
            "Earth is our home planet."
        ],

        [
            "Mars",
            "🔴",
            "Mars is called the Red Planet."
        ],

        [
            "Jupiter",
            "🪐",
            "Jupiter is the largest planet."
        ],

        [
            "Saturn",
            "🪐",
            "Saturn has beautiful rings."
        ],

        [
            "Uranus",
            "🔵",
            "Uranus rotates on its side."
        ],

        [
            "Neptune",
            "🔵",
            "Neptune is farthest from the Sun."
        ]

    ].map(
        ([name, illustration, description], index) => ({

            symbol: String(index + 1),

            name,

            illustration,

            description,

            answer: name

        })
    )

};

/* ==========================================
   LEARNING STATE
   ========================================== */

let currentLesson = "alphabet";

let lessonIndex = 0;

let activity = "learn";

const lessonTitles = {

    alphabet: "Learn Alphabets",

    numbers: "Learn Numbers",

    colours: "Learn Colours",

    shapes: "Learn Shapes",

    solar: "Explore the Solar System"

};

/* GET CURRENT LEARNING ITEM */

function currentItem() {

    const items = lessons[currentLesson];

    if (
        lessonIndex < 0 ||
        lessonIndex >= items.length
    ) {

        lessonIndex = 0;

    }

    return items[lessonIndex];

}

/* CHECK LEARNING PERMISSION */

function learningAllowed() {

    return (

        isAllowed("learning") &&

        canContinue()

    );

}

/* ==========================================
   RENDER LEARNING LESSON
   ========================================== */

function renderLesson() {

    const item = currentItem();

    const total =
        lessons[currentLesson].length;

    setText(

        "lessonTitle",

        lessonTitles[currentLesson]

    );

    setText(

        "lessonSymbol",

        item.symbol

    );

    setText(

        "lessonIllustration",

        item.illustration

    );

    setText(

        "lessonName",

        item.name

    );

    setText(

        "lessonDescription",

        item.description

    );

    setText(

        "lessonPosition",

        `${lessonIndex + 1} / ${total}`

    );

    /* UPDATE LESSON PROGRESS */

    if ($("lessonProgress")) {

        $("lessonProgress").max = total;

        $("lessonProgress").value =
            lessonIndex + 1;

    }

    /* UPDATE LEARNING TABS */

    learningTabs.forEach(button => {

        setActive(

            button,

            button.dataset.lesson === currentLesson

        );

    });

    /* UPDATE ACTIVITY TABS */

    activityTabs.forEach(button => {

        setActive(

            button,

            button.dataset.activity === activity

        );

    });

    /* DISPLAY CORRECT LEARNING PANEL */

    setHidden(

        "learningDisplay",

        activity !== "learn"

    );

    setHidden(

        "quizPanel",

        activity === "learn"

    );

}

/* ==========================================
   LEARNING LESSON NAVIGATION
   ========================================== */

function moveLesson(direction) {

    if (!learningAllowed()) return;

    startSession();

    const total =
        lessons[currentLesson].length;

    lessonIndex =

        (lessonIndex + direction + total) % total;

    renderLesson();

}

/* PREVIOUS LESSON */

on("previousLessonBtn", "click", () => {

    moveLesson(-1);

});

/* NEXT LESSON */

on("nextLessonBtn", "click", () => {

    moveLesson(1);

});

/* ==========================================
   LEARNING CATEGORY EVENTS
   ========================================== */

learningTabs.forEach(button => {

    button.addEventListener("click", () => {

        if (!learningAllowed()) return;

        const lesson = button.dataset.lesson;

        if (!lessons[lesson]) return;

        currentLesson = lesson;

        lessonIndex = 0;

        startSession();

        renderLesson();

        if (activity !== "learn") {

            createQuiz();

        }

    });

});

/* ==========================================
   LEARNING ACTIVITY EVENTS
   ========================================== */

activityTabs.forEach(button => {

    button.addEventListener("click", () => {

        if (!learningAllowed()) return;

        activity = button.dataset.activity;

        startSession();

        renderLesson();

        if (activity !== "learn") {

            createQuiz();

        }

    });

});

/* ==========================================
   LEARNING QUIZ
   ========================================== */

function shuffleArray(array) {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

        const j =

            Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] =

            [result[j], result[i]];

    }

    return result;

}

/* ==========================================
   CREATE RANDOM QUIZ QUESTION
   ========================================== */

function createQuiz() {

    if (!learningAllowed()) return;

    const items = lessons[currentLesson];

    const item = items[

        Math.floor(Math.random() * items.length)

    ];

    /* GENERATE INCORRECT ANSWERS */

    const wrongAnswers = shuffleArray(

        items.filter(

            value => value.answer !== item.answer

        )

    ).slice(0, 3);

    /* SHUFFLE ALL ANSWERS */

    const options = shuffleArray([

        item.answer,

        ...wrongAnswers.map(

            value => value.answer

        )

    ]);

    /* QUESTIONS FOR EACH LEARNING CATEGORY */

    const questions = {

        alphabet:

            `Which letter starts the word ${item.name}?`,

        numbers:

            "How many stars can you count?",

        colours:

            "What colour is this?",

        shapes:

            "Which shape is this?",

        solar:

            item.description.replace(

                item.name,

                "Which planet"

            ).replace(/\.$/, "?")

    };

    /* UPDATE QUIZ TITLE */

    setText(

        "quizTitle",

        activity === "practice"

            ? "Let's Practice!"

            : "Learning Quiz"

    );

    /* DISPLAY QUESTION */

    setText(

        "quizQuestion",

        questions[currentLesson]

    );

    /* DISPLAY QUESTION ILLUSTRATION */

    setText(

        "quizIllustration",

        currentLesson === "solar"

            ? "🌌"

            : item.illustration

    );

    /* RESET PREVIOUS QUIZ FEEDBACK */

    setText(

        "quizFeedback",

        ""

    );

    $("quizFeedback")?.classList.remove(

        "correct",

        "incorrect"

    );

    const container = $("quizOptions");

    if (!container) return;

    const fragment =

        document.createDocumentFragment();

    /* DISABLE NEXT QUESTION UNTIL CORRECT ANSWER */

    if ($("nextQuestionBtn")) {

        $("nextQuestionBtn").disabled = true;

    }

    /* CREATE ANSWER BUTTONS */

    options.forEach(answer => {

        const button =

            document.createElement("button");

        button.type = "button";

        button.className = "quiz-option";

        button.textContent = answer;

        /* HANDLE ANSWER SELECTION */

        button.addEventListener("click", () => {

            if (!learningAllowed()) return;

            /* CORRECT ANSWER */

            if (answer === item.answer) {

                button.classList.add("correct");

                setText(

                    "quizFeedback",

                    "Great job! Correct answer!"

                );

                $("quizFeedback")?.classList.remove(

                    "incorrect"

                );

                $("quizFeedback")?.classList.add(

                    "correct"

                );

                /* DISABLE ALL ANSWER OPTIONS */

                container.querySelectorAll("button")

                    .forEach(option => {

                        option.disabled = true;

                    });

                /* ENABLE NEXT QUESTION */

                if ($("nextQuestionBtn")) {

                    $("nextQuestionBtn").disabled = false;

                }

            } else {

                /* INCORRECT ANSWER */

                button.classList.add("incorrect");

                button.disabled = true;

                setText(

                    "quizFeedback",

                    "Try again!"

                );

                $("quizFeedback")?.classList.remove(

                    "correct"

                );

                $("quizFeedback")?.classList.add(

                    "incorrect"

                );

            }

        });

        fragment.appendChild(button);

    });

    container.replaceChildren(fragment);

}

/* NEXT QUIZ QUESTION */

on(

    "nextQuestionBtn",

    "click",

    createQuiz

);

/* ==========================================
   INTERACTIVE 3D LEARNING
   ========================================== */

function showLearningOverlay(item) {

    if (!learningAllowed()) return;

    setText(

        "learningOverlayTitle",

        modeNames[currentLesson]

    );

    const container =

        $("learningOverlayContent");

    if (!container) return;

    /* CREATE LEARNING SYMBOL */

    const heading =

        document.createElement("h2");

    heading.textContent =

        item.symbol || item.name;

    /* CREATE LEARNING DESCRIPTION */

    const description =

        document.createElement("p");

    description.textContent =

        item.description || item.name;

    container.replaceChildren(

        heading,

        description

    );

    setHidden(

        "learningOverlay",

        false

    );

}

/* ==========================================
   OPEN 3D LEARNING WORLD
   ========================================== */

on("openLearningWorldBtn", "click", async () => {

    if (!learningAllowed()) return;

    startSession();

    const lesson = currentLesson;

    const loaded = await changeMode(

        lesson,

        true

    );

    if (

        !loaded ||

        !learningAllowed() ||

        selectedMode !== lesson ||

        currentLesson !== lesson

    ) {

        return;

    }

    /* SCROLL TO VISUALIZER */

    document.querySelector(".visualizer-section")

        ?.scrollIntoView({

            behavior: settings.gentleMotion

                ? "auto"

                : "smooth"

        });

    showLearningOverlay(

        currentItem()

    );

});

/* CLOSE LEARNING OVERLAY */

on("closeLearningOverlayBtn", "click", () => {

    setHidden(

        "learningOverlay",

        true

    );

    window.speechSynthesis?.cancel();

});

/* ==========================================
   HANDLE 3D LEARNING OBJECT INTERACTIONS
   ========================================== */

document.addEventListener(

    "beatglow:learn",

    event => {

        if (

            !learningAllowed() ||

            getCategory(selectedMode) !== "learning"

        ) {

            return;

        }

        const item = event.detail;

        if (!item || typeof item.name !== "string") {

            return;

        }

        if (item.mode && item.mode !== selectedMode) {

            return;

        }

        /*
           Prevent invalid lesson indexes when
           switching between learning worlds.
        */

        if (currentLesson !== selectedMode) {

            currentLesson = selectedMode;

            lessonIndex = 0;

            renderLesson();

            if (activity !== "learn") {

                createQuiz();

            }

        }

        startSession();

        showLearningOverlay(item);

    }

);

/* ==========================================
   FULLSCREEN CINEMA MODE
   ========================================== */

let cinemaTimer = null;

const canvasContainer =

    document.querySelector(".canvas-container");

/* ==========================================
   TOGGLE FULLSCREEN
   ========================================== */

async function toggleFullscreen() {

    if (!canContinue()) return;

    try {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        } else if (canvasContainer) {

            await canvasContainer.requestFullscreen();

        }

    } catch {

        notify(

            "Fullscreen is not supported."

        );

    }

}

/* ==========================================
   FULLSCREEN CINEMA HINTS
   ========================================== */

function showCinemaHints() {

    if (!document.fullscreenElement) return;

    setHidden(

        "cinemaHints",

        false

    );

    canvasContainer?.classList.remove(

        "cursor-hidden"

    );

    clearTimeout(cinemaTimer);

    cinemaTimer = setTimeout(() => {

        setHidden(

            "cinemaHints",

            true

        );

        if ($("keyboardShortcuts")?.hidden) {

            canvasContainer?.classList.add(

                "cursor-hidden"

            );

        }

    }, 3000);

}

/* FULLSCREEN BUTTON */

on(

    "fullscreenBtn",

    "click",

    toggleFullscreen

);

/* DISPLAY HINTS ON POINTER MOVEMENT */

canvasContainer?.addEventListener(

    "pointermove",

    showCinemaHints

);

/* ==========================================
   FULLSCREEN CHANGE EVENTS
   ========================================== */

document.addEventListener("fullscreenchange", () => {

    const fullscreen =

        Boolean(document.fullscreenElement);

    setText(

        "fullscreenBtn",

        fullscreen

            ? "⛶ Exit Fullscreen"

            : "⛶ Fullscreen"

    );

    if (fullscreen) {

        showCinemaHints();

    } else {

        clearTimeout(cinemaTimer);

        setHidden(

            "cinemaHints",

            true

        );

        setHidden(

            "keyboardShortcuts",

            true

        );

        canvasContainer?.classList.remove(

            "cursor-hidden"

        );

    }

    /* RESIZE GRAPHICS ENGINE */

    if (

        graphics &&

        !graphics.contextLost &&

        !graphics.recovering

    ) {

        graphics.resize();

    }

});

/* ==========================================
   KEYBOARD SHORTCUTS
   ========================================== */

document.addEventListener("keydown", event => {

    const target = event.target;

    /*
       Prevent keyboard shortcuts from
       interfering with form inputs.
    */

    if (

        ["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A"]

            .includes(target?.tagName) ||

        target?.isContentEditable ||

        document.querySelector("dialog[open]")

    ) {

        return;

    }

    const key = event.key.toLowerCase();

    if (key === "escape") return;

    if (!canContinue()) return;

    switch (key) {

        /* SPACE: PLAY OR PAUSE */

        case " ":

            event.preventDefault();

            togglePlayback();

            break;

        /* F: FULLSCREEN */

        case "f":

            toggleFullscreen();

            break;

        /* UP ARROW: INCREASE VOLUME */

        case "arrowup":

            event.preventDefault();

            audio.setVolume(

                audio.getVolume() + 0.05

            );

            updateVolume();

            break;

        /* DOWN ARROW: DECREASE VOLUME */

        case "arrowdown":

            event.preventDefault();

            audio.setVolume(

                audio.getVolume() - 0.05

            );

            updateVolume();

            break;

        /* LEFT ARROW: BACKWARD 10 SECONDS */

        case "arrowleft":

            event.preventDefault();

            audio.seek(

                audio.currentTime() - 10

            );

            break;

        /* RIGHT ARROW: FORWARD 10 SECONDS */

        case "arrowright":

            event.preventDefault();

            audio.seek(

                audio.currentTime() + 10

            );

            break;

        /* M: MUTE OR UNMUTE */

        case "m":

            toggleMute();

            break;

        /* R: RESTART MUSIC */

        case "r":

            audio.restart();

            break;

        /* L: CHANGE REPEAT MODE */

        case "l":

            cycleRepeat();

            break;

        /* H: DISPLAY KEYBOARD SHORTCUTS */

        case "h":

            if (

                document.fullscreenElement &&

                $("keyboardShortcuts")

            ) {

                setHidden(

                    "keyboardShortcuts",

                    !$("keyboardShortcuts").hidden

                );

                showCinemaHints();

            }

            break;

        /* 1 TO 5: SWITCH GRAPHICS MODES */

        case "1":

        case "2":

        case "3":

        case "4":

        case "5":

            changeMode(

                categories[selectedCategory][

                    Number(key) - 1

                ]

            );

            break;

    }

});

/* ==========================================
   BACKGROUND PERFORMANCE OPTIMIZATION
   ========================================== */

document.addEventListener(

    "visibilitychange",

    () => {

        /* PAUSE GRAPHICS IN BACKGROUND */

        if (document.hidden) {

            resumeGraphicsOnVisible = Boolean(

                graphics?.running ||

                graphics?.recovering ||

                graphics?.resumeAfterRecovery ||

                graphicsStartPromise ||

                audio.isPlaying()

            );

            graphics?.stop();

            return;

        }

        /* UPDATE SCREEN TIME */

        updateSession();

        /* CHECK PARENT SETTINGS */

        if (

            !canContinue(false) ||

            !isAllowed(selectedCategory)

        ) {

            resumeGraphicsOnVisible = false;

            graphics?.stop();

            return;

        }

        /* RESUME GRAPHICS WHEN TAB IS VISIBLE */

        const shouldResume =

            resumeGraphicsOnVisible ||

            audio.isPlaying() ||

            (

                graphics?.initialized &&

                selectedCategory === "learning"

            );

        resumeGraphicsOnVisible = false;

        if (shouldResume) {

            startGraphics();

        }

    }

);

/* ==========================================
   BEATGLOW 6.0
   DYNAMIC ISLAND CONTROLLER
   ========================================== */

const island = $("dynamicIsland");

const islandToggle = $("islandToggle");

const islandContent = $("islandContent");

const islandLinks = $$(".island-link");

const islandMusicStatus = $("islandMusicStatus");

const islandSongName = $("islandSongName");

let islandScrollPending = false;

/* ==========================================
   EXPAND AND COLLAPSE NAVIGATION
   ========================================== */

function setIslandExpanded(expanded) {

    if (!island || !islandToggle) return;

    if (

        !expanded &&

        islandContent?.contains(document.activeElement)

    ) {

        islandToggle.focus({

            preventScroll: true

        });

    }

    /* UPDATE DYNAMIC ISLAND STATE */

    island.classList.toggle(

        "collapsed",

        !expanded

    );

    islandToggle.setAttribute(

        "aria-expanded",

        String(expanded)

    );

    islandToggle.setAttribute(

        "aria-label",

        expanded

            ? "Collapse navigation"

            : "Expand navigation"

    );

    if (islandContent) {

        islandContent.inert = !expanded;

    }

}

/* TOGGLE DYNAMIC ISLAND */

function toggleIsland() {

    const expanded =

        islandToggle?.getAttribute(

            "aria-expanded"

        ) === "true";

    setIslandExpanded(!expanded);

}

islandToggle?.addEventListener(

    "click",

    toggleIsland

);

/* ==========================================
   ACTIVE NAVIGATION INDICATOR
   ========================================== */

function updateIslandNavigation(hash) {

    islandLinks.forEach(link => {

        const active =

            link.getAttribute("href") === hash;

        link.classList.toggle(

            "active",

            active

        );

        if (active) {

            link.setAttribute(

                "aria-current",

                "location"

            );

        } else {

            link.removeAttribute(

                "aria-current"

            );

        }

    });

}

/* ==========================================
   NAVIGATION CLICK EVENTS
   ========================================== */

islandLinks.forEach(link => {

    link.addEventListener("click", event => {

        const hash = link.getAttribute("href");

        if (!hash) return;

        /* CHECK LEARNING ACCESS */

        if (

            hash === "#learning" &&

            !isAllowed("learning")

        ) {

            event.preventDefault();

            notify(

                "Learning is restricted by Parent Settings."

            );

            return;

        }

        updateIslandNavigation(hash);

        setIslandExpanded(false);

    });

});

/* ==========================================
   LOGO NAVIGATION
   ========================================== */

island?.querySelector(".logo")

    ?.addEventListener("click", () => {

        updateIslandNavigation("#home");

        setIslandExpanded(false);

    });

/* ==========================================
   URL HASH SYNCHRONIZATION
   ========================================== */

window.addEventListener("hashchange", () => {

    const hash =

        window.location.hash || "#home";

    if (

        islandLinks.some(

            link =>

                link.getAttribute("href") === hash

        )

    ) {

        updateIslandNavigation(hash);

    }

});

/* ==========================================
   CLICK OUTSIDE TO COLLAPSE
   ========================================== */

document.addEventListener("click", event => {

    if (!island) return;

    if (

        !island.contains(event.target) &&

        !document.querySelector("dialog[open]")

    ) {

        setIslandExpanded(false);

    }

});

/* ==========================================
   ESCAPE KEY TO COLLAPSE
   ========================================== */

document.addEventListener("keydown", event => {

    if (

        event.key === "Escape" &&

        !document.fullscreenElement &&

        !document.querySelector("dialog[open]")

    ) {

        setIslandExpanded(false);

    }

});

/* ==========================================
   DYNAMIC ISLAND MUSIC SYNCHRONIZATION
   ========================================== */

function updateIslandMusic() {

    if (!island) return;

    const song = audio.getCurrentSong();

    const playing =

        audio.isPlaying() &&

        !sessionEnded &&

        !document.hidden;

    /* GET CURRENT SONG NAME */

    const songName =

        song?.name ||

        (

            audio.file

                ? audio.getSongName(audio.file)

                : "Ready to Play"

        );

    /* DISPLAY CURRENT SONG */

    setText(

        "islandSongName",

        songName

    );

    /* ACTIVATE MUSIC WAVEFORM */

    island.classList.toggle(

        "playing",

        playing

    );

    islandMusicStatus?.classList.toggle(

        "playing",

        playing

    );

    if (islandSongName) {

        islandSongName.title = songName;

    }

}

/* ==========================================
   MUSIC WAVEFORM SYNCHRONIZATION
   ========================================== */

const islandAudioEvents = [

    "play",

    "playing",

    "pause",

    "ended",

    "loadedmetadata",

    "loadstart",

    "emptied",

    "error"

];

islandAudioEvents.forEach(eventName => {

    audio.audio.addEventListener(

        eventName,

        updateIslandMusic

    );

});

/* ==========================================
   PLAYLIST CONTROL SYNCHRONIZATION
   ========================================== */

[

    "clearPlaylistBtn",

    "nextSongBtn",

    "previousSongBtn",

    "playPlaylistBtn",

    "playPauseBtn"

].forEach(id => {

    on(

        id,

        "click",

        updateIslandMusic

    );

});

/* ==========================================
   OPTIMIZED PLAYER TEXT OBSERVER
   ========================================== */

const islandPlayerObserver =

    new MutationObserver(() => {

        updateIslandMusic();

    });

["songName", "songStatus"].forEach(id => {

    const element = $(id);

    if (element) {

        islandPlayerObserver.observe(element, {

            childList: true,

            characterData: true,

            subtree: true

        });

    }

});

/* ==========================================
   BACKGROUND ISLAND PERFORMANCE
   ========================================== */

document.addEventListener(

    "visibilitychange",

    updateIslandMusic

);

/* ==========================================
   SCROLL BASED ACTIVE NAVIGATION
   ========================================== */

const islandSections = [

    "home",

    "playlist",

    "modes",

    "learning",

    "about"

];

function detectIslandSection() {

    if (!island) return;

    const offset =

        island.getBoundingClientRect().bottom + 40;

    let current = "home";

    let nearestTop = -Infinity;

    islandSections.forEach(id => {

        const section = $(id);

        if (

            !section ||

            section.hidden ||

            section.getClientRects().length === 0

        ) {

            return;

        }

        /* IGNORE RESTRICTED LEARNING SECTION */

        if (

            id === "learning" &&

            !isAllowed("learning")

        ) {

            return;

        }

        const rect =

            section.getBoundingClientRect();

        if (

            rect.top <= offset &&

            rect.top >= nearestTop

        ) {

            current = id;

            nearestTop = rect.top;

        }

    });

    /*
       Highlight About when the user reaches
       the bottom of the website.
    */

    const atBottom =

        window.scrollY > 0 &&

        window.innerHeight + window.scrollY >=

            document.documentElement.scrollHeight - 8;

    if (atBottom && $("about")) {

        current = "about";

    }

    updateIslandNavigation(

        `#${current}`

    );

}

/* ==========================================
   OPTIMIZED SCROLL EVENT
   ========================================== */

window.addEventListener(

    "scroll",

    () => {

        if (!island || islandScrollPending) return;

        islandScrollPending = true;

        requestAnimationFrame(() => {

            detectIslandSection();

            islandScrollPending = false;

        });

    },

    { passive: true }

);

/* ==========================================
   FULLSCREEN ISLAND BEHAVIOUR
   ========================================== */

document.addEventListener(

    "fullscreenchange",

    () => {

        if (document.fullscreenElement) {

            setIslandExpanded(false);

        }

    }

);

/* ==========================================
   INITIALIZE DYNAMIC ISLAND
   ========================================== */

function initializeDynamicIsland() {

    if (!island) return;

    setIslandExpanded(true);

    const hash =

        window.location.hash || "#home";

    const validHash = islandLinks.some(

        link =>

            link.getAttribute("href") === hash

    );

    updateIslandNavigation(

        validHash &&

        (

            hash !== "#learning" ||

            isAllowed("learning")

        )

            ? hash

            : "#home"

    );

    updateIslandMusic();

    console.log(

        "BeatGlow 6.0 Dynamic Island initialized."

    );

}

/* ==========================================
   FINAL APPLICATION INITIALIZATION
   ========================================== */

function initialize() {

    /* APPLY PARENT SETTINGS */

    applySettings();

    /* RENDER GRAPHICS CATEGORIES */

    renderCategories();

    /* RENDER GRAPHICS MODES */

    renderModes();

    /* RENDER MUSIC PLAYLIST */

    renderPlaylist();

    /* RENDER EDUCATIONAL LESSON */

    renderLesson();

    /* UPDATE MUSIC PLAYER */

    updatePlayer();

    /* UPDATE VOLUME */

    updateVolume();

    /* UPDATE SHUFFLE AND REPEAT */

    updateRepeatControls();

    /*
       Initialize the automatic Smart Dance Engine.

       No manual Dance Intensity controls.

       No manual Camera Movement controls.

       Gentle Motion remains controlled by
       Parent Settings.
    */

    updateMovementControls();

    /* UPDATE GRAPHICS QUALITY STATUS */

    setText(

        "qualityStatus",

        (

            $("graphicsQuality")?.value ||

            "high"

        ).toUpperCase()

    );

    /* INITIALIZE DYNAMIC ISLAND */

    initializeDynamicIsland();

    /* APPLICATION STARTUP INFORMATION */

    console.log(

        "===================================="

    );

    console.log(

        "BeatGlow 6.0 - Dynamic Island Edition"

    );

    console.log(

        "Little Minds. Magical Worlds."

    );

    console.log(

        "25 Graphics Modes | 5 Magical Worlds"

    );

    console.log(

        "Automatic Smart Dance Engine Enabled"

    );

    console.log(

        "Camera Movement Disabled"

    );

    console.log(

        "Educational Voice Disabled"

    );

    console.log(

        "Application initialized successfully."

    );

    console.log(

        "===================================="

    );

}

/* ==========================================
   START APPLICATION
   ========================================== */

initialize();

/* ==========================================
   END OF PART 3

   BEATGLOW 6.0
   DYNAMIC ISLAND EDITION

   MAIN APPLICATION CONTROLLER COMPLETE
   ========================================== */