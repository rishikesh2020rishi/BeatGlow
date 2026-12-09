
import * as THREE from "three";

export default class FairyMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.fairies = [];
        this.particles = [];
        this.crystals = [];
        this.clouds = [];
        this.flags = [];
        this.flowers = [];

        this.elapsed = 0;
        this.motion = 0;
        this.strength = 0;

        this.scene.background =
            new THREE.Color(0xcbb9f5);

        this.scene.fog =
            new THREE.FogExp2(0xcbb9f5, 0.012);

        this.camera.position.set(0, 7, 26);
        this.camera.lookAt(0, 5, -5);

        this.createLights();
        this.createSky();
        this.createGround();
        this.createCastle();
        this.createGarden();
        this.createCrystals();
        this.createClouds();
        this.createFairies();
        this.createParticles();

    }

    // ======================================
    // BASIC GRAPHICS HELPERS
    // ======================================

    material(color) {

        return new THREE.MeshStandardMaterial({

            color,
            roughness: 0.4,
            metalness: 0.05

        });

    }

    mesh(parent, geometry, color, x, y, z) {

        const mesh = new THREE.Mesh(
            geometry,
            this.material(color)
        );

        mesh.position.set(x, y, z);
        parent.add(mesh);

        return mesh;

    }

    sphere(parent, color, x, y, z, sx, sy, sz) {

        const mesh = this.mesh(

            parent,
            new THREE.SphereGeometry(1, 24, 18),
            color,
            x, y, z

        );

        mesh.scale.set(sx, sy, sz);

        return mesh;

    }

    box(parent, color, x, y, z, w, h, d) {

        return this.mesh(

            parent,
            new THREE.BoxGeometry(w, h, d),
            color,
            x, y, z

        );

    }

    tube(parent, points, radius, color) {

        const curve = new THREE.CatmullRomCurve3(

            points.map(p => new THREE.Vector3(...p))

        );

        return this.mesh(

            parent,

            new THREE.TubeGeometry(
                curve, 32, radius, 10, false
            ),

            color,

            0, 0, 0

        );

    }

    // ======================================
    // CINEMATIC MAGICAL LIGHTING
    // ======================================

    createLights() {

        this.world.add(

            new THREE.HemisphereLight(
                0xffe5ff,
                0xa9a5db,
                2.1
            )

        );

        const sunlight = new THREE.DirectionalLight(
            0xffe9c8, 2.8
        );

        sunlight.position.set(-12, 20, 10);

        this.world.add(sunlight);

        const fill = new THREE.DirectionalLight(
            0x9ebcff, 1.4
        );

        fill.position.set(12, 10, -10);

        this.world.add(fill);

    }

    // ======================================
    // ENCHANTED GRADIENT SKY
    // ======================================

    createSky() {

        const sky = new THREE.Mesh(

            new THREE.SphereGeometry(160, 48, 32),

            new THREE.ShaderMaterial({

                vertexShader: `

                    varying vec3 vPosition;

                    void main() {

                        vPosition = position;

                        gl_Position =
                            projectionMatrix *
                            modelViewMatrix *
                            vec4(position, 1.0);

                    }

                `,

                fragmentShader: `

                    varying vec3 vPosition;

                    void main() {

                        float h =
                            normalize(vPosition).y;

                        vec3 bottom =
                            vec3(1.0, 0.72, 0.86);

                        vec3 middle =
                            vec3(0.55, 0.43, 0.88);

                        vec3 top =
                            vec3(0.18, 0.32, 0.68);

                        vec3 color = mix(

                            bottom,
                            middle,
                            smoothstep(0.0, 0.45, h)

                        );

                        color = mix(

                            color,
                            top,
                            smoothstep(0.3, 0.9, h)

                        );

                        gl_FragColor =
                            vec4(color, 1.0);

                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>

                    }

                `,

                side: THREE.BackSide,
                depthWrite: false

            })

        );

        sky.renderOrder = -100;
        this.world.add(sky);

        // Magical moon

        const moon = new THREE.Mesh(

            new THREE.SphereGeometry(4, 48, 32),

            new THREE.MeshBasicMaterial({

                color: 0xffefc9,
                fog: false

            })

        );

        moon.position.set(-30, 35, -100);

        this.world.add(moon);

    }

    // ======================================
    // ENCHANTED CASTLE GROUND
    // ======================================

    createGround() {

        const ground = this.mesh(

            this.world,

            new THREE.PlaneGeometry(160, 160),

            0x91c9ae,

            0, -0.55, 0

        );

        ground.rotation.x = -Math.PI / 2;

        // Fairy dancing platform

        this.mesh(

            this.world,

            new THREE.CylinderGeometry(
                9, 9.4, 0.6, 96
            ),

            0xe4caff,

            0, -0.25, 2

        );

        const border = this.mesh(

            this.world,

            new THREE.TorusGeometry(
                9, 0.13, 16, 100
            ),

            0xffd99c,

            0, 0.06, 2

        );

        border.rotation.x = Math.PI / 2;

        // Royal pathway

        for (let i = 0; i < 22; i++) {

            this.box(

                this.world,

                i % 2 ? 0xdcc6ee : 0xf3e1f7,

                0, -0.42, -7 - i * 0.75,

                3.8, 0.12, 0.7

            );

        }

    }

    // ======================================
    // MAGICAL STAR GEOMETRY
    // ======================================

    createStar(color, size) {

        const shape = new THREE.Shape();

        for (let i = 0; i < 10; i++) {

            const angle =
                i * Math.PI / 5 + Math.PI / 2;

            const radius =
                i % 2 === 0 ? size : size * 0.45;

            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {

                shape.moveTo(x, y);

            } else {

                shape.lineTo(x, y);

            }

        }

        shape.closePath();

        return new THREE.Mesh(

            new THREE.ExtrudeGeometry(shape, {

                depth: size * 0.2,

                bevelEnabled: true,

                bevelThickness: size * 0.06,

                bevelSize: size * 0.05,

                bevelSegments: 2

            }),

            this.material(color)

        );

    }

    // ======================================
    // CASTLE WINDOWS
    // ======================================

    createWindow(parent, x, y, z, size) {

        const window = new THREE.Group();

        this.box(

            window,

            0xd4a9e6,

            0, 0, 0,

            size * 0.8,
            size * 1.4,
            0.12

        );

        const glass = new THREE.Mesh(

            new THREE.BoxGeometry(

                size * 0.56,
                size * 1.15,
                0.14

            ),

            new THREE.MeshStandardMaterial({

                color: 0xffe3a0,

                emissive: 0xffca77,

                emissiveIntensity: 0.35

            })

        );

        glass.position.z = 0.06;

        window.add(glass);

        this.box(

            window,

            0xb88dcc,

            0, 0, 0.15,

            0.06,
            size * 1.15,
            0.06

        );

        this.box(

            window,

            0xb88dcc,

            0, 0, 0.15,

            size * 0.56,
            0.06,
            0.06

        );

        window.position.set(x, y, z);

        parent.add(window);

    }

    // ======================================
    // ROYAL CASTLE TOWERS
    // ======================================

    createTower(parent, x, z, height, radius) {

        const tower = new THREE.Group();

        this.mesh(

            tower,

            new THREE.CylinderGeometry(
                radius, radius, height, 40
            ),

            0xf2d7ef,

            0, height / 2, 0

        );

        // Decorative tower border

        this.mesh(

            tower,

            new THREE.CylinderGeometry(

                radius * 1.12,
                radius * 1.12,
                0.35,
                40

            ),

            0xd5a6df,

            0, height - 0.2, 0

        );

        // Purple pointed roof

        this.mesh(

            tower,

            new THREE.ConeGeometry(

                radius * 1.35,
                radius * 2.8,
                40

            ),

            0x9271cf,

            0,
            height + radius * 1.4,
            0

        );

        // Golden roof ornament

        this.sphere(

            tower,

            0xffd78b,

            0,
            height + radius * 2.8,
            0,

            0.17, 0.22, 0.17

        );

        for (let i = 0; i < 3; i++) {

            this.createWindow(

                tower,

                0,

                height * 0.25 + i * height * 0.23,

                radius,

                radius * 0.65

            );

        }

        // Flag pole

        const poleHeight =
            height + radius * 2.8;

        this.mesh(

            tower,

            new THREE.CylinderGeometry(
                0.035, 0.035, 1.5, 10
            ),

            0xffd99b,

            0, poleHeight + 0.7, 0

        );

        const flag = this.mesh(

            tower,

            new THREE.PlaneGeometry(
                1.2, 0.65, 12, 6
            ),

            0xff91c7,

            0.6, poleHeight + 1.05, 0

        );

        flag.material.side = THREE.DoubleSide;

        this.flags.push({

            mesh: flag,

            original:
                flag.geometry.attributes.position.array.slice(),

            phase: Math.random() * Math.PI * 2

        });

        tower.position.set(x, 0, z);

        parent.add(tower);

    }

    // ======================================
    // GRAND FAIRY CASTLE
    // ======================================

    createCastle() {

        const castle = new THREE.Group();

        // Main palace

        this.box(

            castle,

            0xf5d9ed,

            0, 3.5, 0,

            12, 7, 5

        );

        // Upper palace

        this.box(

            castle,

            0xf8e5f5,

            0, 8, -0.4,

            6, 3.5, 4

        );

        // Central royal tower

        this.createTower(
            castle, 0, -1, 12, 1.65
        );

        // Side towers

        this.createTower(
            castle, -6, 1.5, 8.5, 1.5
        );

        this.createTower(
            castle, 6, 1.5, 8.5, 1.5
        );

        this.createTower(
            castle, -4.5, -2.5, 10, 1.15
        );

        this.createTower(
            castle, 4.5, -2.5, 10, 1.15
        );

        // Castle wall decorations

        for (let i = 0; i < 13; i++) {

            this.box(

                castle,

                0xe4b9e6,

                -5.7 + i * 0.95,

                7.3, 2.5,

                0.55, 0.65, 0.6

            );

        }

        // Royal arched entrance

        const doorShape = new THREE.Shape();

        doorShape.moveTo(-1.3, 0);
        doorShape.lineTo(1.3, 0);
        doorShape.lineTo(1.3, 2.3);

        doorShape.absarc(
            0, 2.3, 1.3, 0, Math.PI, false
        );

        doorShape.lineTo(-1.3, 0);

        const door = this.mesh(

            castle,

            new THREE.ExtrudeGeometry(

                doorShape,

                {
                    depth: 0.15,
                    bevelEnabled: false
                }

            ),

            0x9a70c6,

            0, 0, 2.55

        );

        // Golden door handles

        for (const side of [-1, 1]) {

            this.sphere(

                castle,

                0xffd58a,

                side * 0.25, 1.5, 2.8,

                0.10, 0.10, 0.10

            );

        }

        // Palace windows

        for (const x of [-3.8, 3.8]) {

            for (const y of [2, 4.8]) {

                this.createWindow(

                    castle,

                    x, y, 2.6, 1.15

                );

            }

        }

        // Royal star above entrance

        const star = this.createStar(
            0xffd78b, 0.8
        );

        star.position.set(0, 5.5, 2.7);

        castle.add(star);

        castle.position.set(0, -0.5, -15);

        this.world.add(castle);

    }

    // ======================================
    // ENCHANTED GARDEN
    // ======================================

    createGarden() {

        const colors = [

            0xffa7d0,
            0xc3a5ff,
            0xffdc91,
            0x9bdcf2

        ];

        const count =
            this.quality.particles >= 6000 ? 48 : 24;

        for (let i = 0; i < count; i++) {

            const flower = new THREE.Group();

            this.mesh(

                flower,

                new THREE.CylinderGeometry(
                    0.04, 0.06, 0.9, 8
                ),

                0x559b70,

                0, 0.45, 0

            );

            const petals = new THREE.Group();

            petals.position.y = 0.95;

            for (let j = 0; j < 6; j++) {

                const angle = j / 6 * Math.PI * 2;

                this.sphere(

                    petals,

                    colors[i % colors.length],

                    Math.cos(angle) * 0.22,

                    0,

                    Math.sin(angle) * 0.22,

                    0.18, 0.09, 0.18

                );

            }

            this.sphere(

                petals,

                0xffdc7c,

                0, 0.07, 0,

                0.13, 0.10, 0.13

            );

            flower.add(petals);

            const angle = Math.random() * Math.PI * 2;

            const radius = 10 + Math.random() * 9;

            flower.position.set(

                Math.cos(angle) * radius,

                -0.5,

                2 + Math.sin(angle) * radius

            );

            this.world.add(flower);

            this.flowers.push({

                mesh: flower,

                phase: Math.random() * 6.28

            });

        }

        // Magical trees

        for (let i = 0; i < 12; i++) {

            const tree = new THREE.Group();

            this.mesh(

                tree,

                new THREE.CylinderGeometry(
                    0.15, 0.25, 3, 12
                ),

                0x99778e,

                0, 1.5, 0

            );

            for (let j = 0; j < 5; j++) {

                this.sphere(

                    tree,

                    colors[(i + j) % colors.length],

                    Math.sin(j * 2) * 0.9,

                    3 + j * 0.3,

                    Math.cos(j * 2) * 0.8,

                    1.2, 1.3, 1.2

                );

            }

            const side = i % 2 ? -1 : 1;

            tree.position.set(

                side * (12 + Math.random() * 6),

                -0.5,

                5 - i * 2.8

            );

            this.world.add(tree);

        }

    }

    // ======================================
    // FLOATING MAGICAL CRYSTALS
    // ======================================

    createCrystals() {

        const colors = [

            0xc4a0ff,
            0x91d8ff,
            0xffa8d8,
            0xa3e5ce

        ];

        for (let i = 0; i < 18; i++) {

            const color =
                colors[i % colors.length];

            const crystal = new THREE.Mesh(

                new THREE.OctahedronGeometry(1, 0),

                new THREE.MeshPhysicalMaterial({

                    color,

                    roughness: 0.18,

                    metalness: 0.15,

                    clearcoat: 1,

                    emissive: color,

                    emissiveIntensity: 0.1

                })

            );

            const side = i % 2 ? -1 : 1;

            const x = side *
                (10 + Math.random() * 8);

            const y = 1.5 + Math.random() * 3;

            const z = 6 - Math.random() * 22;

            crystal.position.set(x, y, z);

            crystal.scale.set(0.5, 1.2, 0.5);

            this.world.add(crystal);

            this.crystals.push({

                mesh: crystal,

                y,

                phase: Math.random() * 6.28

            });

        }

    }

    // ======================================
    // MAGICAL CLOUDS
    // ======================================

    createClouds() {

        for (let i = 0; i < 10; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                this.sphere(

                    cloud,

                    i % 2 ? 0xffe2f4 : 0xe8ddff,

                    (j - 2) * 1.2,

                    Math.sin(j) * 0.4,

                    0,

                    1.5, 0.85, 0.9

                );

            }

            const x = -35 + Math.random() * 70;

            const y = 14 + Math.random() * 10;

            const z = -25 - Math.random() * 20;

            cloud.position.set(x, y, z);

            this.world.add(cloud);

            this.clouds.push({

                mesh: cloud,

                x, y,

                phase: Math.random() * 6.28

            });

        }

    }

    // ======================================
    // FAIRY BUTTERFLY WINGS
    // ======================================

    createWing(side, color) {

        const group = new THREE.Group();

        const shape = new THREE.Shape();

        shape.moveTo(0, 0);

        shape.bezierCurveTo(

            side * 0.4, 1.4,

            side * 2.2, 2.0,

            side * 1.8, 0.6

        );

        shape.bezierCurveTo(

            side * 1.6, 0.15,

            side * 0.6, 0.1,

            0, 0

        );

        const lowerShape = new THREE.Shape();

        lowerShape.moveTo(0, 0);

        lowerShape.bezierCurveTo(

            side * 1.7, 0.15,

            side * 1.8, -1.4,

            side * 0.8, -1.0

        );

        lowerShape.bezierCurveTo(

            side * 0.2, -0.8,

            side * 0.1, -0.2,

            0, 0

        );

        const material = new THREE.MeshPhysicalMaterial({

            color,

            transparent: true,

            opacity: 0.68,

            roughness: 0.25,

            metalness: 0.05,

            clearcoat: 1,

            side: THREE.DoubleSide,

            depthWrite: false,

            emissive: color,

            emissiveIntensity: 0.12

        });

        group.add(

            new THREE.Mesh(

                new THREE.ShapeGeometry(shape, 32),

                material

            )

        );

        group.add(

            new THREE.Mesh(

                new THREE.ShapeGeometry(lowerShape, 32),

                material

            )

        );

        // Decorative wing veins

        for (let i = 0; i < 4; i++) {

            this.tube(

                group,

                [

                    [0, 0, 0.025],

                    [
                        side * 0.65,
                        0.3 + i * 0.18,
                        0.025
                    ],

                    [
                        side * (1.2 + i * 0.12),
                        0.45 + i * 0.22,
                        0.025
                    ]

                ],

                0.018,

                0xffe9fa

            );

        }

        return group;

    }

    // ======================================
    // CUTE FAIRY CHARACTER
    // ======================================

    createFairy(dressColor, wingColor, hairColor) {

        const fairy = new THREE.Group();

        const skinColor = 0xffdcc4;

        // Fairy body

        this.sphere(

            fairy,

            dressColor,

            0, 1.55, 0,

            0.36, 0.55, 0.28

        );

        // Magical fairy dress

        const dress = new THREE.Group();

        dress.position.y = 0.9;

        this.mesh(

            dress,

            new THREE.ConeGeometry(
                0.85, 1.1, 40
            ),

            dressColor,

            0, 0, 0

        );

        // Flower petal skirt

        for (let i = 0; i < 10; i++) {

            const angle = i / 10 * Math.PI * 2;

            const petal = this.sphere(

                dress,

                wingColor,

                Math.cos(angle) * 0.56,

                -0.35,

                Math.sin(angle) * 0.56,

                0.28, 0.43, 0.18

            );

            petal.rotation.y = -angle;

        }

        fairy.add(dress);

        // Fairy head

        const head = new THREE.Group();

        head.position.set(0, 2.3, 0);

        this.sphere(

            head,

            skinColor,

            0, 0, 0,

            0.56, 0.62, 0.51

        );

        // Hair

        this.sphere(

            head,

            hairColor,

            0, 0.22, -0.15,

            0.62, 0.58, 0.49

        );

        for (const side of [-1, 1]) {

            this.sphere(

                head,

                hairColor,

                side * 0.48, -0.1, -0.08,

                0.18, 0.58, 0.23

            );

            // Eyes

            this.sphere(

                head,

                0xffffff,

                side * 0.21, 0.04, 0.45,

                0.13, 0.17, 0.08

            );

            this.sphere(

                head,

                0x4b3568,

                side * 0.21, 0.04, 0.51,

                0.07, 0.10, 0.04

            );

            this.sphere(

                head,

                0xffffff,

                side * 0.21 + 0.02,

                0.09, 0.545,

                0.025, 0.03, 0.015

            );

            // Pink cheeks

            this.sphere(

                head,

                0xffa5bb,

                side * 0.35, -0.16, 0.43,

                0.10, 0.06, 0.035

            );

        }

        // Smile

        this.tube(

            head,

            [

                [-0.13, -0.18, 0.49],

                [0, -0.25, 0.51],

                [0.13, -0.18, 0.49]

            ],

            0.025,

            0xb66d85

        );

        // Golden fairy crown

        const crown = this.mesh(

            head,

            new THREE.TorusGeometry(
                0.35, 0.045, 12, 40
            ),

            0xffd47d,

            0, 0.58, 0

        );

        crown.rotation.x = Math.PI / 2;

        const crownStar = this.createStar(
            0xffe19b, 0.17
        );

        crownStar.position.set(
            0, 0.76, 0.25
        );

        head.add(crownStar);

        fairy.add(head);

        // Animated arms

        const arms = [];

        for (const side of [-1, 1]) {

            const arm = new THREE.Group();

            arm.position.set(
                side * 0.34, 1.8, 0
            );

            this.sphere(

                arm,

                skinColor,

                side * 0.22, -0.18, 0,

                0.36, 0.11, 0.11

            );

            this.sphere(

                arm,

                skinColor,

                side * 0.52, -0.18, 0,

                0.13, 0.13, 0.13

            );

            fairy.add(arm);

            arms.push(arm);

        }

        // Magic wand

        const wand = new THREE.Group();

        wand.position.set(0.52, -0.18, 0);

        this.mesh(

            wand,

            new THREE.CylinderGeometry(
                0.025, 0.035, 0.9, 10
            ),

            0xffd78b,

            0, 0.45, 0

        );

        const wandStar = this.createStar(
            0xffe28c, 0.23
        );

        wandStar.position.y = 0.95;

        wand.add(wandStar);

        arms[1].add(wand);

        // Animated legs

        const legs = [];

        for (const side of [-1, 1]) {

            const leg = new THREE.Group();

            leg.position.set(
                side * 0.22, 0.5, 0
            );

            this.sphere(

                leg,

                skinColor,

                0, -0.35, 0,

                0.11, 0.43, 0.11

            );

            this.sphere(

                leg,

                dressColor,

                0, -0.7, 0.08,

                0.16, 0.12, 0.23

            );

            fairy.add(leg);

            legs.push(leg);

        }

        // Animated butterfly wings

        const leftWing =
            this.createWing(-1, wingColor);

        const rightWing =
            this.createWing(1, wingColor);

        leftWing.position.set(-0.15, 1.65, -0.32);

        rightWing.position.set(0.15, 1.65, -0.32);

        fairy.add(leftWing, rightWing);

        return {

            group: fairy,

            head,

            dress,

            arms,

            legs,

            leftWing,

            rightWing,

            wandStar

        };

    }

    // ======================================
    // CREATE FIVE MAGICAL FAIRIES
    // ======================================

    createFairies() {

        const designs = [

            [0xff91c5, 0xffc3e3, 0xb67c55],

            [0xb69aff, 0xd7c5ff, 0x694b89],

            [0x8fdac1, 0xb8f0e0, 0xc78c59],

            [0x8abfff, 0xb8e3ff, 0x765449],

            [0xffcf85, 0xffe9b5, 0xc59b64]

        ];

        designs.forEach((design, i) => {

            const fairy = this.createFairy(...design);

            const x = (i - 2) * 3.5;

            const y = 1.8 + Math.sin(i) * 0.5;

            const z = 2 + Math.cos(i) * 0.6;

            fairy.group.position.set(x, y, z);

            this.world.add(fairy.group);

            this.fairies.push({

                ...fairy,

                x, y, z,

                phase: i * 1.25,

                jump: 0

            });

        });

    }

    // ======================================
    // MAGICAL FAIRY DUST
    // ======================================

    createParticles() {

        const count = Math.min(

            500,

            Math.max(

                60,

                Math.floor(this.quality.particles / 24)

            )

        );

        const positions =
            new Float32Array(count * 3);

        const colors =
            new Float32Array(count * 3);

        const palette = [

            new THREE.Color(0xffb6df),

            new THREE.Color(0xffe39d),

            new THREE.Color(0xbca6ff),

            new THREE.Color(0x9de3ff),

            new THREE.Color(0xb6efdb)

        ];

        for (let i = 0; i < count; i++) {

            const x = (Math.random() - 0.5) * 28;

            const y = Math.random() * 12;

            const z = 6 - Math.random() * 18;

            positions.set([x, y, z], i * 3);

            const color = palette[i % palette.length];

            colors.set(

                [color.r, color.g, color.b],

                i * 3

            );

            this.particles.push({

                x, y, z,

                phase: Math.random() * 6.28,

                radius: 0.8 + Math.random() * 1.8

            });

        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(

            "position",

            new THREE.BufferAttribute(positions, 3)

        );

        geometry.setAttribute(

            "color",

            new THREE.BufferAttribute(colors, 3)

        );

        // Soft glowing particle texture

        const canvas = document.createElement("canvas");

        canvas.width = 64;
        canvas.height = 64;

        const context = canvas.getContext("2d");

        const gradient = context.createRadialGradient(

            32, 32, 0,

            32, 32, 32

        );

        gradient.addColorStop(
            0, "rgba(255,255,255,1)"
        );

        gradient.addColorStop(
            0.3, "rgba(255,255,255,0.8)"
        );

        gradient.addColorStop(
            1, "rgba(255,255,255,0)"
        );

        context.fillStyle = gradient;

        context.fillRect(0, 0, 64, 64);

        this.particleTexture =
            new THREE.CanvasTexture(canvas);

        this.dust = new THREE.Points(

            geometry,

            new THREE.PointsMaterial({

                size: 0.16,

                map: this.particleTexture,

                vertexColors: true,

                transparent: true,

                opacity: 0.65,

                depthWrite: false,

                blending: THREE.AdditiveBlending,

                sizeAttenuation: true

            })

        );

        this.dust.frustumCulled = false;

        this.world.add(this.dust);

    }

    // ======================================
    // LIVE MUSIC-REACTIVE ANIMATION
    // ======================================

    update(dt, time, audio) {

        const clamp = value =>

            THREE.MathUtils.clamp(value || 0, 0, 1);

        const intensity = clamp(audio.visualIntensity);
        const bass = clamp(audio.bass);
        const mid = clamp(audio.mid);
        const treble = clamp(audio.treble);
        const beat = clamp(audio.visualBeat);

        const active = Boolean(audio.active);

        const limit =
            audio.reducedMotion ? 0.15 : 1;

        const realDelta = Math.min(

            audio.deltaTime || 0.016,

            0.1

        );

        const smooth =
            1 - Math.exp(-realDelta * 4);

        const targetStrength =

            active ? intensity * limit : 0;

        const targetMotion = active

            ? (0.25 + intensity * 0.85) * limit

            : 0;

        this.strength += (

            targetStrength - this.strength

        ) * smooth;

        this.motion += (

            targetMotion - this.motion

        ) * smooth;

        this.elapsed += realDelta * this.motion;

        const strength = this.strength;

        // ==================================
        // FLYING AND DANCING FAIRIES
        // ==================================

        this.fairies.forEach(fairy => {

            const phase =

                this.elapsed * 2.5 +

                fairy.phase;

            const targetJump =

                Math.max(0, Math.sin(phase)) *

                strength * (0.5 + bass * 0.8) +

                beat * strength * 0.25;

            fairy.jump += (

                targetJump - fairy.jump

            ) * smooth;

            fairy.group.position.set(

                fairy.x +

                Math.sin(phase * 0.5) *

                strength * 0.7,

                fairy.y +

                fairy.jump +

                Math.cos(phase) *

                strength * 0.25,

                fairy.z +

                Math.sin(phase * 0.4) *

                strength * 0.5

            );

            fairy.group.rotation.y += (

                Math.sin(phase * 0.6) *

                strength * 0.45 -

                fairy.group.rotation.y

            ) * smooth;

            fairy.group.rotation.z += (

                Math.sin(phase) *

                strength * 0.12 -

                fairy.group.rotation.z

            ) * smooth;

            // Butterfly wing animation

            const flap =

                Math.sin(

                    this.elapsed * (5 + mid * 2) +

                    fairy.phase

                ) * strength * 0.8;

            fairy.leftWing.rotation.y += (

                flap - fairy.leftWing.rotation.y

            ) * smooth;

            fairy.rightWing.rotation.y += (

                -flap - fairy.rightWing.rotation.y

            ) * smooth;

            // Head movement

            fairy.head.rotation.z += (

                Math.sin(phase * 0.7) *

                strength * 0.12 -

                fairy.head.rotation.z

            ) * smooth;

            // Fairy dress rotation

            fairy.dress.rotation.y =

                Math.sin(phase * 0.5) *

                strength * 0.2;

            // Dancing arms

            fairy.arms.forEach((arm, i) => {

                const side = i === 0 ? -1 : 1;

                const target =

                    side *

                    Math.sin(phase + i) *

                    strength * 0.65;

                arm.rotation.z += (

                    target - arm.rotation.z

                ) * smooth;

            });

            // Dancing legs

            fairy.legs.forEach((leg, i) => {

                const target =

                    Math.sin(phase + i * Math.PI) *

                    strength * 0.35;

                leg.rotation.x += (

                    target - leg.rotation.x

                ) * smooth;

            });

            // Magical wand star

            fairy.wandStar.rotation.y +=

                realDelta * this.motion * 0.8;

        });

        // ==================================
        // FLOATING CRYSTALS
        // ==================================

        this.crystals.forEach(crystal => {

            const phase =

                this.elapsed * 0.8 +

                crystal.phase;

            crystal.mesh.position.y =

                crystal.y +

                Math.sin(phase) *

                strength * 0.4;

            crystal.mesh.rotation.y +=

                realDelta * this.motion * 0.3;

            crystal.mesh.material.emissiveIntensity += (

                0.1 + treble * strength * 0.15 -

                crystal.mesh.material.emissiveIntensity

            ) * smooth;

        });

        // ==================================
        // WAVING CASTLE FLAGS
        // ==================================

        this.flags.forEach(flag => {

            const position =
                flag.mesh.geometry.attributes.position;

            for (let i = 0; i < position.count; i++) {

                const x = flag.original[i * 3];

                const y = flag.original[i * 3 + 1];

                const wave = Math.sin(

                    x * 5 -

                    this.elapsed * 2 +

                    flag.phase

                ) * strength * 0.15;

                position.setXYZ(

                    i,

                    x,

                    y,

                    wave * (x + 0.6)

                );

            }

            position.needsUpdate = true;

            flag.mesh.geometry.computeVertexNormals();

        });

        // ==================================
        // DANCING MAGICAL FLOWERS
        // ==================================

        this.flowers.forEach(flower => {

            flower.mesh.rotation.z += (

                Math.sin(

                    this.elapsed * 1.4 +

                    flower.phase

                ) * strength * 0.12 -

                flower.mesh.rotation.z

            ) * smooth;

        });

        // ==================================
        // FLOATING CLOUDS
        // ==================================

        this.clouds.forEach(cloud => {

            const phase =

                this.elapsed * 0.1 +

                cloud.phase;

            cloud.mesh.position.x =

                cloud.x +

                Math.sin(phase) *

                strength * 1.4;

            cloud.mesh.position.y =

                cloud.y +

                Math.cos(phase) *

                strength * 0.3;

        });

        // ==================================
        // MUSIC-REACTIVE FAIRY DUST
        // ==================================

        const positions =
            this.dust.geometry.attributes.position;

        this.particles.forEach((particle, i) => {

            const fairy =

                this.fairies[i % this.fairies.length];

            const phase =

                this.elapsed * 1.1 +

                particle.phase;

            const x =

                fairy.group.position.x +

                Math.cos(phase) * particle.radius;

            const y =

                fairy.group.position.y +

                1.2 +

                Math.sin(phase * 0.8) *

                particle.radius;

            const z =

                fairy.group.position.z +

                Math.sin(phase) *

                particle.radius;

            positions.setXYZ(

                i,

                THREE.MathUtils.lerp(

                    particle.x, x, strength * 0.75

                ),

                THREE.MathUtils.lerp(

                    particle.y, y, strength * 0.75

                ),

                THREE.MathUtils.lerp(

                    particle.z, z, strength * 0.75

                )

            );

        });

        positions.needsUpdate = true;

        this.dust.material.size += (

            0.16 + treble * strength * 0.10 -

            this.dust.material.size

        ) * smooth;

        this.dust.material.opacity += (

            0.5 + treble * strength * 0.2 -

            this.dust.material.opacity

        ) * smooth;

        // ==================================
        // RESPONSIVE CINEMATIC CAMERA
        // ==================================

        const distance =

            26 * Math.max(

                1,

                1.25 / Math.max(this.camera.aspect, 0.1)

            );

        this.camera.position.z += (

            distance - this.camera.position.z

        ) * smooth;

        this.camera.position.x += (

            Math.sin(this.elapsed * 0.05) *

            strength * 0.6 -

            this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 5, -5);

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

        this.particleTexture?.dispose();

        this.scene.remove(this.world);

        this.fairies = [];
        this.particles = [];
        this.crystals = [];
        this.clouds = [];
        this.flags = [];
        this.flowers = [];

    }

}
