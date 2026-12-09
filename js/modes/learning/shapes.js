
import * as THREE from "three";

/* =====================================
   BEATGLOW 4.1
   INTERACTIVE SHAPE WORLD
   ===================================== */

export default class ShapeMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.objects = [];
        this.textures = new Set();

        this.intensity = 0;
        this.selectedObject = null;
        this.selectionTime = 0;

        this.shapes = [

            {
                name: "Circle",
                symbol: "●",
                colour: "#FF758F",
                description: "A circle is round and has no corners."
            },

            {
                name: "Square",
                symbol: "■",
                colour: "#75B9FF",
                description: "A square has four equal sides and four right angles."
            },

            {
                name: "Triangle",
                symbol: "▲",
                colour: "#FFD166",
                description: "A triangle has three sides and three corners."
            },

            {
                name: "Rectangle",
                symbol: "▬",
                colour: "#65D6AD",
                description: "A rectangle has four sides and four right angles."
            },

            {
                name: "Diamond",
                symbol: "◆",
                colour: "#B99AFF",
                description: "This diamond is a rhombus with four equal sides."
            },

            {
                name: "Star",
                symbol: "★",
                colour: "#FFAA70",
                description: "This star has five points."
            }

        ];

        this.setupScene();
        this.createLights();
        this.createGround();
        this.createClouds();
        this.createShapes();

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
            120
        );

        this.camera.position.set(0, 5, 22);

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
            0x91c89b,
            1.2
        );

        this.world.add(hemisphere);

        const sunlight = new THREE.DirectionalLight(
            0xfff4dd,
            2
        );

        sunlight.position.set(5, 12, 8);

        this.world.add(sunlight);

    }

    /* =====================================
       GROUND AND PLATFORM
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

            new THREE.BoxGeometry(20, 0.5, 6),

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

                10 + Math.sin(i) * 2,

                -12

            );

            this.world.add(cloud);

        }

    }

    /* =====================================
       CREATE SHAPE GEOMETRY
       ===================================== */

    createGeometry(name) {

        const shape = new THREE.Shape();

        switch (name) {

            case "Circle":

                shape.absarc(
                    0, 0, 1.25,
                    0, Math.PI * 2,
                    false
                );

                break;

            case "Square":

                shape.moveTo(-1.15, -1.15);
                shape.lineTo(1.15, -1.15);
                shape.lineTo(1.15, 1.15);
                shape.lineTo(-1.15, 1.15);
                shape.closePath();

                break;

            case "Triangle":

                shape.moveTo(0, 1.4);
                shape.lineTo(-1.3, -0.9);
                shape.lineTo(1.3, -0.9);
                shape.closePath();

                break;

            case "Rectangle":

                shape.moveTo(-1.5, -0.85);
                shape.lineTo(1.5, -0.85);
                shape.lineTo(1.5, 0.85);
                shape.lineTo(-1.5, 0.85);
                shape.closePath();

                break;

            case "Diamond":

                shape.moveTo(0, 1.4);
                shape.lineTo(1.05, 0);
                shape.lineTo(0, -1.4);
                shape.lineTo(-1.05, 0);
                shape.closePath();

                break;

            case "Star":

                for (let i = 0; i < 10; i++) {

                    const angle =
                        i * Math.PI / 5 + Math.PI / 2;

                    const radius =
                        i % 2 === 0 ? 1.45 : 0.65;

                    const x = Math.cos(angle) * radius;
                    const y = Math.sin(angle) * radius;

                    if (i === 0) {

                        shape.moveTo(x, y);

                    } else {

                        shape.lineTo(x, y);

                    }

                }

                shape.closePath();

                break;

        }

        const geometry = new THREE.ExtrudeGeometry(

            shape,

            {

                depth: 0.45,

                bevelEnabled: true,

                bevelThickness: 0.06,

                bevelSize: 0.06,

                bevelSegments: 3,

                curveSegments: 48

            }

        );

        geometry.center();

        return geometry;

    }

    /* =====================================
       CREATE EDUCATIONAL LABEL
       ===================================== */

    createLabelTexture(item) {

        const canvas = document.createElement("canvas");

        canvas.width = 512;
        canvas.height = 256;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#FFFFFF";

        ctx.fillRect(0, 0, 512, 256);

        ctx.fillStyle = item.colour;

        ctx.fillRect(0, 0, 512, 20);

        ctx.fillRect(0, 236, 512, 20);

        ctx.textAlign = "center";

        ctx.textBaseline = "middle";

        ctx.fillStyle = "#142653";

        ctx.font = "bold 72px Arial";

        ctx.fillText(
            item.name,
            256,
            95,
            470
        );

        ctx.font = "bold 36px Arial";

        const subtitles = {

            Circle: "No corners",

            Square: "4 equal sides",

            Triangle: "3 sides",

            Rectangle: "4 right angles",

            Diamond: "4 equal sides",

            Star: "5 points"

        };

        ctx.fillText(

            subtitles[item.name],

            256,

            180,

            470

        );

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        this.textures.add(texture);

        return texture;

    }

    /* =====================================
       CREATE SHAPE CHARACTER
       ===================================== */

    createShape(item, index) {

        const group = new THREE.Group();

        const bodyMaterial =
            new THREE.MeshStandardMaterial({

                color: item.colour,

                roughness: 0.55,

                metalness: 0.02

            });

        const body = new THREE.Mesh(

            this.createGeometry(item.name),

            bodyMaterial

        );

        group.add(body);

        /* Friendly eyes */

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
                0.15,
                16,
                12
            );

        const pupilGeometry =
            new THREE.SphereGeometry(
                0.065,
                12,
                8
            );

        for (const side of [-1, 1]) {

            const eye = new THREE.Mesh(
                eyeGeometry,
                eyeMaterial
            );

            eye.position.set(
                side * 0.24,
                0.15,
                0.32
            );

            group.add(eye);

            const pupil = new THREE.Mesh(
                pupilGeometry,
                pupilMaterial
            );

            pupil.position.set(
                side * 0.24,
                0.15,
                0.46
            );

            group.add(pupil);

        }

        /* Smiling mouth */

        const smileCurve =
            new THREE.QuadraticBezierCurve3(

                new THREE.Vector3(-0.25, -0.15, 0.34),

                new THREE.Vector3(0, -0.4, 0.36),

                new THREE.Vector3(0.25, -0.15, 0.34)

            );

        const smile = new THREE.Mesh(

            new THREE.TubeGeometry(
                smileCurve,
                20,
                0.035,
                8,
                false
            ),

            pupilMaterial

        );

        group.add(smile);

        /* Dancing arms */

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

        leftArm.position.set(-1.25, 0, 0);

        leftArm.rotation.z = -0.8;

        group.add(leftArm);

        const rightArm = new THREE.Mesh(
            armGeometry,
            bodyMaterial
        );

        rightArm.position.set(1.25, 0, 0);

        rightArm.rotation.z = 0.8;

        group.add(rightArm);

        /* Educational name card */

        const label = new THREE.Mesh(

            new THREE.PlaneGeometry(3, 1.5),

            new THREE.MeshBasicMaterial({

                map: this.createLabelTexture(item),

                side: THREE.DoubleSide

            })

        );

        label.position.set(0, -2.05, 0.5);

        group.add(label);

        /* Interactive learning information */

        group.userData.learning = {

            name: item.name,

            symbol: item.symbol,

            description: item.description

        };

        /* Arrange shapes in two rows */

        const row = Math.floor(index / 3);

        const column = index % 3;

        const x = (column - 1) * 5.5;

        const y = 2.5 + (1 - row) * 5;

        group.position.set(x, y, 0);

        group.userData.baseY = y;

        group.userData.leftArm = leftArm;

        group.userData.rightArm = rightArm;

        this.objects.push(group);

        this.world.add(group);

    }

    /* =====================================
       CREATE ALL SIX SHAPES
       ===================================== */

    createShapes() {

        this.shapes.forEach((item, index) => {

            this.createShape(item, index);

        });

    }

    /* =====================================
       INTERACTIVE SHAPE SELECTION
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

        this.objects.forEach((object, index) => {

            const phase = time * 2.5 + index * 0.7;

            /* Gentle bouncing */

            object.position.y =

                object.userData.baseY +

                Math.sin(phase) *

                strength *

                0.25;

            /* Shape rotation */

            object.rotation.z =

                Math.sin(phase) *

                strength *

                0.1;

            object.rotation.y =

                Math.sin(phase * 0.6) *

                strength *

                0.12;

            /* Dancing arms */

            const armMovement =

                Math.sin(phase * 1.4) *

                strength *

                0.6;

            object.userData.leftArm.rotation.z =

                -0.8 + armMovement;

            object.userData.rightArm.rotation.z =

                0.8 - armMovement;

            /* Beat reactive scaling */

            let targetScale =

                1 + beat * strength * 0.06;

            /* Highlight selected shape */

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

        /* Responsive camera framing */

        const verticalFov = THREE.MathUtils.degToRad(
            this.camera.fov
        );

        const horizontalFov = 2 * Math.atan(

            Math.tan(verticalFov / 2) *

            this.camera.aspect

        );

        const distance = Math.max(

            22,

            8.5 / Math.tan(horizontalFov / 2)

        );

        this.camera.position.z = distance;

        this.camera.lookAt(0, 4, 0);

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

        this.textures.clear();

        this.selectedObject = null;

    }

}
