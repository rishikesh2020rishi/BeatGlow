
import * as THREE from "three";

export default class AnimalMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.animals = [];
        this.butterflies = [];
        this.trees = [];

        this.scene.background =
            new THREE.Color(0xc5ebf5);

        this.scene.fog =
            new THREE.Fog(0xc5ebf5, 25, 70);

        this.camera.position.set(0, 5, 19);

        this.camera.lookAt(0, 2.5, 0);

        this.createLights();
        this.createGround();
        this.createEnvironment();
        this.createAnimals();
        this.createButterflies();

    }


    // ======================================
    // MATERIAL
    // ======================================

    material(color) {

        return new THREE.MeshStandardMaterial({

            color,

            roughness: 0.65,

            metalness: 0.02

        });

    }


    // ======================================
    // CREATE SPHERE
    // ======================================

    sphere(
        parent, color, x, y, z,
        sx = 1, sy = 1, sz = 1
    ) {

        const mesh = new THREE.Mesh(

            new THREE.SphereGeometry(
                1, 32, 24
            ),

            this.material(color)

        );

        mesh.position.set(x, y, z);

        mesh.scale.set(sx, sy, sz);

        parent.add(mesh);

        return mesh;

    }


    // ======================================
    // CREATE TUBE
    // ======================================

    tube(parent, points, radius, color) {

        const curve =
            new THREE.CatmullRomCurve3(

                points.map(point =>

                    new THREE.Vector3(...point)

                )

            );

        const mesh = new THREE.Mesh(

            new THREE.TubeGeometry(

                curve, 32, radius, 12, false

            ),

            this.material(color)

        );

        parent.add(mesh);

        return mesh;

    }


    // ======================================
    // LIGHTING
    // ======================================

    createLights() {

        const ambient =
            new THREE.HemisphereLight(

                0xfff7df,
                0x7fa66c,
                2.2

            );

        this.world.add(ambient);

        const sun =
            new THREE.DirectionalLight(

                0xffefd0, 3

            );

        sun.position.set(5, 12, 8);

        this.world.add(sun);

        const fill =
            new THREE.DirectionalLight(

                0xc6ddff, 1.5

            );

        fill.position.set(-8, 6, 5);

        this.world.add(fill);

    }


    // ======================================
    // JUNGLE GROUND
    // ======================================

    createGround() {

        const ground = new THREE.Mesh(

            new THREE.PlaneGeometry(150, 150),

            this.material(0x83c96c)

        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -0.3;

        this.world.add(ground);

        const stage = new THREE.Mesh(

            new THREE.CylinderGeometry(

                8.5, 8.8, 0.4, 96

            ),

            this.material(0xe7c99b)

        );

        stage.position.y = -0.1;

        this.world.add(stage);

        const border = new THREE.Mesh(

            new THREE.TorusGeometry(

                8.4, 0.09, 12, 100

            ),

            this.material(0xf5e2b8)

        );

        border.rotation.x = Math.PI / 2;

        border.position.y = 0.12;

        this.world.add(border);

    }


    // ======================================
    // ANIMAL EYES
    // ======================================

    createEyes(head, z = 0.85) {

        for (const side of [-1, 1]) {

            this.sphere(

                head, 0xffffff,

                side * 0.33, 0.22, z,

                0.20, 0.25, 0.13

            );

            this.sphere(

                head, 0x25232b,

                side * 0.33, 0.21, z + 0.12,

                0.10, 0.14, 0.06

            );

            this.sphere(

                head, 0xffffff,

                side * 0.33 - 0.03,

                0.27, z + 0.17,

                0.035, 0.045, 0.025

            );

        }

    }


    // ======================================
    // SMILING FACE
    // ======================================

    createSmile(head, z, y = -0.35) {

        const points = [];

        for (let i = 0; i <= 20; i++) {

            points.push([

                -0.24 + i / 20 * 0.48,

                y - Math.sin(
                    i / 20 * Math.PI
                ) * 0.12,

                z

            ]);

        }

        this.tube(

            head, points, 0.025, 0x493238

        );

    }


    // ======================================
    // CREATE ANIMAL BODY AND LIMBS
    // ======================================

    createBody(group, color, bellyColor) {

        this.sphere(

            group, color,

            0, 1.1, 0,

            0.78, 0.95, 0.65

        );

        this.sphere(

            group, bellyColor,

            0, 1.05, 0.48,

            0.52, 0.65, 0.25

        );

        const arms = [];
        const legs = [];

        for (const side of [-1, 1]) {

            const arm = new THREE.Group();

            arm.position.set(

                side * 0.72, 1.65, 0

            );

            this.sphere(

                arm, color,

                0, -0.35, 0,

                0.20, 0.48, 0.22

            );

            this.sphere(

                arm, bellyColor,

                0, -0.73, 0,

                0.22, 0.20, 0.24

            );

            group.add(arm);

            arms.push(arm);


            const leg = new THREE.Group();

            leg.position.set(

                side * 0.35, 0.55, 0

            );

            this.sphere(

                leg, color,

                0, -0.20, 0,

                0.25, 0.35, 0.25

            );

            this.sphere(

                leg, color,

                0, -0.43, 0.15,

                0.30, 0.18, 0.38

            );

            group.add(leg);

            legs.push(leg);

        }

        return { arms, legs };

    }


    // ======================================
    // ELEPHANT
    // ======================================

    createElephant(group) {

        const color = 0x9daecb;

        const limbs = this.createBody(

            group, color, 0xcbd6e7

        );

        const head = new THREE.Group();

        head.position.y = 2.65;

        group.add(head);

        this.sphere(

            head, color,

            0, 0, 0,

            1, 0.90, 0.85

        );

        const ears = [];

        for (const side of [-1, 1]) {

            const ear = new THREE.Group();

            ear.position.set(

                side * 0.80, 0.05, -0.05

            );

            this.sphere(

                ear, color,

                side * 0.28, 0, 0,

                0.60, 0.78, 0.19

            );

            this.sphere(

                ear, 0xe5b6cf,

                side * 0.28, 0, 0.15,

                0.43, 0.60, 0.07

            );

            head.add(ear);

            ears.push(ear);

        }

        this.createEyes(head, 0.78);

        const trunk = new THREE.Group();

        trunk.position.set(0, -0.15, 0.73);

        this.tube(

            trunk,

            [

                [0, 0, 0],

                [0, -0.40, 0.20],

                [0, -0.80, 0.38],

                [0, -0.85, 0.75],

                [0, -0.60, 0.92]

            ],

            0.19,

            color

        );

        this.sphere(

            trunk, color,

            0, -0.60, 0.92,

            0.19, 0.19, 0.19

        );

        head.add(trunk);

        return {

            ...limbs,

            head,

            ears,

            trunk

        };

    }


    // ======================================
    // LION
    // ======================================

    createLion(group) {

        const color = 0xe9ae4f;

        const limbs = this.createBody(

            group, color, 0xffdda0

        );

        const head = new THREE.Group();

        head.position.y = 2.65;

        group.add(head);

        // Lion mane

        for (let i = 0; i < 18; i++) {

            const angle =
                i / 18 * Math.PI * 2;

            this.sphere(

                head, 0xc77936,

                Math.cos(angle) * 0.83,

                Math.sin(angle) * 0.83,

                -0.15,

                0.39, 0.39, 0.38

            );

        }

        this.sphere(

            head, color,

            0, 0, 0,

            0.88, 0.86, 0.78

        );

        for (const side of [-1, 1]) {

            this.sphere(

                head, color,

                side * 0.72, 0.72, 0,

                0.28, 0.28, 0.19

            );

            this.sphere(

                head, 0xffc5a0,

                side * 0.72, 0.72, 0.15,

                0.16, 0.17, 0.06

            );

            this.sphere(

                head, 0xffe1af,

                side * 0.23, -0.30, 0.72,

                0.32, 0.26, 0.22

            );

        }

        this.createEyes(head, 0.70);

        this.sphere(

            head, 0x774631,

            0, -0.13, 0.94,

            0.17, 0.12, 0.10

        );

        this.createSmile(head, 0.92, -0.40);

        const tail = new THREE.Group();

        tail.position.set(0, 0.9, -0.55);

        this.tube(

            tail,

            [

                [0, 0, 0],

                [0.30, 0, -0.45],

                [0.65, 0.40, -0.65],

                [0.85, 0.75, -0.60]

            ],

            0.09,

            color

        );

        this.sphere(

            tail, 0xc77936,

            0.85, 0.75, -0.60,

            0.20, 0.26, 0.20

        );

        group.add(tail);

        return { ...limbs, head, tail };

    }


    // ======================================
    // MONKEY
    // ======================================

    createMonkey(group) {

        const color = 0x9b6948;

        const limbs = this.createBody(

            group, color, 0xf2c99d

        );

        const head = new THREE.Group();

        head.position.y = 2.65;

        group.add(head);

        this.sphere(

            head, color,

            0, 0, 0,

            0.90, 0.85, 0.78

        );

        this.sphere(

            head, 0xf2c99d,

            0, -0.05, 0.60,

            0.68, 0.65, 0.28

        );

        for (const side of [-1, 1]) {

            this.sphere(

                head, color,

                side * 0.90, 0, 0,

                0.32, 0.38, 0.20

            );

            this.sphere(

                head, 0xe6b68e,

                side * 0.90, 0, 0.17,

                0.21, 0.25, 0.08

            );

        }

        this.createEyes(head, 0.83);

        this.sphere(

            head, 0x754a36,

            0, -0.13, 0.91,

            0.13, 0.09, 0.08

        );

        this.createSmile(head, 0.86, -0.35);

        const tail = new THREE.Group();

        tail.position.set(0, 0.8, -0.55);

        this.tube(

            tail,

            [

                [0, 0, 0],

                [0.60, 0.10, -0.35],

                [0.95, 0.65, -0.50],

                [0.70, 1.20, -0.45],

                [0.30, 1.10, -0.35]

            ],

            0.10,

            color

        );

        group.add(tail);

        return { ...limbs, head, tail };

    }


    // ======================================
    // PANDA
    // ======================================

    createPanda(group) {

        const limbs = this.createBody(

            group, 0x303038, 0xffffff

        );

        const head = new THREE.Group();

        head.position.y = 2.65;

        group.add(head);

        this.sphere(

            head, 0xffffff,

            0, 0, 0,

            0.95, 0.88, 0.80

        );

        for (const side of [-1, 1]) {

            this.sphere(

                head, 0x303038,

                side * 0.72, 0.73, 0,

                0.34, 0.34, 0.23

            );

            const patch = this.sphere(

                head, 0x303038,

                side * 0.35, 0.13, 0.71,

                0.30, 0.36, 0.12

            );

            patch.rotation.z =
                side * 0.25;

        }

        this.createEyes(head, 0.82);

        this.sphere(

            head, 0x303038,

            0, -0.17, 0.82,

            0.17, 0.12, 0.10

        );

        this.createSmile(head, 0.79, -0.38);

        return { ...limbs, head };

    }


    // ======================================
    // RABBIT
    // ======================================

    createRabbit(group) {

        const color = 0xece5e2;

        const limbs = this.createBody(

            group, color, 0xffffff

        );

        const head = new THREE.Group();

        head.position.y = 2.55;

        group.add(head);

        this.sphere(

            head, color,

            0, 0, 0,

            0.82, 0.80, 0.72

        );

        const ears = [];

        for (const side of [-1, 1]) {

            const ear = new THREE.Group();

            ear.position.set(

                side * 0.37, 0.65, 0

            );

            this.sphere(

                ear, color,

                0, 0.62, 0,

                0.23, 0.75, 0.18

            );

            this.sphere(

                ear, 0xf3a8bd,

                0, 0.62, 0.15,

                0.13, 0.57, 0.06

            );

            head.add(ear);

            ears.push(ear);

        }

        this.createEyes(head, 0.65);

        this.sphere(

            head, 0xf09ab3,

            0, -0.14, 0.75,

            0.12, 0.09, 0.08

        );

        this.createSmile(head, 0.72, -0.30);

        // Rabbit teeth

        for (const side of [-1, 1]) {

            const tooth = new THREE.Mesh(

                new THREE.BoxGeometry(

                    0.09, 0.13, 0.06

                ),

                this.material(0xffffff)

            );

            tooth.position.set(

                side * 0.05, -0.39, 0.76

            );

            head.add(tooth);

        }

        this.sphere(

            group, 0xffffff,

            0, 0.65, -0.65,

            0.27, 0.27, 0.27

        );

        return { ...limbs, head, ears };

    }


    // ======================================
    // ADD FIVE ANIMALS
    // ======================================

    createAnimals() {

        const characters = [

            {
                type: "elephant",
                create: this.createElephant,
                x: -5.8,
                z: -0.5
            },

            {
                type: "lion",
                create: this.createLion,
                x: -2.9,
                z: 0.2
            },

            {
                type: "monkey",
                create: this.createMonkey,
                x: 0,
                z: 0.7
            },

            {
                type: "panda",
                create: this.createPanda,
                x: 2.9,
                z: 0.2
            },

            {
                type: "rabbit",
                create: this.createRabbit,
                x: 5.8,
                z: -0.5
            }

        ];

        characters.forEach((character, i) => {

            const group = new THREE.Group();

            const parts =
                character.create.call(this, group);

            group.position.set(

                character.x,

                0.15,

                character.z

            );

            this.world.add(group);

            this.animals.push({

                group,

                ...parts,

                type: character.type,

                baseY: 0.15,

                phase: i * 0.8

            });

        });

    }


    // ======================================
    // JUNGLE ENVIRONMENT
    // ======================================

    createEnvironment() {

        // Jungle trees

        for (let i = 0; i < 16; i++) {

            const tree = new THREE.Group();

            const trunk = new THREE.Mesh(

                new THREE.CylinderGeometry(

                    0.20, 0.38, 4, 16

                ),

                this.material(0x91613e)

            );

            trunk.position.y = 2;

            tree.add(trunk);

            const leaves = new THREE.Group();

            leaves.position.y = 4;

            tree.add(leaves);

            this.sphere(

                leaves, 0x4d9c52,

                0, 0, 0,

                1.65, 1.45, 1.55

            );

            this.sphere(

                leaves, 0x77bd5a,

                0.9, 0.35, 0,

                1.15, 1.20, 1.10

            );

            this.sphere(

                leaves, 0x9ed477,

                -0.7, 0.8, 0,

                1.05, 1.10, 1

            );

            const angle =
                Math.PI + i / 15 * Math.PI;

            tree.position.set(

                Math.cos(angle) * 14,

                -0.3,

                Math.sin(angle) * 14

            );

            tree.scale.setScalar(

                0.85 + Math.random() * 0.5

            );

            this.world.add(tree);

            this.trees.push({

                leaves,

                phase: Math.random() * 6.28

            });

        }


        // Jungle bushes

        for (let i = 0; i < 30; i++) {

            const angle =
                i / 30 * Math.PI * 2;

            const radius =
                10 + Math.random() * 2;

            this.sphere(

                this.world,

                i % 2 ? 0x67b85a : 0x94ce72,

                Math.cos(angle) * radius,

                0.25,

                Math.sin(angle) * radius,

                0.65, 0.55, 0.65

            );

        }


        // Colourful flowers

        const colors = [

            0xffa3bf,

            0xffdf76,

            0xb8a5ed,

            0xffffff

        ];

        for (let i = 0; i < 32; i++) {

            const flower = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                const angle =
                    j / 5 * Math.PI * 2;

                this.sphere(

                    flower,

                    colors[i % colors.length],

                    Math.cos(angle) * 0.18,

                    Math.sin(angle) * 0.18,

                    0,

                    0.13, 0.13, 0.07

                );

            }

            this.sphere(

                flower, 0xffd64c,

                0, 0, 0.08,

                0.11, 0.11, 0.07

            );

            const angle =
                i / 32 * Math.PI * 2;

            flower.position.set(

                Math.cos(angle) * 9,

                0.30,

                Math.sin(angle) * 9

            );

            this.world.add(flower);

        }


        // Soft clouds

        for (let i = 0; i < 6; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                this.sphere(

                    cloud, 0xffffff,

                    j * 0.65,

                    Math.sin(j) * 0.25,

                    0,

                    0.8, 0.5, 0.55

                );

            }

            cloud.position.set(

                -18 + i * 7,

                9 + Math.sin(i) * 1.5,

                -20

            );

            this.world.add(cloud);

        }

    }


    // ======================================
    // BUTTERFLIES
    // ======================================

    createButterflies() {

        const colors = [

            0xffa5bf,

            0xb5a0ff,

            0xffd47c,

            0x91d7ed

        ];

        const count = Math.min(

            24,

            Math.max(

                6,

                Math.floor(
                    this.quality.particles / 500
                )

            )

        );

        for (let i = 0; i < count; i++) {

            const group = new THREE.Group();

            const wings = [];

            this.sphere(

                group, 0x654d65,

                0, 0, 0,

                0.04, 0.18, 0.04

            );

            for (const side of [-1, 1]) {

                const wing = new THREE.Group();

                this.sphere(

                    wing,

                    colors[i % colors.length],

                    side * 0.13,

                    0.08,

                    0,

                    0.16, 0.20, 0.025

                );

                this.sphere(

                    wing,

                    colors[i % colors.length],

                    side * 0.10,

                    -0.10,

                    0,

                    0.12, 0.13, 0.025

                );

                group.add(wing);

                wings.push(wing);

            }

            const x =
                (Math.random() - 0.5) * 16;

            const y =
                2 + Math.random() * 5;

            const z =
                -4 + Math.random() * 5;

            group.position.set(x, y, z);

            this.world.add(group);

            this.butterflies.push({

                group,

                wings,

                x, y, z,

                phase: Math.random() * 6.28

            });

        }

    }


    // ======================================
    // LIVE MUSIC-REACTIVE DANCING
    // ======================================

    update(dt, time, audio) {

        const intensity = THREE.MathUtils.clamp(

            audio.visualIntensity || 0,

            0, 1

        );

        const beat = THREE.MathUtils.clamp(

            audio.visualBeat || 0,

            0, 1

        );

        const bass = THREE.MathUtils.clamp(

            audio.bass || 0,

            0, 1

        );

        const treble = THREE.MathUtils.clamp(

            audio.treble || 0,

            0, 1

        );

        const active = Boolean(audio.active);

        const limit =

            audio.reducedMotion ? 0.15 : 1;

        const smooth =

            1 - Math.exp(

                -(audio.deltaTime || 0.016) * 8

            );

        const strength = active

            ? intensity * limit

            : 0;


        // ==================================
        // ANIMAL DANCE ANIMATION
        // ==================================

        this.animals.forEach(animal => {

            const phase =
                time * 3 + animal.phase;

            const jumpMultiplier =

                animal.type === "rabbit"

                    ? 0.65

                    : animal.type === "monkey"

                        ? 0.50

                        : 0.30;

            const jump = active

                ? (

                    Math.max(0, Math.sin(phase)) *

                    intensity * jumpMultiplier +

                    beat * 0.30

                ) * limit

                : 0;

            animal.group.position.y += (

                animal.baseY + jump -

                animal.group.position.y

            ) * smooth;


            // Body sway

            animal.group.rotation.z += (

                Math.sin(phase) *

                strength * 0.18 -

                animal.group.rotation.z

            ) * smooth;


            // Head dancing

            animal.head.rotation.y += (

                Math.sin(phase * 0.7) *

                strength * 0.30 -

                animal.head.rotation.y

            ) * smooth;

            animal.head.rotation.z += (

                Math.cos(phase) *

                strength * 0.15 -

                animal.head.rotation.z

            ) * smooth;


            // Arm movements

            animal.arms.forEach((arm, i) => {

                const side = i === 0 ? -1 : 1;

                const target = side * (

                    0.20 +

                    (

                        Math.sin(phase + i) *

                        0.5 + 0.5

                    ) * strength * 1.1

                );

                arm.rotation.z += (

                    target - arm.rotation.z

                ) * smooth;

            });


            // Leg movements

            animal.legs.forEach((leg, i) => {

                const target =

                    Math.sin(

                        phase + i * Math.PI

                    ) * strength * 0.30;

                leg.rotation.x += (

                    target - leg.rotation.x

                ) * smooth;

            });


            // Elephant trunk movement

            if (animal.trunk) {

                animal.trunk.rotation.z += (

                    Math.sin(phase) *

                    strength * 0.40 -

                    animal.trunk.rotation.z

                ) * smooth;

                animal.trunk.rotation.x += (

                    bass * strength * 0.25 -

                    animal.trunk.rotation.x

                ) * smooth;

            }


            // Elephant and rabbit ears

            animal.ears?.forEach((ear, i) => {

                const side = i === 0 ? -1 : 1;

                ear.rotation.z += (

                    side *

                    Math.sin(phase * 1.3) *

                    strength * 0.25 -

                    ear.rotation.z

                ) * smooth;

            });


            // Lion and monkey tails

            if (animal.tail) {

                animal.tail.rotation.y += (

                    Math.sin(phase * 1.5) *

                    strength * 0.45 -

                    animal.tail.rotation.y

                ) * smooth;

            }

        });


        // ==================================
        // BUTTERFLY ANIMATION
        // ==================================

        this.butterflies.forEach(butterfly => {

            const phase =
                time + butterfly.phase;

            const flap =

                Math.sin(phase * 5) *

                strength * 0.65;

            butterfly.wings[0].rotation.y = flap;

            butterfly.wings[1].rotation.y = -flap;

            butterfly.group.position.x =

                butterfly.x +

                Math.sin(phase * 0.6) *

                strength * 1.2;

            butterfly.group.position.y =

                butterfly.y +

                Math.cos(phase * 0.8) *

                strength * 0.65;

            butterfly.group.position.z =

                butterfly.z +

                Math.sin(phase * 0.4) *

                strength * 0.6;

            butterfly.group.scale.setScalar(

                1 + treble * strength * 0.15

            );

        });


        // ==================================
        // MUSIC-REACTIVE TREES
        // ==================================

        this.trees.forEach(tree => {

            tree.leaves.rotation.z =

                Math.sin(time * 0.5 + tree.phase) *

                strength * 0.05;

        });


        // ==================================
        // CINEMATIC CAMERA
        // ==================================

        const cameraX =

            Math.sin(time * 0.10) *

            strength * 0.65;

        this.camera.position.x += (

            cameraX - this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 2.5, 0);

    }


    // ======================================
    // CLEAN UP GRAPHICS
    // ======================================

    dispose() {

        const geometries = new Set();

        const materials = new Set();

        this.world.traverse(object => {

            if (object.geometry) {

                geometries.add(object.geometry);

            }

            if (object.material) {

                const list =

                    Array.isArray(object.material)

                        ? object.material

                        : [object.material];

                list.forEach(material => {

                    materials.add(material);

                });

            }

        });

        geometries.forEach(geometry => {

            geometry.dispose();

        });

        materials.forEach(material => {

            material.dispose();

        });

        this.scene.remove(this.world);

        this.animals = [];

        this.butterflies = [];

        this.trees = [];

    }

}
