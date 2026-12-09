
import * as THREE from "three";

/* =========================================
   BEATGLOW 4.1
   INTERACTIVE NUMBER WORLD
   ========================================= */

export default class NumberMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.numbers = [];
        this.textures = new Set();

        this.selectedNumber = null;
        this.selectionTime = 0;
        this.intensity = 0;

        this.words = [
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

        this.colours = [
            "#FF758F",
            "#FFD166",
            "#65D6AD",
            "#75B9FF",
            "#B99AFF",
            "#FFAA70"
        ];

        this.setupScene();
        this.createLights();
        this.createGround();
        this.createNumbers();

    }

    /* =====================================
       SCENE SETUP
       ===================================== */

    setupScene() {

        this.scene.background =
            new THREE.Color("#91C9F7");

        this.scene.fog = new THREE.Fog(
            "#91C9F7",
            40,
            100
        );

        this.camera.position.set(0, 4, 23);

        this.camera.lookAt(0, 3, 0);

    }

    /* =====================================
       LIGHTING
       ===================================== */

    createLights() {

        const ambient = new THREE.AmbientLight(
            0xffffff,
            1.6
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

    }

    /* =====================================
       CREATE GROUND
       ===================================== */

    createGround() {

        const ground = new THREE.Mesh(

            new THREE.PlaneGeometry(150, 150),

            new THREE.MeshStandardMaterial({

                color: "#9BD6A3",

                roughness: 0.9

            })

        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -1;

        this.world.add(ground);

        const platform = new THREE.Mesh(

            new THREE.BoxGeometry(20, 0.5, 5),

            new THREE.MeshStandardMaterial({

                color: "#FFE3A0",

                roughness: 0.6

            })

        );

        platform.position.set(0, -0.7, 0);

        this.world.add(platform);

    }

    /* =====================================
       DRAW COUNTING STARS
       ===================================== */

    drawStar(ctx, x, y, radius) {

        ctx.beginPath();

        for (let i = 0; i < 10; i++) {

            const angle =
                i * Math.PI / 5 - Math.PI / 2;

            const r =
                i % 2 === 0
                    ? radius
                    : radius * 0.45;

            const px = x + Math.cos(angle) * r;

            const py = y + Math.sin(angle) * r;

            if (i === 0) {

                ctx.moveTo(px, py);

            } else {

                ctx.lineTo(px, py);

            }

        }

        ctx.closePath();

        ctx.fillStyle = "#FFCB35";

        ctx.fill();

        ctx.strokeStyle = "#B87916";

        ctx.lineWidth = 3;

        ctx.stroke();

    }

    /* =====================================
       CREATE NUMBER TEXTURE
       ===================================== */

    createNumberTexture(number, colour) {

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

        ctx.strokeStyle = colour;

        ctx.lineWidth = 20;

        ctx.strokeRect(12, 12, 488, 488);

        ctx.textAlign = "center";

        ctx.textBaseline = "middle";

        /* Large number */

        ctx.fillStyle = "#142653";

        ctx.font = "bold 190px Arial";

        ctx.fillText(
            String(number),
            256,
            125
        );

        /* Number name */

        ctx.font = "bold 48px Arial";

        ctx.fillText(
            this.words[number],
            256,
            255
        );

        /* Counting stars */

        if (number === 0) {

            ctx.font = "bold 36px Arial";

            ctx.fillText(
                "No stars",
                256,
                370
            );

        } else {

            const columns = 5;

            for (let i = 0; i < number; i++) {

                const row = Math.floor(i / columns);

                const column = i % columns;

                const count = Math.min(
                    columns,
                    number - row * columns
                );

                const x =
                    256 +
                    (column - (count - 1) / 2) * 85;

                const y = 340 + row * 85;

                this.drawStar(ctx, x, y, 32);

            }

        }

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        this.textures.add(texture);

        return texture;

    }

    /* =====================================
       CREATE INDIVIDUAL NUMBER BLOCK
       ===================================== */

    createNumber(number) {

        const colour =
            this.colours[number % this.colours.length];

        const group = new THREE.Group();

        const texture = this.createNumberTexture(
            number,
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

        const block = new THREE.Mesh(

            new THREE.BoxGeometry(
                2.4,
                2.4,
                0.7
            ),

            materials

        );

        group.add(block);

        /* Dancing arms */

        const armGeometry =
            new THREE.CapsuleGeometry(
                0.12,
                0.6,
                4,
                8
            );

        const leftArm = new THREE.Mesh(
            armGeometry,
            bodyMaterial
        );

        leftArm.position.set(-1.35, 0, 0);

        leftArm.rotation.z = -0.5;

        group.add(leftArm);

        const rightArm = new THREE.Mesh(
            armGeometry,
            bodyMaterial
        );

        rightArm.position.set(1.35, 0, 0);

        rightArm.rotation.z = 0.5;

        group.add(rightArm);

        /* Dancing legs */

        const legGeometry =
            new THREE.CapsuleGeometry(
                0.12,
                0.4,
                4,
                8
            );

        const leftLeg = new THREE.Mesh(
            legGeometry,
            bodyMaterial
        );

        leftLeg.position.set(-0.5, -1.4, 0);

        group.add(leftLeg);

        const rightLeg = new THREE.Mesh(
            legGeometry,
            bodyMaterial
        );

        rightLeg.position.set(0.5, -1.4, 0);

        group.add(rightLeg);

        /* Interactive learning information */

        const description = number === 0

            ? "Zero means there are no stars."

            : `${this.words[number]}. Count ${number} ${
                number === 1 ? "star" : "stars"
            }.`;

        group.userData.learning = {

            name: this.words[number],

            symbol: String(number),

            description: description

        };

        group.userData.number = number;

        /* Arrange numbers in two rows */

        const row = Math.floor(number / 6);

        const column = number % 6;

        const count = Math.min(
            6,
            11 - row * 6
        );

        const x =
            (column - (count - 1) / 2) * 3.2;

        const y = row * 3.5 + 1.2;

        group.position.set(x, y, 0);

        group.userData.baseX = x;

        group.userData.baseY = y;

        group.userData.leftArm = leftArm;

        group.userData.rightArm = rightArm;

        group.userData.leftLeg = leftLeg;

        group.userData.rightLeg = rightLeg;

        this.numbers.push(group);

        this.world.add(group);

    }

    /* =====================================
       CREATE NUMBERS 0 TO 10
       ===================================== */

    createNumbers() {

        for (let number = 0; number <= 10; number++) {

            this.createNumber(number);

        }

    }

    /* =====================================
       INTERACTIVE NUMBER SELECTION
       ===================================== */

    onSelect(object, item) {

        this.selectedNumber = object;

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

        this.numbers.forEach((number, index) => {

            const phase = time * 3 + index * 0.65;

            /* Gentle bouncing */

            number.position.y =

                number.userData.baseY +

                Math.sin(phase) *

                strength *

                0.35;

            /* Dancing rotation */

            number.rotation.z =

                Math.sin(phase) *

                strength *

                0.12;

            number.rotation.y =

                Math.sin(phase * 0.6) *

                strength *

                0.15;

            /* Arm animation */

            const armMovement =

                Math.sin(phase * 1.4) *

                strength *

                0.7;

            number.userData.leftArm.rotation.z =

                -0.5 + armMovement;

            number.userData.rightArm.rotation.z =

                0.5 - armMovement;

            /* Leg animation */

            number.userData.leftLeg.rotation.x =

                Math.sin(phase) *

                strength *

                0.4;

            number.userData.rightLeg.rotation.x =

                -Math.sin(phase) *

                strength *

                0.4;

            /* Beat reactive scaling */

            let targetScale =

                1 + beat * strength * 0.08;

            /* Highlight selected number */

            if (

                number === this.selectedNumber &&

                this.selectionTime > 0

            ) {

                targetScale +=

                    reducedMotion ? 0.04 : 0.12;

            }

            const scale = THREE.MathUtils.lerp(

                number.scale.x,

                targetScale,

                1 - Math.exp(-6 * realDelta)

            );

            number.scale.setScalar(scale);

        });

        /* Responsive camera */

        const verticalFov = THREE.MathUtils.degToRad(
            this.camera.fov
        );

        const horizontalFov = 2 * Math.atan(

            Math.tan(verticalFov / 2) *

            this.camera.aspect

        );

        const distance = Math.max(

            23,

            10.5 / Math.tan(horizontalFov / 2)

        );

        this.camera.position.z = distance;

        this.camera.lookAt(0, 3, 0);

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

        this.numbers = [];

        this.textures.clear();

        this.selectedNumber = null;

    }

}
