import * as THREE from "three";

export default class InfernoMode {

    constructor(scene, camera, quality) {

        this.scene = scene;
        this.camera = camera;
        this.quality = quality;

        this.createEnvironment();
        this.createLava();
        this.createEmbers();
    }


    // ==========================================
    // CREATE VOLCANIC ENVIRONMENT
    // ==========================================

    createEnvironment() {

        this.scene.background =
            new THREE.Color(0x080100);

        this.scene.fog = new THREE.FogExp2(
            0x100200,
            0.025
        );

        this.camera.position.set(0, 8, 18);

        this.camera.lookAt(0, 0, -15);
    }


    // ==========================================
    // CREATE AUDIO-REACTIVE LAVA
    // ==========================================

    createLava() {

        const segments =
            this.quality.particles >= 6000
                ? 180
                : 100;

        const geometry = new THREE.PlaneGeometry(
            100,
            100,
            segments,
            segments
        );

        this.lavaMaterial = new THREE.ShaderMaterial({

            uniforms: {

                uTime: { value: 0 },

                uBass: { value: 0 },

                uMid: { value: 0 },

                uTreble: { value: 0 },

                uBeat: { value: 0 },

                uIntensity: { value: 0 }
            },


            // ==================================
            // VERTEX SHADER - LAVA MOVEMENT
            // ==================================

            vertexShader: `

                uniform float uTime;
                uniform float uBass;
                uniform float uMid;
                uniform float uBeat;

                varying vec2 vUv;
                varying float vHeight;

                void main() {

                    vUv = uv;

                    vec3 p = position;

                    float wave1 = sin(
                        p.x * 0.25 + uTime * 1.4
                    );

                    float wave2 = cos(
                        p.y * 0.30 - uTime * 1.1
                    );

                    float wave3 = sin(
                        (p.x + p.y) * 0.18
                        + uTime
                    );

                    float strength =
                        0.20
                        + uBass * 1.8
                        + uBeat * 2.2;

                    p.z +=
                        wave1 * wave2 * strength;

                    p.z += wave3 * uMid * 0.6;

                    vHeight = p.z;

                    gl_Position =
                        projectionMatrix *
                        modelViewMatrix *
                        vec4(p, 1.0);
                }
            `,


            // ==================================
            // FRAGMENT SHADER - LAVA COLOURS
            // ==================================

            fragmentShader: `

                uniform float uTime;
                uniform float uBass;
                uniform float uTreble;
                uniform float uBeat;
                uniform float uIntensity;

                varying vec2 vUv;
                varying float vHeight;


                float hash(vec2 p) {

                    return fract(
                        sin(
                            dot(
                                p,
                                vec2(127.1, 311.7)
                            )
                        ) * 43758.5453
                    );
                }


                float noise(vec2 p) {

                    vec2 i = floor(p);
                    vec2 f = fract(p);

                    vec2 u =
                        f * f * (3.0 - 2.0 * f);

                    return mix(

                        mix(
                            hash(i),
                            hash(i + vec2(1.0, 0.0)),
                            u.x
                        ),

                        mix(
                            hash(i + vec2(0.0, 1.0)),
                            hash(i + vec2(1.0, 1.0)),
                            u.x
                        ),

                        u.y
                    );
                }


                float fbm(vec2 p) {

                    float value = 0.0;
                    float amplitude = 0.5;

                    for (int i = 0; i < 5; i++) {

                        value +=
                            amplitude * noise(p);

                        p *= 2.0;

                        amplitude *= 0.5;
                    }

                    return value;
                }


                void main() {

                    vec2 uv = vUv * 14.0;

                    vec2 flow = vec2(

                        fbm(
                            uv + uTime * 0.15
                        ),

                        fbm(
                            uv - uTime * 0.12
                        )
                    );

                    float pattern = fbm(

                        uv +

                        flow * 2.5 +

                        uTime * 0.08
                    );

                    float cracks = 1.0 - smoothstep(

                        0.025,

                        0.13,

                        abs(pattern - 0.5)
                    );

                    vec3 rock = vec3(
                        0.035,
                        0.008,
                        0.003
                    );

                    vec3 red = vec3(
                        1.0,
                        0.025,
                        0.0
                    );

                    vec3 orange = vec3(
                        1.0,
                        0.28,
                        0.005
                    );

                    vec3 yellow = vec3(
                        1.0,
                        0.85,
                        0.08
                    );

                    float heat = clamp(

                        pattern +

                        uBass * 0.25 +

                        uBeat * 0.30,

                        0.0,

                        1.0
                    );

                    vec3 lava = mix(
                        red,
                        orange,
                        heat
                    );

                    lava = mix(

                        lava,

                        yellow,

                        clamp(
                            uBeat * 0.6 +
                            uTreble * 0.3,
                            0.0,
                            1.0
                        )
                    );

                    vec3 color = mix(

                        rock * (0.7 + pattern),

                        lava,

                        cracks
                    );

                    float brightness =

                        0.65 +

                        uIntensity * 1.3 +

                        uBeat * 0.9;

                    color *= brightness;

                    color +=

                        lava *

                        max(vHeight, 0.0) *

                        0.08;

                    gl_FragColor =
                        vec4(color, 1.0);
                }
            `,

            side: THREE.DoubleSide
        });


        this.lava = new THREE.Mesh(
            geometry,
            this.lavaMaterial
        );

        this.lava.rotation.x =
            -Math.PI / 2;

        this.lava.position.z = -20;

        this.scene.add(this.lava);
    }


