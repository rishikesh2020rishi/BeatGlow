
import * as THREE from "three";

/* =========================================
   BEATGLOW 4.1
   INTERACTIVE DANCING ALPHABETS
   ========================================= */

export default class AlphabetMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.letters = [];
        this.clouds = [];
        this.stars = [];

        this.intensity = 0;
        this.selectedLetter = null;
        this.selectionTime = 0;

        this.textures = new Set();

        this.colours = [
            "#FF758F",
            "#FFD166",
            "#65D6AD",
            "#75B9FF",
            "#B99AFF",
            "#FFAA70"
        ];

        this.words = [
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

        this.setupScene();
        this.createLights();
        this.createGround();
        this.createClouds();
        this.createStars();
        this.createAlphabets();

    }

    /* =====================================
       SCENE SETUP
       ===================================== */

    setupScene() {

        this.scene.background =
            new THREE.Color("#83BDF1");

        this.scene.fog = new THREE.Fog(
            "#83BDF1",
            35,
            100
        );

        this.camera.position.set(0, 4, 21);

        this.camera.lookAt(0, 3, 0);

    }

    /* =====================================
       LIGHTING
       ===================================== */

    createLights() {

        const ambient = new THREE.AmbientLight(
            0xffffff,
            1.8
        );

        this.world.add(ambient);

        const hemisphere = new THREE.HemisphereLight(
            0xffffff,
            0x75b58a,
            1.4
        );

        this.world.add(hemisphere);

        const sunlight = new THREE.DirectionalLight(
            0xfff1d0,
            2
        );

        sunlight.position.set(5, 12, 8);

        this.world.add(sunlight);

        const fillLight = new THREE.DirectionalLight(
            0xb6d7ff,
            0.8
        );

        fillLight.position.set(-8, 5, -5);

        this.world.add(fillLight);

    }

    /* =====================================
       GROUND
       ===================================== */

    createGround() {

        const geometry = new THREE.PlaneGeometry(
            150,
            150
        );

        const material = new THREE.MeshStandardMaterial({

            color: "#91D5A0",

            roughness: 0.9

        });

        const ground = new THREE.Mesh(
            geometry,
            material
        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -1;

        this.world.add(ground);

        // Colourful learning platform

        const platform = new THREE.Mesh(

            new THREE.BoxGeometry(19, 0.5, 5),

            new THREE.MeshStandardMaterial({

                color: "#FFE3A0",

                roughness: 0.6

            })

        );

        platform.position.set(0, -0.7, 0);

        this.world.add(platform);

    }

    /* =====================================
       CREATE CLOUDS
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

        for (let i = 0; i < 8; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                const puff = new THREE.Mesh(
                    geometry,
                    material
                );

                puff.position.set(

                    (j - 2) * 0.9,

                    Math.sin(j * 0.8) * 0.35,

                    0

                );

                puff.scale.set(1.2, 0.7, 0.8);

                cloud.add(puff);

            }

            cloud.position.set(

                -20 + i * 6,

                9 + Math.sin(i) * 2,

                -12 - (i % 3) * 4

            );

            cloud.userData.baseX = cloud.position.x;

            this.clouds.push(cloud);

            this.world.add(cloud);

        }

    }

    /* =====================================
       DECORATIVE STARS
       ===================================== */

    createStars() {

        const shape = new THREE.Shape();

        for (let i = 0; i < 10; i++) {

            const angle =
                i * Math.PI / 5 + Math.PI / 2;

            const radius =
                i % 2 === 0 ? 0.4 : 0.18;

            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {

                shape.moveTo(x, y);

            } else {

                shape.lineTo(x, y);

            }

        }

        shape.closePath();

        const geometry = new THREE.ExtrudeGeometry(
            shape,
            {
                depth: 0.12,
                bevelEnabled: true,
                bevelSize: 0.04,
                bevelThickness: 0.04,
                bevelSegments: 2
            }
        );

        const material = new THREE.MeshStandardMaterial({

            color: "#FFD66B",

            roughness: 0.5

        });

        for (let i = 0; i < 16; i++) {

            const star = new THREE.Mesh(
                geometry,
                material
            );

            star.position.set(

                Math.sin(i * 2.4) * 13,

                1 + (i % 5) * 1.7,

                -5 - (i % 3)

            );

            star.userData.baseY = star.position.y;

            this.stars.push(star);

            this.world.add(star);

        }

    }

    /* =====================================
       ALPHABET TEXTURE
       ===================================== */

    createLetterTexture(letter, word, emoji, colour) {

        const canvas = document.createElement("canvas");

        canvas.width = 512;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        const gradient = ctx.createLinearGradient(
            0, 0, 512, 512
        );

        gradient.addColorStop(0, "#FFFFFF");
        gradient.addColorStop(1, colour);

        ctx.fillStyle = gradient;

        ctx.fillRect(0, 0, 512, 512);

        // Decorative border

        ctx.strokeStyle = colour;
        ctx.lineWidth = 20;

        ctx.strokeRect(12, 12, 488, 488);

        // Capital and lowercase letter

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#142653";

        ctx.font = "bold 185px Arial";

        ctx.fillText(
            letter + letter.toLowerCase(),
            256,
            125
        );

        // Illustration

        ctx.font = "125px Arial";

        ctx.fillText(emoji, 256, 300);

        // Educational word

        ctx.font = "bold 48px Arial";

        ctx.fillText(word, 256, 445, 440);

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        this.textures.add(texture);

        return texture;

    }

    /* =====================================
       CREATE INDIVIDUAL ALPHABET CHARACTER
       ===================================== */

    createLetter(index) {

        const letter = String.fromCharCode(
            65 + index
        );

        const [word, emoji] = this.words[index];

        const colour =
            this.colours[index % this.colours.length];

        const group = new THREE.Group();

        const texture = this.createLetterTexture(
            letter,
            word,
            emoji,
            colour
        );

        const bodyMaterial =
            new THREE.MeshStandardMaterial({

                color: colour,

                roughness: 0.45,

                metalness: 0.05

            });

        const faceMaterial =
            new THREE.MeshStandardMaterial({

                map: texture,

                roughness: 0.65

            });

        const materials = [

            bodyMaterial,
            bodyMaterial,
            bodyMaterial,
            bodyMaterial,
            faceMaterial,
            bodyMaterial

        ];

        // 3D alphabet block

        const block = new THREE.Mesh(

            new THREE.BoxGeometry(
                1.85,
                1.85,
                0.65
            ),

            materials

        );

        group.add(block);

        // Dancing arms

        const armGeometry =
            new THREE.CapsuleGeometry(
                0.09,
                0.55,
                4,
                8
            );

        const leftArm = new THREE.Mesh(
            armGeometry,
            bodyMaterial
        );

        leftArm.position.set(-1.02, 0, 0);

        leftArm.rotation.z = -0.5;

        group.add(leftArm);

        const rightArm = new THREE.Mesh(
            armGeometry,
            bodyMaterial
        );

        rightArm.position.set(1.02, 0, 0);

        rightArm.rotation.z = 0.5;

        group.add(rightArm);

        // Dancing legs

        const legGeometry =
            new THREE.CapsuleGeometry(
                0.1,
                0.35,
                4,
                8
            );

        const leftLeg = new THREE.Mesh(
            legGeometry,
            bodyMaterial
        );

        leftLeg.position.set(-0.4, -1.12, 0);

        group.add(leftLeg);

        const rightLeg = new THREE.Mesh(
            legGeometry,
            bodyMaterial
        );

        rightLeg.position.set(0.4, -1.12, 0);

        group.add(rightLeg);

        /* Interactive educational information */

        group.userData.learning = {

            name: letter,

            symbol: letter + letter.toLowerCase(),

            description: `${letter} is for ${word}.`

        };

        group.userData.index = index;

        // Arrange all 26 letters in four rows

        const row = Math.floor(index / 7);

        const column = index % 7;

        const rowCount = Math.min(
            7,
            26 - row * 7
        );

        const x =
            (column - (rowCount - 1) / 2) * 2.6;

        const y = row * 2.65;

        group.position.set(x, y + 0.7, 0);

        group.userData.baseX = x;

        group.userData.baseY = y + 0.7;

        group.userData.leftArm = leftArm;
        group.userData.rightArm = rightArm;

        group.userData.leftLeg = leftLeg;
        group.userData.rightLeg = rightLeg;

        this.letters.push(group);

        this.world.add(group);

    }

    /* =====================================
       CREATE ALL 26 ALPHABETS
       ===================================== */

    createAlphabets() {

        for (let i = 0; i < 26; i++) {

            this.createLetter(i);

        }

        this.camera.position.set(0, 5, 23);

        this.camera.lookAt(0, 4.5, 0);

    }

    /* =====================================
       INTERACTIVE LETTER SELECTION
       ===================================== */

    onSelect(object, item) {

        this.selectedLetter = object;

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

        /* Dancing letters */

        this.letters.forEach((letter, index) => {

            const phase = time * 3 + index * 0.6;

            const bounce =

                Math.sin(phase) *

                strength *

                0.3;

            letter.position.y =

                letter.userData.baseY +

                bounce;

            letter.rotation.z =

                Math.sin(phase) *

                strength *

                0.12;

            letter.rotation.y =

                Math.sin(phase * 0.6) *

                strength *

                0.15;

            const armMovement =

                Math.sin(phase * 1.4) *

                strength *

                0.7;

            letter.userData.leftArm.rotation.z =

                -0.5 + armMovement;

            letter.userData.rightArm.rotation.z =

                0.5 - armMovement;

            letter.userData.leftLeg.rotation.x =

                Math.sin(phase) *

                strength *

                0.4;

            letter.userData.rightLeg.rotation.x =

                -Math.sin(phase) *

                strength *

                0.4;

            let targetScale =

                1 + beat * strength * 0.08;

            // Highlight the selected letter gently

            if (

                letter === this.selectedLetter &&

                this.selectionTime > 0

            ) {

                targetScale +=

                    reducedMotion ? 0.04 : 0.12;

            }

            const scale = THREE.MathUtils.lerp(

                letter.scale.x,

                targetScale,

                1 - Math.exp(-6 * realDelta)

            );

            letter.scale.setScalar(scale);

        });

        /* Gentle cloud movement */

        this.clouds.forEach((cloud, index) => {

            cloud.position.x =

                cloud.userData.baseX +

                Math.sin(time * 0.15 + index) *

                0.5 *

                motion;

        });

        /* Decorative star movement */

        this.stars.forEach((star, index) => {

            star.position.y =

                star.userData.baseY +

                Math.sin(time + index) *

                0.15 *

                strength;

            star.rotation.z =

                Math.sin(time * 0.5 + index) *

                0.15 *

                strength;

        });

        /* Responsive camera framing */

        const verticalFov = THREE.MathUtils.degToRad(
            this.camera.fov
        );

        const horizontalFov = 2 * Math.atan(
            Math.tan(verticalFov / 2) *
            this.camera.aspect
        );

        const requiredDistance = Math.max(

            23,

            10.5 / Math.tan(horizontalFov / 2)

        );

        this.camera.position.z = requiredDistance;

        this.camera.lookAt(0, 4.5, 0);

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

        this.letters = [];
        this.clouds = [];
        this.stars = [];

        this.textures.clear();

        this.selectedLetter = null;

    }

}
