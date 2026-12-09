import * as THREE from "three";

export default class PortalMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.rings = [];

        this.ringCount = 36;
        this.spacing = 4;

        this.depth =
            this.ringCount * this.spacing;

        this.createEnvironment();
        this.createPortalRings();
        this.createStars();
        this.createEnergyCore();
    }


    // ==========================================
    // CREATE PORTAL ENVIRONMENT
    // ==========================================

    createEnvironment() {

        this.scene.background =
            new THREE.Color(0x010108);

        this.scene.fog = new THREE.FogExp2(
            0x010108,
            0.012
        );

        this.camera.position.set(0, 0, 5);

        this.camera.lookAt(0, 0, -50);
    }


    // ==========================================
    // CREATE PORTAL RINGS
    // ==========================================

    createPortalRings() {

        const geometry =
            new THREE.TorusGeometry(

                5,

                0.09,

                12,

                128
            );

        for (let i = 0; i < this.ringCount; i++) {

            const color =
                new THREE.Color().setHSL(

                    (0.55 + i * 0.025) % 1,

                    0.9,

                    0.6
                );

            const material =
                new THREE.MeshBasicMaterial({

                    color,

                    transparent: true,

                    opacity: 0.6,

                    depthWrite: false,

                    blending:
                        THREE.AdditiveBlending
                });

            const ring = new THREE.Mesh(

                geometry,

                material
            );

            ring.position.z =
                -i * this.spacing;

            ring.rotation.z =
                i * 0.15;

            this.scene.add(ring);

            this.rings.push(ring);
        }
    }


    // ==========================================
    // CREATE PORTAL STAR FIELD
    // ==========================================

    createStars() {

        const count = Math.min(

            this.quality.particles || 3000,

            12000
        );

        const positions =
            new Float32Array(count * 3);

        const colors =
            new Float32Array(count * 3);

        this.starSpeeds =
            new Float32Array(count);

        const color = new THREE.Color();

        for (let i = 0; i < count; i++) {

            const angle =
                Math.random() * Math.PI * 2;

            const radius =
                2 + Math.random() * 15;

            positions[i * 3] =

                Math.cos(angle) * radius;

            positions[i * 3 + 1] =

                Math.sin(angle) * radius;

            positions[i * 3 + 2] =

                -Math.random() * this.depth;

            this.starSpeeds[i] =

                0.5 + Math.random() * 2;

            color.setHSL(

                0.5 + Math.random() * 0.3,

                0.8,

                0.65 + Math.random() * 0.3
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

                size: 0.055,

                vertexColors: true,

                transparent: true,

                opacity: 0.6,

                blending:
                    THREE.AdditiveBlending,

                depthWrite: false
            });

        this.stars = new THREE.Points(

            geometry,

            material
        );

        this.stars.frustumCulled = false;

        this.scene.add(this.stars);
    }


    // ==========================================
    // CREATE PORTAL ENERGY CORE
    // ==========================================

    createEnergyCore() {

        const geometry =
            new THREE.PlaneGeometry(
                14,
                14
            );

        this.coreMaterial =
            new THREE.ShaderMaterial({

                uniforms: {

                    uTime: { value: 0 },

                    uBass: { value: 0 },

                    uBeat: { value: 0 },

                    uTreble: { value: 0 },

                    uIntensity: { value: 0 }
                },


                // ==============================
                // VERTEX SHADER
                // ==============================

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


                // ==============================
                // FRAGMENT SHADER
                // ==============================

                fragmentShader: `

                    uniform float uTime;
                    uniform float uBass;
                    uniform float uBeat;
                    uniform float uTreble;
                    uniform float uIntensity;

                    varying vec2 vUv;

                    void main() {

                        vec2 p =

                            vUv * 2.0 - 1.0;

                        float radius = length(p);

                        float angle = atan(p.y, p.x);


                        // Rotating portal energy

                        float spiral = sin(

                            angle * 8.0 +

                            radius * 20.0 -

                            uTime * 2.0
                        );


                        // Music-controlled waves

                        float wave = sin(

                            radius * 30.0 -

                            uTime * 3.0 +

                            uBass * 4.0
                        );


                        float edge =

                            1.0 - smoothstep(

                                0.25,

                                0.95,

                                radius
                            );


                        float energy =

                            (
                                spiral * 0.5 +

                                wave * 0.5 +

                                1.0
                            ) * 0.5;


                        vec3 blue = vec3(

                            0.08,

                            0.25,

                            1.0
                        );

                        vec3 purple = vec3(

                            0.65,

                            0.08,

                            1.0
                        );

                        vec3 cyan = vec3(

                            0.0,

                            0.9,

                            1.0
                        );


                        vec3 color = mix(

                            blue,

                            purple,

                            energy
                        );

                        color = mix(

                            color,

                            cyan,

                            uTreble * 0.7
                        );


                        float brightness =

                            0.3 +

                            uIntensity * 1.2 +

                            uBeat * 0.9;


                        color *=

                            brightness *

                            energy;


                        float alpha =

                            edge *

                            (
                                0.15 +

                                uIntensity * 0.5 +

                                uBeat * 0.3
                            );


                        gl_FragColor =

                            vec4(color, alpha);
                    }
                `,

                transparent: true,

                depthWrite: false,

                blending:
                    THREE.AdditiveBlending
            });


        this.core = new THREE.Mesh(

            geometry,

            this.coreMaterial
        );

        this.core.position.z = -75;

        this.scene.add(this.core);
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
        // MUSIC-CONTROLLED PORTAL SPEED
        // ======================================

        const portalSpeed =

            4 +

            bass * 8 +

            beat * 14;


        // ======================================
        // UPDATE PORTAL RINGS
        // ======================================

        for (let i = 0; i < this.rings.length; i++) {

            const ring = this.rings[i];


            // Forward portal travel

            ring.position.z +=

                dt * portalSpeed;


            // Infinite portal loop

            if (ring.position.z > 5) {

                ring.position.z -= this.depth;
            }


            // Strong beats expand the portal

            const scale =

                1 +

                (
                    bass * 0.2 +

                    beat * 0.45

                ) * motion;

            ring.scale.setScalar(scale);


            // Beat-controlled rotation

            ring.rotation.z +=

                dt *

                (
                    0.15 +

                    mid * 0.8 +

                    beat * 1.5
                );


            // Portal distortion

            ring.rotation.x =

                Math.sin(

                    time * 0.5 + i * 0.2

                ) *

                mid * 0.15 * motion;

            ring.rotation.y =

                Math.cos(

                    time * 0.4 + i * 0.2

                ) *

                bass * 0.15 * motion;


            // Dynamic rainbow colours

            const hue =

                (
                    0.55 +

                    i * 0.025 +

                    time * 0.04 +

                    treble * 0.2

                ) % 1;

            ring.material.color.setHSL(

                hue,

                0.95,

                0.6
            );


            // Sound-controlled brightness

            ring.material.opacity =

                this.clamp(

                    0.15 +

                    intensity * 0.5 +

                    beat * 0.3
                );
        }


        // ======================================
        // UPDATE STAR FIELD
        // ======================================

        const attribute =
            this.stars.geometry.attributes.position;

        const positions = attribute.array;

        const starSpeed =

            5 +

            bass * 10 +

            beat * 18 +

            treble * 4;

        for (let i = 0; i < positions.length; i += 3) {

            const index = i / 3;

            positions[i + 2] +=

                dt *

                starSpeed *

                this.starSpeeds[index];

            if (positions[i + 2] > 5) {

                positions[i + 2] -= this.depth;
            }
        }

        attribute.needsUpdate = true;


        // Stars grow during strong beats

        this.stars.material.size =

            0.025 +

            treble * 0.065 +

            beat * 0.08;


        // Star brightness follows music

        this.stars.material.opacity =

            this.clamp(

                0.15 +

                intensity * 0.5 +

                beat * 0.25
            );


        // ======================================
        // UPDATE PORTAL ENERGY SHADER
        // ======================================

        const uniforms =
            this.coreMaterial.uniforms;

        uniforms.uTime.value = time;

        uniforms.uBass.value = bass * motion;

        uniforms.uBeat.value = beat * motion;

        uniforms.uTreble.value = treble;

        uniforms.uIntensity.value = intensity;


        // Portal energy expansion

        this.core.scale.setScalar(

            1 +

            (bass * 0.2 + beat * 0.5) *

            motion
        );

        this.core.rotation.z +=

            dt *

            (0.1 + mid * 0.5);


        // ======================================
        // IMMERSIVE CAMERA MOVEMENT
        // ======================================

        this.camera.position.x =

            Math.sin(time * 0.3) *

            bass * 0.4 * motion;

        this.camera.position.y =

            Math.cos(time * 0.25) *

            mid * 0.3 * motion;

        this.camera.position.z = 5;

        this.camera.lookAt(0, 0, -50);


        // Warp effect during strong beats

        this.camera.fov =

            65 +

            (bass * 4 + beat * 8) *

            motion;

        this.camera.updateProjectionMatrix();
    }
}