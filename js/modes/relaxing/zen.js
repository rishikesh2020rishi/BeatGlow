
import * as THREE from "three";

export default class ZenMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.trees = [];
        this.petals = [];
        this.fish = [];
        this.ripples = [];

        this.elapsed = 0;
        this.motion = 0;
        this.rippleTimer = 0;

        this.scene.background =
            new THREE.Color(0xe8c9d2);

        this.scene.fog =
            new THREE.FogExp2(0xe8c9d2, 0.018);

        this.camera.position.set(0, 7, 24);
        this.camera.lookAt(0, 2, -3);

        this.createLights();
        this.createSky();
        this.createGround();
        this.createPond();
        this.createMountains();
        this.createGarden();
        this.createBridge();
        this.createLanterns();
        this.createFish();
        this.createPetals();
        this.createRipples();

    }

    // ======================================
    // MATERIALS AND BASIC OBJECTS
    // ======================================

    material(color, roughness = 0.7) {

        return new THREE.MeshStandardMaterial({
            color,
            roughness,
            metalness: 0.02
        });

    }

    mesh(parent, geometry, color, x, y, z) {

        const object = new THREE.Mesh(
            geometry,
            this.material(color)
        );

        object.position.set(x, y, z);
        parent.add(object);

        return object;

    }

    sphere(parent, color, x, y, z, sx, sy, sz) {

        const object = this.mesh(
            parent,
            new THREE.SphereGeometry(1, 24, 16),
            color,
            x, y, z
        );

        object.scale.set(sx, sy, sz);

        return object;

    }

    box(parent, color, x, y, z, w, h, d) {

        return this.mesh(
            parent,
            new THREE.BoxGeometry(w, h, d),
            color,
            x, y, z
        );

    }

    // ======================================
    // CINEMATIC LIGHTING
    // ======================================

    createLights() {

        this.world.add(
            new THREE.HemisphereLight(
                0xffe7dc,
                0x597c55,
                2.0
            )
        );

        const sun = new THREE.DirectionalLight(
            0xffdfb8, 2.5
        );

        sun.position.set(-12, 20, 8);
        this.world.add(sun);

        const fill = new THREE.DirectionalLight(
            0xffc8df, 0.8
        );

        fill.position.set(10, 8, -12);
        this.world.add(fill);

    }

    // ======================================
    // GRADIENT SUNSET SKY
    // ======================================

    createSky() {

        const sky = new THREE.Mesh(

            new THREE.SphereGeometry(150, 48, 32),

            new THREE.ShaderMaterial({

                uniforms: {
                    topColor: {
                        value: new THREE.Color(0x8799ce)
                    },
                    bottomColor: {
                        value: new THREE.Color(0xffd5bf)
                    }
                },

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

                    uniform vec3 topColor;
                    uniform vec3 bottomColor;

                    varying vec3 vPosition;

                    void main() {

                        float h =
                            normalize(vPosition).y;

                        vec3 color = mix(

                            bottomColor,
                            topColor,
                            smoothstep(-0.1, 0.8, h)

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

        const sun = new THREE.Mesh(

            new THREE.SphereGeometry(5, 48, 32),

            new THREE.MeshBasicMaterial({
                color: 0xffdfad,
                fog: false
            })

        );

        sun.position.set(-35, 24, -95);
        this.world.add(sun);

    }

    // ======================================
    // GARDEN TERRAIN
    // ======================================

    createGround() {

        const ground = this.mesh(

            this.world,

            new THREE.PlaneGeometry(160, 160),

            0x71945d,

            0, -0.55, 0

        );

        ground.rotation.x = -Math.PI / 2;

        // Gravel pathway

        const path = this.mesh(

            this.world,

            new THREE.PlaneGeometry(3.2, 28),

            0xc6b9a3,

            0, -0.48, 13

        );

        path.rotation.x = -Math.PI / 2;

        // Stepping stones

        for (let i = 0; i < 12; i++) {

            const stone = this.sphere(

                this.world,
                0x92918a,

                Math.sin(i * 0.7) * 0.45,
                -0.40,
                8 + i * 1.4,

                0.85, 0.12, 0.48

            );

            stone.rotation.y = i * 0.3;

        }

    }

    // ======================================
    // MUSIC-REACTIVE KOI POND
    // ======================================

    createPond() {

        this.pondUniforms = {

            uTime: { value: 0 },
            uIntensity: { value: 0 },
            uBass: { value: 0 },
            uTreble: { value: 0 }

        };

        const material = new THREE.ShaderMaterial({

            uniforms: this.pondUniforms,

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
                uniform float uIntensity;
                uniform float uBass;
                uniform float uTreble;

                varying vec2 vUv;

                void main() {

                    vec2 uv = vUv;

                    float wave1 = sin(
                        uv.x * 65.0 +
                        uv.y * 40.0 +
                        uTime
                    );

                    float wave2 = cos(
                        uv.y * 75.0 -
                        uv.x * 25.0 -
                        uTime * 0.7
                    );

                    float waves = wave1 * wave2;

                    vec3 deep =
                        vec3(0.035, 0.22, 0.23);

                    vec3 shallow =
                        vec3(0.16, 0.43, 0.38);

                    vec3 color = mix(
                        deep,
                        shallow,
                        0.5 + waves * 0.25
                    );

                    float highlight = pow(
                        max(0.0, waves),
                        10.0
                    );

                    color += highlight *
                        vec3(0.20, 0.26, 0.23) *
                        (0.7 + uTreble * 0.3);

                    float reflection = exp(
                        -abs(uv.x - 0.35) * 10.0
                    );

                    color += reflection *
                        vec3(0.12, 0.07, 0.08) *
                        (0.7 + wave1 * 0.15);

                    float ripple = sin(
                        length(uv - 0.5) * 90.0 -
                        uTime * 2.0
                    );

                    color += ripple *
                        (0.008 + uBass * 0.02);

                    color += uIntensity * 0.015;

                    gl_FragColor =
                        vec4(color, 1.0);

                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>

                }

            `

        });

        this.pond = new THREE.Mesh(

            new THREE.CircleGeometry(9, 128),

            material

        );

        this.pond.rotation.x = -Math.PI / 2;
        this.pond.scale.set(1.15, 0.8, 1);
        this.pond.position.set(0, -0.15, -3);

        this.world.add(this.pond);

        // Stones surrounding the pond

        for (let i = 0; i < 42; i++) {

            const angle = i / 42 * Math.PI * 2;

            const size = 0.4 + Math.random() * 0.5;

            this.sphere(

                this.world,

                i % 2 ? 0x777e76 : 0x9a9d91,

                Math.cos(angle) * 10.4,

                -0.15,

                -3 + Math.sin(angle) * 7.3,

                size, size * 0.65, size * 0.8

            );

        }

    }

    // ======================================
    // DISTANT MOUNTAINS
    // ======================================

    createMountains() {

        for (let i = 0; i < 12; i++) {

            const height =
                10 + Math.random() * 15;

            const mountain = this.mesh(

                this.world,

                new THREE.ConeGeometry(
                    10 + Math.random() * 8,
                    height,
                    9
                ),

                i % 2 ? 0x879b99 : 0x788e91,

                -65 + i * 12,

                height / 2 - 1,

                -55 - Math.random() * 15

            );

            mountain.rotation.y =
                Math.random() * Math.PI;

        }

    }

    // ======================================
    // TREE BRANCH HELPER
    // ======================================

    branch(parent, start, end, radius) {

        const a = new THREE.Vector3(...start);
        const b = new THREE.Vector3(...end);

        const direction = b.clone().sub(a);

        const branch = new THREE.Mesh(

            new THREE.CylinderGeometry(
                radius * 0.6,
                radius,
                direction.length(),
                10
            ),

            this.material(0x684c42)

        );

        branch.position.copy(a.clone().add(b)
            .multiplyScalar(0.5));

        branch.quaternion.setFromUnitVectors(

            new THREE.Vector3(0, 1, 0),

            direction.normalize()

        );

        parent.add(branch);

    }

    // ======================================
    // CHERRY BLOSSOM TREES
    // ======================================

    createCherryTree(x, z, size) {

        const tree = new THREE.Group();

        this.branch(
            tree,
            [0, 0, 0],
            [0, 3.8, 0],
            0.35
        );

        const crown = new THREE.Group();

        crown.position.y = 2.5;

        const blossomColors = [

            0xffb5cc,
            0xffc8dc,
            0xf09fbd,
            0xffdce7,
            0xe991b4

        ];

        for (let i = 0; i < 8; i++) {

            const angle = i / 8 * Math.PI * 2;

            const bx = Math.cos(angle) * 1.9;
            const bz = Math.sin(angle) * 1.9;

            this.branch(

                crown,

                [0, 0, 0],

                [bx, 1.5, bz],

                0.14

            );

            for (let j = 0; j < 6; j++) {

                this.sphere(

                    crown,

                    blossomColors[
                        (i + j) % blossomColors.length
                    ],

                    bx + (Math.random() - 0.5) * 1.4,

                    1.3 + Math.random() * 1.5,

                    bz + (Math.random() - 0.5) * 1.4,

                    0.65 + Math.random() * 0.4,

                    0.55 + Math.random() * 0.4,

                    0.65 + Math.random() * 0.4

                );

            }

        }

        tree.add(crown);

        tree.position.set(x, -0.5, z);
        tree.scale.setScalar(size);

        this.world.add(tree);

        this.trees.push({

            crown,

            phase: Math.random() * Math.PI * 2

        });

    }

    // ======================================
    // ZEN GARDEN VEGETATION
    // ======================================

    createGarden() {

        const positions = [

            [-8, 3, 1.2],
            [8, 3, 1.2],
            [-12, -5, 1.4],
            [12, -5, 1.4],
            [-7, -13, 1.3],
            [7, -13, 1.3],
            [-16, -16, 1.5],
            [16, -16, 1.5]

        ];

        positions.forEach(position => {

            this.createCherryTree(...position);

        });

        // Decorative garden bushes

        for (let i = 0; i < 45; i++) {

            const side = i % 2 ? -1 : 1;

            const x = side *
                (11 + Math.random() * 9);

            const z = 10 - Math.random() * 35;

            this.sphere(

                this.world,

                i % 2 ? 0x557e47 : 0x719b54,

                x, -0.15, z,

                0.6 + Math.random() * 0.6,

                0.5 + Math.random() * 0.4,

                0.7

            );

        }

        // Lily pads and flowers

        for (let i = 0; i < 18; i++) {

            const angle = Math.random() * Math.PI * 2;

            const radius = 4 + Math.random() * 2;

            const x = Math.cos(angle) * radius;

            const z = -3 + Math.sin(angle) * radius;

            const pad = this.mesh(

                this.world,

                new THREE.CircleGeometry(
                    0.35, 32, 0, Math.PI * 1.8
                ),

                0x568b4d,

                x, -0.08, z

            );

            pad.rotation.x = -Math.PI / 2;

            if (i % 3 === 0) {

                for (let j = 0; j < 6; j++) {

                    const a = j / 6 * Math.PI * 2;

                    this.sphere(

                        this.world,
                        0xffc3d9,

                        x + Math.cos(a) * 0.13,
                        0.02,
                        z + Math.sin(a) * 0.13,

                        0.12, 0.09, 0.12

                    );

                }

                this.sphere(

                    this.world,
                    0xffd66b,
                    x, 0.08, z,
                    0.08, 0.07, 0.08

                );

            }

        }

    }

    // ======================================
    // CURVED WOODEN BRIDGE
    // ======================================

    createBridge() {

        const bridge = new THREE.Group();

        const length = 15;
        const count = 45;

        const heightAt = t =>
            0.25 + Math.sin(t * Math.PI) * 1.8;

        for (let i = 0; i < count; i++) {

            const t = i / (count - 1);

            const z = -length / 2 + t * length;

            const y = heightAt(t);

            const plank = this.box(

                bridge,
                i % 2 ? 0x9c654b : 0xb27c58,

                0, y, z,

                2.8, 0.16, 0.36

            );

            plank.rotation.x = -Math.atan(

                Math.cos(t * Math.PI) *
                Math.PI * 1.8 / length

            );

        }

        for (const side of [-1, 1]) {

            const points = [];

            for (let i = 0; i <= 20; i++) {

                const t = i / 20;

                const z = -length / 2 + t * length;

                const y = heightAt(t);

                points.push(

                    new THREE.Vector3(
                        side * 1.35,
                        y + 1.0,
                        z
                    )

                );

                if (i % 2 === 0) {

                    this.box(

                        bridge,
                        0x9b4439,

                        side * 1.35,
                        y + 0.5,
                        z,

                        0.13, 1.0, 0.13

                    );

                }

            }

            const curve =
                new THREE.CatmullRomCurve3(points);

            this.mesh(

                bridge,

                new THREE.TubeGeometry(
                    curve, 80, 0.095, 12, false
                ),

                0xa44d3d,

                0, 0, 0

            );

        }

        bridge.position.set(0, 0, -3);

        this.world.add(bridge);

    }

    // ======================================
    // JAPANESE STONE LANTERNS
    // ======================================

    createLanterns() {

        const positions = [

            [-3, 6],
            [3, 6],
            [-10, -4],
            [10, -4],
            [-5, -12],
            [5, -12]

        ];

        positions.forEach(([x, z]) => {

            const lantern = new THREE.Group();

            this.box(
                lantern, 0x858781,
                0, 0.15, 0,
                0.9, 0.3, 0.9
            );

            this.mesh(

                lantern,

                new THREE.CylinderGeometry(
                    0.16, 0.24, 1.2, 12
                ),

                0x96968c,

                0, 0.85, 0

            );

            this.box(
                lantern, 0x777b75,
                0, 1.5, 0,
                0.75, 0.18, 0.75
            );

            const light = new THREE.Mesh(

                new THREE.BoxGeometry(
                    0.45, 0.5, 0.45
                ),

                new THREE.MeshStandardMaterial({

                    color: 0xffdfa0,
                    emissive: 0xffb75c,
                    emissiveIntensity: 0.6

                })

            );

            light.position.y = 1.82;
            lantern.add(light);

            this.mesh(

                lantern,

                new THREE.ConeGeometry(
                    0.68, 0.45, 4
                ),

                0x747a75,

                0, 2.3, 0

            ).rotation.y = Math.PI / 4;

            lantern.position.set(x, -0.45, z);

            this.world.add(lantern);

        });

    }

    // ======================================
    // ANIMATED KOI FISH
    // ======================================

    createFish() {

        const colors = [

            0xfff0df,
            0xe87935,
            0xffd18b,
            0xf5f5e8,
            0xe98a45,
            0xffe2bd

        ];

        for (let i = 0; i < 6; i++) {

            const group = new THREE.Group();

            this.sphere(

                group, colors[i],

                0, 0, 0,

                0.22, 0.13, 0.62

            );

            // Decorative koi markings

            this.sphere(

                group, 0xe96a36,

                0, 0.10, 0.15,

                0.16, 0.045, 0.20

            );

            this.sphere(

                group, 0xf39a48,

                0, 0.09, -0.27,

                0.15, 0.04, 0.16

            );

            const tail = new THREE.Group();

            tail.position.z = -0.53;

            this.sphere(

                tail, colors[i],

                -0.14, 0, -0.19,

                0.18, 0.045, 0.28

            );

            this.sphere(

                tail, colors[i],

                0.14, 0, -0.19,

                0.18, 0.045, 0.28

            );

            group.add(tail);

            this.world.add(group);

            this.fish.push({

                group,
                tail,

                radius: 3.5 + i * 0.45,

                angle: i / 6 * Math.PI * 2,

                speed: 0.12 + i * 0.015

            });

        }

    }

    // ======================================
    // FLOATING CHERRY BLOSSOM PETALS
    // ======================================

    createPetals() {

        const count = Math.min(

            600,

            Math.max(
                80,
                Math.floor(this.quality.particles / 20)
            )

        );

        const geometry =
            new THREE.SphereGeometry(1, 8, 6);

        const colors = [

            0xffb4cc,
            0xffd0df,
            0xf39ab8,
            0xffe1ea

        ];

        const materials = colors.map(color =>

            new THREE.MeshStandardMaterial({

                color,
                roughness: 0.65

            })

        );

        for (let i = 0; i < count; i++) {

            const petal = new THREE.Mesh(

                geometry,

                materials[i % materials.length]

            );

            const size = 0.035 + Math.random() * 0.05;

            petal.scale.set(
                size,
                size * 0.25,
                size * 1.6
            );

            const x = (Math.random() - 0.5) * 34;
            const y = Math.random() * 12;
            const z = 12 - Math.random() * 35;

            petal.position.set(x, y, z);

            this.world.add(petal);

            this.petals.push({

                mesh: petal,

                x, y, z,

                speed: 0.15 + Math.random() * 0.45,

                phase: Math.random() * Math.PI * 2

            });

        }

    }

    // ======================================
    // WATER RIPPLE POOL
    // ======================================

    createRipples() {

        const geometry =
            new THREE.RingGeometry(0.96, 1, 48);

        for (let i = 0; i < 35; i++) {

            const ripple = new THREE.Mesh(

                geometry,

                new THREE.MeshBasicMaterial({

                    color: 0xd1e7d8,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false,
                    side: THREE.DoubleSide

                })

            );

            ripple.rotation.x = -Math.PI / 2;
            ripple.visible = false;

            this.world.add(ripple);

            this.ripples.push({

                mesh: ripple,
                active: false,
                age: 0,
                speed: 1,
                strength: 0

            });

        }

    }

    spawnRipple(bass, intensity) {

        const ripple = this.ripples.find(
            item => !item.active
        );

        if (!ripple) return;

        const angle = Math.random() * Math.PI * 2;

        const radius = 2 + Math.random() * 3;

        ripple.mesh.position.set(

            Math.cos(angle) * radius,

            -0.09,

            -3 + Math.sin(angle) * radius

        );

        ripple.active = true;
        ripple.age = 0;
        ripple.speed = 0.4 + bass * 0.6;
        ripple.strength = 0.08 + intensity * 0.15;

        ripple.mesh.scale.setScalar(0.05);
        ripple.mesh.material.opacity = ripple.strength;
        ripple.mesh.visible = true;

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
            1 - Math.exp(-realDelta * 2.5);

        const strength =
            active ? intensity * limit : 0;

        const targetMotion = active

            ? (0.15 + intensity * 0.5) * limit

            : 0;

        this.motion += (

            targetMotion - this.motion

        ) * smooth;

        this.elapsed += realDelta * this.motion;

        // Pond animation

        this.pondUniforms.uTime.value =
            this.elapsed;

        const targets = {

            uIntensity: strength,
            uBass: bass * strength,
            uTreble: treble * strength

        };

        Object.entries(targets).forEach(([key, value]) => {

            this.pondUniforms[key].value += (

                value - this.pondUniforms[key].value

            ) * smooth;

        });

        // Cherry blossom tree movement

        this.trees.forEach(tree => {

            const sway = Math.sin(

                this.elapsed * 0.7 + tree.phase

            ) * strength * (0.025 + mid * 0.035);

            tree.crown.rotation.z += (

                sway - tree.crown.rotation.z

            ) * smooth;

        });

        // Floating flower petals

        this.petals.forEach(petal => {

            petal.y -=

                realDelta *
                petal.speed *
                this.motion;

            if (petal.y < -0.1) {

                petal.y = 10 + Math.random() * 3;

            }

            const phase =
                this.elapsed + petal.phase;

            petal.mesh.position.set(

                petal.x +
                Math.sin(phase) * 0.65 * strength,

                petal.y,

                petal.z +
                Math.cos(phase * 0.6) *
                0.4 * strength

            );

            petal.mesh.rotation.x +=

                realDelta * this.motion * 0.35;

            petal.mesh.rotation.z +=

                realDelta * this.motion * 0.25;

        });

        // Koi fish swimming

        this.fish.forEach(fish => {

            fish.angle +=

                realDelta *
                fish.speed *
                this.motion;

            const x =
                Math.cos(fish.angle) * fish.radius;

            const z =
                -3 +
                Math.sin(fish.angle) *
                fish.radius * 0.75;

            fish.group.position.set(

                x,

                -0.07 +
                Math.sin(this.elapsed * 2) *
                0.025 * strength,

                z

            );

            fish.group.rotation.y = Math.atan2(

                -Math.sin(fish.angle),

                Math.cos(fish.angle) * 0.75

            );

            fish.tail.rotation.y =

                Math.sin(

                    this.elapsed * 6 + fish.angle

                ) * this.motion * 0.5;

        });

        // Bass-reactive pond ripples

        if (active && strength > 0.02) {

            this.rippleTimer +=

                realDelta *
                (1 + strength * 5 + beat * 0.5);

            while (this.rippleTimer >= 1) {

                this.spawnRipple(bass, strength);

                this.rippleTimer -= 1;

            }

        }

        this.ripples.forEach(ripple => {

            if (!ripple.active) return;

            ripple.age += realDelta;

            ripple.mesh.scale.setScalar(

                0.05 + ripple.age * ripple.speed

            );

            ripple.mesh.material.opacity =

                Math.max(0, 1 - ripple.age / 3) *
                ripple.strength;

            if (ripple.age >= 3) {

                ripple.active = false;
                ripple.mesh.visible = false;

            }

        });

        // Gentle cinematic camera

        const cameraX =

            Math.sin(this.elapsed * 0.06) *
            strength * 0.65;

        this.camera.position.x += (

            cameraX - this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 2, -3);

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

        geometries.forEach(geometry => geometry.dispose());

        materials.forEach(material => material.dispose());

        this.scene.remove(this.world);

        this.trees = [];
        this.petals = [];
        this.fish = [];
        this.ripples = [];

    }

}
