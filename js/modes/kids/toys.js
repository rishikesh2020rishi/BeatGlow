
import * as THREE from "three";

export default class ToysMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.world = new THREE.Group();
        this.scene.add(this.world);

        this.characters = [];
        this.wheels = [];
        this.balls = [];
        this.balloons = [];

        this.scene.background =
            new THREE.Color(0xcbdfff);

        this.scene.fog =
            new THREE.Fog(0xcbdfff, 28, 75);

        this.camera.position.set(0, 6, 21);
        this.camera.lookAt(0, 2, 0);

        this.createLights();
        this.createGround();
        this.createTown();
        this.createTeddy();
        this.createRobot();
        this.createTrain();
        this.createCar();
        this.createBalls();
        this.createBalloons();

    }


    // ======================================
    // MATERIALS
    // ======================================

    material(color, roughness = 0.35) {

        return new THREE.MeshStandardMaterial({

            color,
            roughness,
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
    // CREATE CYLINDER
    // ======================================

    cylinder(
        parent, color, x, y, z,
        radius, height
    ) {

        const mesh = new THREE.Mesh(

            new THREE.CylinderGeometry(

                radius, radius, height, 32

            ),

            this.material(color)

        );

        mesh.position.set(x, y, z);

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

                curve, 32, radius, 8, false

            ),

            this.material(color)

        );

        parent.add(mesh);

        return mesh;

    }


    // ======================================
    // LIGHTING
    // ======================================

    createLights() {

        const ambient =
            new THREE.HemisphereLight(

                0xfff5e5,
                0xa6b7e5,
                2.3

            );

        this.world.add(ambient);

        const sun =
            new THREE.DirectionalLight(

                0xffefd0, 3

            );

        sun.position.set(5, 12, 8);

        this.world.add(sun);

        const fill =
            new THREE.DirectionalLight(

                0xc3dcff, 1.5

            );

        fill.position.set(-8, 6, 4);

        this.world.add(fill);

    }


    // ======================================
    // TOY TOWN GROUND
    // ======================================

    createGround() {

        const ground = new THREE.Mesh(

            new THREE.PlaneGeometry(150, 150),

            this.material(0xb5dfad, 0.9)

        );

        ground.rotation.x = -Math.PI / 2;

        ground.position.y = -0.35;

        this.world.add(ground);


        // Main circular stage

        this.cylinder(

            this.world, 0xffdfaa,

            0, -0.15, 0,

            8.5, 0.4

        );


        // Stage border

        const border = new THREE.Mesh(

            new THREE.TorusGeometry(

                8.4, 0.12, 16, 100

            ),

            this.material(0xfff3d6)

        );

        border.rotation.x = Math.PI / 2;
        border.position.y = 0.08;

        this.world.add(border);


        // Colourful floor tiles

        const colors = [

            0xffb6c8,
            0xaecbff,
            0xffe291,
            0xb8e5b5

        ];

        for (let x = -4; x <= 4; x++) {

            for (let z = -2; z <= 2; z++) {

                this.box(

                    this.world,

                    colors[
                        (x + z + 20) % colors.length
                    ],

                    x * 1.3,

                    0.06,

                    z * 1.3,

                    1.25, 0.08, 1.25

                );

            }

        }

    }


    // ======================================
    // TOY HOUSES AND BUILDINGS
    // ======================================

    createTown() {

        const colors = [

            0xffa8bd,
            0xffd68b,
            0xa9c7ff,
            0xc4b2f4,
            0x9edfc5

        ];

        for (let i = 0; i < 9; i++) {

            const house = new THREE.Group();

            const height =
                2.5 + Math.random() * 1.5;

            this.box(

                house,

                colors[i % colors.length],

                0, height / 2, 0,

                2.2, height, 2

            );


            // Roof

            const roof = new THREE.Mesh(

                new THREE.ConeGeometry(

                    1.75, 1.4, 4

                ),

                this.material(

                    colors[(i + 2) % colors.length]

                )

            );

            roof.rotation.y = Math.PI / 4;

            roof.position.y = height + 0.65;

            house.add(roof);


            // Door

            this.box(

                house, 0xffffff,

                0, 0.65, 1.02,

                0.65, 1.3, 0.08

            );


            // Windows

            for (const side of [-1, 1]) {

                this.box(

                    house, 0x8dc8f5,

                    side * 0.60,

                    height - 0.8,

                    1.04,

                    0.55, 0.65, 0.08

                );

            }

            house.position.set(

                -12 + i * 3,

                -0.3,

                -10 - Math.sin(i) * 2

            );

            this.world.add(house);

        }


        // Colourful toy blocks

        for (let i = 0; i < 24; i++) {

            const angle =
                i / 24 * Math.PI * 2;

            const size =
                0.45 + Math.random() * 0.45;

            const block = this.box(

                this.world,

                colors[i % colors.length],

                Math.cos(angle) * 10,

                size / 2 - 0.3,

                Math.sin(angle) * 10,

                size, size, size

            );

            block.rotation.y =
                Math.random() * Math.PI;

        }


        // Clouds

        for (let i = 0; i < 6; i++) {

            const cloud = new THREE.Group();

            for (let j = 0; j < 5; j++) {

                this.sphere(

                    cloud, 0xffffff,

                    j * 0.65,

                    Math.sin(j) * 0.25,

                    0,

                    0.8, 0.55, 0.6

                );

            }

            cloud.position.set(

                -18 + i * 7,

                9 + Math.sin(i),

                -18

            );

            this.world.add(cloud);

        }

    }


    // ======================================
    // CHARACTER EYES
    // ======================================

    createEyes(head, z, y = 0.15) {

        for (const side of [-1, 1]) {

            this.sphere(

                head, 0xffffff,

                side * 0.30, y, z,

                0.19, 0.23, 0.12

            );

            this.sphere(

                head, 0x25283a,

                side * 0.30, y, z + 0.10,

                0.10, 0.13, 0.06

            );

            this.sphere(

                head, 0xffffff,

                side * 0.30 - 0.03,

                y + 0.05,

                z + 0.15,

                0.035, 0.035, 0.025

            );

        }

    }


    // ======================================
    // SMILING MOUTH
    // ======================================

    createSmile(head, z, y) {

        const points = [];

        for (let i = 0; i <= 20; i++) {

            points.push([

                -0.24 + i / 20 * 0.48,

                y -
                Math.sin(i / 20 * Math.PI) * 0.12,

                z

            ]);

        }

        this.tube(

            head, 0x503b40, points, 0.025

        );

    }


    // ======================================
    // TEDDY BEAR
    // ======================================

    createTeddy() {

        const group = new THREE.Group();

        const brown = 0xc18a58;

        this.sphere(

            group, brown,

            0, 1.25, 0,

            0.85, 1.05, 0.70

        );

        this.sphere(

            group, 0xf1d0a7,

            0, 1.15, 0.52,

            0.56, 0.68, 0.24

        );

        const head = new THREE.Group();

        head.position.y = 2.75;

        group.add(head);

        this.sphere(

            head, brown,

            0, 0, 0,

            0.95, 0.85, 0.80

        );


        // Teddy ears

        for (const side of [-1, 1]) {

            this.sphere(

                head, brown,

                side * 0.72, 0.72, 0,

                0.35, 0.35, 0.23

            );

            this.sphere(

                head, 0xf0c6a0,

                side * 0.72, 0.72, 0.18,

                0.23, 0.23, 0.08

            );

        }

        this.createEyes(head, 0.73);

        this.sphere(

            head, 0xf1d0a7,

            0, -0.30, 0.67,

            0.42, 0.30, 0.25

        );

        this.sphere(

            head, 0x65432d,

            0, -0.16, 0.91,

            0.17, 0.12, 0.10

        );

        this.createSmile(head, 0.89, -0.36);


        // Bow tie

        for (const side of [-1, 1]) {

            const bow = this.sphere(

                group, 0xf45e80,

                side * 0.22, 2.03, 0.65,

                0.30, 0.16, 0.10

            );

            bow.rotation.z = side * 0.3;

        }

        this.sphere(

            group, 0xe6476d,

            0, 2.03, 0.73,

            0.13, 0.13, 0.10

        );


        // Dancing limbs

        const arms = [];
        const legs = [];

        for (const side of [-1, 1]) {

            const arm = new THREE.Group();

            arm.position.set(

                side * 0.75, 1.85, 0

            );

            this.sphere(

                arm, brown,

                0, -0.40, 0,

                0.25, 0.60, 0.25

            );

            group.add(arm);
            arms.push(arm);

            const leg = new THREE.Group();

            leg.position.set(

                side * 0.38, 0.55, 0

            );

            this.sphere(

                leg, brown,

                0, -0.20, 0.08,

                0.32, 0.40, 0.40

            );

            group.add(leg);
            legs.push(leg);

        }

        group.position.set(-4.8, 0.2, 0.8);

        this.world.add(group);

        this.characters.push({

            type: "teddy",

            group, head, arms, legs,

            x: -4.8,

            y: 0.2,

            phase: 0

        });

    }


    // ======================================
    // DANCING ROBOT
    // ======================================

    createRobot() {

        const group = new THREE.Group();

        this.box(

            group, 0x83b9ef,

            0, 1.4, 0,

            1.35, 1.5, 0.95

        );

        // Chest display

        this.box(

            group, 0x354e76,

            0, 1.55, 0.50,

            0.9, 0.65, 0.08

        );

        const buttons = [];

        for (let i = 0; i < 3; i++) {

            const button = this.sphere(

                group,

                [0xffca68, 0x9be0bd, 0xffa8c8][i],

                -0.30 + i * 0.30,

                1.45,

                0.58,

                0.10, 0.10, 0.06

            );

            buttons.push(button);

        }

        const head = new THREE.Group();

        head.position.y = 2.65;

        group.add(head);

        this.box(

            head, 0xb2d8f5,

            0, 0, 0,

            1.50, 1.20, 1.05

        );

        this.box(

            head, 0x47688e,

            0, 0, 0.55,

            1.20, 0.85, 0.07

        );

        this.createEyes(head, 0.63);

        this.createSmile(head, 0.63, -0.20);


        // Antenna

        this.cylinder(

            head, 0xa5b7cb,

            0, 0.85, 0,

            0.06, 0.5

        );

        this.sphere(

            head, 0xffcf73,

            0, 1.15, 0,

            0.17, 0.17, 0.17

        );


        // Robot arms and legs

        const arms = [];
        const legs = [];

        for (const side of [-1, 1]) {

            const arm = new THREE.Group();

            arm.position.set(

                side * 0.78, 1.95, 0

            );

            this.sphere(

                arm, 0xffc979,

                0, 0, 0,

                0.22, 0.22, 0.22

            );

            this.box(

                arm, 0x83b9ef,

                0, -0.42, 0,

                0.32, 0.70, 0.32

            );

            this.sphere(

                arm, 0xb2d8f5,

                0, -0.82, 0,

                0.22, 0.22, 0.22

            );

            group.add(arm);
            arms.push(arm);

            const leg = new THREE.Group();

            leg.position.set(

                side * 0.35, 0.65, 0

            );

            this.box(

                leg, 0x83b9ef,

                0, -0.20, 0,

                0.36, 0.50, 0.38

            );

            this.box(

                leg, 0x47688e,

                0, -0.47, 0.13,

                0.45, 0.22, 0.65

            );

            group.add(leg);
            legs.push(leg);

        }

        group.position.set(0, 0.2, 0.9);

        this.world.add(group);

        this.characters.push({

            type: "robot",

            group, head, arms, legs, buttons,

            x: 0,

            y: 0.2,

            phase: 1.2

        });

    }


    // ======================================
    // CREATE VEHICLE WHEEL
    // ======================================

    createWheel(parent, x, y, z, radius) {

        const wheel = new THREE.Group();

        wheel.position.set(x, y, z);

        const tire = this.cylinder(

            wheel, 0x424652,

            0, 0, 0,

            radius, 0.24

        );

        tire.rotation.x = Math.PI / 2;

        const hub = this.cylinder(

            wheel, 0xffd475,

            0, 0, 0,

            radius * 0.55, 0.27

        );

        hub.rotation.x = Math.PI / 2;


        // Wheel spokes

        for (let i = 0; i < 5; i++) {

            const angle =
                i / 5 * Math.PI * 2;

            const spoke = this.box(

                wheel, 0xfff0ce,

                Math.cos(angle) * radius * 0.45,

                Math.sin(angle) * radius * 0.45,

                0.15,

                radius * 0.55,

                0.07,

                0.04

            );

            spoke.rotation.z = angle;

        }

        parent.add(wheel);

        this.wheels.push(wheel);

        return wheel;

    }


    // ======================================
    // TOY TRAIN
    // ======================================

    createTrain() {

        const train = new THREE.Group();

        // Engine base

        this.box(

            train, 0xe76b78,

            0, 0.65, 0,

            2.6, 0.40, 1.15

        );

        const boiler = this.cylinder(

            train, 0x67bda5,

            0.40, 1.15, 0,

            0.50, 1.65

        );

        boiler.rotation.z = Math.PI / 2;


        // Driver cabin

        this.box(

            train, 0xffcf75,

            -0.75, 1.45, 0,

            0.90, 1.30, 1.10

        );

        this.box(

            train, 0xf18ca4,

            -0.75, 2.15, 0,

            1.15, 0.18, 1.35

        );

        this.box(

            train, 0x9ed5ef,

            -0.75, 1.65, 0.57,

            0.55, 0.55, 0.06

        );


        // Chimney

        this.cylinder(

            train, 0x47688e,

            0.90, 1.85, 0,

            0.16, 0.65

        );

        this.cylinder(

            train, 0xffcf75,

            0.90, 2.20, 0,

            0.24, 0.12

        );


        // Train wheels

        for (const side of [-1, 1]) {

            for (const x of [-0.85, 0, 0.85]) {

                this.createWheel(

                    train,

                    x, 0.37,

                    side * 0.65,

                    0.36

                );

            }

        }


        // Train carriage

        const carriage = new THREE.Group();

        carriage.position.x = -2.65;

        this.box(

            carriage, 0xb6a1e8,

            0, 0.80, 0,

            2, 0.65, 1.15

        );

        this.box(

            carriage, 0xffdf94,

            0, 1.20, 0,

            1.85, 0.20, 1.05

        );

        for (const side of [-1, 1]) {

            for (const x of [-0.65, 0.65]) {

                this.createWheel(

                    carriage,

                    x, 0.37,

                    side * 0.65,

                    0.36

                );

            }

        }

        train.add(carriage);

        train.position.set(1.8, 0.15, -4.5);

        this.world.add(train);

        this.train = train;
        this.carriage = carriage;

    }


    // ======================================
    // TOY CAR
    // ======================================

    createCar() {

        const car = new THREE.Group();

        this.sphere(

            car, 0xffa252,

            0, 0.80, 0,

            1.50, 0.48, 0.75

        );

        this.sphere(

            car, 0x8dc9f0,

            -0.20, 1.25, 0,

            0.90, 0.55, 0.62

        );


        // Headlights

        for (const side of [-1, 1]) {

            this.sphere(

                car, 0xfff5cc,

                1.25, 0.85, side * 0.40,

                0.17, 0.15, 0.17

            );

            this.sphere(

                car, 0xe96c7a,

                -1.25, 0.85, side * 0.40,

                0.13, 0.13, 0.15

            );

            for (const x of [-0.90, 0.90]) {

                this.createWheel(

                    car,

                    x, 0.38,

                    side * 0.70,

                    0.36

                );

            }

        }


        // Friendly face on visible side

        const face = new THREE.Group();

        face.position.set(0.35, 0.85, 0.73);

        face.scale.setScalar(0.65);

        this.createEyes(face, 0, 0.10);

        this.createSmile(face, 0.05, -0.22);

        car.add(face);

        car.position.set(4.8, 0.15, 1.1);

        this.world.add(car);

        this.car = car;

    }


    // ======================================
    // COLOURFUL BOUNCING BALLS
    // ======================================

    createBalls() {

        const colors = [

            0xff91b3,
            0xffd56b,
            0x94c5ff,
            0x9bdcb6,
            0xbba4f0

        ];

        for (let i = 0; i < 12; i++) {

            const angle =
                i / 12 * Math.PI * 2;

            const radius =
                0.20 + Math.random() * 0.20;

            const x = Math.cos(angle) * 7;

            const z = Math.sin(angle) * 6;

            const y = radius + 0.15;

            const ball = this.sphere(

                this.world,

                colors[i % colors.length],

                x, y, z,

                radius, radius, radius

            );

            this.balls.push({

                mesh: ball,

                x, y, z,

                phase: i * 0.7

            });

        }

    }


    // ======================================
    // FLOATING BALLOONS
    // ======================================

    createBalloons() {

        const colors = [

            0xffa8c3,
            0xffdc8a,
            0xa9ccff,
            0xcbb5f8,
            0xa6dfc1

        ];

        const count = Math.min(

            25,

            Math.max(

                8,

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

                0.35, 0.46, 0.35

            );

            this.tube(

                balloon,

                0xffffff,

                [

                    [0, -0.45, 0],

                    [0.08, -0.75, 0],

                    [-0.06, -1.05, 0],

                    [0, -1.35, 0]

                ],

                0.012

            );

            const x =
                (Math.random() - 0.5) * 22;

            const y =
                5 + Math.random() * 4;

            const z =
                -4 - Math.random() * 7;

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

                -(audio.deltaTime || 0.016) * 7

            );


        // ==================================
        // TEDDY AND ROBOT DANCE
        // ==================================

        this.characters.forEach(character => {

            const phase =

                time * 3 + character.phase;

            const jump = active

                ? (

                    Math.max(0, Math.sin(phase)) *

                    intensity * 0.35 +

                    beat * 0.30

                ) * limit

                : 0;

            character.group.position.y += (

                character.y + jump -

                character.group.position.y

            ) * smooth;


            // Body movement

            character.group.rotation.z += (

                Math.sin(phase) *

                strength * 0.18 -

                character.group.rotation.z

            ) * smooth;


            // Head movement

            character.head.rotation.y += (

                Math.sin(phase * 0.6) *

                strength * 0.35 -

                character.head.rotation.y

            ) * smooth;


            // Dancing arms

            character.arms.forEach((arm, i) => {

                const side = i === 0 ? -1 : 1;

                const target = side * (

                    0.25 +

                    (

                        Math.sin(phase + i) *

                        0.5 + 0.5

                    ) * strength

                );

                arm.rotation.z += (

                    target - arm.rotation.z

                ) * smooth;

                arm.rotation.x += (

                    Math.sin(phase + i) *

                    strength * 0.30 -

                    arm.rotation.x

                ) * smooth;

            });


            // Dancing legs

            character.legs.forEach((leg, i) => {

                leg.rotation.x += (

                    Math.sin(

                        phase + i * Math.PI

                    ) * strength * 0.35 -

                    leg.rotation.x

                ) * smooth;

            });


            // Robot chest buttons

            character.buttons?.forEach(

                (button, i) => {

                    const scale =

                        1 + Math.sin(phase + i) *

                        strength * 0.12;

                    button.scale.set(

                        0.10 * scale,

                        0.10 * scale,

                        0.06

                    );

                }

            );

        });


        // ==================================
        // TOY TRAIN MOVEMENT
        // ==================================

        this.train.position.x += (

            1.8 +

            Math.sin(time * 0.65) *

            strength * 2 -

            this.train.position.x

        ) * smooth;

        this.train.position.y += (

            0.15 +

            bass * strength * 0.08 -

            this.train.position.y

        ) * smooth;

        this.carriage.rotation.y += (

            Math.sin(time * 0.65) *

            strength * 0.08 -

            this.carriage.rotation.y

        ) * smooth;


        // ==================================
        // TOY CAR MOVEMENT
        // ==================================

        this.car.position.x += (

            4.8 +

            Math.sin(time * 0.9) *

            strength * 0.75 -

            this.car.position.x

        ) * smooth;

        this.car.position.y += (

            0.15 +

            (active ? beat * 0.20 * limit : 0) -

            this.car.position.y

        ) * smooth;

        this.car.rotation.y += (

            Math.sin(time * 0.8) *

            strength * 0.20 -

            this.car.rotation.y

        ) * smooth;


        // ==================================
        // ROTATING VEHICLE WHEELS
        // ==================================

        this.wheels.forEach(wheel => {

            wheel.rotation.z -=

                dt * strength * 3;

        });


        // ==================================
        // BEAT-CONTROLLED BOUNCING BALLS
        // ==================================

        this.balls.forEach(ball => {

            const bounce = active

                ? (

                    Math.abs(

                        Math.sin(time * 2.5 + ball.phase)

                    ) * intensity * 0.55 +

                    beat * 0.25

                ) * limit

                : 0;

            ball.mesh.position.y += (

                ball.y + bounce -

                ball.mesh.position.y

            ) * smooth;

        });


        // ==================================
        // FLOATING BALLOONS
        // ==================================

        this.balloons.forEach(balloon => {

            const phase =
                time * 0.6 + balloon.phase;

            balloon.mesh.position.y += (

                balloon.y +

                Math.sin(phase) *

                strength * 0.45 -

                balloon.mesh.position.y

            ) * smooth;

            balloon.mesh.position.x += (

                balloon.x +

                Math.cos(phase) *

                strength * 0.35 -

                balloon.mesh.position.x

            ) * smooth;

            balloon.mesh.rotation.z =

                Math.sin(phase) *

                strength * 0.12;

            balloon.mesh.scale.setScalar(

                1 + treble * strength * 0.06

            );

        });


        // ==================================
        // CINEMATIC CAMERA
        // ==================================

        const cameraX =

            Math.sin(time * 0.10) *

            strength * 0.65;

        this.camera.position.x += (

            cameraX - this.camera.position.x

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

        this.characters = [];
        this.wheels = [];
        this.balls = [];
        this.balloons = [];

    }

}
