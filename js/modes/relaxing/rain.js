
import * as THREE from "three";

export default class RainMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.ripples = [];
        this.trees = [];
        this.lamps = [];

        this.rainSpeed = 0;
        this.rippleTimer = 0;
        this.elapsed = 0;

        this.scene.background =
            new THREE.Color(0x071323);

        this.scene.fog =
            new THREE.FogExp2(0x071323, 0.035);

        this.camera.position.set(0, 4.5, 17);

        this.camera.lookAt(0, 1.5, -5);

        this.createLights();
        this.createSky();
        this.createGround();
        this.createWater();
        this.createMountains();
        this.createForest();
        this.createCabin();
        this.createLamps();
        this.createRain();
        this.createRipples();

    }


    // ======================================
    // MATERIALS
    // ======================================

    material(color, roughness = 0.65) {

        return new THREE.MeshStandardMaterial({

            color,

            roughness,

            metalness: 0.05

        });

    }


    // ======================================
    // CREATE BOX
    // ======================================

    box(parent, color, x, y, z, w, h, d) {

        const mesh = new THREE.Mesh(

            new THREE.BoxGeometry(w, h, d),

            this.material(color)

        );

        mesh.position.set(x, y, z);

        parent.add(mesh);

        return mesh;

    }


    // ======================================
    // LIGHTING
    // ======================================

    createLights() {

        const ambient =
            new THREE.HemisphereLight(

                0x8baad8,
                0x162e35,
                1.4

            );

        this.world.add(ambient);

        const moonlight =
            new THREE.DirectionalLight(

                0x91b8ff, 2.1

            );

        moonlight.position.set(-10, 20, -15);

        this.world.add(moonlight);

        const fill =
            new THREE.DirectionalLight(

                0x527eaa, 0.7

            );

        fill.position.set(8, 5, 10);

        this.world.add(fill);

    }


    // ======================================
    // CINEMATIC NIGHT SKY
    // ======================================

    createSky() {

        const sky = new THREE.Mesh(

            new THREE.SphereGeometry(

                180, 48, 32

            ),

            new THREE.ShaderMaterial({

                uniforms: {

                    topColor: {

                        value: new THREE.Color(
                            0x030916
                        )

                    },

                    bottomColor: {

                        value: new THREE.Color(
                            0x29445d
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
                            -0.15, 0.75, h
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

            })

        );

        sky.renderOrder = -100;

        this.world.add(sky);


        // Soft moon behind the clouds

        const moon = new THREE.Mesh(

            new THREE.SphereGeometry(

                2.6, 48, 32

            ),

            new THREE.MeshBasicMaterial({

                color: 0xb7cee8,

                fog: false

            })

        );

        moon.position.set(-20, 24, -75);

        this.world.add(moon);

    }


    // ======================================
    // WET FOREST GROUND
    // ======================================

    createGround() {

        const ground = new THREE.Mesh(

            new THREE.PlaneGeometry(

                200, 200

            ),

            new THREE.MeshStandardMaterial({

                color: 0x142c2c,

                roughness: 0.8,

                metalness: 0.1

            })

        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -0.35;

        this.world.add(ground);

    }


    // ======================================
    // MUSIC-REACTIVE WATER SHADER
    // ======================================

    createWater() {

        this.waterUniforms = {

            uTime: { value: 0 },

            uIntensity: { value: 0 },

            uBass: { value: 0 }

        };

        const geometry =
            new THREE.PlaneGeometry(

                34, 42, 100, 100

            );

        const material =
            new THREE.ShaderMaterial({

                uniforms: this.waterUniforms,

                vertexShader: `

                    uniform float uTime;
                    uniform float uIntensity;
                    uniform float uBass;

                    varying vec2 vUv;
                    varying float vWave;

                    void main() {

                        vUv = uv;

                        vec3 pos = position;

                        float wave1 = sin(
                            pos.x * 1.5 +
                            uTime * 1.2
                        );

                        float wave2 = cos(
                            pos.y * 1.8 -
                            uTime * 0.9
                        );

                        float amplitude =
                            0.015 +
                            uIntensity * 0.035 +
                            uBass * 0.025;

                        pos.z +=
                            wave1 * wave2 *
                            amplitude;

                        vWave = pos.z;

                        gl_Position =
                            projectionMatrix *
                            modelViewMatrix *
                            vec4(pos, 1.0);

                    }

                `,

                fragmentShader: `

                    uniform float uTime;
                    uniform float uIntensity;

                    varying vec2 vUv;
                    varying float vWave;

                    void main() {

                        vec2 uv = vUv;

                        float wave = sin(
                            uv.x * 75.0 +
                            sin(uv.y * 35.0) +
                            uTime
                        );

                        float reflection = pow(
                            max(0.0, wave),
                            8.0
                        );

                        vec3 deepWater =
                            vec3(0.015, 0.045, 0.075);

                        vec3 blueWater =
                            vec3(0.06, 0.16, 0.24);

                        vec3 color = mix(

                            deepWater,

                            blueWater,

                            uv.y * 0.7 + 0.2

                        );

                        color += reflection *
                            vec3(0.08, 0.13, 0.20);

                        // Simulated warm cabin reflection

                        float cabinGlow = exp(

                            -abs(uv.x - 0.66) *
                            18.0

                        );

                        float distortion =

                            0.5 + 0.5 * sin(

                                uv.y * 100.0 +
                                uTime * 0.8 +
                                wave

                            );

                        color += cabinGlow *
                            distortion *
                            vec3(0.22, 0.10, 0.025);

                        color += vWave * 0.12;

                        gl_FragColor =
                            vec4(color, 1.0);

                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>

                    }

                `

            });

        this.water = new THREE.Mesh(

            geometry, material

        );

        this.water.rotation.x = -Math.PI / 2;

        this.water.position.set(0, -0.10, 4);

        this.world.add(this.water);

    }


    // ======================================
    // DISTANT MOUNTAINS
    // ======================================

    createMountains() {

        for (let i = 0; i < 12; i++) {

            const height =
                12 + Math.random() * 16;

            const mountain = new THREE.Mesh(

                new THREE.ConeGeometry(

                    9 + Math.random() * 7,

                    height,

                    7

                ),

                this.material(

                    i % 2
                        ? 0x172a3c
                        : 0x1c3245

                )

            );

            mountain.position.set(

                -65 + i * 12,

                height / 2 - 1,

                -60 - Math.random() * 15

            );

            mountain.rotation.y =
                Math.random() * Math.PI;

            this.world.add(mountain);

        }

    }


    // ======================================
    // CREATE PINE TREE
    // ======================================

    createTree(x, z, size) {

        const tree = new THREE.Group();

        const trunk = new THREE.Mesh(

            new THREE.CylinderGeometry(

                0.12, 0.23, 2.2, 8

            ),

            this.material(0x493e36)

        );

        trunk.position.y = 1.1;

        tree.add(trunk);

        const leaves = new THREE.Group();

        for (let i = 0; i < 4; i++) {

            const cone = new THREE.Mesh(

                new THREE.ConeGeometry(

                    1.45 - i * 0.25,

                    2.4,

                    12

                ),

                this.material(

                    i % 2
                        ? 0x244a43
                        : 0x193a35

                )

            );

            cone.position.y =

                2.0 + i * 1.0;

            leaves.add(cone);

        }

        tree.add(leaves);

        tree.position.set(x, -0.3, z);

        tree.scale.setScalar(size);

        this.world.add(tree);

        this.trees.push({

            leaves,

            phase: Math.random() * Math.PI * 2

        });

    }


    // ======================================
    // FOREST ENVIRONMENT
    // ======================================

    createForest() {

        const count =

            this.quality.particles >= 6000

                ? 44

                : 24;

        for (let i = 0; i < count; i++) {

            const side = i % 2 ? -1 : 1;

            const x = side * (

                12 + Math.random() * 15

            );

            const z =

                -5 - Math.random() * 38;

            const size =

                0.8 + Math.random() * 1.2;

            this.createTree(x, z, size);

        }

        for (let i = 0; i < 12; i++) {

            this.createTree(

                -22 + i * 4,

                -28 - Math.random() * 6,

                1 + Math.random() * 0.6

            );

        }

    }


    // ======================================
    // PEACEFUL WOODEN CABIN
    // ======================================

    createCabin() {

        const cabin = new THREE.Group();

        // Wooden walls

        this.box(

            cabin, 0x654c3e,

            0, 1.7, 0,

            5.2, 3.4, 4.0

        );


        // Wooden wall strips

        for (let i = 0; i < 11; i++) {

            this.box(

                cabin, 0x80604b,

                0,

                0.18 + i * 0.30,

                2.02,

                5.2, 0.055, 0.06

            );

        }


        // Sloping roof

        const roofLeft = this.box(

            cabin, 0x26313d,

            -1.42, 4.0, 0,

            3.6, 0.24, 4.7

        );

        roofLeft.rotation.z = Math.PI / 5;

        const roofRight = this.box(

            cabin, 0x26313d,

            1.42, 4.0, 0,

            3.6, 0.24, 4.7

        );

        roofRight.rotation.z = -Math.PI / 5;


        // Chimney

        this.box(

            cabin, 0x635657,

            1.6, 4.5, -0.8,

            0.65, 1.7, 0.65

        );


        // Front door

        this.box(

            cabin, 0x3b2c29,

            0, 1.05, 2.08,

            0.95, 2.1, 0.15

        );


        // Warm glowing windows

        const windowMaterial =
            new THREE.MeshStandardMaterial({

                color: 0xffd092,

                emissive: 0xffa64f,

                emissiveIntensity: 0.65,

                roughness: 0.4

            });

        for (const side of [-1, 1]) {

            const window = new THREE.Mesh(

                new THREE.BoxGeometry(

                    1.15, 1.15, 0.08

                ),

                windowMaterial

            );

            window.position.set(

                side * 1.65,

                1.95,

                2.08

            );

            cabin.add(window);

            this.box(

                cabin, 0x4e382c,

                side * 1.65,

                1.95,

                2.15,

                0.08, 1.15, 0.08

            );

            this.box(

                cabin, 0x4e382c,

                side * 1.65,

                1.95,

                2.15,

                1.15, 0.08, 0.08

            );

        }


        // Cabin platform

        this.box(

            cabin, 0x453a32,

            0, -0.12, 0,

            6.2, 0.24, 5.4

        );


        // Warm cabin light

        const light = new THREE.PointLight(

            0xffb36a,

            16,

            15,

            2

        );

        light.position.set(0, 2, 3);

        cabin.add(light);

        cabin.position.set(7, 0, -16);

        this.world.add(cabin);

        this.cabinLight = light;

    }


    // ======================================
    // WARM GARDEN LAMPS
    // ======================================

    createLamps() {

        for (let i = 0; i < 5; i++) {

            const lamp = new THREE.Group();

            const pole = new THREE.Mesh(

                new THREE.CylinderGeometry(

                    0.06, 0.12, 2.8, 12

                ),

                this.material(0x35434b)

            );

            pole.position.y = 1.4;

            lamp.add(pole);

            const bulb = new THREE.Mesh(

                new THREE.SphereGeometry(

                    0.18, 20, 16

                ),

                new THREE.MeshStandardMaterial({

                    color: 0xffdfaa,

                    emissive: 0xffb86b,

                    emissiveIntensity: 0.7

                })

            );

            bulb.position.y = 2.85;

            lamp.add(bulb);

            const cap = new THREE.Mesh(

                new THREE.ConeGeometry(

                    0.32, 0.30, 8

                ),

                this.material(0x303c48)

            );

            cap.position.y = 3.10;

            lamp.add(cap);

            lamp.position.set(

                12 + Math.sin(i) * 0.5,

                0,

                -4 - i * 4

            );

            this.world.add(lamp);

            this.lamps.push(bulb);

        }

    }


    // ======================================
    // GPU RAIN PARTICLES
    // ======================================

    createRain() {

        this.rainCount = Math.min(

            12000,

            Math.max(

                800,

                this.quality.particles

            )

        );

        const positions = new Float32Array(

            this.rainCount * 6

        );

        this.rainData = [];

        for (let i = 0; i < this.rainCount; i++) {

            const x =

                (Math.random() - 0.5) * 65;

            const y =

                Math.random() * 30;

            const z =

                (Math.random() - 0.5) * 65;

            const length =

                0.12 + Math.random() * 0.30;

            const speed =

                5 + Math.random() * 6;

            this.rainData.push({

                x, y, z,

                length,

                speed

            });

            const index = i * 6;

            positions[index] = x;
            positions[index + 1] = y;
            positions[index + 2] = z;

            positions[index + 3] = x + 0.04;
            positions[index + 4] = y + length;
            positions[index + 5] = z;

        }

        this.rainGeometry =
            new THREE.BufferGeometry();

        const attribute =
            new THREE.BufferAttribute(

                positions, 3

            );

        attribute.setUsage(

            THREE.DynamicDrawUsage

        );

        this.rainGeometry.setAttribute(

            "position",

            attribute

        );

        this.rainMaterial =
            new THREE.LineBasicMaterial({

                color: 0xa9c9e8,

                transparent: true,

                opacity: 0.20,

                depthWrite: false

            });

        this.rain = new THREE.LineSegments(

            this.rainGeometry,

            this.rainMaterial

        );

        this.rain.frustumCulled = false;

        this.world.add(this.rain);

    }


    // ======================================
    // WATER RIPPLE EFFECTS
    // ======================================

    createRipples() {

        const count = Math.min(

            100,

            Math.max(

                20,

                Math.floor(
                    this.quality.particles / 120
                )

            )

        );

        const geometry =
            new THREE.RingGeometry(

                0.92, 1.0, 48

            );

        for (let i = 0; i < count; i++) {

            const material =
                new THREE.MeshBasicMaterial({

                    color: 0x91b8d7,

                    transparent: true,

                    opacity: 0,

                    side: THREE.DoubleSide,

                    depthWrite: false

                });

            const ripple = new THREE.Mesh(

                geometry,

                material

            );

            ripple.rotation.x = -Math.PI / 2;

            ripple.position.y = 0.03;

            ripple.visible = false;

            this.world.add(ripple);

            this.ripples.push({

                mesh: ripple,

                age: 0,

                active: false,

                speed: 1,

                strength: 0

            });

        }

    }


    // ======================================
    // ACTIVATE A WATER RIPPLE
    // ======================================

    spawnRipple(bass, intensity) {

        const ripple = this.ripples.find(

            item => !item.active

        );

        if (!ripple) return;

        ripple.active = true;

        ripple.age = 0;

        ripple.speed =

            0.6 + bass * 0.7;

        ripple.strength =

            0.10 + intensity * 0.15;

        ripple.mesh.position.set(

            (Math.random() - 0.5) * 30,

            0.03,

            -12 + Math.random() * 34

        );

        ripple.mesh.scale.setScalar(0.05);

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

        this.elapsed +=

            realDelta * strength;


        // ==================================
        // RAIN INTENSITY
        // ==================================

        const targetSpeed = active

            ? (0.35 + intensity * 0.8) * limit

            : 0;

        this.rainSpeed += (

            targetSpeed - this.rainSpeed

        ) * smooth;

        const positions =
            this.rainGeometry.attributes.position;

        const array = positions.array;

        for (let i = 0; i < this.rainCount; i++) {

            const drop = this.rainData[i];

            drop.y -=

                drop.speed *

                this.rainSpeed *

                realDelta;

            drop.x +=

                realDelta *

                this.rainSpeed *

                0.3;

            if (drop.y < -0.2) {

                drop.y =

                    25 + Math.random() * 5;

                drop.x =

                    (Math.random() - 0.5) * 65;

            }

            if (drop.x > 33) {

                drop.x = -33;

            }

            const index = i * 6;

            array[index] = drop.x;

            array[index + 1] = drop.y;

            array[index + 2] = drop.z;

            array[index + 3] = drop.x - 0.04;

            array[index + 4] =

                drop.y +

                drop.length *

                (0.6 + strength * 0.5);

            array[index + 5] = drop.z;

        }

        positions.needsUpdate = true;

        this.rainMaterial.opacity += (

            (0.08 + strength * 0.22 +

                treble * strength * 0.08) -

            this.rainMaterial.opacity

        ) * smooth;


        // ==================================
        // WATER SURFACE ANIMATION
        // ==================================

        this.waterUniforms.uTime.value =
            this.elapsed;

        this.waterUniforms.uIntensity.value += (

            strength -

            this.waterUniforms.uIntensity.value

        ) * smooth;

        this.waterUniforms.uBass.value += (

            bass * strength -

            this.waterUniforms.uBass.value

        ) * smooth;


        // ==================================
        // RAIN WATER RIPPLES
        // ==================================

        if (active && strength > 0.02) {

            this.rippleTimer +=

                realDelta *

                (3 + strength * 12);

            while (this.rippleTimer >= 1) {

                this.spawnRipple(

                    bass,

                    strength

                );

                this.rippleTimer -= 1;

            }

        }

        this.ripples.forEach(ripple => {

            if (!ripple.active) return;

            ripple.age += realDelta;

            const scale =

                0.05 +

                ripple.age * ripple.speed;

            ripple.mesh.scale.setScalar(scale);

            ripple.mesh.material.opacity =

                Math.max(

                    0,

                    1 - ripple.age / 1.8

                ) * ripple.strength;

            if (ripple.age >= 1.8) {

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

                    this.elapsed * 0.8 +

                    tree.phase

                ) * strength * 0.035;

            tree.leaves.rotation.z += (

                sway -

                tree.leaves.rotation.z

            ) * smooth;

        });


        // ==================================
        // SOFT CABIN LIGHT
        // ==================================

        this.cabinLight.intensity += (

            (16 + beat * strength * 0.8) -

            this.cabinLight.intensity

        ) * smooth;

        this.lamps.forEach(lamp => {

            lamp.material.emissiveIntensity += (

                (0.7 + strength * 0.08) -

                lamp.material.emissiveIntensity

            ) * smooth;

        });


        // ==================================
        // PEACEFUL CINEMATIC CAMERA
        // ==================================

        const targetX =

            Math.sin(this.elapsed * 0.06) *

            strength * 0.55;

        this.camera.position.x += (

            targetX -

            this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 1.5, -5);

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

        this.ripples = [];
        this.trees = [];
        this.lamps = [];
        this.rainData = [];

    }

}
