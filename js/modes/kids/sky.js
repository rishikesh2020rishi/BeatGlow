
import * as THREE from "three";

export default class SkyMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.stars = [];
        this.clouds = [];
        this.balloons = [];
        this.sparkles = [];
        this.rainbows = [];

        this.scene.background =
            new THREE.Color(0x8d9fdf);

        this.scene.fog =
            new THREE.Fog(0x8d9fdf, 35, 100);

        this.camera.position.set(0, 4, 23);
        this.camera.lookAt(0, 3, 0);

        this.createLights();
        this.createSky();
        this.createMoon();
        this.createStars();
        this.createClouds();
        this.createRainbow();
        this.createBalloons();
        this.createSparkles();

    }


    // ======================================
    // MATERIALS
    // ======================================

    material(color) {

        return new THREE.MeshStandardMaterial({

            color,
            roughness: 0.35,
            metalness: 0.05

        });

    }


    // ======================================
    // CREATE SPHERE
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
    // CREATE CURVED LINE
    // ======================================

    tube(parent, color, points, radius) {

        const curve = new THREE.CatmullRomCurve3(

            points.map(point =>

                new THREE.Vector3(...point)

            )

        );

        const mesh = new THREE.Mesh(

            new THREE.TubeGeometry(

                curve, 40, radius, 12, false

            ),

            this.material(color)

        );

        parent.add(mesh);

        return mesh;

    }


    // ======================================
    // SOFT SKY LIGHTING
    // ======================================

    createLights() {

        const ambient =
            new THREE.HemisphereLight(

                0xfff3e0,
                0x8996d4,
                2.3

            );

        this.world.add(ambient);

        const sunlight =
            new THREE.DirectionalLight(

                0xffefd5, 2.5

            );

        sunlight.position.set(5, 10, 8);

        this.world.add(sunlight);

        const fill =
            new THREE.DirectionalLight(

                0xc5d5ff, 1.5

            );

        fill.position.set(-8, 5, 4);

        this.world.add(fill);

    }


    // ======================================
    // GRADIENT SKY BACKGROUND
    // ======================================

    createSky() {

        const geometry =
            new THREE.SphereGeometry(
                90, 48, 32
            );

        const material =
            new THREE.ShaderMaterial({

                uniforms: {

                    topColor: {
                        value: new THREE.Color(
                            0x6578cb
                        )
                    },

                    bottomColor: {
                        value: new THREE.Color(
                            0xffc4df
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

                        float height =
                            normalize(vPosition).y;

                        float blend = smoothstep(
                            -0.3, 0.7, height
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
    // CREATE SMILING FACE
    // ======================================

    createFace(group, z = 0.3) {

        for (const side of [-1, 1]) {

            // White eyes

            this.sphere(

                group, 0xffffff,

                side * 0.25, 0.15, z,

                0.16, 0.20, 0.09

            );

            // Black pupils

            this.sphere(

                group, 0x30304a,

                side * 0.25, 0.15, z + 0.08,

                0.08, 0.11, 0.045

            );

            // Eye highlights

            this.sphere(

                group, 0xffffff,

                side * 0.25 - 0.025,

                0.19,

                z + 0.12,

                0.025, 0.025, 0.02

            );

            // Pink cheeks

            this.sphere(

                group, 0xff9db8,

                side * 0.40, -0.12, z,

                0.12, 0.075, 0.035

            );

        }

        // Smiling mouth

        const points = [];

        for (let i = 0; i <= 24; i++) {

            points.push([

                -0.20 + i / 24 * 0.40,

                -0.14 -
                Math.sin(i / 24 * Math.PI) * 0.12,

                z + 0.03

            ]);

        }

        this.tube(

            group, 0x694358, points, 0.025

        );

    }


    // ======================================
    // CREATE 3D CRESCENT MOON
    // ======================================

    createMoon() {

        const group = new THREE.Group();

        const shape = new THREE.Shape();

        shape.absarc(

            0, 0, 1.8,

            Math.PI / 3,

            Math.PI * 5 / 3,

            false

        );

        shape.quadraticCurveTo(

            -1.1, 0,

            0.9, Math.sqrt(3) * 0.9

        );

        shape.closePath();

        const geometry =
            new THREE.ExtrudeGeometry(

                shape,

                {

                    depth: 0.45,

                    bevelEnabled: true,

                    bevelThickness: 0.14,

                    bevelSize: 0.12,

                    bevelSegments: 6,

                    curveSegments: 48

                }

            );

        const moon = new THREE.Mesh(

            geometry,

            new THREE.MeshStandardMaterial({

                color: 0xffe5a0,

                emissive: 0xffd477,

                emissiveIntensity: 0.12,

                roughness: 0.35

            })

        );

        group.add(moon);

        const face = new THREE.Group();

        face.position.set(-1.05, 0, 0.48);
        face.scale.setScalar(0.65);

        this.createFace(face, 0.08);

        group.add(face);

        group.position.set(0, 5.5, -1);

        this.world.add(group);

        this.moon = group;

    }


    // ======================================
    // CREATE STAR SHAPE
    // ======================================

    starGeometry(radius = 1) {

        const shape = new THREE.Shape();

        for (let i = 0; i < 10; i++) {

            const angle =

                Math.PI / 2 +

                i * Math.PI / 5;

            const r =

                i % 2 === 0

                    ? radius

                    : radius * 0.48;

            const x = Math.cos(angle) * r;
            const y = Math.sin(angle) * r;

            if (i === 0) {

                shape.moveTo(x, y);

            } else {

                shape.lineTo(x, y);

            }

        }

        shape.closePath();

        return new THREE.ExtrudeGeometry(

            shape,

            {

                depth: 0.22,

                bevelEnabled: true,

                bevelThickness: 0.09,

                bevelSize: 0.08,

                bevelSegments: 5,

                steps: 1

            }

        );

    }


    // ======================================
    // DANCING STAR CHARACTERS
    // ======================================

    createStars() {

        const colors = [

            0xffdf78,
            0xffb5cf,
            0xb5d8ff,
            0xcdb9ff,
            0xffc88e,
            0xb5e9d2

        ];

        const positions = [

            [-5.5, 4.6, 0],
            [-3.2, 7.5, -2],
            [3.4, 7.2, -2],
            [5.5, 4.8, 0],
            [-2.8, 2.2, 1],
            [3.0, 2.3, 1]

        ];

        positions.forEach((position, i) => {

            const group = new THREE.Group();

            const star = new THREE.Mesh(

                this.starGeometry(0.95),

                new THREE.MeshStandardMaterial({

                    color: colors[i],

                    emissive: colors[i],

                    emissiveIntensity: 0.08,

                    roughness: 0.35

                })

            );

            group.add(star);

            const face = new THREE.Group();

            face.scale.setScalar(0.75);

            this.createFace(face, 0.34);

            group.add(face);

            const arms = [];

            for (const side of [-1, 1]) {

                const arm = new THREE.Group();

                arm.position.set(

                    side * 0.60, 0, 0

                );

                this.sphere(

                    arm, colors[i],

                    side * 0.20, -0.15, 0,

                    0.30, 0.12, 0.12

                );

                this.sphere(

                    arm, 0xffffff,

                    side * 0.45, -0.15, 0,

                    0.13, 0.13, 0.13

                );

                group.add(arm);

                arms.push(arm);

            }

            group.position.set(...position);

            this.world.add(group);

            this.stars.push({

                group,

                star,

                arms,

                x: position[0],

                y: position[1],

                z: position[2],

                phase: i * 0.8

            });

        });

    }


    // ======================================
    // FLOATING CLOUD CHARACTERS
    // ======================================

    createClouds() {

        for (let i = 0; i < 9; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                this.sphere(

                    cloud, 0xfff5fa,

                    (j - 2) * 0.55,

                    Math.sin(j / 4 * Math.PI) * 0.35,

                    0,

                    0.65, 0.55, 0.50

                );

            }

            if (i < 3) {

                this.createFace(cloud, 0.50);

            }

            const x =

                i < 3

                    ? -7 + i * 7

                    : -16 + (i - 3) * 6;

            const y =

                i < 3

                    ? 0.6 + Math.sin(i) * 0.4

                    : 5 + Math.sin(i) * 3;

            const z =

                i < 3 ? 1 : -12;

            cloud.position.set(x, y, z);

            cloud.scale.setScalar(

                i < 3 ? 1 : 1.3

            );

            this.world.add(cloud);

            this.clouds.push({

                mesh: cloud,

                x, y, z,

                phase: i * 0.9

            });

        }

    }


    // ======================================
    // MAGICAL RAINBOW
    // ======================================

    createRainbow() {

        const rainbow = new THREE.Group();

        const colors = [

            0xffa4b5,
            0xffc395,
            0xffe79b,
            0xbce5ae,
            0xa5d8f5,
            0xb5b6ed,
            0xd8b5ef

        ];

        colors.forEach((color, i) => {

            const arc = new THREE.Mesh(

                new THREE.TorusGeometry(

                    7.8 - i * 0.30,

                    0.15,

                    16,

                    100,

                    Math.PI

                ),

                this.material(color)

            );

            rainbow.add(arc);

        });

        rainbow.position.set(0, -0.7, -7);

        this.world.add(rainbow);

        this.rainbows.push(rainbow);

    }


    // ======================================
    // FLOATING BALLOONS
    // ======================================

    createBalloons() {

        const colors = [

            0xffa8c7,
            0xffdb91,
            0xb4d8ff,
            0xcbb7f4,
            0xb3e3ce

        ];

        const count = Math.min(

            24,

            Math.max(

                6,

                Math.floor(
                    this.quality.particles / 500
                )

            )

        );

        for (let i = 0; i < count; i++) {

            const balloon = new THREE.Group();

            this.sphere(

                balloon,

                colors[i % colors.length],

                0, 0, 0,

                0.35, 0.48, 0.35

            );

            this.tube(

                balloon,

                0xffffff,

                [

                    [0, -0.45, 0],

                    [0.08, -0.75, 0],

                    [-0.06, -1.05, 0],

                    [0, -1.30, 0]

                ],

                0.012

            );

            const side = i % 2 ? -1 : 1;

            const x =

                side * (7 + Math.random() * 4);

            const y =

                1 + Math.random() * 8;

            const z =

                -3 - Math.random() * 6;

            balloon.position.set(x, y, z);

            this.world.add(balloon);

            this.balloons.push({

                mesh: balloon,

                x, y, z,

                phase: Math.random() * 6.28

            });

        }

    }


    // ======================================
    // MAGICAL SPARKLING PARTICLES
    // ======================================

    createSparkles() {

        const count = Math.min(

            250,

            Math.max(

                30,

                Math.floor(
                    this.quality.particles / 45
                )

            )

        );

        const geometry =
            new THREE.SphereGeometry(

                1, 8, 8

            );

        const colors = [

            0xffedb5,
            0xffffff,
            0xffd2e5,
            0xc8e5ff

        ];

        const materials = colors.map(color =>

            new THREE.MeshBasicMaterial({

                color,

                transparent: true,

                opacity: 0.65,

                depthWrite: false

            })

        );

        for (let i = 0; i < count; i++) {

            const mesh = new THREE.Mesh(

                geometry,

                materials[i % materials.length]

            );

            const x =

                (Math.random() - 0.5) * 28;

            const y =

                Math.random() * 15 - 2;

            const z =

                -2 - Math.random() * 20;

            const size =

                0.025 + Math.random() * 0.055;

            mesh.position.set(x, y, z);

            mesh.scale.setScalar(size);

            this.world.add(mesh);

            this.sparkles.push({

                mesh,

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

        const smooth =

            1 - Math.exp(

                -(audio.deltaTime || 0.016) * 6

            );


        // ==================================
        // DANCING STARS
        // ==================================

        this.stars.forEach(star => {

            const phase =

                time * 2.8 + star.phase;

            const bounce = active

                ? (

                    Math.sin(phase) *

                    intensity * 0.35 +

                    beat * 0.30

                ) * limit

                : 0;

            star.group.position.y += (

                star.y + bounce -

                star.group.position.y

            ) * smooth;

            star.group.position.x += (

                star.x +

                Math.sin(phase * 0.5) *

                strength * 0.25 -

                star.group.position.x

            ) * smooth;


            // Star dancing rotation

            star.group.rotation.z += (

                Math.sin(phase) *

                strength * 0.25 -

                star.group.rotation.z

            ) * smooth;

            star.group.rotation.y += (

                Math.sin(phase * 0.6) *

                strength * 0.30 -

                star.group.rotation.y

            ) * smooth;


            // Dancing arms

            star.arms.forEach((arm, i) => {

                const side = i === 0 ? -1 : 1;

                arm.rotation.z += (

                    side *

                    Math.sin(phase + i) *

                    strength * 0.65 -

                    arm.rotation.z

                ) * smooth;

            });


            // Gentle beat pulse

            const scale =

                1 + beat * strength * 0.10;

            star.group.scale.lerp(

                new THREE.Vector3(
                    scale, scale, scale
                ),

                smooth

            );

        });


        // ==================================
        // DANCING MOON
        // ==================================

        this.moon.position.y += (

            5.5 +

            Math.sin(time * 1.4) *

            strength * 0.35 +

            (active ? beat * 0.20 * limit : 0) -

            this.moon.position.y

        ) * smooth;

        this.moon.rotation.z += (

            Math.sin(time * 1.2) *

            strength * 0.12 -

            this.moon.rotation.z

        ) * smooth;

        this.moon.rotation.y += (

            Math.sin(time * 0.7) *

            strength * 0.20 -

            this.moon.rotation.y

        ) * smooth;


        // ==================================
        // DANCING CLOUDS
        // ==================================

        this.clouds.forEach(cloud => {

            const phase =

                time * 0.8 + cloud.phase;

            cloud.mesh.position.x += (

                cloud.x +

                Math.sin(phase) *

                strength * 0.60 -

                cloud.mesh.position.x

            ) * smooth;

            cloud.mesh.position.y += (

                cloud.y +

                Math.cos(phase) *

                strength * 0.30 +

                bass * strength * 0.12 -

                cloud.mesh.position.y

            ) * smooth;

            cloud.mesh.rotation.z += (

                Math.sin(phase) *

                strength * 0.08 -

                cloud.mesh.rotation.z

            ) * smooth;

        });


        // ==================================
        // RAINBOW MOVEMENT
        // ==================================

        this.rainbows.forEach(rainbow => {

            rainbow.rotation.z += (

                Math.sin(time * 0.2) *

                strength * 0.035 -

                rainbow.rotation.z

            ) * smooth;

            const scale =

                1 + intensity * strength * 0.025;

            rainbow.scale.setScalar(scale);

        });


        // ==================================
        // FLOATING BALLOONS
        // ==================================

        this.balloons.forEach(balloon => {

            const phase =

                time * 0.65 + balloon.phase;

            balloon.mesh.position.y += (

                balloon.y +

                Math.sin(phase) *

                strength * 0.55 -

                balloon.mesh.position.y

            ) * smooth;

            balloon.mesh.position.x += (

                balloon.x +

                Math.cos(phase) *

                strength * 0.35 -

                balloon.mesh.position.x

            ) * smooth;

            balloon.mesh.rotation.z += (

                Math.sin(phase) *

                strength * 0.12 -

                balloon.mesh.rotation.z

            ) * smooth;

        });


        // ==================================
        // GENTLE SPARKLING PARTICLES
        // ==================================

        this.sparkles.forEach(particle => {

            const phase =

                time * 0.7 + particle.phase;

            particle.mesh.position.y =

                particle.y +

                Math.sin(phase) *

                strength * 0.45;

            particle.mesh.position.x =

                particle.x +

                Math.cos(phase) *

                strength * 0.25;

            const pulse =

                1 +

                Math.sin(phase) *

                treble * strength * 0.20;

            particle.mesh.scale.setScalar(

                particle.size * pulse

            );

        });


        // ==================================
        // CINEMATIC CAMERA
        // ==================================

        const cameraX =

            Math.sin(time * 0.08) *

            strength * 0.60;

        this.camera.position.x += (

            cameraX -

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

        geometries.forEach(geometry => {

            geometry.dispose();

        });

        materials.forEach(material => {

            material.dispose();

        });

        this.scene.remove(this.world);

        this.stars = [];
        this.clouds = [];
        this.balloons = [];
        this.sparkles = [];
        this.rainbows = [];

    }

}
