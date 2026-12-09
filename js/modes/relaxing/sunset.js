
import * as THREE from "three";

export default class SunsetMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.palms = [];
        this.clouds = [];
        this.birds = [];

        this.elapsed = 0;
        this.motion = 0;

        this.scene.background =
            new THREE.Color(0xe7a17d);

        this.scene.fog =
            new THREE.FogExp2(0xe7a17d, 0.005);

        this.camera.position.set(0, 5, 25);
        this.camera.lookAt(0, 5, -60);

        this.createLights();
        this.createSky();
        this.createSun();
        this.createOcean();
        this.createIslands();
        this.createBeach();
        this.createClouds();
        this.createBirds();

    }

    // ======================================
    // MATERIALS
    // ======================================

    material(color, roughness = 0.75) {

        return new THREE.MeshStandardMaterial({

            color,
            roughness,
            metalness: 0.02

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

    // ======================================
    // GOLDEN SUNSET LIGHTING
    // ======================================

    createLights() {

        const ambient =
            new THREE.HemisphereLight(

                0xffd8b0,
                0x506a70,
                1.7

            );

        this.world.add(ambient);

        const sunlight =
            new THREE.DirectionalLight(

                0xffb76c, 3

            );

        sunlight.position.set(0, 12, -60);

        this.world.add(sunlight);

        const fill =
            new THREE.DirectionalLight(

                0xffe1ca, 0.8

            );

        fill.position.set(10, 8, 20);

        this.world.add(fill);

    }

    // ======================================
    // CINEMATIC SUNSET SKY
    // ======================================

    createSky() {

        const geometry =
            new THREE.SphereGeometry(

                220, 64, 40

            );

        const material =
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

                        vec3 direction =
                            normalize(vPosition);

                        float h = direction.y;

                        vec3 horizon =
                            vec3(1.0, 0.42, 0.15);

                        vec3 middle =
                            vec3(0.70, 0.20, 0.35);

                        vec3 top =
                            vec3(0.10, 0.15, 0.35);

                        vec3 color = mix(

                            horizon,
                            middle,
                            smoothstep(0.0, 0.35, h)

                        );

                        color = mix(

                            color,
                            top,
                            smoothstep(0.25, 0.9, h)

                        );

                        vec3 sunDirection =
                            normalize(
                                vec3(0.0, 0.07, -1.0)
                            );

                        float glow = pow(

                            max(
                                0.0,
                                dot(direction, sunDirection)
                            ),

                            30.0

                        );

                        color += glow *
                            vec3(0.40, 0.16, 0.03);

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
    // GOLDEN SUN
    // ======================================

    createSun() {

        const sun = new THREE.Mesh(

            new THREE.SphereGeometry(

                9, 64, 48

            ),

            new THREE.MeshBasicMaterial({

                color: 0xffd184,
                fog: false

            })

        );

        sun.position.set(0, 12, -165);

        this.world.add(sun);

        // Soft atmospheric sunlight glow

        const glow = new THREE.Mesh(

            new THREE.PlaneGeometry(55, 55),

            new THREE.ShaderMaterial({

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

                    varying vec2 vUv;

                    void main() {

                        float distanceToCenter =
                            length(vUv - 0.5);

                        float alpha = pow(

                            max(
                                0.0,
                                1.0 -
                                distanceToCenter * 2.0
                            ),

                            3.0

                        );

                        gl_FragColor = vec4(

                            1.0, 0.45, 0.12,

                            alpha * 0.35

                        );

                    }

                `,

                transparent: true,
                depthWrite: false,

                blending:
                    THREE.AdditiveBlending

            })

        );

        glow.position.set(0, 12, -166);

        this.world.add(glow);

    }

    // ======================================
    // ADVANCED OCEAN WAVE SHADER
    // ======================================

    createOcean() {

        this.oceanUniforms = {

            uTime: { value: 0 },
            uIntensity: { value: 0 },
            uBass: { value: 0 },
            uTreble: { value: 0 }

        };

        const segments =

            this.quality.particles >= 12000

                ? 220

                : this.quality.particles >= 6000

                    ? 160

                    : 90;

        const geometry =
            new THREE.PlaneGeometry(

                360, 360,

                segments, segments

            );

        geometry.rotateX(-Math.PI / 2);

        const material =
            new THREE.ShaderMaterial({

                uniforms: this.oceanUniforms,

                vertexShader: `

                    uniform float uTime;
                    uniform float uIntensity;
                    uniform float uBass;

                    varying vec3 vWorldPosition;
                    varying vec3 vNormal;
                    varying float vWave;

                    float getWave(vec2 p) {

                        float amplitude =

                            0.18 +

                            uIntensity * 0.22 +

                            uBass * 0.25;

                        float wave1 = sin(

                            p.x * 0.35 +
                            p.y * 0.18 +
                            uTime * 0.8

                        );

                        float wave2 = sin(

                            p.x * 0.65 -
                            p.y * 0.45 -
                            uTime * 1.1

                        );

                        float wave3 = cos(

                            p.y * 0.8 +
                            uTime * 0.6

                        );

                        return

                            wave1 * amplitude +

                            wave2 * amplitude * 0.45 +

                            wave3 * amplitude * 0.20;

                    }

                    void main() {

                        vec3 pos = position;

                        float wave =
                            getWave(pos.xz);

                        pos.y += wave;

                        float epsilon = 0.15;

                        float dx =

                            getWave(
                                pos.xz +
                                vec2(epsilon, 0.0)
                            ) -

                            getWave(
                                pos.xz -
                                vec2(epsilon, 0.0)
                            );

                        float dz =

                            getWave(
                                pos.xz +
                                vec2(0.0, epsilon)
                            ) -

                            getWave(
                                pos.xz -
                                vec2(0.0, epsilon)
                            );

                        vNormal = normalize(

                            vec3(
                                -dx,
                                epsilon * 2.0,
                                -dz
                            )

                        );

                        vWave = wave;

                        vec4 worldPosition =

                            modelMatrix *
                            vec4(pos, 1.0);

                        vWorldPosition =
                            worldPosition.xyz;

                        gl_Position =

                            projectionMatrix *
                            viewMatrix *
                            worldPosition;

                    }

                `,

                fragmentShader: `

                    uniform float uTime;
                    uniform float uIntensity;
                    uniform float uTreble;

                    varying vec3 vWorldPosition;
                    varying vec3 vNormal;
                    varying float vWave;

                    void main() {

                        vec3 normal =
                            normalize(vNormal);

                        vec3 viewDirection =
                            normalize(

                                cameraPosition -
                                vWorldPosition

                            );

                        float fresnel = pow(

                            1.0 - max(

                                0.0,

                                dot(normal, viewDirection)

                            ),

                            3.0

                        );

                        vec3 deepWater =
                            vec3(0.025, 0.12, 0.18);

                        vec3 shallowWater =
                            vec3(0.08, 0.32, 0.36);

                        vec3 skyReflection =
                            vec3(0.75, 0.28, 0.16);

                        vec3 color = mix(

                            deepWater,

                            shallowWater,

                            clamp(
                                0.5 + vWave * 0.3,
                                0.0, 1.0
                            )

                        );

                        color = mix(

                            color,

                            skyReflection,

                            fresnel * 0.65

                        );

                        // Golden sunlight reflection

                        vec3 lightDirection =
                            normalize(

                                vec3(
                                    0.0, 12.0, -165.0
                                ) -
                                vWorldPosition

                            );

                        vec3 halfDirection =
                            normalize(

                                lightDirection +
                                viewDirection

                            );

                        float specular = pow(

                            max(

                                0.0,

                                dot(
                                    normal,
                                    halfDirection
                                )

                            ),

                            45.0

                        );

                        float reflectionPath = exp(

                            -abs(vWorldPosition.x) *
                            0.075

                        );

                        float shimmer =

                            sin(

                                vWorldPosition.z * 2.8 +

                                sin(
                                    vWorldPosition.x * 3.0
                                ) +

                                uTime

                            ) * 0.5 + 0.5;

                        vec3 goldenLight =
                            vec3(1.0, 0.48, 0.12);

                        color += goldenLight *

                            reflectionPath *

                            shimmer *

                            (0.25 + uIntensity * 0.10);

                        color += goldenLight *

                            specular *

                            (0.7 + uTreble * 0.25);

                        // Atmospheric horizon blending

                        float distanceToCamera =
                            length(

                                cameraPosition -
                                vWorldPosition

                            );

                        float haze = smoothstep(

                            80.0,

                            220.0,

                            distanceToCamera

                        );

                        color = mix(

                            color,

                            vec3(0.85, 0.38, 0.20),

                            haze * 0.65

                        );

                        gl_FragColor =
                            vec4(color, 1.0);

                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>

                    }

                `

            });

        this.ocean = new THREE.Mesh(

            geometry, material

        );

        this.ocean.position.set(0, 0, -60);

        this.ocean.frustumCulled = false;

        this.world.add(this.ocean);

    }

    // ======================================
    // DISTANT TROPICAL ISLANDS
    // ======================================

    createIslands() {

        const positions = [

            [-45, -75, 16, 7, 10],

            [48, -90, 22, 9, 12],

            [-85, -120, 24, 11, 14],

            [95, -135, 30, 13, 16]

        ];

        positions.forEach(([x, z, sx, sy, sz]) => {

            const geometry =
                new THREE.IcosahedronGeometry(

                    1, 3

                );

            const positions =
                geometry.attributes.position;

            for (let i = 0; i < positions.count; i++) {

                const px = positions.getX(i);
                const py = positions.getY(i);
                const pz = positions.getZ(i);

                const noise =

                    1 +

                    Math.sin(px * 10) *
                    Math.cos(py * 8) *
                    Math.sin(pz * 9) * 0.12;

                positions.setXYZ(

                    i,

                    px * noise,

                    py * noise,

                    pz * noise

                );

            }

            geometry.computeVertexNormals();

            const island = this.mesh(

                this.world,

                geometry,

                0x344d48,

                x, -1.5, z

            );

            island.scale.set(sx, sy, sz);

        });

    }

    // ======================================
    // TROPICAL PALM TREE
    // ======================================

    createPalm(x, y, z, size) {

        const palm = new THREE.Group();

        // Curved palm trunk

        const points = [

            new THREE.Vector3(0, 0, 0),

            new THREE.Vector3(0.15, 2, 0),

            new THREE.Vector3(0.45, 4, 0),

            new THREE.Vector3(0.8, 6, 0)

        ];

        const curve =
            new THREE.CatmullRomCurve3(points);

        this.mesh(

            palm,

            new THREE.TubeGeometry(

                curve, 40, 0.18, 12, false

            ),

            0x79604a,

            0, 0, 0

        );

        const crown = new THREE.Group();

        crown.position.set(0.8, 6, 0);

        // Palm leaves

        for (let i = 0; i < 10; i++) {

            const leaf = new THREE.Group();

            leaf.rotation.y =
                i / 10 * Math.PI * 2;

            const leafPositions = [];
            const indices = [];

            const segments = 24;

            for (let j = 0; j <= segments; j++) {

                const t = j / segments;

                const length = t * 3.4;

                const height =

                    Math.sin(t * Math.PI) * 1.1 -

                    t * t * 1.2;

                const width =

                    Math.sin(t * Math.PI) * 0.38;

                leafPositions.push(

                    length, height, -width,

                    length, height + 0.08, 0,

                    length, height, width

                );

                if (j < segments) {

                    const a = j * 3;

                    indices.push(

                        a, a + 3, a + 1,

                        a + 1, a + 3, a + 4,

                        a + 1, a + 4, a + 2,

                        a + 2, a + 4, a + 5

                    );

                }

            }

            const geometry =
                new THREE.BufferGeometry();

            geometry.setAttribute(

                "position",

                new THREE.Float32BufferAttribute(

                    leafPositions, 3

                )

            );

            geometry.setIndex(indices);
            geometry.computeVertexNormals();

            const mesh = new THREE.Mesh(

                geometry,

                new THREE.MeshStandardMaterial({

                    color: i % 2

                        ? 0x315e3e

                        : 0x477849,

                    roughness: 0.8,

                    side: THREE.DoubleSide

                })

            );

            leaf.add(mesh);

            crown.add(leaf);

        }

        // Coconuts

        for (let i = 0; i < 3; i++) {

            this.mesh(

                crown,

                new THREE.SphereGeometry(

                    0.22, 16, 12

                ),

                0x66513b,

                Math.cos(i * 2.1) * 0.3,

                -0.25,

                Math.sin(i * 2.1) * 0.3

            );

        }

        palm.add(crown);

        palm.position.set(x, y, z);
        palm.scale.setScalar(size);

        this.world.add(palm);

        this.palms.push({

            crown,

            phase: Math.random() * Math.PI * 2

        });

    }

    // ======================================
    // PEACEFUL TROPICAL BEACH
    // ======================================

    createBeach() {

        const beach = this.mesh(

            this.world,

            new THREE.SphereGeometry(

                1, 64, 32

            ),

            0xcba47b,

            -13, -1.3, 12

        );

        beach.scale.set(10, 1.9, 16);

        this.createPalm(-10, 0.4, 8, 1.25);

        this.createPalm(-15, 0.4, 4, 1.1);

        this.createPalm(-17, 0.2, -1, 0.9);

        // Small beach rocks

        for (let i = 0; i < 18; i++) {

            const rock = this.mesh(

                this.world,

                new THREE.IcosahedronGeometry(

                    1, 1

                ),

                i % 2

                    ? 0x81766a

                    : 0xa19583,

                -17 + Math.random() * 9,

                0.1,

                2 + Math.random() * 13

            );

            const size =
                0.15 + Math.random() * 0.35;

            rock.scale.set(

                size,

                size * 0.6,

                size * 0.8

            );

        }

    }

    // ======================================
    // SOFT CLOUD TEXTURE
    // ======================================

    createCloudTexture() {

        const canvas =
            document.createElement("canvas");

        canvas.width = 256;
        canvas.height = 128;

        const context =
            canvas.getContext("2d");

        for (let i = 0; i < 18; i++) {

            const x = 40 + Math.random() * 176;
            const y = 35 + Math.random() * 55;

            const radius =
                20 + Math.random() * 30;

            const gradient =
                context.createRadialGradient(

                    x, y, 0,

                    x, y, radius

                );

            gradient.addColorStop(

                0, "rgba(255,255,255,0.6)"

            );

            gradient.addColorStop(

                1, "rgba(255,255,255,0)"

            );

            context.fillStyle = gradient;

            context.fillRect(

                x - radius,

                y - radius,

                radius * 2,

                radius * 2

            );

        }

        return new THREE.CanvasTexture(canvas);

    }

    // ======================================
    // FLOATING SUNSET CLOUDS
    // ======================================

    createClouds() {

        this.cloudTexture =
            this.createCloudTexture();

        const colors = [

            0xffb99e,

            0xe6a4b4,

            0xd594aa,

            0xffc6a5

        ];

        for (let i = 0; i < 18; i++) {

            const material =
                new THREE.SpriteMaterial({

                    map: this.cloudTexture,

                    color:
                        colors[i % colors.length],

                    transparent: true,

                    opacity: 0.40,

                    depthWrite: false,

                    fog: false

                });

            const cloud =
                new THREE.Sprite(material);

            const x =
                -120 + Math.random() * 240;

            const y =
                18 + Math.random() * 35;

            const z =
                -100 - Math.random() * 50;

            const width =
                18 + Math.random() * 28;

            cloud.position.set(x, y, z);

            cloud.scale.set(

                width,

                width * 0.32,

                1

            );

            this.world.add(cloud);

            this.clouds.push({

                mesh: cloud,

                x, y, z,

                phase: Math.random() * 6.28

            });

        }

    }

    // ======================================
    // CREATE BIRD WING
    // ======================================

    createWing(side) {

        const geometry =
            new THREE.BufferGeometry();

        const vertices = [

            0, 0, 0,

            side * 0.5, 0.10, 0.12,

            side * 1.3, 0.04, -0.35,

            side * 0.55, 0, -0.22

        ];

        geometry.setAttribute(

            "position",

            new THREE.Float32BufferAttribute(

                vertices, 3

            )

        );

        geometry.setIndex([

            0, 1, 2,

            0, 2, 3

        ]);

        geometry.computeVertexNormals();

        return new THREE.Mesh(

            geometry,

            new THREE.MeshBasicMaterial({

                color: 0x30303c,

                side: THREE.DoubleSide

            })

        );

    }

    // ======================================
    // FLYING SEABIRDS
    // ======================================

    createBirds() {

        for (let i = 0; i < 8; i++) {

            const bird = new THREE.Group();

            const body = this.mesh(

                bird,

                new THREE.SphereGeometry(

                    1, 12, 8

                ),

                0x3d3b42,

                0, 0, 0

            );

            body.scale.set(

                0.10, 0.08, 0.30

            );

            const leftWing =
                this.createWing(-1);

            const rightWing =
                this.createWing(1);

            bird.add(leftWing, rightWing);

            const x = -22 + i * 5;

            const y =
                12 + Math.sin(i * 0.7) * 3;

            const z =
                -45 - i * 2;

            bird.position.set(x, y, z);

            bird.rotation.y = Math.PI / 2;

            bird.scale.setScalar(0.65);

            this.world.add(bird);

            this.birds.push({

                mesh: bird,

                leftWing,

                rightWing,

                x, y, z,

                phase: i * 0.5

            });

        }

    }

    // ======================================
    // LIVE MUSIC-REACTIVE ANIMATION
    // ======================================

    update(dt, time, audio) {

        const clamp = value =>

            THREE.MathUtils.clamp(

                value || 0, 0, 1

            );

        const intensity =
            clamp(audio.visualIntensity);

        const bass = clamp(audio.bass);

        const mid = clamp(audio.mid);

        const treble = clamp(audio.treble);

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

        // Adaptive ocean movement speed

        const targetMotion = active

            ? (0.20 + intensity * 0.55) * limit

            : 0;

        this.motion += (

            targetMotion - this.motion

        ) * smooth;

        this.elapsed +=

            realDelta * this.motion;

        // Ocean shader animation

        this.oceanUniforms.uTime.value =
            this.elapsed;

        const targets = {

            uIntensity: strength,

            uBass: bass * strength,

            uTreble: treble * strength

        };

        Object.entries(targets).forEach(

            ([key, value]) => {

                this.oceanUniforms[key].value += (

                    value -

                    this.oceanUniforms[key].value

                ) * smooth;

            }

        );

        // Gentle palm tree movement

        this.palms.forEach(palm => {

            const phase =

                this.elapsed * 0.8 +

                palm.phase;

            palm.crown.rotation.z += (

                Math.sin(phase) *

                strength *

                (0.04 + mid * 0.05) -

                palm.crown.rotation.z

            ) * smooth;

            palm.crown.rotation.x += (

                Math.cos(phase * 0.7) *

                strength * 0.035 -

                palm.crown.rotation.x

            ) * smooth;

        });

        // Floating clouds

        this.clouds.forEach(cloud => {

            const phase =

                this.elapsed * 0.08 +

                cloud.phase;

            cloud.mesh.position.x += (

                cloud.x +

                Math.sin(phase) *

                strength * 4 -

                cloud.mesh.position.x

            ) * smooth;

            cloud.mesh.position.y += (

                cloud.y +

                Math.cos(phase) *

                strength * 0.4 -

                cloud.mesh.position.y

            ) * smooth;

        });

        // Peaceful flying birds

        this.birds.forEach(bird => {

            const phase =

                this.elapsed * 1.8 +

                bird.phase;

            bird.mesh.position.x += (

                bird.x +

                Math.sin(

                    this.elapsed * 0.12 +
                    bird.phase

                ) * strength * 6 -

                bird.mesh.position.x

            ) * smooth;

            bird.mesh.position.y += (

                bird.y +

                Math.sin(phase * 0.3) *

                strength * 0.65 -

                bird.mesh.position.y

            ) * smooth;

            const flap =

                Math.sin(phase) *

                this.motion * 0.65;

            bird.leftWing.rotation.z = -flap;

            bird.rightWing.rotation.z = flap;

        });

        // Gentle cinematic camera

        const cameraX =

            Math.sin(this.elapsed * 0.045) *

            strength * 0.7;

        this.camera.position.x += (

            cameraX -

            this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 5, -60);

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

        this.cloudTexture?.dispose();

        this.scene.remove(this.world);

        this.palms = [];
        this.clouds = [];
        this.birds = [];

    }

}
