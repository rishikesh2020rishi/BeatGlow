
import * as THREE from "three";

export default class WaterfallMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.trees = [];
        this.ripples = [];
        this.mist = [];
        this.droplets = [];

        this.elapsed = 0;
        this.flowSpeed = 0;
        this.rippleTimer = 0;

        this.scene.background =
            new THREE.Color(0x91b8b6);

        this.scene.fog =
            new THREE.FogExp2(0x91b8b6, 0.025);

        this.camera.position.set(0, 5, 24);
        this.camera.lookAt(0, 4.5, -5);

        this.createLights();
        this.createSky();
        this.createGround();
        this.createCliffs();
        this.createWaterfall();
        this.createPool();
        this.createForest();
        this.createDroplets();
        this.createMist();
        this.createRipples();

    }


    // ======================================
    // MATERIALS
    // ======================================

    material(color, roughness = 0.8) {

        return new THREE.MeshStandardMaterial({

            color,
            roughness,
            metalness: 0.02

        });

    }


    // ======================================
    // NATURAL LIGHTING
    // ======================================

    createLights() {

        const ambient =
            new THREE.HemisphereLight(

                0xd5f4ff,
                0x456b48,
                2.0

            );

        this.world.add(ambient);

        const sunlight =
            new THREE.DirectionalLight(

                0xfff0cf, 2.8

            );

        sunlight.position.set(-10, 20, 10);

        this.world.add(sunlight);

        const fill =
            new THREE.DirectionalLight(

                0x9bd6e5, 0.8

            );

        fill.position.set(10, 8, -5);

        this.world.add(fill);

    }


    // ======================================
    // NATURAL GRADIENT SKY
    // ======================================

    createSky() {

        const geometry =
            new THREE.SphereGeometry(

                150, 48, 32

            );

        const material =
            new THREE.ShaderMaterial({

                uniforms: {

                    topColor: {

                        value: new THREE.Color(
                            0x659ac2
                        )

                    },

                    bottomColor: {

                        value: new THREE.Color(
                            0xdcebdc
                        )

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

                        float blend = smoothstep(
                            -0.1, 0.8, h
                        );

                        vec3 color = mix(
                            bottomColor,
                            topColor,
                            blend
                        );

                        gl_FragColor =
                            vec4(color, 1.0);

                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>

                    }

                `,

                side: THREE.BackSide,

                depthWrite: false

            });

        const sky = new THREE.Mesh(

            geometry, material

        );

        sky.renderOrder = -100;

        this.world.add(sky);

    }


    // ======================================
    // NATURAL GROUND
    // ======================================

    createGround() {

        const geometry =
            new THREE.PlaneGeometry(

                160, 160, 80, 80

            );

        const positions =
            geometry.attributes.position;

        for (let i = 0; i < positions.count; i++) {

            const x = positions.getX(i);
            const y = positions.getY(i);

            positions.setZ(

                i,

                Math.sin(x * 0.18) *
                Math.cos(y * 0.16) * 0.25

            );

        }

        geometry.computeVertexNormals();

        const ground = new THREE.Mesh(

            geometry,

            this.material(0x486b40)

        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -0.8;

        this.world.add(ground);

    }


    // ======================================
    // PROCEDURAL ROCK
    // ======================================

    createRock(x, y, z, sx, sy, sz, color) {

        const geometry =
            new THREE.IcosahedronGeometry(

                1, 2

            );

        const positions =
            geometry.attributes.position;

        for (let i = 0; i < positions.count; i++) {

            const px = positions.getX(i);
            const py = positions.getY(i);
            const pz = positions.getZ(i);

            const noise =

                1 +

                Math.sin(px * 12.7) *
                Math.cos(py * 9.3) *
                Math.sin(pz * 11.1) * 0.12;

            positions.setXYZ(

                i,

                px * noise,

                py * noise,

                pz * noise

            );

        }

        geometry.computeVertexNormals();

        const rock = new THREE.Mesh(

            geometry,

            this.material(color, 0.95)

        );

        rock.position.set(x, y, z);

        rock.scale.set(sx, sy, sz);

        rock.rotation.y =
            Math.random() * Math.PI;

        this.world.add(rock);

        return rock;

    }


    // ======================================
    // ROCKY WATERFALL CLIFFS
    // ======================================

    createCliffs() {

        const colors = [

            0x52635c,
            0x68776b,
            0x465953,
            0x778477

        ];

        // Main mountain behind waterfall

        this.createRock(

            0, 5.5, -11,

            9, 7.5, 4,

            0x53645c

        );

        // Left and right cliff formations

        for (const side of [-1, 1]) {

            for (let i = 0; i < 18; i++) {

                const x = side * (

                    4.2 + Math.random() * 8

                );

                const y =

                    1 + Math.random() * 9;

                const z =

                    -8 - Math.random() * 7;

                this.createRock(

                    x, y, z,

                    1.8 + Math.random() * 2,

                    1.5 + Math.random() * 2,

                    1.5 + Math.random() * 2,

                    colors[i % colors.length]

                );

            }

        }

        // Rocks surrounding the pool

        for (let i = 0; i < 32; i++) {

            const angle =
                i / 32 * Math.PI * 2;

            const radius =
                10 + Math.random() * 2;

            const size =
                0.4 + Math.random() * 0.9;

            this.createRock(

                Math.cos(angle) * radius,

                -0.1,

                Math.sin(angle) * radius,

                size,

                size * 0.65,

                size * 0.9,

                colors[i % colors.length]

            );

        }

        // Green moss patches

        for (let i = 0; i < 20; i++) {

            const side = i % 2 ? -1 : 1;

            this.createRock(

                side * (5 + Math.random() * 7),

                2 + Math.random() * 8,

                -7.5 - Math.random() * 3,

                0.6 + Math.random(),

                0.3 + Math.random() * 0.5,

                0.6,

                0x527c42

            );

        }

    }


    // ======================================
    // CINEMATIC WATERFALL SHADER
    // ======================================

    createWaterfall() {

        this.waterfallUniforms = {

            uTime: { value: 0 },

            uIntensity: { value: 0 },

            uBass: { value: 0 }

        };

        const geometry =
            new THREE.PlaneGeometry(

                5.8, 12, 80, 100

            );

        const material =
            new THREE.ShaderMaterial({

                uniforms: this.waterfallUniforms,

                vertexShader: `

                    uniform float uTime;
                    uniform float uIntensity;

                    varying vec2 vUv;

                    void main() {

                        vUv = uv;

                        vec3 pos = position;

                        float wave = sin(

                            pos.x * 5.0 +
                            pos.y * 1.8 +
                            uTime * 2.0

                        );

                        pos.z += wave *

                            (0.06 +
                            uIntensity * 0.08);

                        pos.z +=

                            pow(1.0 - uv.y, 5.0)
                            * 0.9;

                        gl_Position =
                            projectionMatrix *
                            modelViewMatrix *
                            vec4(pos, 1.0);

                    }

                `,

                fragmentShader: `

                    uniform float uTime;
                    uniform float uIntensity;
                    uniform float uBass;

                    varying vec2 vUv;

                    void main() {

                        vec2 uv = vUv;

                        float stream1 = sin(

                            uv.x * 110.0 +

                            sin(
                                uv.y * 20.0 +
                                uTime * 3.0
                            )

                        );

                        float stream2 = sin(

                            uv.x * 55.0 +

                            uv.y * 30.0 +

                            uTime * 5.0

                        );

                        float foam = pow(

                            max(
                                0.0,
                                stream1 * 0.5 +
                                stream2 * 0.5
                            ),

                            2.0

                        );

                        vec3 blueWater =
                            vec3(0.22, 0.48, 0.58);

                        vec3 whiteWater =
                            vec3(0.85, 0.96, 1.0);

                        vec3 color = mix(

                            blueWater,

                            whiteWater,

                            foam * 0.65 + 0.25

                        );

                        float baseFoam =

                            pow(1.0 - uv.y, 6.0);

                        color = mix(

                            color,

                            whiteWater,

                            baseFoam * 0.6

                        );

                        float edge =

                            smoothstep(
                                0.0, 0.12, uv.x
                            ) *

                            smoothstep(
                                0.0, 0.12,
                                1.0 - uv.x
                            );

                        color +=

                            uIntensity * 0.04 +

                            uBass * 0.02;

                        gl_FragColor = vec4(

                            color,

                            edge * 0.93

                        );

                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>

                    }

                `,

                transparent: true,

                side: THREE.DoubleSide,

                depthWrite: false

            });

        this.waterfall = new THREE.Mesh(

            geometry, material

        );

        this.waterfall.position.set(

            0, 6, -6.5

        );

        this.world.add(this.waterfall);

    }


    // ======================================
    // WATER POOL SHADER
    // ======================================

    createPool() {

        this.poolUniforms = {

            uTime: { value: 0 },

            uIntensity: { value: 0 },

            uBass: { value: 0 }

        };

        const geometry =
            new THREE.CircleGeometry(

                11, 128

            );

        const material =
            new THREE.ShaderMaterial({

                uniforms: this.poolUniforms,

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

                    varying vec2 vUv;

                    void main() {

                        vec2 uv = vUv;

                        float wave1 = sin(

                            uv.x * 65.0 +

                            uv.y * 35.0 -

                            uTime * 1.4

                        );

                        float wave2 = cos(

                            uv.y * 85.0 -

                            uv.x * 25.0 +

                            uTime * 0.9

                        );

                        float waves =
                            wave1 * wave2;

                        vec3 deepWater =
                            vec3(0.025, 0.19, 0.21);

                        vec3 lightWater =
                            vec3(0.12, 0.43, 0.44);

                        vec3 color = mix(

                            deepWater,

                            lightWater,

                            waves * 0.25 + 0.5

                        );

                        float reflection = pow(

                            max(0.0, waves),

                            8.0

                        );

                        color += reflection *

                            vec3(0.14, 0.24, 0.25);

                        // Waterfall impact waves

                        float distanceToFall =

                            length(

                                uv -
                                vec2(0.5, 0.82)

                            );

                        float impact = sin(

                            distanceToFall * 95.0 -

                            uTime * 3.0

                        );

                        color += impact *

                            exp(-distanceToFall * 5.0) *

                            (0.025 + uBass * 0.04);

                        color +=

                            uIntensity * 0.025;

                        gl_FragColor =
                            vec4(color, 1.0);

                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>

                    }

                `

            });

        this.pool = new THREE.Mesh(

            geometry, material

        );

        this.pool.rotation.x = -Math.PI / 2;

        this.pool.position.set(0, 0, 0);

        this.world.add(this.pool);

    }


    // ======================================
    // CREATE FOREST TREE
    // ======================================

    createTree(x, z, size) {

        const tree = new THREE.Group();

        const trunk = new THREE.Mesh(

            new THREE.CylinderGeometry(

                0.13, 0.25, 2.5, 10

            ),

            this.material(0x66513b)

        );

        trunk.position.y = 1.25;

        tree.add(trunk);

        const leaves = new THREE.Group();

        for (let i = 0; i < 4; i++) {

            const foliage = new THREE.Mesh(

                new THREE.ConeGeometry(

                    1.5 - i * 0.24,

                    2.6,

                    16

                ),

                this.material(

                    i % 2
                        ? 0x426e42
                        : 0x315b38

                )

            );

            foliage.position.y =

                2.0 + i * 0.95;

            leaves.add(foliage);

        }

        tree.add(leaves);

        tree.position.set(x, -0.6, z);

        tree.scale.setScalar(size);

        this.world.add(tree);

        this.trees.push({

            leaves,

            phase: Math.random() * Math.PI * 2

        });

    }


    // ======================================
    // SURROUNDING FOREST
    // ======================================

    createForest() {

        const count =

            this.quality.particles >= 6000

                ? 44

                : 24;

        for (let i = 0; i < count; i++) {

            const side = i % 2 ? -1 : 1;

            const x = side * (

                12 + Math.random() * 18

            );

            const z =

                -22 + Math.random() * 30;

            this.createTree(

                x,

                z,

                0.8 + Math.random() * 1.2

            );

        }

        // Distant forest

        for (let i = 0; i < 14; i++) {

            this.createTree(

                -30 + i * 4.5,

                -23 - Math.random() * 6,

                1.2 + Math.random() * 0.8

            );

        }

    }


    // ======================================
    // FALLING WATER PARTICLES
    // ======================================

    createDroplets() {

        this.dropCount = Math.min(

            8000,

            Math.max(

                500,

                Math.floor(
                    this.quality.particles * 0.65
                )

            )

        );

        const positions = new Float32Array(

            this.dropCount * 3

        );

        for (let i = 0; i < this.dropCount; i++) {

            const x =

                (Math.random() - 0.5) * 5.5;

            const y =

                Math.random() * 12;

            const z =

                -6.1 + Math.random() * 0.7;

            this.droplets.push({

                x, y, z,

                speed: 3 + Math.random() * 5

            });

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

        }

        this.dropGeometry =
            new THREE.BufferGeometry();

        const attribute =
            new THREE.BufferAttribute(

                positions, 3

            );

        attribute.setUsage(

            THREE.DynamicDrawUsage

        );

        this.dropGeometry.setAttribute(

            "position",

            attribute

        );

        this.dropMaterial =
            new THREE.PointsMaterial({

                color: 0xe2faff,

                size: 0.045,

                transparent: true,

                opacity: 0.55,

                depthWrite: false,

                sizeAttenuation: true

            });

        this.waterParticles = new THREE.Points(

            this.dropGeometry,

            this.dropMaterial

        );

        this.waterParticles.frustumCulled = false;

        this.world.add(this.waterParticles);

    }


    // ======================================
    // SOFT MIST TEXTURE
    // ======================================

    createMistTexture() {

        const canvas =
            document.createElement("canvas");

        canvas.width = 128;
        canvas.height = 128;

        const context =
            canvas.getContext("2d");

        const gradient =
            context.createRadialGradient(

                64, 64, 0,

                64, 64, 64

            );

        gradient.addColorStop(

            0, "rgba(255,255,255,0.8)"

        );

        gradient.addColorStop(

            0.4, "rgba(255,255,255,0.35)"

        );

        gradient.addColorStop(

            1, "rgba(255,255,255,0)"

        );

        context.fillStyle = gradient;

        context.fillRect(0, 0, 128, 128);

        return new THREE.CanvasTexture(canvas);

    }


    // ======================================
    // FLOATING WATERFALL MIST
    // ======================================

    createMist() {

        this.mistTexture =
            this.createMistTexture();

        const count = Math.min(

            70,

            Math.max(

                15,

                Math.floor(
                    this.quality.particles / 180
                )

            )

        );

        for (let i = 0; i < count; i++) {

            const material =
                new THREE.SpriteMaterial({

                    map: this.mistTexture,

                    color: 0xe2f5f2,

                    transparent: true,

                    opacity: 0.12,

                    depthWrite: false

                });

            const sprite =
                new THREE.Sprite(material);

            const x =

                (Math.random() - 0.5) * 8;

            const y =

                0.2 + Math.random() * 2.5;

            const z =

                -5.5 + Math.random() * 3;

            const size =

                1.5 + Math.random() * 2.5;

            sprite.position.set(x, y, z);

            sprite.scale.set(

                size, size * 0.65, 1

            );

            this.world.add(sprite);

            this.mist.push({

                mesh: sprite,

                x, y, z,

                size,

                phase: Math.random() * 6.28

            });

        }

    }


    // ======================================
    // WATER RIPPLE EFFECTS
    // ======================================

    createRipples() {

        const geometry =
            new THREE.RingGeometry(

                0.96, 1, 64

            );

        for (let i = 0; i < 40; i++) {

            const mesh = new THREE.Mesh(

                geometry,

                new THREE.MeshBasicMaterial({

                    color: 0xb8e6e6,

                    transparent: true,

                    opacity: 0,

                    side: THREE.DoubleSide,

                    depthWrite: false

                })

            );

            mesh.rotation.x = -Math.PI / 2;

            mesh.position.y = 0.04;

            mesh.visible = false;

            this.world.add(mesh);

            this.ripples.push({

                mesh,

                active: false,

                age: 0,

                speed: 1,

                strength: 0

            });

        }

    }


    // ======================================
    // CREATE A NEW WATER RIPPLE
    // ======================================

    spawnRipple(bass, intensity) {

        const ripple = this.ripples.find(

            item => !item.active

        );

        if (!ripple) return;

        ripple.active = true;
        ripple.age = 0;

        ripple.speed = 0.7 + bass * 0.8;

        ripple.strength =

            0.12 + intensity * 0.15;

        ripple.mesh.position.set(

            (Math.random() - 0.5) * 4,

            0.04,

            -5 + Math.random() * 2

        );

        ripple.mesh.scale.setScalar(0.1);

        ripple.mesh.material.opacity =
            ripple.strength;

        ripple.mesh.visible = true;

    }


    // ======================================
    // LIVE MUSIC-REACTIVE ANIMATION
    // ======================================

    update(dt, time, audio) {

        const intensity = THREE.MathUtils.clamp(

            audio.visualIntensity || 0,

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

        const beat = THREE.MathUtils.clamp(

            audio.visualBeat || 0,

            0, 1

        );

        const active = Boolean(audio.active);

        const limit =

            audio.reducedMotion ? 0.15 : 1;

        const realDelta = Math.min(

            audio.deltaTime || 0.016,

            0.1

        );

        const smooth =

            1 - Math.exp(-realDelta * 2.5);

        const strength = active

            ? intensity * limit

            : 0;


        // ==================================
        // ADAPTIVE WATERFALL SPEED
        // ==================================

        const targetSpeed = active

            ? (

                0.35 +

                intensity * 0.7 +

                beat * 0.12

            ) * limit

            : 0;

        this.flowSpeed += (

            targetSpeed - this.flowSpeed

        ) * smooth;

        this.elapsed +=

            realDelta * this.flowSpeed;


        // ==================================
        // WATERFALL SHADER ANIMATION
        // ==================================

        this.waterfallUniforms.uTime.value =
            this.elapsed;

        this.waterfallUniforms.uIntensity.value += (

            strength -

            this.waterfallUniforms.uIntensity.value

        ) * smooth;

        this.waterfallUniforms.uBass.value += (

            bass * strength -

            this.waterfallUniforms.uBass.value

        ) * smooth;


        // ==================================
        // WATER POOL ANIMATION
        // ==================================

        this.poolUniforms.uTime.value =
            this.elapsed;

        this.poolUniforms.uIntensity.value += (

            strength -

            this.poolUniforms.uIntensity.value

        ) * smooth;

        this.poolUniforms.uBass.value += (

            bass * strength -

            this.poolUniforms.uBass.value

        ) * smooth;


        // ==================================
        // FALLING WATER DROPLETS
        // ==================================

        const positions =
            this.dropGeometry.attributes.position;

        const array = positions.array;

        for (let i = 0; i < this.dropCount; i++) {

            const drop = this.droplets[i];

            drop.y -=

                realDelta *

                drop.speed *

                this.flowSpeed;

            if (drop.y < 0.1) {

                drop.y =

                    11.5 + Math.random() * 0.5;

                drop.x =

                    (Math.random() - 0.5) * 5.5;

            }

            const index = i * 3;

            array[index] =

                drop.x +

                Math.sin(

                    drop.y * 2 + this.elapsed

                ) * 0.08 * strength;

            array[index + 1] = drop.y;

            array[index + 2] =

                drop.z +

                Math.pow(

                    1 - drop.y / 12,

                    5

                ) * 0.9;

        }

        positions.needsUpdate = true;

        this.dropMaterial.opacity += (

            (0.25 + treble * strength * 0.35) -

            this.dropMaterial.opacity

        ) * smooth;


        // ==================================
        // SOFT FLOATING MIST
        // ==================================

        this.mist.forEach(item => {

            const phase =

                this.elapsed * 0.8 +

                item.phase;

            item.mesh.position.x += (

                item.x +

                Math.sin(phase) *

                strength * 0.7 -

                item.mesh.position.x

            ) * smooth;

            item.mesh.position.y += (

                item.y +

                Math.cos(phase) *

                strength * 0.35 -

                item.mesh.position.y

            ) * smooth;

            const size =

                item.size *

                (1 + strength * 0.15);

            item.mesh.scale.set(

                size,

                size * 0.65,

                1

            );

            item.mesh.material.opacity += (

                (0.08 + strength * 0.10) -

                item.mesh.material.opacity

            ) * smooth;

        });


        // ==================================
        // BASS-REACTIVE WATER RIPPLES
        // ==================================

        if (active && strength > 0.02) {

            this.rippleTimer +=

                realDelta *

                (2 + strength * 7);

            while (this.rippleTimer >= 1) {

                this.spawnRipple(

                    bass, strength

                );

                this.rippleTimer -= 1;

            }

        }

        this.ripples.forEach(ripple => {

            if (!ripple.active) return;

            ripple.age += realDelta;

            const size =

                0.1 +

                ripple.age * ripple.speed;

            ripple.mesh.scale.setScalar(size);

            ripple.mesh.material.opacity =

                Math.max(

                    0,

                    1 - ripple.age / 2.5

                ) * ripple.strength;

            if (ripple.age >= 2.5) {

                ripple.active = false;

                ripple.mesh.visible = false;

            }

        });


        // ==================================
        // GENTLE FOREST WIND
        // ==================================

        this.trees.forEach(tree => {

            const sway =

                Math.sin(

                    this.elapsed * 0.7 +

                    tree.phase

                ) * strength * 0.035;

            tree.leaves.rotation.z += (

                sway -

                tree.leaves.rotation.z

            ) * smooth;

        });


        // ==================================
        // CINEMATIC CAMERA MOVEMENT
        // ==================================

        const cameraX =

            Math.sin(this.elapsed * 0.05) *

            strength * 0.7;

        this.camera.position.x += (

            cameraX -

            this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 4.5, -5);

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

        this.mistTexture?.dispose();

        this.scene.remove(this.world);

        this.trees = [];
        this.ripples = [];
        this.mist = [];
        this.droplets = [];

    }

}
