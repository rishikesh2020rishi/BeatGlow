
import * as THREE from "three";

/* =========================================
   BEATGLOW 4.1
   INTERACTIVE COLOUR KINGDOM
   ========================================= */

export default class ColourMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.objects = [];
        this.clouds = [];
        this.textures = new Set();

        this.intensity = 0;

        this.selectedObject = null;
        this.selectionTime = 0;

        this.colours = [

            { name: "Red", hex: "#EF4444", example: "Apple" },

            { name: "Blue", hex: "#2563EB", example: "Sky" },

            { name: "Green", hex: "#22C55E", example: "Leaf" },

            { name: "Yellow", hex: "#FACC15", example: "Banana" },

            { name: "Orange", hex: "#F97316", example: "Carrot" },

            { name: "Purple", hex: "#9333EA", example: "Grapes" },

            { name: "Brown", hex: "#92400E", example: "Chocolate" },

            { name: "White", hex: "#FFFFFF", example: "Milk" },

            { name: "Black", hex: "#171717", example: "Blackboard" }

        ];

        this.setupScene();
        this.createLights();
        this.createGround();
        this.createClouds();
        this.createRainbow();
        this.createColourObjects();

    }

    /* =====================================
       SCENE SETUP
       ===================================== */

    setupScene() {

        this.scene.background =
            new THREE.Color("#A8D8FF");

        this.scene.fog = new THREE.Fog(
            "#A8D8FF",
            40,
            100
        );

        this.camera.position.set(0, 5, 24);

        this.camera.lookAt(0, 4, 0);

    }

    /* =====================================
       LIGHTING
       ===================================== */

    createLights() {

        const ambient = new THREE.AmbientLight(
            0xffffff,
            1.5
        );

        this.world.add(ambient);

        const hemisphere = new THREE.HemisphereLight(
            0xffffff,
            0x8cb68b,
            1.2
        );

        this.world.add(hemisphere);

        const sunlight = new THREE.DirectionalLight(
            0xffffff,
            1.8
        );

        sunlight.position.set(5, 12, 8);

        this.world.add(sunlight);

    }

    /* =====================================
       GROUND
       ===================================== */

    createGround() {

        const ground = new THREE.Mesh(

            new THREE.PlaneGeometry(150, 150),

            new THREE.MeshStandardMaterial({

                color: "#A2DDA5",

                roughness: 1

            })

        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -1;

        this.world.add(ground);

        const platform = new THREE.Mesh(

            new THREE.BoxGeometry(19, 0.5, 5),

            new THREE.MeshStandardMaterial({

                color: "#FFE6B5",

                roughness: 0.7

            })

        );

        platform.position.set(0, -0.7, 0);

        this.world.add(platform);

    }

    /* =====================================
       DECORATIVE CLOUDS
       ===================================== */

    createClouds() {

        const geometry = new THREE.SphereGeometry(
            1,
            20,
            16
        );

        const material = new THREE.MeshStandardMaterial({

            color: "#FFFFFF",

            roughness: 1

        });

        for (let i = 0; i < 6; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                const puff = new THREE.Mesh(
                    geometry,
                    material
                );

                puff.position.set(

                    (j - 2) * 0.8,

                    Math.sin(j) * 0.3,

                    0

                );

                puff.scale.set(1.2, 0.65, 0.8);

                cloud.add(puff);

            }

            cloud.position.set(

                -16 + i * 6,

                11 + Math.sin(i) * 2,

                -15

            );

            cloud.userData.baseX = cloud.position.x;

            this.clouds.push(cloud);

            this.world.add(cloud);

        }

    }

    /* =====================================
       RAINBOW DECORATION
       ===================================== */

    createRainbow() {

        const rainbow = new THREE.Group();

        const rainbowColours = [

            "#EF4444",
            "#F97316",
            "#FACC15",
            "#22C55E",
            "#2563EB",
            "#4F46E5",
            "#9333EA"

        ];

        rainbowColours.forEach((colour, index) => {

            const arc = new THREE.Mesh(

                new THREE.TorusGeometry(

                    10 - index * 0.45,

                    0.23,

                    12,

                    100,

                    Math.PI

                ),

                new THREE.MeshBasicMaterial({

                    color: colour

                })

            );

            rainbow.add(arc);

        });

        rainbow.position.set(0, 0, -12);

        this.world.add(rainbow);

    }

    /* =====================================
       CREATE COLOUR NAME TEXTURE
       ===================================== */

    createLabelTexture(colour) {

        const canvas = document.createElement("canvas");

        canvas.width = 512;
        canvas.height = 256;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#FFFFFF";

        ctx.fillRect(0, 0, 512, 256);

        ctx.fillStyle = colour.hex;

        ctx.fillRect(12, 12, 488, 90);

        ctx.strokeStyle = "#142653";

        ctx.lineWidth = 3;

        ctx.strokeRect(12, 12, 488, 90);

        ctx.textAlign = "center";

        ctx.textBaseline = "middle";

        ctx.fillStyle = "#142653";

        ctx.font = "bold 65px Arial";

        ctx.fillText(

            colour.name,

            256,

            155,

            470

        );

        ctx.font = "32px Arial";

        ctx.fillText(

            colour.example,

            256,

            220,

            470

        );

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        this.textures.add(texture);

        return texture;

    }

    /* =====================================
       CREATE COLOUR CHARACTER
       ===================================== */

    createColourObject(colour, index) {

        const group = new THREE.Group();

        /* Main coloured sphere */

        const bodyMaterial = new THREE.MeshBasicMaterial({

            color: colour.hex

        });

        const body = new THREE.Mesh(

            new THREE.SphereGeometry(

                1.1,

                32,

                24

            ),

            bodyMaterial

        );

        group.add(body);

        /* Eyes */

        const eyeMaterial =
            new THREE.MeshBasicMaterial({

                color: "#FFFFFF"

            });

        const pupilMaterial =
            new THREE.MeshBasicMaterial({

                color: "#142653"

            });

        const eyeGeometry =
            new THREE.SphereGeometry(
                0.2,
                16,
                12
            );

        const pupilGeometry =
            new THREE.SphereGeometry(
                0.09,
                12,
                8
            );

        for (const side of [-1, 1]) {

            const eye = new THREE.Mesh(
                eyeGeometry,
                eyeMaterial
            );

            eye.position.set(
                side * 0.35,
                0.3,
                1
            );

            group.add(eye);

            const pupil = new THREE.Mesh(
                pupilGeometry,
                pupilMaterial
            );

            pupil.position.set(
                side * 0.35,
                0.3,
                1.18
            );

            group.add(pupil);

        }

        /* Smiling mouth */

        const smileCurve = new THREE.QuadraticBezierCurve3(

            new THREE.Vector3(-0.35, -0.15, 1.05),

            new THREE.Vector3(0, -0.55, 1.15),

            new THREE.Vector3(0.35, -0.15, 1.05)

        );

        const smile = new THREE.Mesh(

            new THREE.TubeGeometry(
                smileCurve,
                24,
                0.045,
                8,
                false
            ),

            new THREE.MeshBasicMaterial({

                color: colour.name === "Black"
                    ? "#FFFFFF"
                    : "#142653"

            })

        );

        group.add(smile);

        /* Dancing arms */

        const armGeometry =
            new THREE.CapsuleGeometry(
                0.1,
                0.65,
                4,
                8
            );

        const leftArm = new THREE.Mesh(
            armGeometry,
            bodyMaterial
        );

        leftArm.position.set(-1.25, 0, 0);

        leftArm.rotation.z = -0.6;

        group.add(leftArm);

        const rightArm = new THREE.Mesh(
            armGeometry,
            bodyMaterial
        );

        rightArm.position.set(1.25, 0, 0);

        rightArm.rotation.z = 0.6;

        group.add(rightArm);

        /* Feet */

        const footGeometry =
            new THREE.SphereGeometry(
                0.3,
                16,
                12
            );

        for (const side of [-1, 1]) {

            const foot = new THREE.Mesh(
                footGeometry,
                bodyMaterial
            );

            foot.position.set(
                side * 0.45,
                -1.05,
                0.15
            );

            foot.scale.set(1, 0.6, 1.4);

            group.add(foot);

        }

        /* Colour name card */

        const label = new THREE.Mesh(

            new THREE.PlaneGeometry(2.6, 1.3),

            new THREE.MeshBasicMaterial({

                map: this.createLabelTexture(colour),

                side: THREE.DoubleSide

            })

        );

        label.position.set(0, -1.95, 0.5);

        group.add(label);

        /* Interactive learning information */

        group.userData.learning = {

            name: colour.name,

            symbol: colour.name,

            description:
                `This colour is ${colour.name}. ` +
                `${colour.example} is an example of something that can be ${colour.name.toLowerCase()}.`

        };

        /* Arrange objects in three rows */

        const row = Math.floor(index / 3);

        const column = index % 3;

        const x = (column - 1) * 5.2;

        const y = 2 + (2 - row) * 4.2;

        group.position.set(x, y, 0);

        group.userData.baseY = y;

        group.userData.leftArm = leftArm;

        group.userData.rightArm = rightArm;

        this.objects.push(group);

        this.world.add(group);

    }

    /* =====================================
       CREATE ALL NINE COLOURS
       ===================================== */

    createColourObjects() {

        this.colours.forEach((colour, index) => {

            this.createColourObject(
                colour,
                index
            );

        });

        this.camera.position.set(0, 6, 24);

        this.camera.lookAt(0, 5.5, 0);

    }

    /* =====================================
       INTERACTIVE COLOUR SELECTION
       ===================================== */

    onSelect(object, item) {

        this.selectedObject = object;

        this.selectionTime = 1.5;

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

            (1 - Math.exp(-5 * realDelta));

        const motion = reducedMotion ? 0.2 : 1;

        const strength = this.intensity * motion;

        const beat = Math.min(
            1,
            audio.visualBeat || 0
        );

        this.selectionTime = Math.max(

            0,

            this.selectionTime - realDelta

        );

        /* Dancing colour characters */

        this.objects.forEach((object, index) => {

            const phase = time * 2.5 + index * 0.7;

            object.position.y =

                object.userData.baseY +

                Math.sin(phase) *

                strength *

                0.25;

            object.rotation.z =

                Math.sin(phase) *

                strength *

                0.1;

            object.rotation.y =

                Math.sin(phase * 0.6) *

                strength *

                0.12;

            const armMovement =

                Math.sin(phase * 1.5) *

                strength *

                0.6;

            object.userData.leftArm.rotation.z =

                -0.6 + armMovement;

            object.userData.rightArm.rotation.z =

                0.6 - armMovement;

            let targetScale =

                1 + beat * strength * 0.06;

            /* Highlight selected colour */

            if (

                object === this.selectedObject &&

                this.selectionTime > 0

            ) {

                targetScale +=

                    reducedMotion ? 0.04 : 0.12;

            }

            const scale = THREE.MathUtils.lerp(

                object.scale.x,

                targetScale,

                1 - Math.exp(-6 * realDelta)

            );

            object.scale.setScalar(scale);

        });

        /* Gentle cloud movement */

        this.clouds.forEach((cloud, index) => {

            cloud.position.x =

                cloud.userData.baseX +

                Math.sin(time * 0.15 + index) *

                motion *

                0.5;

        });

        /* Responsive camera framing */

        const verticalFov = THREE.MathUtils.degToRad(
            this.camera.fov
        );

        const horizontalFov = 2 * Math.atan(

            Math.tan(verticalFov / 2) *

            this.camera.aspect

        );

        const distance = Math.max(

            24,

            8 / Math.tan(horizontalFov / 2)

        );

        this.camera.position.z = distance;

        this.camera.lookAt(0, 5.5, 0);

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

        this.objects = [];

        this.clouds = [];

        this.textures.clear();

        this.selectedObject = null;

    }

}
