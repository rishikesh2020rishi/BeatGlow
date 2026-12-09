
import * as THREE from "three";

export default class OceanMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.creatures = [];
        this.bubbles = [];
        this.seaweed = [];
        this.lightRays = [];

        this.scene.background =
            new THREE.Color(0x167ba5);

        this.scene.fog =
            new THREE.FogExp2(0x167ba5, 0.035);

        this.camera.position.set(0, 4, 20);

        this.camera.lookAt(0, 3, 0);

        this.createLights();
        this.createOceanFloor();
        this.createEnvironment();
        this.createCreatures();
        this.createBubbles();
        this.createLightRays();

    }


    // ======================================
    // MATERIAL
    // ======================================

    material(color) {

        return new THREE.MeshStandardMaterial({

            color,

            roughness: 0.35,

            metalness: 0.05

        });

    }


    // ======================================
    // SPHERE CREATION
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
    // CURVED BODY PARTS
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
    // UNDERWATER LIGHTING
    // ======================================

    createLights() {

        const ambient =
            new THREE.HemisphereLight(

                0xc4f4ff,
                0x19577d,
                2.5

            );

        this.world.add(ambient);

        const sunlight =
            new THREE.DirectionalLight(

                0xc4faff, 3

            );

        sunlight.position.set(3, 15, 6);

        this.world.add(sunlight);

        const fill =
            new THREE.DirectionalLight(

                0x8daaff, 1.5

            );

        fill.position.set(-10, 4, 8);

        this.world.add(fill);

    }


    // ======================================
    // OCEAN FLOOR
    // ======================================

    createOceanFloor() {

        const geometry =
            new THREE.PlaneGeometry(

                120, 120, 80, 80

            );

        const positions =
            geometry.attributes.position;

        for (let i = 0; i < positions.count; i++) {

            const x = positions.getX(i);
            const y = positions.getY(i);

            positions.setZ(

                i,

                Math.sin(x * 0.3) *
                Math.cos(y * 0.25) * 0.25

            );

        }

        geometry.computeVertexNormals();

        const floor = new THREE.Mesh(

            geometry,

            this.material(0xe0cc9e)

        );

        floor.rotation.x = -Math.PI / 2;

        floor.position.y = -1.5;

        this.world.add(floor);

    }


    // ======================================
    // CUTE CHARACTER EYES
    // ======================================

    createEyes(group, z, y = 0.15) {

        for (const side of [-1, 1]) {

            this.sphere(

                group, 0xffffff,

                side * 0.32, y, z,

                0.20, 0.23, 0.12

            );

            this.sphere(

                group, 0x172438,

                side * 0.32, y, z + 0.11,

                0.10, 0.13, 0.06

            );

            this.sphere(

                group, 0xffffff,

                side * 0.32 - 0.03,

                y + 0.05,

                z + 0.16,

                0.035, 0.035, 0.025

            );

        }

    }


    // ======================================
    // SMILING MOUTH
    // ======================================

    createSmile(group, z, y = -0.25) {

        const points = [];

        for (let i = 0; i <= 20; i++) {

            points.push([

                -0.23 + i / 20 * 0.46,

                y -
                Math.sin(i / 20 * Math.PI) * 0.12,

                z

            ]);

        }

        this.tube(

            group, points, 0.025, 0x35405a

        );

    }


    // ======================================
    // CREATE FISH
    // ======================================

    createFish(group, color) {

        this.sphere(

            group, color,

            0, 0, 0,

            1.05, 0.78, 0.55

        );

        this.sphere(

            group, 0xffe4bd,

            0, -0.35, 0.18,

            0.70, 0.35, 0.40

        );

        this.createEyes(group, 0.52);

        this.createSmile(group, 0.53);

        const tail = new THREE.Group();

        tail.position.x = -0.95;

        for (const side of [-1, 1]) {

            const fin = this.sphere(

                tail, color,

                -0.35, side * 0.28, 0,

                0.50, 0.32, 0.10

            );

            fin.rotation.z = -side * 0.55;

        }

        group.add(tail);

        const fins = [];

        for (const side of [-1, 1]) {

            const fin = new THREE.Group();

            fin.position.set(

                side * 0.50, -0.20, 0.40

            );

            const mesh = this.sphere(

                fin, color,

                side * 0.25, -0.15, 0,

                0.40, 0.16, 0.08

            );

            mesh.rotation.z = -side * 0.4;

            group.add(fin);

            fins.push(fin);

        }

        this.sphere(

            group, color,

            0, 0.76, 0,

            0.35, 0.38, 0.10

        );

        return { tail, fins };

    }


    // ======================================
    // CREATE DOLPHIN
    // ======================================

    createDolphin(group) {

        const color = 0x83b8e8;

        this.sphere(

            group, color,

            0, 0, 0,

            1.30, 0.65, 0.65

        );

        this.sphere(

            group, 0xe1efff,

            0, -0.32, 0.05,

            1.05, 0.36, 0.55

        );

        this.sphere(

            group, color,

            0.92, 0.15, 0.10,

            0.65, 0.55, 0.55

        );

        // Dolphin nose

        this.sphere(

            group, color,

            1.43, -0.03, 0.20,

            0.60, 0.20, 0.30

        );

        // Visible eye

        this.sphere(

            group, 0xffffff,

            0.98, 0.30, 0.54,

            0.18, 0.20, 0.09

        );

        this.sphere(

            group, 0x18293e,

            1.01, 0.30, 0.62,

            0.09, 0.11, 0.04

        );

        this.sphere(

            group, 0xffffff,

            0.98, 0.34, 0.65,

            0.03, 0.03, 0.02

        );

        // Dorsal fin

        const dorsal = this.sphere(

            group, color,

            -0.20, 0.65, 0,

            0.35, 0.55, 0.13

        );

        dorsal.rotation.z = 0.45;

        const tail = new THREE.Group();

        tail.position.x = -1.1;

        this.sphere(

            tail, color,

            -0.35, 0, 0,

            0.65, 0.22, 0.22

        );

        for (const side of [-1, 1]) {

            const fluke = this.sphere(

                tail, color,

                -0.85, 0, side * 0.30,

                0.35, 0.12, 0.45

            );

            fluke.rotation.y = side * 0.4;

        }

        group.add(tail);

        const fins = [];

        for (const side of [-1, 1]) {

            const fin = new THREE.Group();

            fin.position.set(

                0.25, -0.30, side * 0.48

            );

            this.sphere(

                fin, color,

                -0.25, -0.15, side * 0.35,

                0.45, 0.12, 0.55

            );

            group.add(fin);

            fins.push(fin);

        }

        return { tail, fins };

    }


    // ======================================
    // CREATE SEA TURTLE
    // ======================================

    createTurtle(group) {

        const color = 0x79b96b;

        // Turtle body

        this.sphere(

            group, color,

            0, 0, 0,

            0.95, 0.35, 0.75

        );

        // Shell

        this.sphere(

            group, 0x518b50,

            0, 0.30, 0,

            1.05, 0.65, 0.82

        );

        // Shell pattern

        for (let i = 0; i < 7; i++) {

            const angle =
                i / 7 * Math.PI * 2;

            this.sphere(

                group, 0x9bc16a,

                Math.cos(angle) * 0.62,

                0.65,

                Math.sin(angle) * 0.46,

                0.22, 0.13, 0.20

            );

        }

        this.sphere(

            group, 0xa6cc75,

            0, 0.90, 0,

            0.30, 0.10, 0.30

        );

        // Head

        const head = new THREE.Group();

        head.position.set(0, 0.05, 0.88);

        this.sphere(

            head, color,

            0, 0, 0,

            0.48, 0.43, 0.48

        );

        head.scale.setScalar(1.2);

        this.createEyes(head, 0.40, 0.12);

        this.createSmile(head, 0.40, -0.17);

        group.add(head);

        // Four flippers

        const fins = [];

        for (const side of [-1, 1]) {

            for (const z of [-0.45, 0.50]) {

                const fin = new THREE.Group();

                fin.position.set(

                    side * 0.65, -0.05, z

                );

                this.sphere(

                    fin, color,

                    side * 0.40, 0, 0,

                    0.55, 0.12, 0.27

                );

                group.add(fin);

                fins.push(fin);

            }

        }

        return { head, fins };

    }


    // ======================================
    // CREATE OCTOPUS
    // ======================================

    createOctopus(group) {

        const color = 0xe99bc7;

        this.sphere(

            group, color,

            0, 0.55, 0,

            0.95, 0.85, 0.85

        );

        this.createEyes(group, 0.78, 0.65);

        this.createSmile(group, 0.78, 0.25);

        const tentacles = [];

        for (let i = 0; i < 8; i++) {

            const angle =
                i / 8 * Math.PI * 2;

            const tentacle = new THREE.Group();

            tentacle.position.set(

                Math.cos(angle) * 0.55,

                0,

                Math.sin(angle) * 0.55

            );

            tentacle.rotation.y = -angle;

            this.tube(

                tentacle,

                [

                    [0, 0, 0],

                    [0.25, -0.45, 0],

                    [0.55, -0.70, 0],

                    [0.85, -0.60, 0],

                    [1.05, -0.30, 0]

                ],

                0.13,

                color

            );

            // Small suction cups

            for (let j = 0; j < 4; j++) {

                this.sphere(

                    tentacle, 0xffd4e7,

                    0.25 + j * 0.20,

                    -0.48 - Math.sin(j) * 0.15,

                    0.12,

                    0.075, 0.075, 0.035

                );

            }

            group.add(tentacle);

            tentacles.push({

                mesh: tentacle,

                angle

            });

        }

        return { tentacles };

    }


    // ======================================
    // CREATE JELLYFISH
    // ======================================

    createJellyfish(group) {

        const dome = new THREE.Mesh(

            new THREE.SphereGeometry(

                0.90,

                48,

                24,

                0,

                Math.PI * 2,

                0,

                Math.PI / 2

            ),

            new THREE.MeshPhysicalMaterial({

                color: 0xbda7f5,

                roughness: 0.20,

                transparent: true,

                opacity: 0.75,

                clearcoat: 1,

                side: THREE.DoubleSide

            })

        );

        dome.position.y = 0.30;

        group.add(dome);

        const base = this.sphere(

            group, 0xd6c5ff,

            0, 0.28, 0,

            0.88, 0.13, 0.88

        );

        this.createEyes(group, 0.80, 0.45);

        this.createSmile(group, 0.82, 0.15);

        const tentacles = [];

        for (let i = 0; i < 8; i++) {

            const angle =
                i / 8 * Math.PI * 2;

            const tentacle = new THREE.Group();

            tentacle.position.set(

                Math.cos(angle) * 0.62,

                0.20,

                Math.sin(angle) * 0.62

            );

            this.tube(

                tentacle,

                [

                    [0, 0, 0],

                    [0.15, -0.40, 0],

                    [-0.15, -0.80, 0],

                    [0.10, -1.20, 0],

                    [0, -1.50, 0]

                ],

                0.055,

                0xdac5ff

            );

            group.add(tentacle);

            tentacles.push({

                mesh: tentacle,

                angle

            });

        }

        return {

            dome,

            base,

            tentacles

        };

    }


    // ======================================
    // ADD OCEAN CHARACTERS
    // ======================================

    createCreatures() {

        const characters = [

            {

                type: "dolphin",

                create: this.createDolphin,

                x: -5.8,

                y: 4.8,

                z: -0.5

            },

            {

                type: "fish",

                create: group =>

                    this.createFish(
                        group, 0xffa44d
                    ),

                x: -3.0,

                y: 2.1,

                z: 0.7

            },

            {

                type: "octopus",

                create: this.createOctopus,

                x: 0,

                y: 1.8,

                z: 1.1

            },

            {

                type: "turtle",

                create: this.createTurtle,

                x: 3.0,

                y: 2.5,

                z: 0.4

            },

            {

                type: "jellyfish",

                create: this.createJellyfish,

                x: 5.7,

                y: 4.5,

                z: -0.4

            },

            {

                type: "fish",

                create: group =>

                    this.createFish(
                        group, 0xf1d75c
                    ),

                x: 0.2,

                y: 5.4,

                z: -2

            }

        ];

        characters.forEach((character, i) => {

            const group = new THREE.Group();

            const parts =
                character.create.call(this, group);

            group.position.set(

                character.x,

                character.y,

                character.z

            );

            this.world.add(group);

            this.creatures.push({

                group,

                ...parts,

                type: character.type,

                x: character.x,

                y: character.y,

                z: character.z,

                phase: i * 0.85

            });

        });

    }


    // ======================================
    // CORAL REEF AND SEAWEED
    // ======================================

    createEnvironment() {

        const coralColors = [

            0xf59b9b,

            0xe2a2cb,

            0xc4a3ec,

            0xffc08a

        ];

        // Coral formations

        for (let i = 0; i < 18; i++) {

            const coral = new THREE.Group();

            const color =
                coralColors[i % coralColors.length];

            for (let j = 0; j < 5; j++) {

                const angle =
                    j / 5 * Math.PI * 2;

                const height =
                    0.8 + Math.random() * 1.4;

                this.tube(

                    coral,

                    [

                        [0, 0, 0],

                        [

                            Math.cos(angle) * 0.25,

                            height * 0.5,

                            Math.sin(angle) * 0.25

                        ],

                        [

                            Math.cos(angle) * 0.55,

                            height,

                            Math.sin(angle) * 0.55

                        ]

                    ],

                    0.13,

                    color

                );

            }

            const angle =
                Math.PI + i / 17 * Math.PI;

            coral.position.set(

                Math.cos(angle) * 10,

                -1.5,

                Math.sin(angle) * 10

            );

            this.world.add(coral);

        }


        // Underwater seaweed

        for (let i = 0; i < 24; i++) {

            const plant = new THREE.Group();

            for (let j = 0; j < 3; j++) {

                this.tube(

                    plant,

                    [

                        [j * 0.15, 0, 0],

                        [-0.20 + j * 0.15, 0.7, 0],

                        [0.20 + j * 0.15, 1.4, 0],

                        [j * 0.15, 2.1, 0]

                    ],

                    0.075,

                    j % 2 ? 0x65b99a : 0x318c73

                );

            }

            const angle =
                i / 24 * Math.PI * 2;

            plant.position.set(

                Math.cos(angle) * 9,

                -1.5,

                Math.sin(angle) * 9

            );

            plant.scale.setScalar(

                0.6 + Math.random() * 0.7

            );

            this.world.add(plant);

            this.seaweed.push({

                mesh: plant,

                phase: Math.random() * Math.PI * 2

            });

        }


        // Ocean rocks

        for (let i = 0; i < 30; i++) {

            const angle =
                i / 30 * Math.PI * 2;

            const radius =
                7 + Math.random() * 6;

            const size =
                0.25 + Math.random() * 0.5;

            this.sphere(

                this.world,

                0x8da9ad,

                Math.cos(angle) * radius,

                -1.4,

                Math.sin(angle) * radius,

                size,

                size * 0.5,

                size * 0.8

            );

        }

    }


    // ======================================
    // FLOATING BUBBLES
    // ======================================

    createBubbles() {

        const count = Math.min(

            180,

            Math.max(

                30,

                Math.floor(
                    this.quality.particles / 60
                )

            )

        );

        const geometry =
            new THREE.SphereGeometry(

                1, 12, 12

            );

        const material =
            new THREE.MeshPhysicalMaterial({

                color: 0xc8f4ff,

                transparent: true,

                opacity: 0.30,

                roughness: 0.15,

                clearcoat: 1,

                depthWrite: false

            });

        for (let i = 0; i < count; i++) {

            const bubble = new THREE.Mesh(

                geometry,

                material

            );

            const size =
                0.035 + Math.random() * 0.12;

            bubble.scale.setScalar(size);

            const x =
                (Math.random() - 0.5) * 20;

            const y =
                Math.random() * 13 - 1.5;

            const z =
                (Math.random() - 0.5) * 15;

            bubble.position.set(x, y, z);

            this.world.add(bubble);

            this.bubbles.push({

                mesh: bubble,

                x,

                size,

                speed: 0.2 + Math.random() * 0.6,

                phase: Math.random() * Math.PI * 2

            });

        }

    }


    // ======================================
    // UNDERWATER LIGHT RAYS
    // ======================================

    createLightRays() {

        for (let i = 0; i < 7; i++) {

            const ray = new THREE.Mesh(

                new THREE.PlaneGeometry(

                    0.9 + Math.random(),

                    20

                ),

                new THREE.MeshBasicMaterial({

                    color: 0xc4f5ff,

                    transparent: true,

                    opacity: 0.035,

                    side: THREE.DoubleSide,

                    depthWrite: false,

                    blending: THREE.AdditiveBlending

                })

            );

            ray.position.set(

                -10 + i * 3.2,

                5,

                -8

            );

            ray.rotation.z = -0.25;

            this.world.add(ray);

            this.lightRays.push({

                mesh: ray,

                phase: i * 0.7

            });

        }

    }


    // ======================================
    // LIVE MUSIC-REACTIVE ANIMATION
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

        const strength = active

            ? intensity * limit

            : 0;

        const realDelta =
            audio.deltaTime || 0.016;

        const smooth =

            1 - Math.exp(-realDelta * 5);


        // ==================================
        // SWIMMING AND DANCING
        // ==================================

        this.creatures.forEach(creature => {

            const phase =
                time * 2.5 + creature.phase;

            const targetX =

                creature.x +

                Math.sin(phase * 0.45) *

                strength * 0.8;

            const targetY =

                creature.y +

                Math.sin(phase) *

                strength * 0.40 +

                (active ? beat * 0.30 * limit : 0);

            creature.group.position.x += (

                targetX -

                creature.group.position.x

            ) * smooth;

            creature.group.position.y += (

                targetY -

                creature.group.position.y

            ) * smooth;


            // Gentle swimming rotation

            creature.group.rotation.z += (

                Math.sin(phase) *

                strength * 0.16 -

                creature.group.rotation.z

            ) * smooth;

            creature.group.rotation.y += (

                Math.sin(phase * 0.5) *

                strength * 0.35 -

                creature.group.rotation.y

            ) * smooth;


            // Dolphin and fish tails

            if (creature.tail) {

                creature.tail.rotation.y += (

                    Math.sin(phase * 2) *

                    strength * 0.50 -

                    creature.tail.rotation.y

                ) * smooth;

                if (creature.type === "dolphin") {

                    creature.tail.rotation.z += (

                        Math.sin(phase * 2) *

                        bass * strength * 0.40 -

                        creature.tail.rotation.z

                    ) * smooth;

                }

            }


            // Fish and turtle flippers

            creature.fins?.forEach((fin, i) => {

                const side = i % 2 ? -1 : 1;

                const target =

                    side *

                    Math.sin(phase * 1.8) *

                    strength * 0.50;

                fin.rotation.x += (

                    target - fin.rotation.x

                ) * smooth;

                fin.rotation.z += (

                    target * 0.5 - fin.rotation.z

                ) * smooth;

            });


            // Turtle head movement

            if (creature.head) {

                creature.head.rotation.x += (

                    Math.sin(phase) *

                    strength * 0.15 -

                    creature.head.rotation.x

                ) * smooth;

            }


            // Octopus and jellyfish tentacles

            creature.tentacles?.forEach(

                (tentacle, i) => {

                    const wave =

                        Math.sin(

                            phase * 1.5 + i * 0.65

                        ) * strength * 0.35;

                    tentacle.mesh.rotation.z += (

                        wave -

                        tentacle.mesh.rotation.z

                    ) * smooth;

                    tentacle.mesh.rotation.x += (

                        Math.cos(phase + i) *

                        strength * 0.20 -

                        tentacle.mesh.rotation.x

                    ) * smooth;

                }

            );


            // Jellyfish pulsing

            if (creature.dome) {

                const pulse =

                    1 + Math.sin(phase) *

                    strength * 0.08;

                creature.dome.scale.x += (

                    pulse - creature.dome.scale.x

                ) * smooth;

                creature.dome.scale.z += (

                    pulse - creature.dome.scale.z

                ) * smooth;

                creature.dome.scale.y += (

                    1 / pulse -

                    creature.dome.scale.y

                ) * smooth;

            }

        });


        // ==================================
        // MUSIC-REACTIVE BUBBLES
        // ==================================

        this.bubbles.forEach(bubble => {

            bubble.mesh.position.y +=

                dt *

                bubble.speed *

                (0.5 + treble * 1.5) *

                strength;

            bubble.mesh.position.x =

                bubble.x +

                Math.sin(

                    time * 0.6 + bubble.phase

                ) * strength * 0.35;

            bubble.mesh.scale.setScalar(

                bubble.size *

                (1 + treble * strength * 0.4)

            );

            if (bubble.mesh.position.y > 12) {

                bubble.mesh.position.y = -1.4;

            }

        });


        // ==================================
        // SEAWEED MOVEMENT
        // ==================================

        this.seaweed.forEach(plant => {

            const target =

                Math.sin(

                    time * 0.8 + plant.phase

                ) * strength * 0.15;

            plant.mesh.rotation.z += (

                target - plant.mesh.rotation.z

            ) * smooth;

        });


        // ==================================
        // SOFT UNDERWATER LIGHTING
        // ==================================

        this.lightRays.forEach(ray => {

            const opacity =

                0.025 +

                intensity * 0.015;

            ray.mesh.material.opacity += (

                opacity -

                ray.mesh.material.opacity

            ) * smooth;

            ray.mesh.rotation.z =

                -0.25 +

                Math.sin(

                    time * 0.12 + ray.phase

                ) * strength * 0.04;

        });


        // ==================================
        // GENTLE CINEMATIC CAMERA
        // ==================================

        const cameraX =

            Math.sin(time * 0.10) *

            strength * 0.65;

        this.camera.position.x += (

            cameraX - this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 3, 0);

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

        this.creatures = [];

        this.bubbles = [];

        this.seaweed = [];

        this.lightRays = [];

    }

}
