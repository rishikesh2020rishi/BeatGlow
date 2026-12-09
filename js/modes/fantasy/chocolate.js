
import * as THREE from "three";

export default class ChocolateMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.characters = [];
        this.fountains = [];
        this.particles = [];
        this.clouds = [];

        this.elapsed = 0;
        this.motion = 0;
        this.strength = 0;

        this.scene.background = new THREE.Color(0xf2c6a4);
        this.scene.fog = new THREE.FogExp2(0xf2c6a4, 0.015);

        this.camera.position.set(0, 7, 25);
        this.camera.lookAt(0, 3, 0);

        this.createLights();
        this.createSky();
        this.createGround();
        this.createMountains();
        this.createRiver();
        this.createBridge();
        this.createFountains();
        this.createDecorations();
        this.createCharacters();
        this.createClouds();
        this.createParticles();

    }

    // ======================================
    // GRAPHICS HELPERS
    // ======================================

    material(color) {

        return new THREE.MeshStandardMaterial({
            color,
            roughness: 0.3,
            metalness: 0.03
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
                curve, 40, radius, 12, false
            ),
            color,
            0, 0, 0
        );

    }

    // ======================================
    // WARM CINEMATIC LIGHTING
    // ======================================

    createLights() {

        this.world.add(
            new THREE.HemisphereLight(
                0xffecd6,
                0xc38c69,
                2.2
            )
        );

        const sunlight = new THREE.DirectionalLight(
            0xffdfb0, 2.8
        );

        sunlight.position.set(-10, 18, 12);
        this.world.add(sunlight);

        const fill = new THREE.DirectionalLight(
            0xffc9db, 1.3
        );

        fill.position.set(12, 8, -8);
        this.world.add(fill);

    }

    // ======================================
    // CHOCOLATE SUNSET SKY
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

                        float h = normalize(vPosition).y;

                        vec3 bottom =
                            vec3(1.0, 0.76, 0.52);

                        vec3 middle =
                            vec3(0.96, 0.53, 0.55);

                        vec3 top =
                            vec3(0.52, 0.40, 0.72);

                        vec3 color = mix(
                            bottom,
                            middle,
                            smoothstep(0.0, 0.45, h)
                        );

                        color = mix(
                            color,
                            top,
                            smoothstep(0.3, 0.95, h)
                        );

                        gl_FragColor = vec4(color, 1.0);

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
    // CHOCOLATE LAND GROUND
    // ======================================

    createGround() {

        const ground = this.mesh(
            this.world,
            new THREE.PlaneGeometry(160, 160),
            0xd9a477,
            0, -0.6, 0
        );

        ground.rotation.x = -Math.PI / 2;

        // Giant cookie dancing stage

        this.mesh(
            this.world,
            new THREE.CylinderGeometry(
                9.5, 10, 0.7, 96
            ),
            0xc68b52,
            0, -0.25, 2
        );

        const border = this.mesh(
            this.world,
            new THREE.TorusGeometry(
                9.5, 0.18, 16, 100
            ),
            0x754026,
            0, 0.12, 2
        );

        border.rotation.x = Math.PI / 2;

        // Chocolate chips around the stage

        for (let i = 0; i < 35; i++) {

            const angle = i / 35 * Math.PI * 2;

            const radius = 8.2 + Math.random() * 0.6;

            this.sphere(
                this.world,
                0x63331f,
                Math.cos(angle) * radius,
                0.12,
                2 + Math.sin(angle) * radius,
                0.18, 0.08, 0.18
            );

        }

    }

    // ======================================
    // CHOCOLATE MOUNTAINS
    // ======================================

    createMountains() {

        const colors = [
            0x75412c,
            0x9b5c38,
            0xb77c4e,
            0x613522
        ];

        for (let i = 0; i < 15; i++) {

            const x = -49 + i * 7;
            const z = -30 - Math.random() * 15;
            const height = 5 + Math.random() * 9;

            this.sphere(
                this.world,
                colors[i % colors.length],
                x, 0, z,
                5.5, height, 5
            );

            // White chocolate mountain tops

            this.sphere(
                this.world,
                0xffe6c6,
                x, height * 0.75, z,
                3.3, height * 0.27, 3.3
            );

        }

    }

    // ======================================
    // FLOWING CHOCOLATE RIVER
    // ======================================

    createRiver() {

        this.riverMaterial = new THREE.ShaderMaterial({

            uniforms: {
                uTime: { value: 0 },
                uStrength: { value: 0 }
            },

            vertexShader: `

                uniform float uTime;
                uniform float uStrength;

                varying vec2 vUv;

                void main() {

                    vUv = uv;

                    vec3 p = position;

                    p.z += sin(
                        p.x * 1.5 + uTime * 2.0
                    ) * (0.015 + uStrength * 0.04);

                    gl_Position =
                        projectionMatrix *
                        modelViewMatrix *
                        vec4(p, 1.0);
                }

            `,

            fragmentShader: `

                uniform float uTime;
                uniform float uStrength;

                varying vec2 vUv;

                void main() {

                    float wave = sin(
                        vUv.y * 65.0 -
                        uTime * 2.5 +
                        sin(vUv.x * 18.0 + uTime) * 2.0
                    );

                    float ripple = sin(
                        vUv.x * 40.0 +
                        vUv.y * 20.0 -
                        uTime
                    );

                    float pattern =
                        wave * 0.5 + ripple * 0.25 + 0.5;

                    vec3 darkChocolate =
                        vec3(0.12, 0.045, 0.018);

                    vec3 milkChocolate =
                        vec3(0.48, 0.23, 0.10);

                    vec3 color = mix(
                        darkChocolate,
                        milkChocolate,
                        clamp(pattern, 0.0, 1.0)
                    );

                    float shine = pow(
                        max(wave, 0.0), 12.0
                    );

                    color += vec3(0.24, 0.12, 0.05)
                        * shine
                        * (0.5 + uStrength * 0.4);

                    gl_FragColor = vec4(color, 1.0);

                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>

                }

            `,

            side: THREE.DoubleSide

        });

        const river = new THREE.Mesh(

            new THREE.PlaneGeometry(
                65, 6.5, 100, 20
            ),

            this.riverMaterial

        );

        river.rotation.x = -Math.PI / 2;
        river.position.set(0, -0.35, -11);

        this.world.add(river);

        // Chocolate river banks

        for (const side of [-1, 1]) {

            this.box(
                this.world,
                0xb8794c,
                0, -0.35, -11 + side * 3.4,
                65, 0.35, 0.6
            );

        }

    }

    // ======================================
    // BISCUIT BRIDGE
    // ======================================

    createBridge() {

        const bridge = new THREE.Group();

        for (let i = 0; i < 15; i++) {

            const z = (i - 7) * 0.55;

            const height =
                Math.cos((i - 7) / 7 * Math.PI / 2) * 0.7;

            this.box(
                bridge,
                i % 2 ? 0xdba66c : 0xe8bc85,
                0, height, z,
                3.4, 0.25, 0.52
            );

            if (i % 2 === 0) {

                for (const side of [-1, 1]) {

                    this.mesh(
                        bridge,
                        new THREE.CylinderGeometry(
                            0.09, 0.12, 0.9, 12
                        ),
                        0x8c4b2c,
                        side * 1.6,
                        height + 0.5,
                        z
                    );

                }

            }

        }

        for (const side of [-1, 1]) {

            const points = [];

            for (let i = 0; i < 15; i++) {

                points.push([
                    side * 1.6,
                    0.9 + Math.cos(
                        (i - 7) / 7 * Math.PI / 2
                    ) * 0.7,
                    (i - 7) * 0.55
                ]);

            }

            this.tube(
                bridge,
                points,
                0.09,
                0x754026
            );

        }

        bridge.position.set(0, 0, -11);

        this.world.add(bridge);

    }

    // ======================================
    // CHOCOLATE FOUNTAINS
    // ======================================

    createFountains() {

        for (const side of [-1, 1]) {

            const fountain = new THREE.Group();

            this.mesh(
                fountain,
                new THREE.CylinderGeometry(
                    2.1, 2.3, 0.6, 48
                ),
                0xe5b982,
                0, 0.3, 0
            );

            this.mesh(
                fountain,
                new THREE.CylinderGeometry(
                    1.9, 1.9, 0.08, 48
                ),
                0x69351d,
                0, 0.64, 0
            );

            this.mesh(
                fountain,
                new THREE.CylinderGeometry(
                    0.25, 0.4, 3.5, 24
                ),
                0x7b4327,
                0, 2.2, 0
            );

            // Three chocolate fountain tiers

            for (let i = 0; i < 3; i++) {

                const radius = 1.45 - i * 0.4;
                const y = 1.5 + i * 1.1;

                this.mesh(
                    fountain,
                    new THREE.CylinderGeometry(
                        radius,
                        radius * 0.6,
                        0.35,
                        48
                    ),
                    0x8d4b28,
                    0, y, 0
                );

                this.sphere(
                    fountain,
                    0x61301b,
                    0, y + 0.17, 0,
                    radius * 0.94,
                    0.09,
                    radius * 0.94
                );

            }

            this.sphere(
                fountain,
                0x66331c,
                0, 4.1, 0,
                0.3, 0.35, 0.3
            );

            const drops = [];

            for (let i = 0; i < 55; i++) {

                const drop = this.sphere(
                    fountain,
                    0x804522,
                    0, 0, 0,
                    0.07, 0.14, 0.07
                );

                drops.push({
                    mesh: drop,
                    phase: i / 55,
                    angle: Math.random() * Math.PI * 2
                });

            }

            fountain.position.set(
                side * 11.5, -0.5, -3
            );

            this.world.add(fountain);

            this.fountains.push({
                group: fountain,
                drops
            });

        }

    }

    // ======================================
    // GIANT CHOCOLATE BAR
    // ======================================

    createChocolateBar(parent, color) {

        const group = new THREE.Group();

        this.box(
            group,
            color,
            0, 1.65, 0,
            1.55, 2.5, 0.5
        );

        // Raised chocolate squares

        for (let row = 0; row < 4; row++) {

            for (let col = 0; col < 2; col++) {

                this.box(
                    group,
                    color,
                    (col - 0.5) * 0.72,
                    0.75 + row * 0.60,
                    0.30,
                    0.64, 0.52, 0.16
                );

            }

        }

        parent.add(group);

        return group;

    }

    // ======================================
    // CHOCOLATE TREES AND SWEETS
    // ======================================

    createDecorations() {

        for (let i = 0; i < 14; i++) {

            const tree = new THREE.Group();

            this.mesh(
                tree,
                new THREE.CylinderGeometry(
                    0.13, 0.24, 3.5, 16
                ),
                0x74402a,
                0, 1.75, 0
            );

            // Chocolate truffle tree tops

            for (let j = 0; j < 5; j++) {

                this.sphere(
                    tree,
                    j % 2 ? 0x9c5d37 : 0x69371f,
                    Math.sin(j * 2) * 0.8,
                    3.4 + j * 0.25,
                    Math.cos(j * 2) * 0.7,
                    1.1, 1.2, 1.1
                );

            }

            const side = i % 2 ? -1 : 1;

            tree.position.set(
                side * (13 + Math.random() * 7),
                -0.5,
                7 - i * 2.8
            );

            this.world.add(tree);

        }

        // Giant chocolate bars

        for (let i = 0; i < 12; i++) {

            const bar = this.createChocolateBar(
                this.world,
                i % 3 === 0 ? 0xf4dfb9 : 0x754027
            );

            const side = i % 2 ? -1 : 1;

            bar.position.set(
                side * (12 + Math.random() * 6),
                -0.6,
                -16 - Math.random() * 12
            );

            bar.scale.setScalar(
                1.4 + Math.random() * 1.3
            );

            bar.rotation.z =
                (Math.random() - 0.5) * 0.4;

        }

    }

    // ======================================
    // CUTE CHARACTER FACE
    // ======================================

    createFace(parent, y, z) {

        for (const side of [-1, 1]) {

            this.sphere(
                parent, 0xffffff,
                side * 0.28, y, z,
                0.18, 0.23, 0.10
            );

            this.sphere(
                parent, 0x35231e,
                side * 0.28, y, z + 0.08,
                0.09, 0.13, 0.05
            );

            this.sphere(
                parent, 0xffffff,
                side * 0.28 + 0.025,
                y + 0.06,
                z + 0.12,
                0.025, 0.035, 0.02
            );

            // Pink cheeks

            this.sphere(
                parent, 0xffa8ae,
                side * 0.48,
                y - 0.22,
                z,
                0.12, 0.075, 0.045
            );

        }

        this.tube(
            parent,
            [
                [-0.18, y - 0.27, z + 0.03],
                [0, y - 0.38, z + 0.05],
                [0.18, y - 0.27, z + 0.03]
            ],
            0.035,
            0x47251b
        );

    }

    // ======================================
    // ANIMATED CHARACTER LIMBS
    // ======================================

    createLimbs(group, color) {

        const arms = [];
        const legs = [];

        for (const side of [-1, 1]) {

            const arm = new THREE.Group();

            arm.position.set(
                side * 0.75, 1.35, 0
            );

            this.sphere(
                arm, color,
                side * 0.28, -0.1, 0,
                0.42, 0.15, 0.15
            );

            this.sphere(
                arm, 0xffe8cb,
                side * 0.62, -0.1, 0,
                0.19, 0.19, 0.19
            );

            group.add(arm);
            arms.push(arm);

            const leg = new THREE.Group();

            leg.position.set(
                side * 0.32, 0.65, 0
            );

            this.sphere(
                leg, color,
                0, -0.22, 0,
                0.16, 0.32, 0.16
            );

            this.sphere(
                leg, 0xffe1bc,
                0, -0.47, 0.12,
                0.26, 0.16, 0.32
            );

            group.add(leg);
            legs.push(leg);

        }

        return { arms, legs };

    }

    // ======================================
    // DANCING CHOCOLATE CHIP COOKIE
    // ======================================

    createCookie() {

        const group = new THREE.Group();

        this.sphere(
            group,
            0xdca064,
            0, 1.7, 0,
            1.05, 1.1, 0.38
        );

        // Chocolate chips

        for (let i = 0; i < 20; i++) {

            const angle = Math.random() * Math.PI * 2;

            const radius = 0.73 + Math.random() * 0.15;

            this.sphere(
                group,
                0x60301c,
                Math.cos(angle) * radius,
                1.7 + Math.sin(angle) * radius,
                0.24,
                0.10, 0.10, 0.09
            );

        }

        this.createFace(group, 1.85, 0.38);

        return {
            group,
            ...this.createLimbs(group, 0xc78b51)
        };

    }

    // ======================================
    // DANCING CHOCOLATE BAR
    // ======================================

    createBarCharacter() {

        const group = new THREE.Group();

        this.createChocolateBar(
            group, 0x92502c
        );

        this.createFace(group, 2.15, 0.40);

        return {
            group,
            ...this.createLimbs(group, 0x92502c)
        };

    }

    // ======================================
    // DANCING CHOCOLATE TRUFFLE
    // ======================================

    createTruffle() {

        const group = new THREE.Group();

        this.sphere(
            group,
            0x754024,
            0, 1.65, 0,
            0.98, 1.05, 0.80
        );

        // White chocolate drizzle

        for (let i = 0; i < 4; i++) {

            const points = [];

            for (let j = 0; j <= 30; j++) {

                const t = j / 30;
                const x = (t - 0.5) * 1.5;
                const y = 2.1 + i * 0.13
                    + Math.sin(t * 8) * 0.07;

                const surface = Math.max(
                    0.02,
                    1 -
                    (x / 0.98) ** 2 -
                    ((y - 1.65) / 1.05) ** 2
                );

                points.push([
                    x,
                    y,
                    0.8 * Math.sqrt(surface) + 0.02
                ]);

            }

            this.tube(
                group,
                points,
                0.035,
                0xffe3ba
            );

        }

        this.createFace(group, 1.75, 0.80);

        return {
            group,
            ...this.createLimbs(group, 0x754024)
        };

    }

    // ======================================
    // DANCING CHOCOLATE CUPCAKE
    // ======================================

    createCupcake() {

        const group = new THREE.Group();

        this.mesh(
            group,
            new THREE.CylinderGeometry(
                0.85, 0.6, 1.2, 32
            ),
            0xd7a16a,
            0, 1.15, 0
        );

        // Chocolate frosting

        for (let i = 0; i < 4; i++) {

            this.sphere(
                group,
                i % 2 ? 0x9c5832 : 0x754026,
                0, 1.8 + i * 0.28, 0,
                0.95 - i * 0.18,
                0.38,
                0.95 - i * 0.18
            );

        }

        // Cherry topping

        this.sphere(
            group,
            0xe84d61,
            0, 2.95, 0,
            0.23, 0.23, 0.23
        );

        this.createFace(group, 1.4, 0.75);

        return {
            group,
            ...this.createLimbs(group, 0xa76b40)
        };

    }

    // ======================================
    // DANCING GINGERBREAD CHARACTER
    // ======================================

    createGingerbread() {

        const group = new THREE.Group();

        this.sphere(
            group,
            0xc88a50,
            0, 1.25, 0,
            0.70, 0.85, 0.35
        );

        this.sphere(
            group,
            0xc88a50,
            0, 2.3, 0,
            0.75, 0.73, 0.38
        );

        const colors = [
            0xff8c9f,
            0x98d8b6,
            0xffda83
        ];

        for (let i = 0; i < 3; i++) {

            this.sphere(
                group,
                colors[i],
                0, 0.9 + i * 0.3, 0.35,
                0.12, 0.12, 0.07
            );

        }

        this.createFace(group, 2.4, 0.38);

        return {
            group,
            ...this.createLimbs(group, 0xc88a50)
        };

    }

    // ======================================
    // CREATE FIVE DANCING CHARACTERS
    // ======================================

    createCharacters() {

        const characters = [

            this.createCookie(),
            this.createBarCharacter(),
            this.createTruffle(),
            this.createCupcake(),
            this.createGingerbread()

        ];

        characters.forEach((character, i) => {

            const x = (i - 2) * 3.25;

            character.group.position.set(
                x, 0.15, 2
            );

            this.world.add(character.group);

            this.characters.push({
                ...character,
                x,
                phase: i * 1.1,
                jump: 0
            });

        });

    }

    // ======================================
    // MARSHMALLOW CLOUDS
    // ======================================

    createClouds() {

        for (let i = 0; i < 10; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                this.sphere(
                    cloud,
                    i % 2 ? 0xffead6 : 0xffd6c5,
                    (j - 2) * 1.1,
                    Math.sin(j) * 0.35,
                    0,
                    1.4, 0.85, 0.9
                );

            }

            const x = -35 + Math.random() * 70;
            const y = 10 + Math.random() * 9;
            const z = -20 - Math.random() * 25;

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
    // FLOATING CHOCOLATE PARTICLES
    // ======================================

    createParticles() {

        const count = Math.min(
            200,
            Math.max(
                30,
                Math.floor(this.quality.particles / 60)
            )
        );

        const colors = [
            0x754026,
            0xc58a55,
            0xffdfb5,
            0xe9a4a5,
            0x9c5b36
        ];

        const geometry =
            new THREE.IcosahedronGeometry(1, 1);

        const materials = colors.map(
            color => this.material(color)
        );

        for (let i = 0; i < count; i++) {

            const particle = new THREE.Mesh(
                geometry,
                materials[i % materials.length]
            );

            const size =
                0.045 + Math.random() * 0.12;

            particle.scale.setScalar(size);

            const x = (Math.random() - 0.5) * 30;
            const y = Math.random() * 10;
            const z = 6 - Math.random() * 20;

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
        // DANCING CHOCOLATE CHARACTERS
        // ==================================

        this.characters.forEach(character => {

            const phase =
                this.elapsed * 3.2 + character.phase;

            const targetJump =
                Math.max(0, Math.sin(phase)) *
                strength * (0.4 + bass * 0.6) +
                beat * strength * 0.25;

            character.jump += (
                targetJump - character.jump
            ) * smooth;

            character.group.position.y =
                0.15 + character.jump;

            character.group.position.x =
                character.x +
                Math.sin(phase * 0.5) *
                strength * 0.2;

            character.group.rotation.z += (
                Math.sin(phase) *
                strength * 0.15 -
                character.group.rotation.z
            ) * smooth;

            character.group.rotation.y += (
                Math.sin(phase * 0.6) *
                strength * (0.2 + mid * 0.2) -
                character.group.rotation.y
            ) * smooth;

            // Dancing arms

            character.arms.forEach((arm, i) => {

                const side = i === 0 ? -1 : 1;

                const target =
                    side *
                    Math.sin(phase + i * 0.8) *
                    strength * 0.65;

                arm.rotation.z += (
                    target - arm.rotation.z
                ) * smooth;

            });

            // Dancing legs

            character.legs.forEach((leg, i) => {

                const target =
                    Math.sin(phase + i * Math.PI) *
                    strength * 0.35;

                leg.rotation.x += (
                    target - leg.rotation.x
                ) * smooth;

            });

            const stretch =
                1 + Math.sin(phase) * strength * 0.05;

            character.group.scale.set(
                1 / Math.sqrt(stretch),
                stretch,
                1 / Math.sqrt(stretch)
            );

        });

        // ==================================
        // MUSIC-REACTIVE CHOCOLATE RIVER
        // ==================================

        this.riverMaterial.uniforms.uTime.value +=
            realDelta *
            this.motion *
            (0.6 + mid * 0.8);

        this.riverMaterial.uniforms.uStrength.value =
            strength;

        // ==================================
        // FLOWING CHOCOLATE FOUNTAINS
        // ==================================

        this.fountains.forEach(fountain => {

            fountain.drops.forEach(drop => {

                drop.phase = (
                    drop.phase +
                    realDelta *
                    this.motion *
                    (0.35 + bass * 0.25)
                ) % 1;

                const p = drop.phase;

                const radius =
                    0.2 + p * 1.5;

                const height =
                    4.1 - p * p * 3.45;

                drop.mesh.position.set(
                    Math.cos(drop.angle) * radius,
                    height,
                    Math.sin(drop.angle) * radius
                );

                drop.mesh.scale.y =
                    0.14 + strength * 0.06;

            });

        });

        // ==================================
        // FLOATING MARSHMALLOW CLOUDS
        // ==================================

        this.clouds.forEach(cloud => {

            const phase =
                this.elapsed * 0.12 + cloud.phase;

            cloud.mesh.position.x =
                cloud.x +
                Math.sin(phase) * strength * 1.4;

            cloud.mesh.position.y =
                cloud.y +
                Math.cos(phase) * strength * 0.3;

        });

        // ==================================
        // TREBLE-REACTIVE PARTICLES
        // ==================================

        this.particles.forEach(particle => {

            const phase =
                this.elapsed * 1.1 + particle.phase;

            particle.mesh.position.set(

                particle.x +
                Math.sin(phase) * strength * 0.8,

                particle.y +
                Math.cos(phase * 1.2) *
                strength * (0.4 + treble),

                particle.z +
                Math.sin(phase * 0.6) *
                strength * 0.5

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

        const distance = 25 * Math.max(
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

        this.scene.remove(this.world);

        this.characters = [];
        this.fountains = [];
        this.particles = [];
        this.clouds = [];

    }

}
