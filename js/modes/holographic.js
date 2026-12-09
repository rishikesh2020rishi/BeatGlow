import * as THREE from "three";

export default class HolographicMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.crystals = [];
        this.rings = [];

        this.createEnvironment();
        this.createLights();
        this.createCore();
        this.createCrystals();
        this.createRings();
        this.createParticles();
    }


    // ==========================================
    // CREATE ENVIRONMENT
    // ==========================================

    createEnvironment() {

        this.scene.background =
            new THREE.Color(0x030414);

        this.scene.fog = new THREE.FogExp2(
            0x030414,
            0.018
        );

        this.camera.position.set(0, 0, 18);

        this.camera.lookAt(0, 0, 0);
    }


    // ==========================================
    // CREATE HOLOGRAPHIC LIGHTS
    // ==========================================

    createLights() {

        const ambient = new THREE.AmbientLight(
            0xffffff,
            0.8
        );

        this.scene.add(ambient);


        this.blueLight = new THREE.PointLight(
            0x5271ff,
            45,
            60
        );

        this.blueLight.position.set(8, 5, 8);

        this.scene.add(this.blueLight);


        this.pinkLight = new THREE.PointLight(
            0xff39dc,
            40,
            60
        );

        this.pinkLight.position.set(-8, -5, 5);

        this.scene.add(this.pinkLight);


        this.goldLight = new THREE.PointLight(
            0xffe600,
            35,
            60
        );

        this.goldLight.position.set(0, 8, -5);

        this.scene.add(this.goldLight);
    }


    // ==========================================
    // CREATE CENTRAL HOLOGRAPHIC CORE
    // ==========================================

    createCore() {

        const geometry =
            new THREE.IcosahedronGeometry(
                2.4,
                1
            );

        this.coreMaterial =
            new THREE.MeshPhysicalMaterial({

                color: 0x5271ff,

                metalness: 0.25,

                roughness: 0.12,

                transmission: 0.45,

                thickness: 1.5,

                ior: 1.45,

                iridescence: 1,

                iridescenceIOR: 1.5,

                iridescenceThicknessRange:
                    [100, 700],

                clearcoat: 1,

                clearcoatRoughness: 0.08,

                emissive: 0x243bff,

                emissiveIntensity: 0.2
            });

        this.core = new THREE.Mesh(
            geometry,
            this.coreMaterial
        );

        this.scene.add(this.core);


        // Glowing wireframe

        const wireGeometry =
            new THREE.WireframeGeometry(
                geometry
            );

        this.wireframe = new THREE.LineSegments(

            wireGeometry,

            new THREE.LineBasicMaterial({

                color: 0x9baeff,

                transparent: true,

                opacity: 0.45
            })
        );

        this.core.add(this.wireframe);
    }


    // ==========================================
    // CREATE FLOATING GLASS CRYSTALS
    // ==========================================

    createCrystals() {

        const count =
            this.quality.particles >= 6000
                ? 32
                : 18;

        const geometry =
            new THREE.OctahedronGeometry(
                0.65,
                0
            );

        for (let i = 0; i < count; i++) {

            const hue = i / count;

            const color =
                new THREE.Color().setHSL(
                    hue,
                    0.8,
                    0.6
                );

            const material =
                new THREE.MeshPhysicalMaterial({

                    color,

                    metalness: 0.3,

                    roughness: 0.15,

                    transmission: 0.25,

                    thickness: 0.8,

                    iridescence: 1,

                    clearcoat: 1,

                    emissive: color,

                    emissiveIntensity: 0.15
                });

            const crystal = new THREE.Mesh(
                geometry,
                material
            );

            const angle =
                i / count * Math.PI * 2;

            const radius =
                4.5 + Math.random() * 3;

            const height =
                (Math.random() - 0.5) * 6;

            const size =
                0.5 + Math.random() * 0.8;

            crystal.position.set(

                Math.cos(angle) * radius,

                height,

                Math.sin(angle) * radius
            );

            crystal.scale.setScalar(size);

            this.scene.add(crystal);

            this.crystals.push({

                mesh: crystal,

                angle,

                radius,

                height,

                size,

                hue,

                speed:
                    0.2 + Math.random() * 0.4
            });
        }
    }


    // ==========================================
    // CREATE HOLOGRAPHIC ENERGY RINGS
    // ==========================================

    createRings() {

        for (let i = 0; i < 5; i++) {

            const geometry =
                new THREE.TorusGeometry(

                    3.5 + i * 0.7,

                    0.025,

                    12,

                    128
                );

            const material =
                new THREE.MeshBasicMaterial({

                    color:
                        i % 2 === 0
                            ? 0x5271ff
                            : 0xff39dc,

                    transparent: true,

                    opacity: 0.45,

                    blending:
                        THREE.AdditiveBlending,

                    depthWrite: false
                });

            const ring = new THREE.Mesh(
                geometry,
                material
            );

            ring.rotation.x = i * 0.5;

            ring.rotation.y = i * 0.3;

            this.scene.add(ring);

            this.rings.push(ring);
        }
    }


    // ==========================================
    // CREATE RAINBOW PARTICLES
    // ==========================================

    createParticles() {

        const count = Math.min(

            this.quality.particles || 3000,

            12000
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
                (Math.random() - 0.5) * 18;

            const radius =
                3 + Math.random() * 12;

            positions[i * 3] =
                Math.cos(angle) * radius;

            positions[i * 3 + 1] = height;

            positions[i * 3 + 2] =
                Math.sin(angle) * radius;

            color.setHSL(
                Math.random(),
                0.85,
                0.65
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
                positions,
                3
            )
        );

        geometry.setAttribute(

            "color",

            new THREE.BufferAttribute(
                colors,
                3
            )
        );

        const material =
            new THREE.PointsMaterial({

                size: 0.045,

                vertexColors: true,

                transparent: true,

                opacity: 0.5,

                blending:
                    THREE.AdditiveBlending,

                depthWrite: false
            });

        this.particles = new THREE.Points(
            geometry,
            material
        );

        this.scene.add(this.particles);
    }


    // ==========================================
    // LIMIT NUMERIC VALUES
    // ==========================================

    clamp(value, min = 0, max = 1) {

        return Math.max(
            min,
            Math.min(max, value)
        );
    }


    // ==========================================
    // REAL-TIME AUDIO-REACTIVE UPDATE
    // ==========================================

    update(dt, time, audio) {

        const bass =
            this.clamp(audio.bass || 0);

        const mid =
            this.clamp(audio.mid || 0);

        const treble =
            this.clamp(audio.treble || 0);

        const energy =
            this.clamp(audio.energy || 0);

        const beat = this.clamp(

            audio.visualBeat ??

            audio.beatPulse ??

            0
        );

        const intensity = this.clamp(

            audio.visualIntensity ??

            energy
        );

        const motion =
            audio.reducedMotion ? 0.2 : 1;


        // ======================================
        // CENTRAL CRYSTAL BEAT RESPONSE
        // ======================================

        const coreScale =

            1 +

            (bass * 0.25 + beat * 0.45) *

            motion;

        this.core.scale.setScalar(coreScale);


        // Rotation follows music

        this.core.rotation.x +=

            dt * (0.15 + mid * 0.8);

        this.core.rotation.y +=

            dt * (0.25 + bass * 0.6 + beat);


        // Rainbow colour changes

        const hue =

            (time * 0.08 + treble * 0.35) % 1;

        this.coreMaterial.color.setHSL(

            hue,

            0.85,

            0.55
        );

        this.coreMaterial.emissive.setHSL(

            hue,

            0.9,

            0.4
        );


        // Glow follows music intensity

        this.coreMaterial.emissiveIntensity =

            0.15 +

            intensity * 0.8 +

            beat * 0.7;

        this.wireframe.material.opacity =

            this.clamp(

                0.2 +

                intensity * 0.4 +

                beat * 0.3
            );


        // ======================================
        // FLOATING CRYSTAL MOVEMENT
        // ======================================

        for (const crystal of this.crystals) {

            crystal.angle +=

                dt *

                crystal.speed *

                (1 + bass + beat * 2);


            // Strong beats push crystals outward

            const radius =

                crystal.radius +

                (bass * 0.6 + beat * 1.4) *

                motion;

            crystal.mesh.position.x =

                Math.cos(crystal.angle) *

                radius;

            crystal.mesh.position.z =

                Math.sin(crystal.angle) *

                radius;

            crystal.mesh.position.y =

                crystal.height +

                Math.sin(
                    time + crystal.angle
                ) *

                (0.2 + mid * 0.8) *

                motion;


            // Crystal expansion

            crystal.mesh.scale.setScalar(

                crystal.size *

                (
                    1 +

                    (bass * 0.2 + beat * 0.4) *

                    motion
                )
            );


            // Music-controlled rotation

            crystal.mesh.rotation.x +=

                dt * (0.2 + mid);

            crystal.mesh.rotation.y +=

                dt * (0.3 + treble + beat);


            // Rainbow colour response

            const crystalHue =

                (
                    crystal.hue +

                    time * 0.05 +

                    treble * 0.25

                ) % 1;

            crystal.mesh.material.color.setHSL(

                crystalHue,

                0.8,

                0.6
            );

            crystal.mesh.material.emissive.setHSL(

                crystalHue,

                0.9,

                0.4
            );

            crystal.mesh.material.emissiveIntensity =

                0.1 +

                intensity * 0.5 +

                beat * 0.6;
        }


        // ======================================
        // ENERGY RING BEAT RESPONSE
        // ======================================

        for (let i = 0; i < this.rings.length; i++) {

            const ring = this.rings[i];

            ring.rotation.x +=

                dt * (0.1 + mid * 0.5);

            ring.rotation.y +=

                dt * (0.15 + bass * 0.5);


            // Rings expand on strong beats

            ring.scale.setScalar(

                1 +

                (bass * 0.1 + beat * 0.35) *

                motion
            );

            ring.material.color.setHSL(

                (hue + i * 0.15) % 1,

                0.9,

                0.65
            );

            ring.material.opacity =

                this.clamp(

                    0.15 +

                    intensity * 0.45 +

                    beat * 0.3
                );
        }


        // ======================================
        // RAINBOW PARTICLE RESPONSE
        // ======================================

        this.particles.rotation.y +=

            dt * (0.05 + bass * 0.2 + beat * 0.4);

        this.particles.rotation.x +=

            dt * mid * 0.08;

        this.particles.scale.setScalar(

            1 + beat * 0.15 * motion
        );

        this.particles.material.size =

            0.025 +

            treble * 0.05 +

            beat * 0.05;

        this.particles.material.opacity =

            this.clamp(

                0.15 +

                intensity * 0.5 +

                beat * 0.25
            );


        // ======================================
        // AUDIO-REACTIVE LIGHTING
        // ======================================

        this.blueLight.intensity =

            20 +

            bass * 50 +

            beat * 35;

        this.pinkLight.intensity =

            20 +

            mid * 45 +

            beat * 30;

        this.goldLight.intensity =

            15 +

            treble * 45 +

            beat * 30;


        // ======================================
        // IMMERSIVE CAMERA MOVEMENT
        // ======================================

        this.camera.position.x =

            Math.sin(time * 0.2) *

            bass * 0.7 * motion;

        this.camera.position.y =

            Math.cos(time * 0.2) *

            mid * 0.5 * motion;

        this.camera.position.z =

            18 - beat * 0.8 * motion;

        this.camera.lookAt(0, 0, 0);

        this.camera.fov =

            65 +

            (bass * 2 + beat * 4) *

            motion;

        this.camera.updateProjectionMatrix();
    }
}