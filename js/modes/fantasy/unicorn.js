
import * as THREE from "three";

export default class UnicornMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.unicorns = [];
        this.particles = [];
        this.clouds = [];
        this.islands = [];
        this.crystals = [];

        this.elapsed = 0;
        this.motion = 0;
        this.strength = 0;

        this.scene.background =
            new THREE.Color(0xd5b9ff);

        this.scene.fog =
            new THREE.FogExp2(0xd5b9ff, 0.014);

        this.camera.position.set(0, 6, 24);
        this.camera.lookAt(0, 3, 0);

        this.createLights();
        this.createSky();
        this.createGround();
        this.createRainbow();
        this.createIslands();
        this.createCrystals();
        this.createFlowers();
        this.createClouds();
        this.createUnicorns();
        this.createParticles();

    }

    // ======================================
    // GRAPHICS HELPERS
    // ======================================

    material(color) {

        return new THREE.MeshStandardMaterial({
            color,
            roughness: 0.35,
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

    tube(parent, points, radius, color) {

        const curve = new THREE.CatmullRomCurve3(

            points.map(p => new THREE.Vector3(...p))

        );

        return this.mesh(

            parent,

            new THREE.TubeGeometry(
                curve, 48, radius, 12, false
            ),

            color,

            0, 0, 0

        );

    }

    // ======================================
    // MAGICAL LIGHTING
    // ======================================

    createLights() {

        this.world.add(

            new THREE.HemisphereLight(
                0xffe9ff,
                0xb7a1df,
                2.1
            )

        );

        const sun = new THREE.DirectionalLight(
            0xffe9d5, 2.8
        );

        sun.position.set(-10, 18, 12);

        this.world.add(sun);

        const fill = new THREE.DirectionalLight(
            0xa5c9ff, 1.3
        );

        fill.position.set(10, 10, -10);

        this.world.add(fill);

    }

    // ======================================
    // MAGICAL GRADIENT SKY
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
                            vec3(1.0, 0.73, 0.87);

                        vec3 middle =
                            vec3(0.67, 0.55, 0.95);

                        vec3 top =
                            vec3(0.30, 0.60, 0.95);

                        vec3 color = mix(

                            bottom,
                            middle,
                            smoothstep(0.0, 0.4, h)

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

    }

    // ======================================
    // MAGICAL GRASSLAND
    // ======================================

    createGround() {

        const ground = this.mesh(

            this.world,

            new THREE.PlaneGeometry(160, 160),

            0x9bdcbd,

            0, -0.6, 0

        );

        ground.rotation.x = -Math.PI / 2;

        this.mesh(

            this.world,

            new THREE.CylinderGeometry(
                10, 10.5, 0.7, 96
            ),

            0xe7cfff,

            0, -0.3, 0

        );

        const ring = this.mesh(

            this.world,

            new THREE.TorusGeometry(
                10, 0.15, 16, 100
            ),

            0xffc9e8,

            0, 0.05, 0

        );

        ring.rotation.x = Math.PI / 2;

        // Decorative golden stars on stage

        for (let i = 0; i < 24; i++) {

            const angle = i / 24 * Math.PI * 2;

            const star = this.createStar(
                0xffe3a1, 0.23
            );

            star.position.set(

                Math.cos(angle) * 9.1,

                0.09,

                Math.sin(angle) * 9.1

            );

            star.rotation.x = -Math.PI / 2;

            this.world.add(star);

        }

    }

    // ======================================
    // 3D STAR HELPER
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

        const geometry =
            new THREE.ExtrudeGeometry(shape, {

                depth: size * 0.2,

                bevelEnabled: true,

                bevelThickness: size * 0.08,

                bevelSize: size * 0.06,

                bevelSegments: 2

            });

        return new THREE.Mesh(
            geometry,
            this.material(color)
        );

    }

    // ======================================
    // GIANT RAINBOW
    // ======================================

    createRainbow() {

        const colors = [

            0xff759b,
            0xffb16f,
            0xffe57c,
            0x8be2ae,
            0x82d5ff,
            0xa69aff,
            0xd4a2ef

        ];

        const rainbow = new THREE.Group();

        colors.forEach((color, i) => {

            this.mesh(

                rainbow,

                new THREE.TorusGeometry(

                    14 - i * 0.48,

                    0.25,

                    16,

                    100,

                    Math.PI

                ),

                color,

                0, 0, 0

            );

        });

        rainbow.position.set(0, 1.5, -23);

        this.world.add(rainbow);

    }

    // ======================================
    // FLOATING FANTASY ISLANDS
    // ======================================

    createIslands() {

        for (let i = 0; i < 7; i++) {

            const island = new THREE.Group();

            const rock = this.mesh(

                island,

                new THREE.ConeGeometry(
                    3.2, 4.5, 8
                ),

                0xb49bd7,

                0, -2, 0

            );

            rock.rotation.z = Math.PI;

            this.mesh(

                island,

                new THREE.CylinderGeometry(
                    3.3, 2.9, 0.6, 32
                ),

                0x9fe2bd,

                0, 0, 0

            );

            // Small magical trees

            for (let j = 0; j < 3; j++) {

                const x = (j - 1) * 1.4;

                this.mesh(

                    island,

                    new THREE.CylinderGeometry(
                        0.08, 0.14, 1.5, 10
                    ),

                    0xa27c91,

                    x, 0.9, 0

                );

                this.sphere(

                    island,

                    j % 2 ? 0xffb4d9 : 0xc7b4ff,

                    x, 2, 0,

                    0.8, 1, 0.8

                );

            }

            const side = i % 2 ? -1 : 1;

            const x = side * (15 + i * 2.5);

            const y = 4 + Math.random() * 7;

            const z = -18 - Math.random() * 18;

            island.position.set(x, y, z);

            island.scale.setScalar(
                0.65 + Math.random() * 0.4
            );

            this.world.add(island);

            this.islands.push({

                mesh: island,

                x, y,

                phase: Math.random() * 6.28

            });

        }

    }

    // ======================================
    // MAGICAL CRYSTAL MOUNTAINS
    // ======================================

    createCrystals() {

        const colors = [

            0xb89bff,
            0x8ad9ef,
            0xffa8d5,
            0x8de4cf

        ];

        for (let i = 0; i < 28; i++) {

            const crystal = new THREE.Mesh(

                new THREE.OctahedronGeometry(1, 0),

                new THREE.MeshPhysicalMaterial({

                    color: colors[i % colors.length],

                    roughness: 0.16,

                    metalness: 0.15,

                    clearcoat: 1,

                    clearcoatRoughness: 0.15,

                    emissive: colors[i % colors.length],

                    emissiveIntensity: 0.08

                })

            );

            const side = i % 2 ? -1 : 1;

            crystal.position.set(

                side * (12 + Math.random() * 9),

                0.8 + Math.random() * 1.5,

                5 - Math.random() * 25

            );

            crystal.scale.set(

                0.5 + Math.random() * 0.6,

                1.5 + Math.random() * 2.5,

                0.5 + Math.random() * 0.6

            );

            crystal.rotation.z =
                (Math.random() - 0.5) * 0.4;

            this.world.add(crystal);

            this.crystals.push(crystal);

        }

    }

    // ======================================
    // COLOURFUL MAGICAL FLOWERS
    // ======================================

    createFlowers() {

        const colors = [

            0xff9ecb,
            0xffdf8a,
            0xb9a0ff,
            0x8ad9ef

        ];

        const count =
            this.quality.particles >= 6000 ? 45 : 22;

        for (let i = 0; i < count; i++) {

            const flower = new THREE.Group();

            this.mesh(

                flower,

                new THREE.CylinderGeometry(
                    0.035, 0.05, 0.6, 8
                ),

                0x4d9e69,

                0, 0.3, 0

            );

            for (let j = 0; j < 5; j++) {

                const angle = j / 5 * Math.PI * 2;

                this.sphere(

                    flower,

                    colors[i % colors.length],

                    Math.cos(angle) * 0.18,

                    0.65,

                    Math.sin(angle) * 0.18,

                    0.15, 0.09, 0.15

                );

            }

            this.sphere(

                flower, 0xffdf77,

                0, 0.72, 0,

                0.11, 0.08, 0.11

            );

            const angle = Math.random() * Math.PI * 2;

            const radius = 11 + Math.random() * 8;

            flower.position.set(

                Math.cos(angle) * radius,

                -0.5,

                Math.sin(angle) * radius

            );

            this.world.add(flower);

        }

    }

    // ======================================
    // UNICORN FACE
    // ======================================

    createFace(head) {

        for (const side of [-1, 1]) {

            // Eyes

            this.sphere(

                head, 0xffffff,

                side * 0.45, 0.12, 0.58,

                0.18, 0.23, 0.12

            );

            this.sphere(

                head, 0x55417c,

                side * 0.45, 0.12, 0.68,

                0.10, 0.14, 0.06

            );

            this.sphere(

                head, 0xffffff,

                side * 0.45 + 0.03,

                0.19, 0.73,

                0.035, 0.04, 0.02

            );

            // Pink cheeks

            this.sphere(

                head, 0xffb2cf,

                side * 0.50, -0.18, 0.59,

                0.14, 0.085, 0.055

            );

            // Nostrils

            this.sphere(

                head, 0xc78ba9,

                side * 0.17, -0.30, 1.03,

                0.045, 0.035, 0.025

            );

        }

        // Smile

        this.tube(

            head,

            [

                [-0.18, -0.45, 0.99],

                [0, -0.51, 1.02],

                [0.18, -0.45, 0.99]

            ],

            0.025,

            0xa56a90

        );

    }

    // ======================================
    // CREATE A MAGICAL UNICORN
    // ======================================

    createUnicorn(bodyColor, maneColors) {

        const group = new THREE.Group();

        // Main body

        this.sphere(

            group, bodyColor,

            0, 1.65, 0,

            0.78, 0.85, 1.35

        );

        // Chest

        this.sphere(

            group, bodyColor,

            0, 1.85, 0.85,

            0.65, 0.8, 0.65

        );

        // Neck

        const neck = this.sphere(

            group, bodyColor,

            0, 2.45, 0.85,

            0.46, 0.95, 0.50

        );

        neck.rotation.x = -0.22;

        // Animated head

        const head = new THREE.Group();

        head.position.set(0, 3.2, 1.1);

        this.sphere(

            head, bodyColor,

            0, 0, 0,

            0.70, 0.76, 0.75

        );

        // Muzzle

        this.sphere(

            head, 0xffe0eb,

            0, -0.32, 0.65,

            0.49, 0.36, 0.42

        );

        this.createFace(head);

        // Ears

        for (const side of [-1, 1]) {

            const ear = this.sphere(

                head, bodyColor,

                side * 0.47, 0.72, -0.05,

                0.18, 0.42, 0.16

            );

            ear.rotation.z = -side * 0.25;

            const inner = this.sphere(

                head, 0xffb8d7,

                side * 0.47, 0.76, 0.09,

                0.09, 0.25, 0.045

            );

            inner.rotation.z = -side * 0.25;

        }

        // Golden magical horn

        const horn = this.mesh(

            head,

            new THREE.ConeGeometry(
                0.20, 1.05, 40
            ),

            0xffd57d,

            0, 1.03, 0.38

        );

        horn.rotation.x = 0.15;

        // Spiral around horn

        const spiral = [];

        for (let i = 0; i <= 80; i++) {

            const t = i / 80;

            const angle = t * Math.PI * 7;

            const radius = 0.19 * (1 - t);

            spiral.push([

                Math.cos(angle) * radius,

                0.52 + t * 1.0,

                0.38 +
                Math.sin(angle) * radius +
                (t - 0.5) * 0.15

            ]);

        }

        this.tube(
            head,
            spiral,
            0.022,
            0xfff0ba
        );

        // Colourful mane

        const mane = new THREE.Group();

        for (let i = 0; i < 9; i++) {

            const lock = this.sphere(

                mane,

                maneColors[i % maneColors.length],

                Math.sin(i * 0.7) * 0.25,

                0.58 - i * 0.18,

                -0.48,

                0.35, 0.43, 0.35

            );

            lock.rotation.z = i * 0.15;

        }

        head.add(mane);
        group.add(head);

        // Four articulated legs

        const legs = [];

        for (const x of [-0.47, 0.47]) {

            for (const z of [-0.78, 0.78]) {

                const leg = new THREE.Group();

                leg.position.set(x, 1.2, z);

                this.sphere(

                    leg, bodyColor,

                    0, -0.45, 0,

                    0.23, 0.58, 0.24

                );

                this.mesh(

                    leg,

                    new THREE.CylinderGeometry(
                        0.22, 0.28, 0.28, 24
                    ),

                    maneColors[0],

                    0, -1.03, 0.05

                );

                group.add(leg);
                legs.push(leg);

            }

        }

        // Animated rainbow tail

        const tail = new THREE.Group();

        tail.position.set(0, 1.9, -1.2);

        for (let i = 0; i < maneColors.length; i++) {

            const offset =

                (i - (maneColors.length - 1) / 2) *
                0.13;

            this.tube(

                tail,

                [

                    [offset, 0, 0],

                    [offset, 0.35, -0.45],

                    [offset, 0.05, -0.85],

                    [offset, -0.50, -1.0],

                    [offset, -0.80, -1.3]

                ],

                0.12,

                maneColors[i]

            );

        }

        group.add(tail);

        // Decorative star on body

        for (const side of [-1, 1]) {

            const star = this.createStar(
                0xffd77b, 0.28
            );

            star.position.set(
                side * 0.77, 1.8, -0.4
            );

            star.rotation.y =
                side * Math.PI / 2;

            group.add(star);

        }

        return {

            group,
            head,
            mane,
            tail,
            legs

        };

    }

    // ======================================
    // CREATE ALL DANCING UNICORNS
    // ======================================

    createUnicorns() {

        const designs = [

            {

                body: 0xffe9f4,

                mane: [
                    0xff9bc7,
                    0xc6a0ff,
                    0x8ad8ff
                ]

            },

            {

                body: 0xfaf5ff,

                mane: [
                    0xffa9d1,
                    0xffdb91,
                    0xa9e4cf,
                    0xb9a5ff
                ]

            },

            {

                body: 0xdceeff,

                mane: [
                    0x9da5ff,
                    0xffa7da,
                    0x91e3d7
                ]

            }

        ];

        designs.forEach((design, i) => {

            const unicorn = this.createUnicorn(

                design.body,
                design.mane

            );

            const x = (i - 1) * 5.2;

            unicorn.group.position.set(x, 0.1, 0);

            unicorn.group.rotation.y =
                (1 - i) * 0.18;

            this.world.add(unicorn.group);

            this.unicorns.push({

                ...unicorn,

                x,

                baseRotation: (1 - i) * 0.18,

                phase: i * 1.3,

                jump: 0

            });

        });

    }

    // ======================================
    // FLOATING MAGICAL CLOUDS
    // ======================================

    createClouds() {

        for (let i = 0; i < 12; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                this.sphere(

                    cloud,

                    i % 2 ? 0xffe4f3 : 0xf4e9ff,

                    (j - 2) * 1.1,

                    Math.sin(j) * 0.35,

                    0,

                    1.3, 0.85, 0.85

                );

            }

            const x = -35 + Math.random() * 70;

            const y = 10 + Math.random() * 8;

            const z = -18 - Math.random() * 25;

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
    // MAGICAL RAINBOW PARTICLES
    // ======================================

    createParticles() {

        const count = Math.min(

            240,

            Math.max(
                40,
                Math.floor(this.quality.particles / 50)
            )

        );

        const colors = [

            0xffa4d2,
            0xffdf86,
            0xa2e7cb,
            0x9dcfff,
            0xc6a4ff

        ];

        const geometry =
            new THREE.OctahedronGeometry(1, 0);

        const materials = colors.map(color =>

            new THREE.MeshStandardMaterial({

                color,

                emissive: color,

                emissiveIntensity: 0.12,

                roughness: 0.35

            })

        );

        for (let i = 0; i < count; i++) {

            const particle = new THREE.Mesh(

                geometry,

                materials[i % materials.length]

            );

            const size = 0.035 + Math.random() * 0.09;

            particle.scale.setScalar(size);

            const x = (Math.random() - 0.5) * 24;

            const y = Math.random() * 10;

            const z = 5 - Math.random() * 18;

            particle.position.set(x, y, z);

            this.world.add(particle);

            this.particles.push({

                mesh: particle,

                x, y, z,

                size,

                phase: Math.random() * 6.28

            });

        }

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
            1 - Math.exp(-realDelta * 5);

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
        // DANCING UNICORNS
        // ==================================

        this.unicorns.forEach(unicorn => {

            const phase =

                this.elapsed * 3 +

                unicorn.phase;

            const targetJump =

                Math.max(0, Math.sin(phase)) *

                strength * (0.35 + bass * 0.65) +

                beat * strength * 0.20;

            unicorn.jump += (

                targetJump - unicorn.jump

            ) * smooth;

            unicorn.group.position.y =
                0.1 + unicorn.jump;

            unicorn.group.position.x =

                unicorn.x +

                Math.sin(phase * 0.5) *

                strength * 0.20;

            unicorn.group.rotation.z += (

                Math.sin(phase) *

                strength * 0.12 -

                unicorn.group.rotation.z

            ) * smooth;

            unicorn.group.rotation.y += (

                unicorn.baseRotation +

                Math.sin(phase * 0.5) *

                strength * 0.25 -

                unicorn.group.rotation.y

            ) * smooth;

            // Head dancing

            unicorn.head.rotation.x += (

                Math.sin(phase) *

                strength * 0.12 -

                unicorn.head.rotation.x

            ) * smooth;

            unicorn.head.rotation.z += (

                Math.cos(phase * 0.7) *

                strength * 0.10 -

                unicorn.head.rotation.z

            ) * smooth;

            // Dancing legs

            unicorn.legs.forEach((leg, i) => {

                const target =

                    Math.sin(

                        phase + (i % 3 === 0 ? 0 : Math.PI)

                    ) * strength * 0.42;

                leg.rotation.x += (

                    target - leg.rotation.x

                ) * smooth;

            });

            // Rainbow mane movement

            unicorn.mane.rotation.z += (

                Math.sin(phase * 1.3) *

                strength * (0.08 + mid * 0.10) -

                unicorn.mane.rotation.z

            ) * smooth;

            // Magical tail movement

            unicorn.tail.rotation.y += (

                Math.sin(phase * 1.2) *

                strength * (0.20 + mid * 0.35) -

                unicorn.tail.rotation.y

            ) * smooth;

            unicorn.tail.rotation.x += (

                Math.cos(phase) *

                strength * 0.15 -

                unicorn.tail.rotation.x

            ) * smooth;

        });

        // ==================================
        // FLOATING MAGICAL ISLANDS
        // ==================================

        this.islands.forEach(island => {

            const phase =

                this.elapsed * 0.5 +

                island.phase;

            island.mesh.position.y =

                island.y +

                Math.sin(phase) *

                strength * 0.45;

            island.mesh.rotation.z =

                Math.sin(phase * 0.5) *

                strength * 0.035;

        });

        // ==================================
        // GENTLE CRYSTAL GLOW
        // ==================================

        this.crystals.forEach(crystal => {

            crystal.material.emissiveIntensity += (

                (0.08 + treble * strength * 0.12) -

                crystal.material.emissiveIntensity

            ) * smooth;

        });

        // ==================================
        // FLOATING CLOUDS
        // ==================================

        this.clouds.forEach(cloud => {

            const phase =

                this.elapsed * 0.12 +

                cloud.phase;

            cloud.mesh.position.x =

                cloud.x +

                Math.sin(phase) *

                strength * 1.2;

            cloud.mesh.position.y =

                cloud.y +

                Math.cos(phase) *

                strength * 0.3;

        });

        // ==================================
        // MAGICAL RAINBOW TRAILS
        // ==================================

        this.particles.forEach((particle, i) => {

            const unicorn =

                this.unicorns[i % this.unicorns.length];

            const phase =

                this.elapsed * 1.2 +

                particle.phase;

            const trailRadius =

                1.5 + (i % 12) * 0.16;

            const trailX =

                unicorn.group.position.x +

                Math.cos(phase) * trailRadius;

            const trailY =

                1.2 +

                Math.sin(phase * 0.8) * 0.8 +

                unicorn.jump;

            const trailZ =

                -1.8 -

                (i % 12) * 0.20;

            particle.mesh.position.set(

                THREE.MathUtils.lerp(

                    particle.x,

                    trailX,

                    strength * 0.75

                ),

                THREE.MathUtils.lerp(

                    particle.y,

                    trailY,

                    strength * 0.75

                ),

                THREE.MathUtils.lerp(

                    particle.z,

                    trailZ,

                    strength * 0.75

                )

            );

            particle.mesh.rotation.x +=

                realDelta * this.motion * 0.4;

            particle.mesh.rotation.y +=

                realDelta * this.motion * 0.6;

            particle.mesh.scale.setScalar(

                particle.size *

                (1 + treble * strength * 0.4)

            );

        });

        // ==================================
        // RESPONSIVE CINEMATIC CAMERA
        // ==================================

        const distance =

            24 * Math.max(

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

        geometries.forEach(

            geometry => geometry.dispose()

        );

        materials.forEach(

            material => material.dispose()

        );

        this.scene.remove(this.world);

        this.unicorns = [];
        this.particles = [];
        this.clouds = [];
        this.islands = [];
        this.crystals = [];

    }

}
