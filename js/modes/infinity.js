import * as THREE from "three";

export default class InfinityMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.rings = [];

        this.ringCount = 48;
        this.spacing = 2.5;

        this.depth =
            this.ringCount * this.spacing;

        this.pulse = 0;
        this.intensity = 0;

        this.blue = new THREE.Color(0x5271ff);
        this.yellow = new THREE.Color(0xffe600);
        this.purple = new THREE.Color(0x9b5cff);

        this.createEnvironment();
        this.createTunnel();
        this.createParticles();
    }


    // ==========================================
    // CREATE ENVIRONMENT
    // ==========================================

    createEnvironment() {

        this.scene.background =
            new THREE.Color(0x02030a);

        this.scene.fog = new THREE.FogExp2(
            0x02030a,
            0.018
        );

        this.camera.position.set(0, 0, 5);

        this.camera.lookAt(0, 0, -30);
    }


    // ==========================================
    // CREATE INFINITY TUNNEL
    // ==========================================

    createTunnel() {

        const geometry = new THREE.TorusGeometry(
            5,
            0.055,
            12,
            96
        );

        for (let i = 0; i < this.ringCount; i++) {

            const material =
                new THREE.MeshBasicMaterial({

                    color: i % 3 === 0
                        ? this.yellow
                        : this.blue,

                    transparent: true,

                    opacity: 0.65,

                    depthWrite: false
                });

            const ring = new THREE.Mesh(
                geometry,
                material
            );

            ring.position.z =
                -i * this.spacing;

            ring.rotation.z = i * 0.12;

            this.scene.add(ring);

            this.rings.push(ring);
        }
    }


    // ==========================================
    // CREATE ENERGY PARTICLES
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

        for (let i = 0; i < count; i++) {

            const angle =
                Math.random() * Math.PI * 2;

            const radius =
                4 + Math.random() * 5;

            positions[i * 3] =
                Math.cos(angle) * radius;

            positions[i * 3 + 1] =
                Math.sin(angle) * radius;

            positions[i * 3 + 2] =
                -Math.random() * this.depth;

            const color = i % 3 === 0
                ? this.yellow
                : this.blue;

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

                size: 0.035,

                vertexColors: true,

                transparent: true,

                opacity: 0.65,

                blending: THREE.AdditiveBlending,

                depthWrite: false
            });

        this.particles = new THREE.Points(
            geometry,
            material
        );

        this.particles.frustumCulled = false;

        this.scene.add(this.particles);
    }


    // ==========================================
    // LIMIT VALUES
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

        const intensity = this.clamp(
            audio.visualIntensity ?? energy
        );

        const beat = this.clamp(
            audio.visualBeat ??
            audio.beatPulse ??
            0
        );

        const motion = audio.reducedMotion
            ? 0.2
            : 1;


        // ======================================
        // BEAT-REACTIVE RINGS
        // ======================================

        const tunnelSpeed =
            3 + bass * 5 + beat * 8;

        for (let i = 0; i < this.rings.length; i++) {

            const ring = this.rings[i];


            // Forward tunnel movement

            ring.position.z +=
                dt * tunnelSpeed;

            if (ring.position.z > 5) {

                ring.position.z -= this.depth;
            }


            // Expand rings with strong bass

            const wave =
                Math.sin(time * 2 + i * 0.25);

            const scale =

                1 +

                (
                    bass * 0.15 +

                    beat * 0.35 +

                    wave * mid * 0.08

                ) * motion;

            ring.scale.setScalar(scale);


            // Rotation follows music

            ring.rotation.z +=

                dt *

                (0.1 + mid * 0.6 + beat * 0.8);


            // Music-controlled tunnel waves

            ring.position.x =

                Math.sin(time * 0.6 + i * 0.12) *

                mid * 0.45 * motion;

            ring.position.y =

                Math.cos(time * 0.5 + i * 0.15) *

                bass * 0.3 * motion;


            // Dynamic ring colours

            if (i % 3 === 0) {

                ring.material.color.copy(
                    this.yellow
                );

            } else {

                ring.material.color.copy(
                    this.blue
                );

                ring.material.color.lerp(

                    this.purple,

                    treble * 0.65
                );
            }


            // Brightness follows sound intensity

            ring.material.opacity = this.clamp(

                0.18 +

                intensity * 0.5 +

                beat * 0.25
            );
        }


        // ======================================
        // BEAT-REACTIVE PARTICLES
        // ======================================

        const positionAttribute =
            this.particles.geometry.attributes.position;

        const positions =
            positionAttribute.array;

        const particleSpeed =

            4 +

            bass * 6 +

            beat * 10 +

            treble * 3;

        for (let i = 0; i < positions.length; i += 3) {

            positions[i + 2] +=

                dt * particleSpeed;

            if (positions[i + 2] > 5) {

                positions[i + 2] -= this.depth;
            }
        }

        positionAttribute.needsUpdate = true;


        // Particle size increases with beats

        this.particles.material.size =

            0.025 +

            treble * 0.045 +

            beat * 0.055;


        // Particle brightness follows volume

        this.particles.material.opacity =

            this.clamp(

                0.15 +

                intensity * 0.55 +

                beat * 0.2
            );


        // ======================================
        // IMMERSIVE CAMERA MOVEMENT
        // ======================================

        this.camera.position.x =

            Math.sin(time * 0.35) *

            bass * 0.18 * motion;

        this.camera.position.y =

            Math.cos(time * 0.3) *

            mid * 0.12 * motion;

        this.camera.position.z = 5;

        this.camera.lookAt(0, 0, -30);


        // Wider field of view during strong beats

        this.camera.fov =

            65 +

            (bass * 3 + beat * 7) * motion;

        this.camera.updateProjectionMatrix();
    }
}