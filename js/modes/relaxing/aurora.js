
import * as THREE from "three";

export default class AuroraMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.auroras = [];
        this.snowflakes = [];
        this.elapsed = 0;
        this.motion = 0;

        this.scene.background =
            new THREE.Color(0x030b19);

        this.scene.fog =
            new THREE.FogExp2(0x071322, 0.008);

        this.camera.position.set(0, 4.5, 24);
        this.camera.lookAt(0, 10, -35);

        this.createLights();
        this.createSky();
        this.createStars();
        this.createMoon();
        this.createMountains();
        this.createSnowGround();
        this.createLake();
        this.createAurora();
        this.createForest();
        this.createSnow();

    }


    // ======================================
    // NATURAL NIGHT LIGHTING
    // ======================================

    createLights() {

        const ambient =
            new THREE.HemisphereLight(

                0xa8c9ef,
                0x243b50,
                1.6

            );

        this.world.add(ambient);

        const moonlight =
            new THREE.DirectionalLight(

                0xa4c8ff, 2

            );

        moonlight.position.set(-15, 25, -10);

        this.world.add(moonlight);

        const auroraLight =
            new THREE.DirectionalLight(

                0x68e8bd, 0.6

            );

        auroraLight.position.set(10, 15, -25);

        this.world.add(auroraLight);

        this.auroraLight = auroraLight;

    }


    // ======================================
    // CINEMATIC NIGHT SKY
    // ======================================

    createSky() {

        const geometry =
            new THREE.SphereGeometry(

                200, 48, 32

            );

        const material =
            new THREE.ShaderMaterial({

                uniforms: {

                    topColor: {

                        value: new THREE.Color(
                            0x020512
                        )

                    },

                    bottomColor: {

                        value: new THREE.Color(
                            0x183b4c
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
                            -0.1, 0.75, h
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
    // STAR-FILLED SKY
    // ======================================

    createStars() {

        const count = Math.min(

            7000,

            Math.max(

                500,

                Math.floor(
                    this.quality.particles * 0.5
                )

            )

        );

        const positions =
            new Float32Array(count * 3);

        const colors =
            new Float32Array(count * 3);

        const color = new THREE.Color();

        for (let i = 0; i < count; i++) {

            const angle =
                Math.random() * Math.PI * 2;

            const height =
                0.08 + Math.random() * 0.92;

            const radius = 175;

            const horizontal =

                Math.sqrt(1 - height * height) *
                radius;

            positions[i * 3] =

                Math.cos(angle) * horizontal;

            positions[i * 3 + 1] =

                height * radius;

            positions[i * 3 + 2] =

                Math.sin(angle) * horizontal;

            color.setHSL(

                0.55 + Math.random() * 0.12,

                0.15,

                0.65 + Math.random() * 0.35

            );

            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

        }

        const geometry =
            new THREE.BufferGeometry();

        geometry.setAttribute(

            "position",

            new THREE.BufferAttribute(
                positions, 3
            )

        );

        geometry.setAttribute(

            "color",

            new THREE.BufferAttribute(
                colors, 3
            )

        );

        this.starMaterial =
            new THREE.PointsMaterial({

                size: 0.28,

                vertexColors: true,

                transparent: true,

                opacity: 0.75,

                depthWrite: false,

                sizeAttenuation: true,

                fog: false

            });

        this.stars = new THREE.Points(

            geometry,

            this.starMaterial

        );

        this.world.add(this.stars);

    }


    // ======================================
    // MOON
    // ======================================

    createMoon() {

        const moon = new THREE.Mesh(

            new THREE.SphereGeometry(

                3.5, 48, 32

            ),

            new THREE.MeshBasicMaterial({

                color: 0xd7e6f5,

                fog: false

            })

        );

        moon.position.set(-42, 42, -115);

        this.world.add(moon);

    }


    // ======================================
    // PROCEDURAL SNOWY MOUNTAINS
    // ======================================

    createMountains() {

        for (let i = 0; i < 18; i++) {

            const height =
                12 + Math.random() * 20;

            const radius =
                7 + Math.random() * 9;

            const geometry =
                new THREE.ConeGeometry(

                    radius,

                    height,

                    32,

                    20

                );

            const positions =
                geometry.attributes.position;

            const colors =
                new Float32Array(
                    positions.count * 3
                );

            const rockColor =
                new THREE.Color(0x34495b);

            const snowColor =
                new THREE.Color(0xc5d8e6);

            const color = new THREE.Color();

            for (
                let j = 0;
                j < positions.count;
                j++
            ) {

                const x = positions.getX(j);
                const y = positions.getY(j);
                const z = positions.getZ(j);

                const noise =

                    1 +

                    Math.sin(x * 0.8) *
                    Math.cos(y * 0.7) *
                    Math.sin(z * 0.6) * 0.18;

                positions.setXYZ(

                    j,

                    x * noise,

                    y,

                    z * noise

                );

                const snowLine =

                    height * 0.08 +

                    Math.sin(x * 0.5) * 1.5;

                const blend =
                    THREE.MathUtils.smoothstep(

                        y,

                        snowLine,

                        snowLine + 3

                    );

                color.copy(rockColor).lerp(

                    snowColor,

                    blend

                );

                colors[j * 3] = color.r;
                colors[j * 3 + 1] = color.g;
                colors[j * 3 + 2] = color.b;

            }

            geometry.setAttribute(

                "color",

                new THREE.BufferAttribute(
                    colors, 3
                )

            );

            geometry.computeVertexNormals();

            const mountain = new THREE.Mesh(

                geometry,

                new THREE.MeshStandardMaterial({

                    vertexColors: true,

                    roughness: 0.95

                })

            );

            mountain.position.set(

                -90 + i * 10.5,

                height / 2 - 1,

                -65 - Math.random() * 25

            );

            mountain.rotation.y =
                Math.random() * Math.PI;

            this.world.add(mountain);

        }

    }


    // ======================================
    // SNOW-COVERED LAND
    // ======================================

    createSnowGround() {

        const geometry =
            new THREE.PlaneGeometry(

                200, 200, 60, 60

            );

        const positions =
            geometry.attributes.position;

        for (let i = 0; i < positions.count; i++) {

            const x = positions.getX(i);
            const y = positions.getY(i);

            positions.setZ(

                i,

                Math.sin(x * 0.15) *
                Math.cos(y * 0.12) * 0.25

            );

        }

        geometry.computeVertexNormals();

        const ground = new THREE.Mesh(

            geometry,

            new THREE.MeshStandardMaterial({

                color: 0x9eb8cc,

                roughness: 0.95

            })

        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -0.6;

        this.world.add(ground);

    }


    // ======================================
    // FROZEN LAKE WITH SIMULATED REFLECTION
    // ======================================

    createLake() {

        this.lakeUniforms = {

            uTime: { value: 0 },

            uIntensity: { value: 0 },

            uBass: { value: 0 },

            uMid: { value: 0 }

        };

        const material =
            new THREE.ShaderMaterial({

                uniforms: this.lakeUniforms,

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
                    uniform float uMid;

                    varying vec2 vUv;

                    void main() {

                        vec2 uv = vUv;

                        float wave = sin(

                            uv.y * 75.0 +

                            sin(
                                uv.x * 30.0 +
                                uTime * 0.4
                            )

                        );

                        float curtain = sin(

                            uv.x * 14.0 +

                            sin(
                                uv.y * 5.0 +
                                uTime * 0.35
                            ) * 2.0

                        );

                        float reflection = pow(

                            max(
                                0.0,
                                curtain * 0.5 + 0.5
                            ),

                            3.0

                        );

                        vec3 green =
                            vec3(0.04, 0.35, 0.24);

                        vec3 violet =
                            vec3(0.19, 0.07, 0.30);

                        float blend =

                            sin(
                                uv.x * 8.0 +
                                uTime * 0.2
                            ) * 0.5 + 0.5;

                        blend = clamp(
                            blend + uMid * 0.1,
                            0.0,
                            1.0
                        );

                        vec3 auroraColor = mix(

                            green,

                            violet,

                            blend

                        );

                        vec3 color =
                            vec3(0.018, 0.055, 0.09);

                        color += auroraColor *

                            reflection *

                            (0.5 + wave * 0.12) *

                            (0.8 + uIntensity * 0.3);

                        color += wave *

                            (0.008 + uBass * 0.008);

                        gl_FragColor =
                            vec4(color, 1.0);

                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>

                    }

                `

            });

        this.lake = new THREE.Mesh(

            new THREE.PlaneGeometry(

                50, 75

            ),

            material

        );

        this.lake.rotation.x = -Math.PI / 2;

        this.lake.position.set(0, -0.2, -8);

        this.world.add(this.lake);

    }


    // ======================================
    // GLSL AURORA LIGHT CURTAINS
    // ======================================

    createAurora() {

        const count =

            this.quality.particles >= 6000

                ? 5

                : 3;

        const segments =

            this.quality.particles >= 6000

                ? 180

                : 90;

        for (let i = 0; i < count; i++) {

            const uniforms = {

                uTime: { value: 0 },

                uIntensity: { value: 0 },

                uBass: { value: 0 },

                uMid: { value: 0 },

                uPhase: { value: i * 1.7 }

            };

            const geometry =
                new THREE.PlaneGeometry(

                    110,

                    25,

                    segments,

                    45

                );

            const material =
                new THREE.ShaderMaterial({

                    uniforms,

                    vertexShader: `

                        uniform float uTime;
                        uniform float uIntensity;
                        uniform float uBass;
                        uniform float uPhase;

                        varying vec2 vUv;

                        void main() {

                            vUv = uv;

                            vec3 pos = position;

                            float wave1 = sin(

                                pos.x * 0.09 +

                                uTime * 0.35 +

                                uPhase

                            );

                            float wave2 = sin(

                                pos.x * 0.19 -

                                uTime * 0.22 +

                                uPhase

                            );

                            pos.z +=

                                wave1 *

                                (5.0 + uBass * 2.0);

                            pos.z += wave2 * 2.5;

                            pos.y +=

                                wave1 * 2.0 +

                                wave2 * 1.5;

                            pos.y +=

                                uv.y *

                                uIntensity * 2.0;

                            gl_Position =
                                projectionMatrix *
                                modelViewMatrix *
                                vec4(pos, 1.0);

                        }

                    `,

                    fragmentShader: `

                        uniform float uTime;
                        uniform float uIntensity;
                        uniform float uMid;
                        uniform float uPhase;

                        varying vec2 vUv;

                        void main() {

                            vec2 uv = vUv;

                            float rays = sin(

                                uv.x * 180.0 +

                                sin(
                                    uv.x * 30.0 +
                                    uTime * 0.4
                                ) * 3.0 +

                                uPhase

                            );

                            float fineRays = sin(

                                uv.x * 350.0 +

                                uTime * 0.25

                            );

                            float textureValue =

                                0.65 +

                                rays * 0.20 +

                                fineRays * 0.08;

                            float lowerEdge =

                                smoothstep(

                                    0.0, 0.10, uv.y

                                );

                            float upperFade =

                                pow(
                                    1.0 - uv.y,
                                    2.5
                                );

                            float sideFade =

                                smoothstep(

                                    0.0, 0.15, uv.x

                                ) *

                                smoothstep(

                                    0.0, 0.15,
                                    1.0 - uv.x

                                );

                            vec3 green =
                                vec3(0.08, 0.85, 0.42);

                            vec3 cyan =
                                vec3(0.06, 0.55, 0.80);

                            vec3 violet =
                                vec3(0.40, 0.12, 0.72);

                            float colorShift =

                                sin(

                                    uv.x * 8.0 +

                                    uTime * 0.2 +

                                    uPhase

                                ) * 0.5 + 0.5;

                            colorShift = clamp(

                                colorShift +
                                uMid * 0.12,

                                0.0, 1.0

                            );

                            vec3 color = mix(

                                green,

                                cyan,

                                colorShift * 0.6

                            );

                            color = mix(

                                color,

                                violet,

                                smoothstep(

                                    0.15, 0.9, uv.y

                                )

                            );

                            float alpha =

                                textureValue *

                                lowerEdge *

                                upperFade *

                                sideFade *

                                (0.35 +
                                uIntensity * 0.18);

                            gl_FragColor = vec4(

                                color,

                                alpha

                            );

                            #include <tonemapping_fragment>
                            #include <colorspace_fragment>

                        }

                    `,

                    transparent: true,

                    depthWrite: false,

                    side: THREE.DoubleSide,

                    blending:
                        THREE.AdditiveBlending

                });

            const aurora = new THREE.Mesh(

                geometry, material

            );

            aurora.position.set(

                0,

                25 + i * 3,

                -48 - i * 8

            );

            aurora.rotation.y =

                -0.12 + i * 0.06;

            aurora.frustumCulled = false;

            this.world.add(aurora);

            this.auroras.push({

                mesh: aurora,

                uniforms,

                phase: i * 1.7

            });

        }

    }


    // ======================================
    // SNOW-COVERED PINE TREES
    // ======================================

    createForest() {

        const trunkMaterial =
            new THREE.MeshStandardMaterial({

                color: 0x51463e,

                roughness: 0.95

            });

        const leafMaterial =
            new THREE.MeshStandardMaterial({

                color: 0x193c38,

                roughness: 0.95

            });

        const snowMaterial =
            new THREE.MeshStandardMaterial({

                color: 0xc8dce9,

                roughness: 0.9

            });

        const count =

            this.quality.particles >= 6000

                ? 40

                : 20;

        for (let i = 0; i < count; i++) {

            const tree = new THREE.Group();

            const trunk = new THREE.Mesh(

                new THREE.CylinderGeometry(

                    0.12, 0.22, 2, 8

                ),

                trunkMaterial

            );

            trunk.position.y = 1;

            tree.add(trunk);

            for (let j = 0; j < 4; j++) {

                const radius =
                    1.4 - j * 0.24;

                const leaves = new THREE.Mesh(

                    new THREE.ConeGeometry(

                        radius, 2.2, 12

                    ),

                    leafMaterial

                );

                leaves.position.y =

                    1.8 + j * 0.9;

                tree.add(leaves);

                const snow = new THREE.Mesh(

                    new THREE.ConeGeometry(

                        radius * 0.78,

                        1.65,

                        12

                    ),

                    snowMaterial

                );

                snow.position.y =

                    leaves.position.y + 0.32;

                tree.add(snow);

            }

            const side = i % 2 ? -1 : 1;

            tree.position.set(

                side * (26 + Math.random() * 9),

                -0.3,

                10 - Math.random() * 65

            );

            tree.scale.setScalar(

                0.7 + Math.random() * 0.9

            );

            this.world.add(tree);

        }

    }


    // ======================================
    // SOFT SNOWFLAKE PARTICLES
    // ======================================

    createSnow() {

        this.snowCount = Math.min(

            1500,

            Math.max(

                100,

                Math.floor(
                    this.quality.particles / 8
                )

            )

        );

        const positions = new Float32Array(

            this.snowCount * 3

        );

        for (let i = 0; i < this.snowCount; i++) {

            const x =
                (Math.random() - 0.5) * 70;

            const y =
                Math.random() * 35;

            const z =
                20 - Math.random() * 65;

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            this.snowflakes.push({

                x, y, z,

                speed: 0.2 + Math.random() * 0.6,

                phase: Math.random() * 6.28

            });

        }

        this.snowGeometry =
            new THREE.BufferGeometry();

        const attribute =
            new THREE.BufferAttribute(

                positions, 3

            );

        attribute.setUsage(

            THREE.DynamicDrawUsage

        );

        this.snowGeometry.setAttribute(

            "position",

            attribute

        );

        this.snowMaterial =
            new THREE.PointsMaterial({

                color: 0xe0efff,

                size: 0.065,

                transparent: true,

                opacity: 0.4,

                depthWrite: false

            });

        this.snow = new THREE.Points(

            this.snowGeometry,

            this.snowMaterial

        );

        this.snow.frustumCulled = false;

        this.world.add(this.snow);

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

        const mid = THREE.MathUtils.clamp(

            audio.mid || 0,

            0, 1

        );

        const treble = THREE.MathUtils.clamp(

            audio.treble || 0,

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

            1 - Math.exp(-realDelta * 2);

        const strength = active

            ? intensity * limit

            : 0;


        // ==================================
        // SMOOTH AURORA MOVEMENT
        // ==================================

        const targetMotion = active

            ? (0.15 + intensity * 0.55) * limit

            : 0;

        this.motion += (

            targetMotion - this.motion

        ) * smooth;

        this.elapsed +=

            realDelta * this.motion;


        // ==================================
        // MUSIC-REACTIVE LIGHT CURTAINS
        // ==================================

        this.auroras.forEach(aurora => {

            const uniforms = aurora.uniforms;

            uniforms.uTime.value =
                this.elapsed;

            uniforms.uIntensity.value += (

                strength -

                uniforms.uIntensity.value

            ) * smooth;

            uniforms.uBass.value += (

                bass * strength -

                uniforms.uBass.value

            ) * smooth;

            uniforms.uMid.value += (

                mid * strength -

                uniforms.uMid.value

            ) * smooth;

            aurora.mesh.rotation.z += (

                Math.sin(

                    this.elapsed * 0.15 +

                    aurora.phase

                ) * strength * 0.025 -

                aurora.mesh.rotation.z

            ) * smooth;

        });


        // ==================================
        // LAKE REFLECTION ANIMATION
        // ==================================

        this.lakeUniforms.uTime.value =
            this.elapsed;

        this.lakeUniforms.uIntensity.value += (

            strength -

            this.lakeUniforms.uIntensity.value

        ) * smooth;

        this.lakeUniforms.uBass.value += (

            bass * strength -

            this.lakeUniforms.uBass.value

        ) * smooth;

        this.lakeUniforms.uMid.value += (

            mid * strength -

            this.lakeUniforms.uMid.value

        ) * smooth;


        // ==================================
        // GENTLE STAR MOVEMENT
        // ==================================

        this.starMaterial.opacity += (

            (0.75 + treble * strength * 0.08) -

            this.starMaterial.opacity

        ) * smooth;

        this.stars.rotation.y +=

            realDelta * this.motion * 0.0005;


        // ==================================
        // FALLING SNOW
        // ==================================

        const positions =
            this.snowGeometry.attributes.position;

        const array = positions.array;

        for (let i = 0; i < this.snowCount; i++) {

            const flake = this.snowflakes[i];

            flake.y -=

                realDelta *

                flake.speed *

                this.motion;

            if (flake.y < -0.1) {

                flake.y = 35;

            }

            array[i * 3] =

                flake.x +

                Math.sin(

                    this.elapsed * 0.5 +

                    flake.phase

                ) * 0.4 * strength;

            array[i * 3 + 1] = flake.y;

            array[i * 3 + 2] = flake.z;

        }

        positions.needsUpdate = true;

        this.snowMaterial.opacity += (

            (0.25 + strength * 0.15) -

            this.snowMaterial.opacity

        ) * smooth;


        // ==================================
        // SOFT ENVIRONMENT LIGHTING
        // ==================================

        this.auroraLight.intensity += (

            (0.6 + strength * 0.2) -

            this.auroraLight.intensity

        ) * smooth;


        // ==================================
        // PEACEFUL CINEMATIC CAMERA
        // ==================================

        const cameraX =

            Math.sin(this.elapsed * 0.04) *

            strength * 0.8;

        this.camera.position.x += (

            cameraX -

            this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 10, -35);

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

        this.auroras = [];
        this.snowflakes = [];

    }

}