    // ==========================================
    // CREATE VOLCANIC EMBERS
    // ==========================================

    createEmbers() {

        const count = Math.min(
            this.quality.particles || 3000,
            12000
        );

        const positions =
            new Float32Array(count * 3);

        const colors =
            new Float32Array(count * 3);

        this.emberSpeeds =
            new Float32Array(count);

        const color = new THREE.Color();

        for (let i = 0; i < count; i++) {

            positions[i * 3] =
                (Math.random() - 0.5) * 70;

            positions[i * 3 + 1] =
                Math.random() * 18;

            positions[i * 3 + 2] =
                -Math.random() * 65;

            this.emberSpeeds[i] =
                0.5 + Math.random() * 2;

            color.setHSL(

                0.015 + Math.random() * 0.13,

                1,

                0.5 + Math.random() * 0.2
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

                size: 0.07,

                vertexColors: true,

                transparent: true,

                opacity: 0.6,

                blending: THREE.AdditiveBlending,

                depthWrite: false
            });

        this.embers = new THREE.Points(
            geometry,
            material
        );

        this.embers.frustumCulled = false;

        this.scene.add(this.embers);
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
        // LAVA REACTS TO MUSIC
        // ======================================

        const uniforms =
            this.lavaMaterial.uniforms;

        uniforms.uTime.value = time;

        uniforms.uBass.value = bass * motion;

        uniforms.uMid.value = mid * motion;

        uniforms.uTreble.value = treble;

        uniforms.uBeat.value = beat * motion;

        uniforms.uIntensity.value = intensity;


        // ======================================
        // BEAT-REACTIVE EMBER MOVEMENT
        // ======================================

        const attribute =
            this.embers.geometry.attributes.position;

        const positions = attribute.array;

        const eruptionSpeed =

            0.5 +

            bass * 3 +

            beat * 5 +

            treble * 1.5;

        for (let i = 0; i < positions.length; i += 3) {

            const index = i / 3;

            positions[i + 1] +=

                dt *

                this.emberSpeeds[index] *

                eruptionSpeed;

            positions[i] +=

                Math.sin(time + index * 0.2) *

                dt *

                mid *

                0.8;

            if (positions[i + 1] > 18) {

                positions[i + 1] =
                    Math.random() * 0.5;

                positions[i] =
                    (Math.random() - 0.5) * 70;

                positions[i + 2] =
                    -Math.random() * 65;
            }
        }

        attribute.needsUpdate = true;


        // ======================================
        // PARTICLE SIZE AND BRIGHTNESS
        // ======================================

        this.embers.material.size =

            0.035 +

            treble * 0.08 +

            beat * 0.09;

        this.embers.material.opacity =

            this.clamp(

                0.15 +

                intensity * 0.55 +

                beat * 0.25
            );


        // ======================================
        // IMMERSIVE CAMERA MOVEMENT
        // ======================================

        this.camera.position.x =

            Math.sin(time * 0.2) *

            bass * 0.6 * motion;

        this.camera.position.y =

            8 +

            beat * 0.4 * motion;

        this.camera.position.z = 18;

        this.camera.lookAt(0, 0, -15);

        this.camera.fov =

            65 +

            (bass * 3 + beat * 5) * motion;

        this.camera.updateProjectionMatrix();
    }
}