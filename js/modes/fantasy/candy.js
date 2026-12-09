
import * as THREE from "three";

export default class CandyMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.characters = [];
        this.lollipops = [];
        this.particles = [];
        this.clouds = [];

        this.elapsed = 0;
        this.motion = 0;
        this.strength = 0;

        this.scene.background =
            new THREE.Color(0xffc5df);

        this.scene.fog =
            new THREE.FogExp2(0xffc5df, 0.018);

        this.camera.position.set(0, 6, 23);
        this.camera.lookAt(0, 2.5, 0);

        this.createLights();
        this.createSky();
        this.createGround();
        this.createMountains();
        this.createCandyRoad();
        this.createLollipops();
        this.createCandyCanes();
        this.createCharacters();
        this.createClouds();
        this.createParticles();

    }

    // ======================================
    // BASIC GRAPHICS HELPERS
    // ======================================

    material(color) {

        return new THREE.MeshStandardMaterial({

            color,
            roughness: 0.32,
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

            new THREE.SphereGeometry(1, 32, 24),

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
    // SOFT CINEMATIC LIGHTING
    // ======================================

    createLights() {

        this.world.add(

            new THREE.HemisphereLight(
                0xffe8f6,
                0xc9a9e8,
                2.2
            )

        );

        const sunlight = new THREE.DirectionalLight(
            0xfff0dc, 2.8
        );

        sunlight.position.set(-8, 15, 10);

        this.world.add(sunlight);

        const fill = new THREE.DirectionalLight(
            0xaacaff, 1.4
        );

        fill.position.set(10, 8, -5);

        this.world.add(fill);

    }

    // ======================================
    // MAGICAL GRADIENT SKY
    // ======================================

    createSky() {

        const material = new THREE.ShaderMaterial({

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
                        vec3(1.0, 0.65, 0.78);

                    vec3 middle =
                        vec3(0.76, 0.55, 0.94);

                    vec3 top =
                        vec3(0.36, 0.62, 0.95);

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

                    gl_FragColor = vec4(color, 1.0);

                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>

                }

            `,

            side: THREE.BackSide,
            depthWrite: false

        });

        const sky = new THREE.Mesh(

            new THREE.SphereGeometry(150, 48, 32),

            material

        );

        sky.renderOrder = -100;

        this.world.add(sky);

    }

    // ======================================
    // CANDY LAND GROUND
    // ======================================

    createGround() {

        const ground = this.mesh(

            this.world,

            new THREE.PlaneGeometry(160, 160),

            0xf3b9d9,

            0, -0.55, 0

        );

        ground.rotation.x = -Math.PI / 2;

        // Circular dancing stage

        this.mesh(

            this.world,

            new THREE.CylinderGeometry(
                9, 9.3, 0.6, 96
            ),

            0xffe1b0,

            0, -0.25, 0

        );

        const border = this.mesh(

            this.world,

            new THREE.TorusGeometry(
                9, 0.16, 16, 100
            ),

            0xff83bc,

            0, 0.04, 0

        );

        border.rotation.x = Math.PI / 2;

    }

    // ======================================
    // COLOURFUL CANDY MOUNTAINS
    // ======================================

    createMountains() {

        const colors = [

            0xff9fcf,
            0xc7a2ff,
            0x8ce5d1,
            0xffd38e,
            0x99c9ff

        ];

        for (let i = 0; i < 15; i++) {

            const x = -48 + i * 7;

            const z = -28 - Math.random() * 15;

            const height = 5 + Math.random() * 8;

            this.sphere(

                this.world,

                colors[i % colors.length],

                x, 1, z,

                5, height, 5

            );

            // Frosting mountain tops

            this.sphere(

                this.world,

                0xfff5f8,

                x, height * 0.7, z,

                3.2, height * 0.35, 3.2

            );

        }

    }

    // ======================================
    // SWEET CANDY ROAD
    // ======================================

    createCandyRoad() {

        const colors = [

            0xff86b8,
            0xffd680,
            0x91e4cb,
            0xb8a4ff

        ];

        for (let i = 0; i < 20; i++) {

            const tile = this.mesh(

                this.world,

                new THREE.BoxGeometry(
                    3.5, 0.12, 0.85
                ),

                colors[i % colors.length],

                0, -0.42, 9 + i * 0.9

            );

            tile.rotation.y =
                Math.sin(i * 0.2) * 0.04;

        }

    }

    // ======================================
    // SPIRAL LOLLIPOPS
    // ======================================

    createLollipop(x, z, size, color) {

        const group = new THREE.Group();

        this.mesh(

            group,

            new THREE.CylinderGeometry(
                0.09, 0.12, 4, 16
            ),

            0xfff5eb,

            0, 2, 0

        );

        const head = new THREE.Group();

        head.position.y = 4.5;

        this.mesh(

            head,

            new THREE.CylinderGeometry(
                1.25, 1.25, 0.25, 64
            ),

            color,

            0, 0, 0

        ).rotation.x = Math.PI / 2;

        const points = [];

        for (let i = 0; i <= 150; i++) {

            const t = i / 150;

            const angle = t * Math.PI * 7;

            const radius = t * 1.1;

            points.push([

                Math.cos(angle) * radius,

                Math.sin(angle) * radius,

                0.15

            ]);

        }

        this.tube(head, points, 0.065, 0xffffff);

        group.add(head);

        group.position.set(x, -0.5, z);

        group.scale.setScalar(size);

        this.world.add(group);

        this.lollipops.push({

            group,
            head,

            phase: Math.random() * Math.PI * 2

        });

    }

    createLollipops() {

        const colors = [

            0xff659f,
            0x9479ef,
            0x62d9bd,
            0xffbd59,
            0x72b9ff

        ];

        for (let i = 0; i < 12; i++) {

            const side = i % 2 ? -1 : 1;

            this.createLollipop(

                side * (10 + Math.random() * 5),

                6 - i * 2.5,

                0.8 + Math.random() * 0.6,

                colors[i % colors.length]

            );

        }

    }

    // ======================================
    // STRIPED CANDY CANES
    // ======================================

    createCandyCanes() {

        for (let i = 0; i < 10; i++) {

            const group = new THREE.Group();

            const points = [

                new THREE.Vector3(0, 0, 0),

                new THREE.Vector3(0, 1.5, 0),

                new THREE.Vector3(0, 3, 0),

                new THREE.Vector3(0.1, 3.8, 0),

                new THREE.Vector3(0.7, 4.1, 0),

                new THREE.Vector3(1.3, 3.8, 0),

                new THREE.Vector3(1.4, 3.2, 0)

            ];

            const curve =
                new THREE.CatmullRomCurve3(points);

            this.mesh(

                group,

                new THREE.TubeGeometry(
                    curve, 80, 0.18, 16, false
                ),

                0xfff5f5,

                0, 0, 0

            );

            // Red candy stripes

            for (let j = 0; j < 18; j++) {

                const t = j / 18;

                const point = curve.getPointAt(t);

                const direction =
                    curve.getTangentAt(t);

                const stripe = this.mesh(

                    group,

                    new THREE.CylinderGeometry(
                        0.185, 0.185, 0.11, 20
                    ),

                    0xf45179,

                    point.x,
                    point.y,
                    point.z

                );

                stripe.quaternion.setFromUnitVectors(

                    new THREE.Vector3(0, 1, 0),

                    direction.normalize()

                );

            }

            const side = i % 2 ? -1 : 1;

            group.position.set(

                side * (12 + Math.random() * 6),

                -0.5,

                -7 - i * 2

            );

            group.rotation.y =
                Math.random() * Math.PI;

            this.world.add(group);

        }

    }

    // ======================================
    // CUTE CHARACTER FACE
    // ======================================

    createFace(parent, y, z, width = 1) {

        for (const side of [-1, 1]) {

            this.sphere(

                parent, 0xffffff,

                side * 0.28 * width,

                y, z,

                0.17, 0.22, 0.10

            );

            this.sphere(

                parent, 0x30243e,

                side * 0.28 * width,

                y, z + 0.08,

                0.085, 0.12, 0.055

            );

            this.sphere(

                parent, 0xffffff,

                side * 0.28 * width + 0.025,

                y + 0.05, z + 0.125,

                0.025, 0.03, 0.015

            );

            // Pink cheeks

            this.sphere(

                parent, 0xff9db7,

                side * 0.48 * width,

                y - 0.23, z - 0.03,

                0.13, 0.075, 0.045

            );

        }

        this.tube(

            parent,

            [

                [-0.19, y - 0.28, z + 0.02],

                [0, y - 0.39, z + 0.04],

                [0.19, y - 0.28, z + 0.02]

            ],

            0.035,

            0x63334c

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

            arm.position.set(side * 0.85, 1.3, 0);

            this.sphere(

                arm, color,

                side * 0.25, -0.15, 0,

                0.45, 0.16, 0.16

            );

            this.sphere(

                arm, 0xfff0e7,

                side * 0.65, -0.15, 0,

                0.20, 0.20, 0.20

            );

            group.add(arm);
            arms.push(arm);

            const leg = new THREE.Group();

            leg.position.set(side * 0.35, 0.65, 0);

            this.sphere(

                leg, color,

                0, -0.22, 0,

                0.16, 0.32, 0.16

            );

            this.sphere(

                leg, 0xfff2df,

                0, -0.47, 0.12,

                0.27, 0.16, 0.34

            );

            group.add(leg);
            legs.push(leg);

        }

        return { arms, legs };

    }

    // ======================================
    // DANCING GUMMY BEAR
    // ======================================

    createGummyBear(color) {

        const group = new THREE.Group();

        this.sphere(

            group, color,

            0, 1.3, 0,

            0.8, 0.85, 0.6

        );

        this.sphere(

            group, color,

            0, 2.3, 0,

            0.85, 0.75, 0.65

        );

        for (const side of [-1, 1]) {

            this.sphere(

                group, color,

                side * 0.65, 2.85, 0,

                0.33, 0.33, 0.25

            );

            this.sphere(

                group, 0xffc6d8,

                side * 0.65, 2.85, 0.2,

                0.19, 0.19, 0.07

            );

        }

        this.createFace(group, 2.4, 0.60);

        return {

            group,

            ...this.createLimbs(group, color)

        };

    }

    // ======================================
    // DANCING CUPCAKE
    // ======================================

    createCupcake() {

        const group = new THREE.Group();

        this.mesh(

            group,

            new THREE.CylinderGeometry(
                0.85, 0.6, 1.2, 32
            ),

            0xffbb73,

            0, 1.2, 0

        );

        // Cupcake wrapper lines

        for (let i = 0; i < 24; i++) {

            const angle = i / 24 * Math.PI * 2;

            this.sphere(

                group, 0xe99a58,

                Math.cos(angle) * 0.72,

                1.2,

                Math.sin(angle) * 0.72,

                0.045, 0.5, 0.045

            );

        }

        // Strawberry frosting

        for (let i = 0; i < 4; i++) {

            this.sphere(

                group,

                i % 2 ? 0xffa5cb : 0xffbedb,

                0, 1.9 + i * 0.3, 0,

                0.95 - i * 0.19,

                0.42,

                0.95 - i * 0.19

            );

        }

        this.sphere(

            group, 0xf44e70,

            0, 3.0, 0,

            0.25, 0.25, 0.25

        );

        // Colourful sprinkles

        const colors = [

            0xffe166,
            0x7ddbc4,
            0x9d8bff,
            0x68bfff

        ];

        for (let i = 0; i < 25; i++) {

            const angle = Math.random() * Math.PI * 2;

            const radius = 0.45 + Math.random() * 0.35;

            const sprinkle = this.sphere(

                group,

                colors[i % colors.length],

                Math.cos(angle) * radius,

                2.05 + Math.random() * 0.2,

                Math.sin(angle) * radius,

                0.045, 0.045, 0.12

            );

            sprinkle.rotation.y = angle;

        }

        this.createFace(group, 1.45, 0.75);

        return {

            group,

            ...this.createLimbs(group, 0xffa5cb)

        };

    }

    // ======================================
    // DANCING DONUT
    // ======================================

    createDonut() {

        const group = new THREE.Group();

        this.mesh(

            group,

            new THREE.TorusGeometry(
                0.78, 0.42, 32, 80
            ),

            0xdca16b,

            0, 1.8, 0

        );

        this.mesh(

            group,

            new THREE.TorusGeometry(
                0.78, 0.34, 32, 80
            ),

            0xff8fc6,

            0, 1.8, 0.20

        );

        const colors = [

            0xffffff,
            0x7fe0d0,
            0xffdb70,
            0xb6a0ff

        ];

        for (let i = 0; i < 28; i++) {

            const angle = i / 28 * Math.PI * 2;

            const sprinkle = this.sphere(

                group,

                colors[i % colors.length],

                Math.cos(angle) * 0.83,

                1.8 + Math.sin(angle) * 0.83,

                0.52,

                0.035, 0.10, 0.035

            );

            sprinkle.rotation.z = angle;

        }

        // Eyes above donut hole

        for (const side of [-1, 1]) {

            this.sphere(

                group, 0xffffff,

                side * 0.55,

                2.15, 0.46,

                0.16, 0.20, 0.08

            );

            this.sphere(

                group, 0x392a43,

                side * 0.55,

                2.15, 0.53,

                0.08, 0.11, 0.04

            );

        }

        this.tube(

            group,

            [

                [-0.18, 1.05, 0.50],

                [0, 0.97, 0.53],

                [0.18, 1.05, 0.50]

            ],

            0.03,

            0x63334c

        );

        return {

            group,

            ...this.createLimbs(group, 0xff8fc6)

        };

    }

    // ======================================
    // DANCING MARSHMALLOW
    // ======================================

    createMarshmallow() {

        const group = new THREE.Group();

        this.mesh(

            group,

            new THREE.CapsuleGeometry(
                0.82, 0.9, 16, 32
            ),

            0xfff4ed,

            0, 1.8, 0

        );

        this.sphere(

            group, 0xffb6d8,

            0, 2.8, 0,

            0.60, 0.22, 0.60

        );

        this.createFace(group, 2.0, 0.78);

        return {

            group,

            ...this.createLimbs(group, 0xffc5df)

        };

    }

    // ======================================
    // CREATE ALL DANCING CHARACTERS
    // ======================================

    createCharacters() {

        const characters = [

            this.createGummyBear(0xff8cba),

            this.createCupcake(),

            this.createDonut(),

            this.createMarshmallow(),

            this.createGummyBear(0x83ddbd)

        ];

        characters.forEach((character, i) => {

            const x = (i - 2) * 3.15;

            character.group.position.set(

                x, 0.1, 0

            );

            this.world.add(character.group);

            this.characters.push({

                ...character,

                x,

                phase: i * 0.9,

                jump: 0

            });

        });

    }

    // ======================================
    // COTTON CANDY CLOUDS
    // ======================================

    createClouds() {

        for (let i = 0; i < 12; i++) {

            const cloud = new THREE.Group();

            const colors = [

                0xffe1ef,
                0xe7d5ff,
                0xfff3d8

            ];

            for (let j = 0; j < 5; j++) {

                this.sphere(

                    cloud,

                    colors[i % colors.length],

                    (j - 2) * 1.1,

                    Math.sin(j) * 0.35,

                    0,

                    1.3, 0.85, 0.8

                );

            }

            const x = -35 + Math.random() * 70;

            const y = 9 + Math.random() * 8;

            const z = -15 - Math.random() * 20;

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
    // FLOATING CANDY PARTICLES
    // ======================================

    createParticles() {

        const count = Math.min(

            180,

            Math.max(
                30,
                Math.floor(this.quality.particles / 65)
            )

        );

        const geometry =
            new THREE.IcosahedronGeometry(1, 1);

        const colors = [

            0xff8fbc,
            0xffdb75,
            0x8de2ce,
            0xbba4ff,
            0x89c8ff

        ];

        const materials = colors.map(

            color => this.material(color)

        );

        for (let i = 0; i < count; i++) {

            const particle = new THREE.Mesh(

                geometry,

                materials[i % materials.length]

            );

            const size =
                0.06 + Math.random() * 0.12;

            particle.scale.setScalar(size);

            const x = (Math.random() - 0.5) * 30;

            const y = Math.random() * 12;

            const z = 5 - Math.random() * 20;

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

        const targetStrength = active

            ? intensity * limit

            : 0;

        const targetMotion = active

            ? (0.25 + intensity * 0.95) * limit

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
        // MUSIC-REACTIVE CHARACTER DANCING
        // ==================================

        this.characters.forEach(character => {

            const phase =

                this.elapsed * 3.2 +

                character.phase;

            const targetJump =

                Math.max(0, Math.sin(phase)) *

                strength * (0.4 + bass * 0.5) +

                beat * strength * 0.25;

            character.jump += (

                targetJump - character.jump

            ) * smooth;

            character.group.position.y =

                0.1 + character.jump;

            character.group.position.x =

                character.x +

                Math.sin(phase * 0.5) *

                strength * 0.18;

            character.group.rotation.z += (

                Math.sin(phase) *

                strength * 0.16 -

                character.group.rotation.z

            ) * smooth;

            character.group.rotation.y += (

                Math.sin(phase * 0.6) *

                strength * (0.2 + mid * 0.25) -

                character.group.rotation.y

            ) * smooth;

            const stretch =

                1 + Math.sin(phase) *

                strength * 0.05;

            character.group.scale.set(

                1 / Math.sqrt(stretch),

                stretch,

                1 / Math.sqrt(stretch)

            );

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

        });

        // ==================================
        // DANCING LOLLIPOPS
        // ==================================

        this.lollipops.forEach(item => {

            const phase =

                this.elapsed * 1.4 +

                item.phase;

            item.head.rotation.z +=

                realDelta * this.motion * 0.25;

            item.group.rotation.z += (

                Math.sin(phase) *

                strength * 0.08 -

                item.group.rotation.z

            ) * smooth;

        });

        // ==================================
        // FLOATING COTTON CANDY CLOUDS
        // ==================================

        this.clouds.forEach(cloud => {

            const phase =

                this.elapsed * 0.15 +

                cloud.phase;

            cloud.mesh.position.x =

                cloud.x +

                Math.sin(phase) *

                strength * 1.5;

            cloud.mesh.position.y =

                cloud.y +

                Math.cos(phase) *

                strength * 0.35;

        });

        // ==================================
        // TREBLE-REACTIVE CANDY PARTICLES
        // ==================================

        this.particles.forEach(particle => {

            const phase =

                this.elapsed +

                particle.phase;

            particle.mesh.position.set(

                particle.x +

                Math.sin(phase) *

                strength * 0.7,

                particle.y +

                Math.cos(phase * 1.2) *

                strength * (0.4 + treble),

                particle.z +

                Math.sin(phase * 0.6) *

                strength * 0.4

            );

            particle.mesh.rotation.x +=

                realDelta * this.motion * 0.4;

            particle.mesh.rotation.y +=

                realDelta * this.motion * 0.6;

            particle.mesh.scale.setScalar(

                particle.size *

                (1 + treble * strength * 0.35)

            );

        });

        // ==================================
        // RESPONSIVE CINEMATIC CAMERA
        // ==================================

        const distance =

            23 * Math.max(

                1,

                1.25 / Math.max(this.camera.aspect, 0.1)

            );

        this.camera.position.z += (

            distance - this.camera.position.z

        ) * smooth;

        this.camera.position.x += (

            Math.sin(this.elapsed * 0.06) *

            strength * 0.5 -

            this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 2.5, 0);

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
        this.lollipops = [];
        this.particles = [];
        this.clouds = [];

    }

}
