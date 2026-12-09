import * as THREE from "three";

export default class ExplosionMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.pulse = 0;

        this.createEnvironment();
        this.createParticles();
        this.createCore();
        this.createShockwaves();
    }


    // ==========================================
    // CREATE ENVIRONMENT
    // ==========================================

    createEnvironment() {

        this.scene.background =
            new THREE.Color(0x030208);

        this.camera.position.set(0, 0, 22);

        this.camera.lookAt(0, 0, 0);
    }


    // ==========================================
    // CREATE COLOUR EXPLOSION PARTICLES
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

        const sizes =
            new Float32Array(count);

        const seeds =
            new Float32Array(count);

        const color = new THREE.Color();

        for (let i = 0; i < count; i++) {

            const theta =
                Math.random() * Math.PI * 2;

            const phi =
                Math.acos(2 * Math.random() - 1);

            const radius =
                0.5 + Math.pow(Math.random(), 1.5) * 8;

            positions[i * 3] =
                radius *
                Math.sin(phi) *
                Math.cos(theta);

            positions[i * 3 + 1] =
                radius *
                Math.sin(phi) *
                Math.sin(theta);

            positions[i * 3 + 2] =
                radius *
                Math.cos(phi);

            color.setHSL(

                Math.random(),

                0.9,

                0.55 + Math.random() * 0.2
            );

            colors[i * 3] = color.r;

            colors[i * 3 + 1] = color.g;

            colors[i * 3 + 2] = color.b;

            sizes[i] =
                1 + Math.random() * 3;

            seeds[i] =
                Math.random() * 10;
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

        geometry.setAttribute(

            "aSize",

            new THREE.BufferAttribute(
                sizes,
                1
            )
        );

        geometry.setAttribute(

            "aSeed",

            new THREE.BufferAttribute(
                seeds,
                1
            )
        );


        // ======================================
        // PARTICLE SHADER MATERIAL
        // ======================================

        this.particleMaterial =
            new THREE.ShaderMaterial({

                uniforms: {

                    uTime: { value: 0 },

                    uBass: { value: 0 },

                    uMid: { value: 0 },

                    uTreble: { value: 0 },

                    uBeat: { value: 0 },

                    uIntensity: { value: 0 }
                },

                vertexColors: true,


                // ==============================
                // VERTEX SHADER
                // ==============================

                vertexShader: `

                    uniform float uTime;
                    uniform float uBass;
                    uniform float uMid;
                    uniform float uTreble;
                    uniform float uBeat;

                    attribute float aSize;
                    attribute float aSeed;

                    varying vec3 vColor;
                    varying float vSeed;

                    void main() {

                        vColor = color;
                        vSeed = aSeed;

                        vec3 p = position;

                        vec3 direction =
                            normalize(p + vec3(0.001));

                        float wave = sin(

                            uTime * 1.5 +

                            aSeed +

                            length(p) * 0.4
                        );

                        float expansion =

                            1.0 +

                            uBass * 0.35 +

                            uBeat * 0.85;

                        p *= expansion;

                        p += direction *

                            wave *

                            (0.15 + uMid * 0.65);

                        p.x += sin(

                            uTime * 0.8 +

                            aSeed

                        ) * uMid * 0.6;

                        p.y += cos(

                            uTime * 0.7 +

                            aSeed

                        ) * uBass * 0.5;

                        vec4 mvPosition =

                            modelViewMatrix *

                            vec4(p, 1.0);

                        float particleSize =

                            aSize *

                            (
                                1.0 +

                                uTreble * 1.5 +

                                uBeat * 2.0
                            );

                        gl_PointSize = clamp(

                            particleSize *

                            65.0 /

                            max(1.0, -mvPosition.z),

                            1.0,

                            24.0
                        );

                        gl_Position =

                            projectionMatrix *

                            mvPosition;
                    }
                `,


                // ==============================
                // FRAGMENT SHADER
                // ==============================

                fragmentShader: `

                    uniform float uTime;
                    uniform float uTreble;
                    uniform float uBeat;
                    uniform float uIntensity;

                    varying vec3 vColor;
                    varying float vSeed;

                    void main() {

                        vec2 uv =

                            gl_PointCoord -

                            vec2(0.5);

                        float distanceToCenter =
                            length(uv);

                        float glow =

                            1.0 -

                            smoothstep(

                                0.0,

                                0.5,

                                distanceToCenter
                            );

                        float core =

                            1.0 -

                            smoothstep(

                                0.0,

                                0.18,

                                distanceToCenter
                            );

                        vec3 rainbow =

                            0.5 +

                            0.5 * cos(

                                vec3(0.0, 2.0, 4.0) +

                                uTime * 0.5 +

                                vSeed +

                                uTreble * 2.0
                            );

                        vec3 finalColor = mix(

                            vColor,

                            rainbow,

                            uTreble * 0.65
                        );

                        finalColor *=

                            0.45 +

                            uIntensity * 1.2 +

                            uBeat * 0.8;

                        finalColor +=

                            vec3(0.4) *

                            core *

                            uBeat;

                        float alpha =

                            glow *

                            (
                                0.15 +

                                uIntensity * 0.5 +

                                uBeat * 0.25
                            );

                        gl_FragColor =

                            vec4(finalColor, alpha);
                    }
                `,

                transparent: true,

                depthWrite: false,

                blending: THREE.AdditiveBlending
            });


        this.particles = new THREE.Points(

            geometry,

            this.particleMaterial
        );

        this.particles.frustumCulled = false;

        this.scene.add(this.particles);
    }


    // ==========================================
    // CREATE CENTRAL ENERGY CORE
    // ==========================================

    createCore() {

        const geometry =
            new THREE.IcosahedronGeometry(
                1.2,
                3
            );

        this.coreMaterial =
            new THREE.MeshBasicMaterial({

                color: 0xff39dc,

                transparent: true,

                opacity: 0.2,

                wireframe: true,

                depthWrite: false,

                blending: THREE.AdditiveBlending
            });

        this.core = new THREE.Mesh(

            geometry,

            this.coreMaterial
        );

        this.scene.add(this.core);
    }


    // ==========================================
    // CREATE BEAT SHOCKWAVES
    // ==========================================

    createShockwaves() {

        this.shockwaves = [];

        const geometry =
            new THREE.TorusGeometry(

                1,

                0.025,

                8,

                100
            );

        for (let i = 0; i < 8; i++) {

            const material =
                new THREE.MeshBasicMaterial({

                    color: 0x5271ff,

                    transparent: true,

                    opacity: 0,

                    depthWrite: false,

                    blending:
                        THREE.AdditiveBlending
                });

            const mesh = new THREE.Mesh(

                geometry,

                material
            );

            mesh.visible = false;

            this.scene.add(mesh);

            this.shockwaves.push({

                mesh,

                life: 0,

                strength: 0,

                active: false
            });
        }

        this.waveIndex = 0;
    }


    // ==========================================
    // TRIGGER COLOUR EXPLOSION
    // ==========================================

    triggerShockwave(strength, time) {

        const wave =
            this.shockwaves[this.waveIndex];

        this.waveIndex =

            (this.waveIndex + 1) %

            this.shockwaves.length;

        wave.active = true;

        wave.life = 0;

        wave.strength = strength;

        wave.mesh.visible = true;

        wave.mesh.scale.setScalar(1);

        wave.mesh.rotation.set(

            Math.random() * Math.PI,

            Math.random() * Math.PI,

            Math.random() * Math.PI
        );

        wave.mesh.material.color.setHSL(

            (time * 0.15 + Math.random()) % 1,

            0.9,

            0.65
        );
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
        // UPDATE PARTICLE SHADERS
        // ======================================

        const uniforms =
            this.particleMaterial.uniforms;

        uniforms.uTime.value = time;

        uniforms.uBass.value = bass * motion;

        uniforms.uMid.value = mid * motion;

        uniforms.uTreble.value = treble;

        uniforms.uBeat.value = beat * motion;

        uniforms.uIntensity.value = intensity;


        // ======================================
        // MUSIC-CONTROLLED PARTICLE ROTATION
        // ======================================

        this.particles.rotation.y +=

            dt *

            (0.08 + bass * 0.5 + beat * 0.8);

        this.particles.rotation.x +=

            dt *

            (0.03 + mid * 0.3);


        // ======================================
        // CENTRAL CORE EXPANSION
        // ======================================

        this.core.scale.setScalar(

            1 +

            (bass * 0.4 + beat * 0.8) *

            motion
        );

        this.core.rotation.x +=

            dt * (0.2 + mid);

        this.core.rotation.y +=

            dt * (0.3 + bass + beat);

        this.coreMaterial.color.setHSL(

            (time * 0.1 + treble * 0.3) % 1,

            0.9,

            0.6
        );

        this.coreMaterial.opacity =

            this.clamp(

                0.08 +

                intensity * 0.35 +

                beat * 0.3
            );


        // ======================================
        // DETECT BEAT AND TRIGGER EXPLOSION
        // ======================================

        if (

            audio.beat &&

            audio.playing &&

            !audio.isSilent &&

            !audio.reducedMotion

        ) {

            const strength = this.clamp(

                audio.beatStrength ?? beat
            );

            if (strength > 0.05) {

                this.triggerShockwave(

                    strength,

                    time
                );
            }
        }


        // ======================================
        // ANIMATE EXPANDING SHOCKWAVES
        // ======================================

        for (const wave of this.shockwaves) {

            if (!wave.active) continue;

            wave.life += dt * 1.5;

            if (wave.life >= 1) {

                wave.active = false;

                wave.mesh.visible = false;

                continue;
            }

            const radius =

                1 +

                wave.life *

                (5 + wave.strength * 8);

            wave.mesh.scale.setScalar(radius);

            wave.mesh.material.opacity =

                (1 - wave.life) *

                wave.strength *

                0.65;

            wave.mesh.rotation.z +=

                dt * 0.2;
        }


        // ======================================
        // IMMERSIVE CAMERA MOVEMENT
        // ======================================

        this.camera.position.x =

            Math.sin(time * 0.25) *

            bass * 0.6 * motion;

        this.camera.position.y =

            Math.cos(time * 0.2) *

            mid * 0.4 * motion;

        this.camera.position.z =

            22 - beat * 1.2 * motion;

        this.camera.lookAt(0, 0, 0);

        this.camera.fov =

            65 +

            (bass * 3 + beat * 5) *

            motion;

        this.camera.updateProjectionMatrix();
    }
}