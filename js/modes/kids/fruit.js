
import * as THREE from "three";

export default class FruitMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();

        this.scene.add(this.world);

        this.fruits = [];
        this.particles = [];
        this.clouds = [];

        this.scene.background =
            new THREE.Color(0xffd9e8);

        this.scene.fog =
            new THREE.Fog(0xffd9e8, 22, 65);

        this.camera.position.set(0, 5, 17);

        this.camera.lookAt(0, 2, 0);

        this.createLights();
        this.createGround();
        this.createStage();
        this.createFruits();
        this.createEnvironment();
        this.createParticles();

    }


    // ======================================
    // MATERIALS
    // ======================================

    material(color, roughness = 0.35) {

        return new THREE.MeshStandardMaterial({

            color: color,

            roughness: roughness,

            metalness: 0.05

        });

    }


    // ======================================
    // CREATE SPHERE
    // ======================================

    sphere(radius, color, parent, x, y, z) {

        const mesh = new THREE.Mesh(

            new THREE.SphereGeometry(
                radius, 32, 24
            ),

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

                0xfff6e8,
                0x8abf86,
                2.2

            );

        this.world.add(ambient);

        const sunlight =
            new THREE.DirectionalLight(

                0xffefd4,
                3

            );

        sunlight.position.set(5, 12, 8);

        this.world.add(sunlight);

        const fill =
            new THREE.DirectionalLight(

                0xc7d7ff,
                1.5

            );

        fill.position.set(-8, 5, 4);

        this.world.add(fill);

    }


    // ======================================
    // GARDEN GROUND
    // ======================================

    createGround() {

        const ground = new THREE.Mesh(

            new THREE.PlaneGeometry(150, 150),

            this.material(0x9bdc88, 0.9)

        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -0.4;

        this.world.add(ground);

    }


    // ======================================
    // MUSICAL STAGE
    // ======================================

    createStage() {

        const stage = new THREE.Mesh(

            new THREE.CylinderGeometry(
                7.5, 8, 0.5, 96
            ),

            this.material(0xffc989)

        );

        stage.position.y = -0.15;

        this.world.add(stage);

        const border = new THREE.Mesh(

            new THREE.TorusGeometry(
                7.3, 0.12, 16, 100
            ),

            this.material(0xfff3c7)

        );

        border.rotation.x = Math.PI / 2;

        border.position.y = 0.12;

        this.world.add(border);

    }


    // ======================================
    // CREATE FRUIT FACE
    // ======================================

    createFace(group, z, y = 0.15) {

        // White eyes

        this.sphere(
            0.19, 0xffffff,
            group, -0.29, y + 0.2, z
        );

        this.sphere(
            0.19, 0xffffff,
            group, 0.29, y + 0.2, z
        );

        // Black pupils

        this.sphere(
            0.10, 0x25202c,
            group, -0.29, y + 0.2, z + 0.15
        );

        this.sphere(
            0.10, 0x25202c,
            group, 0.29, y + 0.2, z + 0.15
        );

        // Eye highlights

        this.sphere(
            0.035, 0xffffff,
            group, -0.32, y + 0.24, z + 0.24
        );

        this.sphere(
            0.035, 0xffffff,
            group, 0.26, y + 0.24, z + 0.24
        );

        // Pink cheeks

        const leftCheek = this.sphere(

            0.14, 0xff91ac,
            group, -0.48, y - 0.12, z

        );

        leftCheek.scale.z = 0.35;

        const rightCheek = this.sphere(

            0.14, 0xff91ac,
            group, 0.48, y - 0.12, z

        );

        rightCheek.scale.z = 0.35;

        // Smiling mouth

        const points = [];

        for (let i = 0; i <= 24; i++) {

            const x = -0.24 + i / 24 * 0.48;

            const smileY =
                y - 0.13 -
                Math.sin(i / 24 * Math.PI) * 0.13;

            points.push(

                new THREE.Vector3(
                    x, smileY, z + 0.04
                )

            );

        }

        const smile = new THREE.Mesh(

            new THREE.TubeGeometry(

                new THREE.CatmullRomCurve3(points),

                24, 0.035, 8, false

            ),

            this.material(0x572334)

        );

        group.add(smile);

    }


    // ======================================
    // CREATE LEAF
    // ======================================

    createLeaf(group, x, y, z, angle) {

        const leaf = this.sphere(

            0.35,
            0x43a047,
            group,
            x, y, z

        );

        leaf.scale.set(1, 0.2, 0.5);

        leaf.rotation.z = angle;

        return leaf;

    }


    // ======================================
    // CREATE ARMS AND LEGS
    // ======================================

    createLimbs(group, color) {

        const arms = [];

        const legs = [];

        for (const side of [-1, 1]) {

            const arm = new THREE.Group();

            arm.position.set(side * 0.85, 0, 0);

            const upperArm = new THREE.Mesh(

                new THREE.CapsuleGeometry(
                    0.12, 0.55, 8, 16
                ),

                this.material(color)

            );

            upperArm.position.y = -0.32;

            arm.add(upperArm);

            this.sphere(

                0.19, 0xfff3df,
                arm, 0, -0.72, 0

            );

            group.add(arm);

            arms.push(arm);


            const leg = new THREE.Group();

            leg.position.set(
                side * 0.35, -0.75, 0
            );

            const lowerLeg = new THREE.Mesh(

                new THREE.CapsuleGeometry(
                    0.13, 0.35, 8, 16
                ),

                this.material(color)

            );

            lowerLeg.position.y = -0.22;

            leg.add(lowerLeg);

            const shoe = this.sphere(

                0.24, 0xffffff,
                leg, 0, -0.5, 0.13

            );

            shoe.scale.set(1, 0.65, 1.4);

            group.add(leg);

            legs.push(leg);

        }

        return { arms, legs };

    }


    // ======================================
    // APPLE CHARACTER
    // ======================================

    createApple(group) {

        const body = this.sphere(

            1, 0xe9364f,
            group, 0, 0, 0

        );

        body.scale.set(1, 0.95, 0.85);

        const stem = new THREE.Mesh(

            new THREE.CylinderGeometry(
                0.07, 0.10, 0.4, 16
            ),

            this.material(0x79502d)

        );

        stem.position.y = 1.05;

        stem.rotation.z = -0.2;

        group.add(stem);

        this.createLeaf(
            group, 0.28, 1.12, 0, 0.4
        );

        this.createFace(group, 0.79);

        return this.createLimbs(
            group, 0xe9364f
        );

    }


    // ======================================
    // ORANGE CHARACTER
    // ======================================

    createOrange(group) {

        this.sphere(

            0.95, 0xff9d20,
            group, 0, 0, 0

        );

        this.createLeaf(
            group, 0.15, 0.98, 0, 0.3
        );

        this.createFace(group, 0.87);

        return this.createLimbs(
            group, 0xff9d20
        );

    }


    // ======================================
    // STRAWBERRY CHARACTER
    // ======================================

    createStrawberry(group) {

        const body = this.sphere(

            1, 0xf52f60,
            group, 0, 0, 0

        );

        body.scale.set(0.88, 1.05, 0.8);

        // Strawberry seeds

        for (let i = 0; i < 55; i++) {

            const phi = Math.acos(

                1 - 2 * (i + 0.5) / 55

            );

            const theta = i * 2.39996;

            const x =
                0.88 * Math.sin(phi) *
                Math.cos(theta);

            const y =
                1.05 * Math.cos(phi);

            const z =
                0.8 * Math.sin(phi) *
                Math.sin(theta);

            // Keep face clear

            if (

                z > 0.45 &&
                Math.abs(x) < 0.6 &&
                y > -0.45 &&
                y < 0.65

            ) continue;

            const seed = this.sphere(

                0.045, 0xffd783,
                group, x, y, z

            );

            seed.scale.y = 1.5;

        }

        // Green crown

        for (let i = 0; i < 6; i++) {

            const angle =
                i / 6 * Math.PI * 2;

            const leaf = this.createLeaf(

                group,

                Math.cos(angle) * 0.25,

                1.02,

                Math.sin(angle) * 0.25,

                0

            );

            leaf.rotation.y = -angle;

        }

        this.createFace(group, 0.74);

        return this.createLimbs(
            group, 0xf52f60
        );

    }


    // ======================================
    // BANANA CHARACTER
    // ======================================

    createBanana(group) {

        const curve = new THREE.CatmullRomCurve3([

            new THREE.Vector3(-0.6, -0.9, 0),

            new THREE.Vector3(-0.85, -0.3, 0),

            new THREE.Vector3(-0.65, 0.4, 0),

            new THREE.Vector3(-0.05, 1, 0),

            new THREE.Vector3(0.55, 1.25, 0)

        ]);

        const banana = new THREE.Mesh(

            new THREE.TubeGeometry(

                curve, 64, 0.38, 24, false

            ),

            this.material(0xffdf39)

        );

        group.add(banana);

        // Rounded banana tips

        this.sphere(

            0.37, 0xffdf39,
            group, -0.6, -0.9, 0

        );

        this.sphere(

            0.34, 0xffdf39,
            group, 0.55, 1.25, 0

        );

        this.sphere(

            0.13, 0x806036,
            group, 0.65, 1.48, 0

        );

        // Face positioned on curved body

        const face = new THREE.Group();

        face.position.set(-0.58, 0.05, 0);

        face.scale.setScalar(0.72);

        group.add(face);

        this.createFace(face, 0.48);

        return this.createLimbs(
            group, 0xffdf39
        );

    }


    // ======================================
    // WATERMELON CHARACTER
    // ======================================

    createWatermelon(group) {

        const body = this.sphere(

            1, 0x48b45a,
            group, 0, 0, 0

        );

        body.scale.set(1.05, 0.95, 0.9);

        // Watermelon stripes

        for (let i = 0; i < 8; i++) {

            const points = [];

            const angle =
                i / 8 * Math.PI * 2;

            for (let j = 0; j <= 40; j++) {

                const t =
                    j / 40 * Math.PI;

                points.push(

                    new THREE.Vector3(

                        1.055 * Math.sin(t) *
                        Math.cos(angle),

                        0.955 * Math.cos(t),

                        0.905 * Math.sin(t) *
                        Math.sin(angle)

                    )

                );

            }

            const stripe = new THREE.Mesh(

                new THREE.TubeGeometry(

                    new THREE.CatmullRomCurve3(
                        points
                    ),

                    40, 0.065, 8, false

                ),

                this.material(0x176b38)

            );

            group.add(stripe);

        }

        this.createFace(group, 0.85);

        return this.createLimbs(
            group, 0x48b45a
        );

    }


    // ======================================
    // ADD FIVE FRUIT CHARACTERS
    // ======================================

    createFruits() {

        const characters = [

            {
                create: this.createApple,
                x: -5.2,
                z: -0.6
            },

            {
                create: this.createBanana,
                x: -2.6,
                z: 0.2
            },

            {
                create: this.createStrawberry,
                x: 0,
                z: 0.8
            },

            {
                create: this.createOrange,
                x: 2.6,
                z: 0.2
            },

            {
                create: this.createWatermelon,
                x: 5.2,
                z: -0.6
            }

        ];

        characters.forEach((character, i) => {

            const group = new THREE.Group();

            const limbs =
                character.create.call(this, group);

            group.position.set(

                character.x,
                1.45,
                character.z

            );

            this.world.add(group);

            this.fruits.push({

                group,

                arms: limbs.arms,

                legs: limbs.legs,

                baseY: 1.45,

                phase: i * 0.7

            });

        });

    }


    // ======================================
    // CLOUDS AND GARDEN TREES
    // ======================================

    createEnvironment() {

        // Clouds

        for (let i = 0; i < 7; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                this.sphere(

                    0.7 + Math.sin(j) * 0.2,

                    0xffffff,

                    cloud,

                    j * 0.65,

                    Math.sin(j) * 0.3,

                    0

                );

            }

            cloud.position.set(

                -18 + i * 6,

                7 + Math.sin(i) * 2,

                -14 - i % 3 * 3

            );

            this.world.add(cloud);

            this.clouds.push({

                mesh: cloud,

                x: cloud.position.x

            });

        }


        // Garden trees

        for (let i = 0; i < 12; i++) {

            const tree = new THREE.Group();

            const trunk = new THREE.Mesh(

                new THREE.CylinderGeometry(

                    0.15, 0.28, 2.8, 12

                ),

                this.material(0xa67448)

            );

            trunk.position.y = 1.4;

            tree.add(trunk);

            this.sphere(

                1.5, 0x72c96b,
                tree, 0, 3.2, 0

            );

            this.sphere(

                1.05, 0xa2df7a,
                tree, 0.7, 3.6, 0

            );

            this.sphere(

                0.85, 0xffb3cf,
                tree, -0.6, 3.9, 0

            );

            const angle =
                Math.PI + i / 11 * Math.PI;

            tree.position.set(

                Math.cos(angle) * 12,

                -0.4,

                Math.sin(angle) * 12

            );

            this.world.add(tree);

        }


        // Colourful garden flowers

        const flowerColors = [

            0xff8bb5,

            0xffdb70,

            0xb9a2ff,

            0xffffff

        ];

        for (let i = 0; i < 40; i++) {

            const angle =
                i / 40 * Math.PI * 2;

            const flower = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                const a =
                    j / 5 * Math.PI * 2;

                this.sphere(

                    0.12,

                    flowerColors[i % 4],

                    flower,

                    Math.cos(a) * 0.16,

                    Math.sin(a) * 0.16,

                    0

                );

            }

            this.sphere(

                0.10, 0xffd644,
                flower, 0, 0, 0.08

            );

            flower.position.set(

                Math.cos(angle) * 8.5,

                0.15,

                Math.sin(angle) * 8.5

            );

            this.world.add(flower);

        }

    }


    // ======================================
    // FLOATING MUSICAL PARTICLES
    // ======================================

    createParticles() {

        const count = Math.min(

            100,

            Math.floor(
                this.quality.particles / 100
            )

        );

        const colors = [

            0xffa8cb,

            0xffdc75,

            0x9bdcff,

            0xc4b0ff

        ];

        for (let i = 0; i < count; i++) {

            const particle = new THREE.Mesh(

                new THREE.SphereGeometry(
                    0.06, 12, 12
                ),

                new THREE.MeshStandardMaterial({

                    color: colors[i % 4],

                    emissive: colors[i % 4],

                    emissiveIntensity: 0.15,

                    transparent: true,

                    opacity: 0.65

                })

            );

            const x = (Math.random() - 0.5) * 17;

            const y = Math.random() * 7 + 1;

            const z = (Math.random() - 0.5) * 9;

            particle.position.set(x, y, z);

            this.world.add(particle);

            this.particles.push({

                mesh: particle,

                x,

                y,

                z,

                phase: Math.random() * Math.PI * 2

            });

        }

    }


    // ======================================
    // LIVE MUSIC-REACTIVE ANIMATION
    // ======================================

    update(dt, time, audio) {

        const intensity = Math.min(

            1,

            Math.max(
                0, audio.visualIntensity || 0
            )

        );

        const beat = Math.min(

            1,

            Math.max(
                0, audio.visualBeat || 0
            )

        );

        const treble = Math.min(

            1,

            Math.max(0, audio.treble || 0)

        );

        const active = audio.active;

        const motionLimit =
            audio.reducedMotion ? 0.15 : 1;

        const realDelta =
            audio.deltaTime || 0.016;

        const smooth =
            1 - Math.exp(-realDelta * 8);


        // ==================================
        // DANCING FRUITS
        // ==================================

        this.fruits.forEach(fruit => {

            const phase =
                time * 3 + fruit.phase;

            const danceStrength = active

                ? intensity * motionLimit

                : 0;


            // Beat-controlled jumping

            const jump = active

                ? (

                    Math.max(
                        0, Math.sin(phase)
                    ) * intensity * 0.35 +

                    beat * 0.45

                ) * motionLimit

                : 0;

            fruit.group.position.y += (

                fruit.baseY + jump -

                fruit.group.position.y

            ) * smooth;


            // Left and right body movement

            const sway =

                Math.sin(phase) *

                danceStrength * 0.20;

            fruit.group.rotation.z += (

                sway - fruit.group.rotation.z

            ) * smooth;


            // Gentle body rotation

            const turn =

                Math.sin(phase * 0.5) *

                danceStrength * 0.30;

            fruit.group.rotation.y += (

                turn - fruit.group.rotation.y

            ) * smooth;


            // Dancing arms

            fruit.arms.forEach((arm, i) => {

                const side = i === 0 ? -1 : 1;

                const target = side * (

                    0.25 +

                    (

                        Math.sin(phase + i) *

                        0.5 + 0.5

                    ) * danceStrength * 1.1

                );

                arm.rotation.z += (

                    target - arm.rotation.z

                ) * smooth;

            });


            // Dancing legs

            fruit.legs.forEach((leg, i) => {

                const target =

                    Math.sin(
                        phase + i * Math.PI
                    ) *

                    danceStrength * 0.35;

                leg.rotation.x += (

                    target - leg.rotation.x

                ) * smooth;

            });


            // Gentle squash and stretch

            const stretch =

                1 + beat * danceStrength * 0.07;

            fruit.group.scale.y += (

                stretch - fruit.group.scale.y

            ) * smooth;

            fruit.group.scale.x += (

                1 / stretch -

                fruit.group.scale.x

            ) * smooth;

        });


        // ==================================
        // FLOATING PARTICLES
        // ==================================

        this.particles.forEach(particle => {

            particle.mesh.position.y =

                particle.y +

                Math.sin(
                    time * 0.8 + particle.phase
                ) * intensity * 0.7;

            particle.mesh.position.x =

                particle.x +

                Math.cos(
                    time * 0.5 + particle.phase
                ) * intensity * 0.4;

            particle.mesh.material.opacity += (

                (0.25 + treble * 0.35) -

                particle.mesh.material.opacity

            ) * smooth;

            particle.mesh.scale.setScalar(

                1 + intensity * 0.6

            );

        });


        // ==================================
        // SLOW CLOUD MOVEMENT
        // ==================================

        this.clouds.forEach((cloud, i) => {

            cloud.mesh.position.x =

                cloud.x +

                Math.sin(time * 0.12 + i) *

                intensity * 1.5;

        });


        // ==================================
        // GENTLE CINEMATIC CAMERA
        // ==================================

        const targetX =

            Math.sin(time * 0.12) *

            intensity * 0.7 * motionLimit;

        this.camera.position.x += (

            targetX - this.camera.position.x

        ) * smooth;

        this.camera.lookAt(0, 2, 0);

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

        this.fruits = [];

        this.particles = [];

        this.clouds = [];

    }

}
