
import * as THREE from "three";

/* =====================================
   BEATGLOW 4.1
   INTERACTIVE SOLAR SYSTEM
   ===================================== */

export default class SolarMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.planets = [];
        this.textures = new Set();

        this.intensity = 0;
        this.selectedObject = null;
        this.selectionTime = 0;

        this.planetData = [

            {
                name: "Mercury",
                colour: "#A6A6A6",
                size: 0.42,
                distance: 3,
                speed: 0.48,
                description: "Mercury is the closest planet to the Sun."
            },

            {
                name: "Venus",
                colour: "#E7B86C",
                size: 0.65,
                distance: 4.6,
                speed: 0.35,
                description: "Venus is the hottest planet in our solar system."
            },

            {
                name: "Earth",
                colour: "#3288FF",
                size: 0.72,
                distance: 6.3,
                speed: 0.28,
                description: "Earth is our home planet. It has land, water and life."
            },

            {
                name: "Mars",
                colour: "#D95D39",
                size: 0.52,
                distance: 8,
                speed: 0.22,
                description: "Mars is known as the Red Planet."
            },

            {
                name: "Jupiter",
                colour: "#D9A679",
                size: 1.45,
                distance: 11,
                speed: 0.14,
                description: "Jupiter is the largest planet in our solar system."
            },

            {
                name: "Saturn",
                colour: "#E5CE92",
                size: 1.2,
                distance: 15,
                speed: 0.1,
                description: "Saturn is famous for its beautiful rings."
            },

            {
                name: "Uranus",
                colour: "#82DDE5",
                size: 0.9,
                distance: 18.5,
                speed: 0.07,
                description: "Uranus rotates almost on its side."
            },

            {
                name: "Neptune",
                colour: "#4566DD",
                size: 0.85,
                distance: 21.5,
                speed: 0.05,
                description: "Neptune is the farthest planet from the Sun."
            }

        ];

        this.setupScene();
        this.createLights();
        this.createStars();
        this.createSun();
        this.createPlanets();

    }

    /* =====================================
       SCENE SETUP
       ===================================== */

    setupScene() {

        this.scene.background =
            new THREE.Color("#03091F");

        this.scene.fog = null;

        this.camera.position.set(0, 35, 45);

        this.camera.lookAt(0, 0, 0);

    }

    /* =====================================
       LIGHTING
       ===================================== */

    createLights() {

        const ambient = new THREE.AmbientLight(
            0xffffff,
            1.1
        );

        this.world.add(ambient);

        const sunlight = new THREE.PointLight(
            0xffe0a0,
            150,
            100,
            2
        );

        sunlight.position.set(0, 0, 0);

        this.world.add(sunlight);

        const fillLight = new THREE.DirectionalLight(
            0xffffff,
            1
        );

        fillLight.position.set(0, 20, 15);

        this.world.add(fillLight);

    }

    /* =====================================
       SPACE BACKGROUND
       ===================================== */

    createStars() {

        const count = Math.min(
            this.quality?.particles || 2000,
            3000
        );

        const positions = new Float32Array(
            count * 3
        );

        for (let i = 0; i < count; i++) {

            const radius = 80 + Math.random() * 70;

            const theta = Math.random() * Math.PI * 2;

            const phi = Math.acos(
                2 * Math.random() - 1
            );

            positions[i * 3] =
                radius * Math.sin(phi) * Math.cos(theta);

            positions[i * 3 + 1] =
                radius * Math.cos(phi);

            positions[i * 3 + 2] =
                radius * Math.sin(phi) * Math.sin(theta);

        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(

            "position",

            new THREE.BufferAttribute(
                positions,
                3
            )

        );

        const material = new THREE.PointsMaterial({

            color: "#DCE8FF",

            size: 0.13,

            transparent: true,

            opacity: 0.8,

            depthWrite: false

        });

        this.stars = new THREE.Points(
            geometry,
            material
        );

        this.world.add(this.stars);

    }

    /* =====================================
       CREATE PLANET NAME LABEL
       ===================================== */

    createLabel(name) {

        const canvas = document.createElement("canvas");

        canvas.width = 512;
        canvas.height = 128;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "rgba(8,15,41,0.85)";

        ctx.fillRect(0, 0, 512, 128);

        ctx.strokeStyle = "#9BAEFF";

        ctx.lineWidth = 5;

        ctx.strokeRect(4, 4, 504, 120);

        ctx.fillStyle = "#FFFFFF";

        ctx.font = "bold 65px Arial";

        ctx.textAlign = "center";

        ctx.textBaseline = "middle";

        ctx.fillText(
            name,
            256,
            64,
            470
        );

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        this.textures.add(texture);

        const material = new THREE.SpriteMaterial({

            map: texture,

            transparent: true,

            depthTest: false,

            depthWrite: false,

            toneMapped: false

        });

        const label = new THREE.Sprite(material);

        label.scale.set(3.2, 0.8, 1);

        return label;

    }

    /* =====================================
       CREATE SUN
       ===================================== */

    createSun() {

        this.sunGroup = new THREE.Group();

        this.sun = new THREE.Mesh(

            new THREE.SphereGeometry(
                1.8,
                48,
                32
            ),

            new THREE.MeshBasicMaterial({

                color: "#FFD166"

            })

        );

        this.sunGroup.add(this.sun);

        const glow = new THREE.Mesh(

            new THREE.SphereGeometry(
                2.05,
                32,
                24
            ),

            new THREE.MeshBasicMaterial({

                color: "#FFAA33",

                transparent: true,

                opacity: 0.15,

                depthWrite: false

            })

        );

        this.sunGroup.add(glow);

        const label = this.createLabel("Sun");

        label.position.set(0, 2.8, 0);

        this.sunGroup.add(label);

        this.sunGroup.userData.learning = {

            name: "Sun",

            symbol: "☀️",

            description:
                "The Sun is a star. It gives Earth light and heat."

        };

        this.world.add(this.sunGroup);

    }

    /* =====================================
       CREATE ORBIT PATH
       ===================================== */

    createOrbit(radius) {

        const points = [];

        for (let i = 0; i < 160; i++) {

            const angle = i / 160 * Math.PI * 2;

            points.push(

                new THREE.Vector3(

                    Math.cos(angle) * radius,

                    0,

                    Math.sin(angle) * radius

                )

            );

        }

        const geometry =
            new THREE.BufferGeometry().setFromPoints(
                points
            );

        const material = new THREE.LineBasicMaterial({

            color: "#5271FF",

            transparent: true,

            opacity: 0.3

        });

        const orbit = new THREE.LineLoop(
            geometry,
            material
        );

        this.world.add(orbit);

    }

    /* =====================================
       PROCEDURAL PLANET TEXTURE
       ===================================== */

    createPlanetTexture(data) {

        const canvas = document.createElement("canvas");

        canvas.width = 512;
        canvas.height = 256;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = data.colour;

        ctx.fillRect(0, 0, 512, 256);

        if (data.name === "Earth") {

            // Artistic green land areas

            ctx.fillStyle = "#4DAA57";

            for (let i = 0; i < 18; i++) {

                const x = Math.random() * 512;
                const y = Math.random() * 256;

                ctx.beginPath();

                ctx.ellipse(

                    x,
                    y,
                    15 + Math.random() * 45,
                    10 + Math.random() * 25,
                    Math.random() * Math.PI,
                    0,
                    Math.PI * 2

                );

                ctx.fill();

            }

            // Polar ice

            ctx.fillStyle = "#FFFFFF";

            ctx.fillRect(0, 0, 512, 14);

            ctx.fillRect(0, 242, 512, 14);

        } else if (

            data.name === "Jupiter" ||
            data.name === "Saturn"

        ) {

            const bands = [

                "#D9A679",
                "#F2D6AD",
                "#B98760",
                "#E8C99D"

            ];

            for (let i = 0; i < 18; i++) {

                ctx.fillStyle =
                    bands[i % bands.length];

                ctx.fillRect(
                    0,
                    i * 15,
                    512,
                    15
                );

            }

            if (data.name === "Jupiter") {

                ctx.fillStyle = "#BC624A";

                ctx.beginPath();

                ctx.ellipse(
                    320, 170,
                    40, 15,
                    0, 0,
                    Math.PI * 2
                );

                ctx.fill();

            }

        } else {

            // Gentle surface details

            for (let i = 0; i < 120; i++) {

                ctx.fillStyle =
                    i % 2 === 0
                        ? "rgba(255,255,255,0.08)"
                        : "rgba(0,0,0,0.08)";

                ctx.beginPath();

                ctx.arc(

                    Math.random() * 512,

                    Math.random() * 256,

                    3 + Math.random() * 14,

                    0,

                    Math.PI * 2

                );

                ctx.fill();

            }

        }

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        this.textures.add(texture);

        return texture;

    }

    /* =====================================
       CREATE SATURN RINGS
       ===================================== */

    createSaturnRings(group, size) {

        const colours = [

            "#E8D4A4",
            "#C9AF80",
            "#F2DFB5"

        ];

        for (let i = 0; i < 3; i++) {

            const inner = size * (1.3 + i * 0.23);

            const outer = inner + size * 0.19;

            const ring = new THREE.Mesh(

                new THREE.RingGeometry(
                    inner,
                    outer,
                    80
                ),

                new THREE.MeshBasicMaterial({

                    color: colours[i],

                    side: THREE.DoubleSide,

                    transparent: true,

                    opacity: 0.85

                })

            );

            ring.rotation.x = Math.PI / 2.5;

            group.add(ring);

        }

    }

    /* =====================================
       CREATE INDIVIDUAL PLANET
       ===================================== */

    createPlanet(data, index) {

        this.createOrbit(data.distance);

        const group = new THREE.Group();

        const planet = new THREE.Mesh(

            new THREE.SphereGeometry(

                data.size,

                40,

                28

            ),

            new THREE.MeshStandardMaterial({

                map: this.createPlanetTexture(data),

                roughness: 0.85,

                metalness: 0

            })

        );

        group.add(planet);

        if (data.name === "Saturn") {

            this.createSaturnRings(
                group,
                data.size
            );

        }

        if (data.name === "Uranus") {

            planet.rotation.z =
                THREE.MathUtils.degToRad(98);

        }

        const label = this.createLabel(data.name);

        label.position.set(
            0,
            data.size + 0.9,
            0
        );

        group.add(label);

        /* Interactive educational information */

        group.userData.learning = {

            name: data.name,

            symbol: data.name,

            description: data.description

        };

        const angle = index * Math.PI / 4;

        group.position.set(

            Math.cos(angle) * data.distance,

            0,

            Math.sin(angle) * data.distance

        );

        group.userData.angle = angle;

        group.userData.distance = data.distance;

        group.userData.speed = data.speed;

        group.userData.planet = planet;

        this.planets.push(group);

        this.world.add(group);

    }

    /* =====================================
       CREATE ALL EIGHT PLANETS
       ===================================== */

    createPlanets() {

        this.planetData.forEach((data, index) => {

            this.createPlanet(
                data,
                index
            );

        });

    }

    /* =====================================
       INTERACTIVE PLANET SELECTION
       ===================================== */

    onSelect(object, item) {

        this.selectedObject = object;

        this.selectionTime = 2;

    }

    /* =====================================
       MUSIC REACTIVE ANIMATION
       ===================================== */

    update(dt, time, audio = {}) {

        const realDelta = Math.min(
            audio.deltaTime || 1 / 60,
            0.1
        );

        const active = Boolean(audio.active);

        const reducedMotion =
            Boolean(audio.reducedMotion);

        const targetIntensity = active

            ? Math.min(
                1,
                audio.visualIntensity || 0
            )

            : 0;

        this.intensity +=

            (targetIntensity - this.intensity) *

            (1 - Math.exp(-4 * realDelta));

        const motion = reducedMotion ? 0.15 : 1;

        const beat = Math.min(
            1,
            audio.visualBeat || 0
        );

        this.selectionTime = Math.max(

            0,

            this.selectionTime - realDelta

        );

        /* Planet orbital movement */

        this.planets.forEach(group => {

            const speed =

                group.userData.speed *

                (0.25 + this.intensity * 0.75) *

                motion;

            group.userData.angle +=

                realDelta * speed;

            const angle = group.userData.angle;

            const distance = group.userData.distance;

            group.position.x =
                Math.cos(angle) * distance;

            group.position.z =
                Math.sin(angle) * distance;

            /* Planet rotation */

            group.userData.planet.rotateY(

                realDelta *

                0.2 *

                motion

            );

            /* Gentle beat reaction */

            let targetScale =

                1 + beat * this.intensity * 0.04 * motion;

            if (

                group === this.selectedObject &&

                this.selectionTime > 0

            ) {

                targetScale +=

                    reducedMotion ? 0.04 : 0.12;

            }

            const scale = THREE.MathUtils.lerp(

                group.scale.x,

                targetScale,

                1 - Math.exp(-5 * realDelta)

            );

            group.scale.setScalar(scale);

        });

        /* Sun selection and music response */

        let sunScale =

            1 + beat * this.intensity * 0.03 * motion;

        if (

            this.selectedObject === this.sunGroup &&

            this.selectionTime > 0

        ) {

            sunScale += 0.08;

        }

        this.sunGroup.scale.setScalar(

            THREE.MathUtils.lerp(

                this.sunGroup.scale.x,

                sunScale,

                1 - Math.exp(-5 * realDelta)

            )

        );

        /* Responsive camera framing */

        const verticalFov = THREE.MathUtils.degToRad(
            this.camera.fov
        );

        const horizontalFov = 2 * Math.atan(

            Math.tan(verticalFov / 2) *

            this.camera.aspect

        );

        const distance = Math.max(

            57,

            26 / Math.tan(horizontalFov / 2)

        );

        this.camera.position.set(

            0,

            distance * 0.65,

            distance * 0.76

        );

        this.camera.lookAt(0, 0, 0);

    }

    /* =====================================
       RELEASE GRAPHICS RESOURCES
       ===================================== */

    dispose() {

        const geometries = new Set();

        const materials = new Set();

        this.world.traverse(object => {

            if (object.geometry) {

                geometries.add(object.geometry);

            }

            if (object.material) {

                const list = Array.isArray(object.material)

                    ? object.material

                    : [object.material];

                list.forEach(material => {

                    materials.add(material);

                });

            }

        });

        geometries.forEach(
            geometry => geometry.dispose()
        );

        materials.forEach(
            material => material.dispose()
        );

        this.textures.forEach(
            texture => texture.dispose()
        );

        this.scene.remove(this.world);

        this.world.clear();

        this.planets = [];

        this.textures.clear();

        this.selectedObject = null;

    }

}
