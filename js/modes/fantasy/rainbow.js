
import * as THREE from "three";

export default class RainbowMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.characters = [];
        this.rainbows = [];
        this.balloons = [];
        this.clouds = [];
        this.particles = [];
        this.waterfalls = [];

        this.elapsed = 0;
        this.motion = 0;
        this.strength = 0;

        this.colors = [
            0xff7595,
            0xffb36b,
            0xffe477,
            0x85dfac,
            0x82cfff,
            0x9695ef,
            0xd4a2ef
        ];

        this.scene.background = new THREE.Color(0xb9dcff);
        this.scene.fog = new THREE.FogExp2(0xb9dcff, 0.012);

        this.camera.position.set(0, 7, 26);
        this.camera.lookAt(0, 4, 0);

        this.createLights();
        this.createSky();
        this.createGround();
        this.createMountains();
        this.createRainbows();
        this.createClouds();
        this.createBalloons();
        this.createWaterfalls();
        this.createGarden();
        this.createCharacters();
        this.createParticles();

    }

    // ======================================
    // GRAPHICS HELPERS
    // ======================================

    material(color) {

        return new THREE.MeshStandardMaterial({
            color,
            roughness: 0.35,
            metalness: 0.04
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
                curve, 40, radius, 10, false
            ),
            color,
            0, 0, 0
        );

    }

    // ======================================
    // CINEMATIC LIGHTING
    // ======================================

    createLights() {

        this.world.add(
            new THREE.HemisphereLight(
                0xfff1fa,
                0xa6bde8,
                2.1
            )
        );

        const sun = new THREE.DirectionalLight(
            0xffebcb, 2.8
        );

        sun.position.set(-10, 18, 12);
        this.world.add(sun);

        const fill = new THREE.DirectionalLight(
            0xb1d5ff, 1.4
        );

        fill.position.set(12, 10, -8);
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

                        float h = normalize(vPosition).y;

                        vec3 bottom =
                            vec3(1.0, 0.79, 0.89);

                        vec3 middle =
                            vec3(0.64, 0.80, 1.0);

                        vec3 top =
                            vec3(0.32, 0.49, 0.91);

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

        const sun = new THREE.Mesh(
            new THREE.SphereGeometry(4, 40, 32),
            new THREE.MeshBasicMaterial({
                color: 0xffefb5,
                fog: false
            })
        );

        sun.position.set(-35, 30, -100);
        this.world.add(sun);

    }

    // ======================================
    // RAINBOW WONDERLAND GROUND
    // ======================================

    createGround() {

        const ground = this.mesh(
            this.world,
            new THREE.PlaneGeometry(160, 160),
            0xa4dfbc,
            0, -0.6, 0
        );

        ground.rotation.x = -Math.PI / 2;

        // Circular dancing platform

        this.mesh(
            this.world,
            new THREE.CylinderGeometry(
                10, 10.4, 0.7, 96
            ),
            0xffe5ef,
            0, -0.3, 2
        );

        // Seven colourful platform rings

        this.colors.forEach((color, i) => {

            const ring = this.mesh(
                this.world,
                new THREE.TorusGeometry(
                    9.8 - i * 0.35,
                    0.13,
                    12,
                    100
                ),
                color,
                0, 0.08, 2
            );

            ring.rotation.x = Math.PI / 2;

        });

        // Rainbow pathway

        for (let i = 0; i < 24; i++) {

            this.mesh(
                this.world,
                new THREE.BoxGeometry(4, 0.12, 0.65),
                this.colors[i % 7],
                0, -0.45, 12 + i * 0.7
            );

        }

    }

    // ======================================
    // COLOURFUL FANTASY MOUNTAINS
    // ======================================

    createMountains() {

        for (let i = 0; i < 16; i++) {

            const x = -52 + i * 7;
            const z = -32 - Math.random() * 14;
            const height = 5 + Math.random() * 9;

            this.sphere(
                this.world,
                this.colors[i % 7],
                x, 0, z,
                5.5, height, 5
            );

            this.sphere(
                this.world,
                0xfff5ff,
                x, height * 0.75, z,
                3.2, height * 0.27, 3.2
            );

        }

    }

    // ======================================
    // GIANT RAINBOW ARCHES
    // ======================================

    createRainbow(radius, thickness) {

        const rainbow = new THREE.Group();

        this.colors.forEach((color, i) => {

            this.mesh(
                rainbow,
                new THREE.TorusGeometry(
                    radius - i * thickness * 2,
                    thickness,
                    16,
                    100,
                    Math.PI
                ),
                color,
                0, 0, 0
            );

        });

        return rainbow;

    }

    createRainbows() {

        const main = this.createRainbow(15, 0.28);

        main.position.set(0, 1.5, -24);

        this.world.add(main);

        this.rainbows.push({
            mesh: main,
            y: 1.5,
            phase: 0
        });

        for (const side of [-1, 1]) {

            const rainbow = this.createRainbow(6, 0.14);

            rainbow.position.set(
                side * 16, 2, -12
            );

            rainbow.rotation.y = side * 0.25;

            this.world.add(rainbow);

            this.rainbows.push({
                mesh: rainbow,
                y: 2,
                phase: side
            });

        }

    }

    // ======================================
    // SOFT FLOATING CLOUDS
    // ======================================

    createCloud(color = 0xffffff) {

        const cloud = new THREE.Group();

        for (let i = 0; i < 5; i++) {

            this.sphere(
                cloud,
                color,
                (i - 2) * 0.65,
                Math.sin(i * 1.2) * 0.25,
                0,
                0.85, 0.65, 0.65
            );

        }

        this.sphere(
            cloud,
            color,
            0, 0.35, 0,
            1.1, 0.85, 0.75
        );

        return cloud;

    }

    createClouds() {

        for (let i = 0; i < 14; i++) {

            const cloud = this.createCloud(
                i % 2 ? 0xffe6f4 : 0xffffff
            );

            const x = -35 + Math.random() * 70;
            const y = 10 + Math.random() * 10;
            const z = -18 - Math.random() * 28;

            cloud.position.set(x, y, z);

            cloud.scale.setScalar(
                1.1 + Math.random() * 0.7
            );

            this.world.add(cloud);

            this.clouds.push({
                mesh: cloud,
                x, y,
                phase: Math.random() * 6.28
            });

        }

    }

    // ======================================
    // FLOATING RAINBOW BALLOONS
    // ======================================

    createBalloons() {

        for (let i = 0; i < 24; i++) {

            const group = new THREE.Group();

            const color = this.colors[i % 7];

            this.sphere(
                group,
                color,
                0, 0, 0,
                0.48, 0.65, 0.48
            );

            // Balloon highlight

            this.sphere(
                group,
                0xffffff,
                -0.18, 0.23, 0.39,
                0.07, 0.18, 0.035
            );

            // Balloon knot

            this.mesh(
                group,
                new THREE.ConeGeometry(
                    0.10, 0.16, 12
                ),
                color,
                0, -0.68, 0
            );

            // Balloon string

            this.tube(
                group,
                [
                    [0, -0.75, 0],
                    [0.10, -1.2, 0],
                    [-0.08, -1.6, 0],
                    [0.04, -2.1, 0]
                ],
                0.018,
                0xfff0dc
            );

            const side = i % 2 ? -1 : 1;

            const x = side * (
                10 + Math.random() * 12
            );

            const y = 3 + Math.random() * 9;
            const z = 4 - Math.random() * 25;

            group.position.set(x, y, z);

            this.world.add(group);

            this.balloons.push({
                mesh: group,
                x, y, z,
                phase: Math.random() * 6.28
            });

        }

    }

    // ======================================
    // MAGICAL RAINBOW WATERFALLS
    // ======================================

    createWaterfalls() {

        for (const side of [-1, 1]) {

            const group = new THREE.Group();

            // Floating island

            const rock = this.mesh(
                group,
                new THREE.ConeGeometry(
                    3.5, 4.5, 10
                ),
                0xb2a3d9,
                0, 3.8, 0
            );

            rock.rotation.z = Math.PI;

            this.mesh(
                group,
                new THREE.CylinderGeometry(
                    3.6, 3.1, 0.65, 40
                ),
                0x9de0ba,
                0, 6, 0
            );

            // Rainbow waterfall shader

            const material = new THREE.ShaderMaterial({

                uniforms: {
                    uTime: { value: 0 },
                    uStrength: { value: 0 }
                },

                vertexShader: `

                    varying vec2 vUv;

                    void main() {

                        vUv = uv;

                        gl_Position =
                            projectionMatrix *
                            modelViewMatrix *
                            vec4(position, 1.0);

                    }

                `,

                fragmentShader: `

                    uniform float uTime;
                    uniform float uStrength;

                    varying vec2 vUv;

                    void main() {

                        vec3 color = 0.65 + 0.30 * cos(

                            6.28318 * (
                                vUv.x +
                                vec3(0.0, 0.33, 0.67)
                            )

                        );

                        float wave = sin(
                            vUv.y * 45.0 +
                            uTime * 3.0 +
                            sin(vUv.x * 18.0) * 2.0
                        );

                        color += wave * 0.06 *
                            (0.5 + uStrength);

                        float edge =
                            smoothstep(0.0, 0.12, vUv.x) *
                            smoothstep(0.0, 0.12, 1.0 - vUv.x);

                        float fade =
                            smoothstep(0.0, 0.15, vUv.y);

                        gl_FragColor =
                            vec4(color, edge * fade * 0.82);

                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>

                    }

                `,

                transparent: true,
                side: THREE.DoubleSide,
                depthWrite: false

            });

            const waterfall = new THREE.Mesh(
                new THREE.PlaneGeometry(2.8, 6.1),
                material
            );

            waterfall.position.set(0, 3, 3.2);

            group.add(waterfall);

            // Pool below the waterfall

            this.mesh(
                group,
                new THREE.CylinderGeometry(
                    2.8, 2.8, 0.15, 48
                ),
                0x85d5e8,
                0, -0.3, 3.2
            );

            // Water ripples

            const rings = [];

            for (let i = 0; i < 3; i++) {

                const ring = this.mesh(
                    group,
                    new THREE.TorusGeometry(
                        0.8, 0.035, 8, 48
                    ),
                    this.colors[i + 3],
                    0, -0.2, 3.2
                );

                ring.rotation.x = Math.PI / 2;

                rings.push(ring);

            }

            group.position.set(
                side * 13, 0, -12
            );

            this.world.add(group);

            this.waterfalls.push({
                material,
                rings
            });

        }

    }

    // ======================================
    // RAINBOW FLOWER GARDEN
    // ======================================

    createGarden() {

        const count =
            this.quality.particles >= 6000 ? 48 : 24;

        for (let i = 0; i < count; i++) {

            const flower = new THREE.Group();

            this.mesh(
                flower,
                new THREE.CylinderGeometry(
                    0.035, 0.05, 0.8, 8
                ),
                0x579c69,
                0, 0.4, 0
            );

            for (let j = 0; j < 7; j++) {

                const angle = j / 7 * Math.PI * 2;

                this.sphere(
                    flower,
                    this.colors[j],
                    Math.cos(angle) * 0.23,
                    0.85,
                    Math.sin(angle) * 0.23,
                    0.17, 0.09, 0.17
                );

            }

            this.sphere(
                flower,
                0xffe28c,
                0, 0.91, 0,
                0.14, 0.10, 0.14
            );

            const angle = Math.random() * Math.PI * 2;

            const radius = 11 + Math.random() * 8;

            flower.position.set(
                Math.cos(angle) * radius,
                -0.5,
                2 + Math.sin(angle) * radius
            );

            this.world.add(flower);

        }

    }

    // ======================================
    // CUTE SMILING FACE
    // ======================================

    createFace(parent, y, z) {

        for (const side of [-1, 1]) {

            this.sphere(
                parent,
                0xffffff,
                side * 0.27, y, z,
                0.17, 0.22, 0.10
            );

            this.sphere(
                parent,
                0x40324f,
                side * 0.27, y, z + 0.08,
                0.085, 0.12, 0.055
            );

            this.sphere(
                parent,
                0xffffff,
                side * 0.27 + 0.025,
                y + 0.05,
                z + 0.125,
                0.025, 0.035, 0.02
            );

            this.sphere(
                parent,
                0xffa5be,
                side * 0.46,
                y - 0.22,
                z,
                0.13, 0.075, 0.045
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
            0x65436b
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
                side * 0.8, 1.4, 0
            );

            this.sphere(
                arm,
                color,
                side * 0.25, -0.12, 0,
                0.42, 0.15, 0.15
            );

            this.sphere(
                arm,
                0xfff2eb,
                side * 0.6, -0.12, 0,
                0.19, 0.19, 0.19
            );

            group.add(arm);
            arms.push(arm);

            const leg = new THREE.Group();

            leg.position.set(
                side * 0.32, 0.65, 0
            );

            this.sphere(
                leg,
                color,
                0, -0.22, 0,
                0.16, 0.32, 0.16
            );

            this.sphere(
                leg,
                0xffe9f3,
                0, -0.47, 0.12,
                0.26, 0.16, 0.32
            );

            group.add(leg);
            legs.push(leg);

        }

        return { arms, legs };

    }

    // ======================================
    // DANCING RAINBOW CHARACTER
    // ======================================

    createRainbowCharacter() {

        const group = new THREE.Group();

        const rainbow = this.createRainbow(
            1.05, 0.065
        );

        rainbow.position.set(0, 1.35, 0);

        group.add(rainbow);

        // Smiling cloud body

        this.sphere(
            group,
            0xffffff,
            0, 1.25, 0,
            0.95, 0.65, 0.48
        );

        for (const side of [-1, 1]) {

            this.sphere(
                group,
                0xffffff,
                side * 0.75, 1.2, 0,
                0.45, 0.40, 0.42
            );

        }

        this.createFace(group, 1.4, 0.48);

        return {
            group,
            ...this.createLimbs(group, 0xbba6f3)
        };

    }

    // ======================================
    // DANCING CLOUD CHARACTER
    // ======================================

    createCloudCharacter() {

        const group = new THREE.Group();

        const cloud = this.createCloud(0xffffff);

        cloud.scale.setScalar(0.65);
        cloud.position.y = 1.6;

        group.add(cloud);

        this.createFace(group, 1.75, 0.5);

        return {
            group,
            ...this.createLimbs(group, 0xa9d5ff)
        };

    }

    // ======================================
    // DANCING STAR CHARACTER
    // ======================================

    createStarCharacter() {

        const group = new THREE.Group();

        const shape = new THREE.Shape();

        for (let i = 0; i < 10; i++) {

            const angle =
                i * Math.PI / 5 + Math.PI / 2;

            const radius =
                i % 2 === 0 ? 1.15 : 0.58;

            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {
                shape.moveTo(x, y);
            } else {
                shape.lineTo(x, y);
            }

        }

        shape.closePath();

        this.mesh(
            group,
            new THREE.ExtrudeGeometry(shape, {
                depth: 0.35,
                bevelEnabled: true,
                bevelThickness: 0.08,
                bevelSize: 0.07,
                bevelSegments: 3
            }),
            0xffdd77,
            0, 1.65, -0.15
        );

        this.createFace(group, 1.8, 0.30);

        return {
            group,
            ...this.createLimbs(group, 0xffd36e)
        };

    }

    // ======================================
    // DANCING HEART CHARACTER
    // ======================================

    createHeartCharacter() {

        const group = new THREE.Group();

        const shape = new THREE.Shape();

        shape.moveTo(0, -0.95);

        shape.bezierCurveTo(
            -1.6, 0.1,
            -1.1, 1.35,
            0, 0.75
        );

        shape.bezierCurveTo(
            1.1, 1.35,
            1.6, 0.1,
            0, -0.95
        );

        shape.closePath();

        this.mesh(
            group,
            new THREE.ExtrudeGeometry(shape, {
                depth: 0.4,
                bevelEnabled: true,
                bevelThickness: 0.08,
                bevelSize: 0.08,
                bevelSegments: 3
            }),
            0xff91bc,
            0, 1.7, -0.2
        );

        this.createFace(group, 1.85, 0.30);

        return {
            group,
            ...this.createLimbs(group, 0xff91bc)
        };

    }

    // ======================================
    // DANCING SUN CHARACTER
    // ======================================

    createSunCharacter() {

        const group = new THREE.Group();

        this.sphere(
            group,
            0xffdc78,
            0, 1.7, 0,
            0.85, 0.85, 0.48
        );

        const rays = new THREE.Group();

        rays.position.y = 1.7;

        for (let i = 0; i < 12; i++) {

            const angle = i / 12 * Math.PI * 2;

            const ray = this.mesh(
                rays,
                new THREE.ConeGeometry(
                    0.18, 0.48, 20
                ),
                0xffbd69,
                Math.cos(angle) * 1.05,
                Math.sin(angle) * 1.05,
                0
            );

            ray.rotation.z = angle - Math.PI / 2;

        }

        group.add(rays);

        this.createFace(group, 1.85, 0.47);

        return {
            group,
            rays,
            ...this.createLimbs(group, 0xffd477)
        };

    }

    // ======================================
    // CREATE FIVE DANCING CHARACTERS
    // ======================================

    createCharacters() {

        const characters = [
            this.createCloudCharacter(),
            this.createStarCharacter(),
            this.createRainbowCharacter(),
            this.createHeartCharacter(),
            this.createSunCharacter()
        ];

        characters.forEach((character, i) => {

            const x = (i - 2) * 3.5;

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
    // FLOATING RAINBOW PARTICLES
    // ======================================

    createParticles() {

        const count = Math.min(
            400,
            Math.max(
                50,
                Math.floor(this.quality.particles / 30)
            )
        );

        const geometry =
            new THREE.OctahedronGeometry(1, 0);

        const materials = this.colors.map(color =>

            new THREE.MeshStandardMaterial({
                color,
                emissive: color,
                emissiveIntensity: 0.08,
                roughness: 0.35
            })

        );

        for (let i = 0; i < count; i++) {

            const particle = new THREE.Mesh(
                geometry,
                materials[i % 7]
            );

            const size =
                0.035 + Math.random() * 0.085;

            const x = (Math.random() - 0.5) * 30;
            const y = Math.random() * 12;
            const z = 6 - Math.random() * 22;

            particle.scale.setScalar(size);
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
        // LIVE CHARACTER DANCING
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
                strength * 0.25 -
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

            // Rotating sun rays

            if (character.rays) {

                character.rays.rotation.z +=
                    realDelta * this.motion * 0.2;

            }

            const stretch =
                1 + Math.sin(phase) * strength * 0.05;

            character.group.scale.set(
                1 / Math.sqrt(stretch),
                stretch,
                1 / Math.sqrt(stretch)
            );

        });

        // ==================================
        // MUSIC-REACTIVE RAINBOW WAVES
        // ==================================

        this.rainbows.forEach(rainbow => {

            const phase =
                this.elapsed * 0.8 + rainbow.phase;

            rainbow.mesh.position.y =
                rainbow.y +
                Math.sin(phase) *
                strength * (0.2 + mid * 0.25);

            rainbow.mesh.scale.y =
                1 + Math.sin(phase) *
                strength * 0.035;

            rainbow.mesh.rotation.z =
                Math.sin(phase * 0.5) *
                strength * 0.025;

        });

        // ==================================
        // FLOATING BALLOONS
        // ==================================

        this.balloons.forEach(balloon => {

            const phase =
                this.elapsed * 0.7 + balloon.phase;

            balloon.mesh.position.set(

                balloon.x +
                Math.sin(phase) *
                strength * 0.6,

                balloon.y +
                Math.cos(phase) *
                strength * (0.4 + mid * 0.4),

                balloon.z +
                Math.sin(phase * 0.5) *
                strength * 0.3

            );

            balloon.mesh.rotation.z =
                Math.sin(phase) *
                strength * 0.12;

        });

        // ==================================
        // FLOATING CLOUDS
        // ==================================

        this.clouds.forEach(cloud => {

            const phase =
                this.elapsed * 0.12 + cloud.phase;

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
        // FLOWING RAINBOW WATERFALLS
        // ==================================

        this.waterfalls.forEach(waterfall => {

            waterfall.material.uniforms.uTime.value +=
                realDelta *
                this.motion *
                (0.6 + mid * 0.8);

            waterfall.material.uniforms.uStrength.value =
                strength;

            waterfall.rings.forEach((ring, i) => {

                const wave =
                    Math.sin(
                        this.elapsed * 1.2 + i * 2
                    ) * strength * 0.15;

                const scale =
                    1 + i * 0.7 + wave;

                ring.scale.set(scale, scale, 1);

            });

        });

        // ==================================
        // TREBLE-REACTIVE RAINBOW PARTICLES
        // ==================================

        this.particles.forEach(particle => {

            const phase =
                this.elapsed * 1.1 + particle.phase;

            particle.mesh.position.set(

                particle.x +
                Math.sin(phase) *
                strength * 0.8,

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

        const distance = 26 * Math.max(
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

        this.camera.lookAt(0, 4, 0);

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
        this.rainbows = [];
        this.balloons = [];
        this.clouds = [];
        this.particles = [];
        this.waterfalls = [];

    }

}
