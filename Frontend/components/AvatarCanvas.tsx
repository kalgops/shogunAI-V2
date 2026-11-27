"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, ContactShadows } from "@react-three/drei";
import { useEffect, useRef, useState, Suspense, RefObject } from "react";
import * as THREE from "three";
import type { VRM } from "@pixiv/three-vrm";
import { loadVRM } from "@/lib/LoadVRM";
import { VRMAvatar2 } from "./VRMAvatar2";
import { useTheme } from "./ThemeProvider";
import {
    Ground,
    Sky,
    Trees,
    Rocks,
    Flowers,
    Crystals,
    Particles,
    Lanterns,
    Grass,
    TallGrass,
} from "./Scenery";

function slerpTo(node: THREE.Object3D, targetQ: THREE.Quaternion, lambda: number, delta: number) {
    // lambda controls speed; higher = faster
    node.quaternion.slerp(targetQ, 1 - Math.exp(-lambda * delta));
}


function VRMAvatar({ url, waveKeyRef, isTypingRef, isPanelExpanded, emotionRef, isSpeakingRef }: {
    url: string;
    waveKeyRef: RefObject<number>;
    isTypingRef?: RefObject<boolean>;
    isPanelExpanded?: boolean;
    emotionRef?: RefObject<string>;
    isSpeakingRef?: RefObject<boolean>;
}) {
    const group = useRef<THREE.Group>(null!);
    const [vrm, setVrm] = useState<VRM | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    // blink state
    const tBlinkSince = useRef(0);
    const tBlink = useRef(0);
    const blinkGap = useRef(0);
    const isBlinking = useRef(false);

    // Initialize blinkGap with random value in useEffect
    useEffect(() => {
        blinkGap.current = 2 + Math.random() * 3;
    }, []);

    const time = useRef(0);

    // wave state machine
    const waveState = useRef<"idle" | "raise" | "wave" | "lower">("idle");
    const waveT = useRef(0);
    const waveCycles = useRef(0);
    const lastWaveKey = useRef(0);

    // peek state for eye and neck movement when typing
    const peekState = useRef<"idle" | "peeking" | "staring" | "returning">("idle");
    const peekProgress = useRef(0);
    const lastTypingState = useRef(false);

    // keep references to the arm bones for waving
    const bones = useRef<{
        head?: THREE.Object3D;
        spine?: THREE.Object3D;
        rightUpperArm?: THREE.Object3D;
        rightLowerArm?: THREE.Object3D;
        rightHand?: THREE.Object3D;
        leftUpperArm?: THREE.Object3D;
        leftLowerArm?: THREE.Object3D;
        leftHand?: THREE.Object3D;
        init?: {
            LUA?: THREE.Quaternion;
            LLA?: THREE.Quaternion;
            LH?: THREE.Quaternion;
        };
    }>({});

    // helper: set a neutral, non-T pose
    function applyNeutralPose(v: VRM) {
        const h = v.humanoid;
        if (!h) {
            console.warn("No humanoid found in VRM");
            return;
        }

        const RUA = h.getRawBoneNode("rightUpperArm") || h.getBoneNode("rightUpperArm");
        const RLA = h.getRawBoneNode("rightLowerArm") || h.getBoneNode("rightLowerArm");
        const RH = h.getRawBoneNode("rightHand") || h.getBoneNode("rightHand");
        const LUA = h.getRawBoneNode("leftUpperArm") || h.getBoneNode("leftUpperArm");
        const LLA = h.getRawBoneNode("leftLowerArm") || h.getBoneNode("leftLowerArm");
        const LH = h.getRawBoneNode("leftHand") || h.getBoneNode("leftHand");

        // save to refs for animation use
        bones.current = {
            head: h.getRawBoneNode("head") || h.getBoneNode("head") || undefined,
            spine: h.getRawBoneNode("spine") || h.getBoneNode("spine") || undefined,
            rightUpperArm: RUA ?? undefined,
            rightLowerArm: RLA ?? undefined,
            rightHand: RH ?? undefined,
            leftUpperArm: LUA ?? undefined,
            leftLowerArm: LLA ?? undefined,
            leftHand: LH ?? undefined,
        };

        // Debug: Log which bones were found
        console.log("Bones found:", {
            RUA: !!RUA,
            RLA: !!RLA,
            RH: !!RH,
            LUA: !!LUA,
            LLA: !!LLA,
            LH: !!LH
        });

        // Set Euler order for consistency
        [RUA, RLA, RH, LUA, LLA, LH].forEach(b => {
            if (b) {
                (b as THREE.Object3D).rotation.order = "XYZ";
            }
        });

        // VRM arms T-pose: arms straight out on X.
        // Bring them down alongside the body: rotate around Z.
        // Right arm down = negative Z, Left arm down = positive Z.
        const down = 1.15; // radians (~66°) — tweak to taste
        if (RUA) {
            RUA.rotation.z = -down;
            console.log("Set RUA rotation");
        }
        if (LUA) {
            LUA.rotation.z = down;
            console.log("Set LUA rotation");
        }

        // slight inward rotation so it looks relaxed
        if (RUA) RUA.rotation.y = -0.15;
        if (LUA) LUA.rotation.y = 0.15;

        // bend elbows a touch
        if (RLA) RLA.rotation.z = -0.15;
        if (LLA) LLA.rotation.z = 0.15;

        // hands neutral
        if (RH) RH.rotation.z = 0;
        if (LH) LH.rotation.z = 0;

        // Save initial quaternions after neutral pose is set
        bones.current.init = {
            LUA: LUA?.quaternion.clone(),
            LLA: LLA?.quaternion.clone(),
            LH: LH?.quaternion.clone(),
        };
    }

    // Removed duplicate useEffect - using polling in useFrame instead

    useEffect(() => {
        let active = true;
        setIsLoading(true);
        setVrm(null);

        // Clear previous avatar from scene
        if (group.current) {
            while (group.current.children.length > 0) {
                group.current.remove(group.current.children[0]);
            }
        }

        // Reset bone references
        bones.current = {};

        loadVRM(url)
            .then((v) => {
                if (!active) return;

                // FIRST: Apply neutral pose before calculating size
                applyNeutralPose(v);

                // THEN: Calculate position & scale after pose is applied
                v.scene.position.set(0, -1.0, 0);

                // Update world matrices to get accurate bounding box
                v.scene.updateMatrixWorld(true);

                const box = new THREE.Box3().setFromObject(v.scene);
                const size = box.getSize(new THREE.Vector3());

                // Use height (Y axis) for scaling to preserve relative heights
                const modelHeight = size.y;
                const targetSize = 1.8;

                if (modelHeight > 0) {
                    const scale = targetSize / modelHeight;
                    v.scene.scale.setScalar(scale);

                    const center = box.getCenter(new THREE.Vector3());
                    v.scene.position.x = -center.x * scale;
                    v.scene.position.z = -center.z * scale;
                }

                // add to scene before detecting direction (so world matrices are valid)
                group.current.add(v.scene);

                // AUTO-FACE CAMERA
                v.scene.updateMatrixWorld(true);
                const headDir = new THREE.Vector3();
                bones.current.head?.getWorldDirection(headDir);
                if (headDir.z > 0) v.scene.rotateY(Math.PI);

                setVrm(v);
                setIsLoading(false);
            })
            .catch((error) => {
                if (!active) return;
                
                // Silent logging in production
                if (process.env.NODE_ENV === 'development') {
                    console.warn("Failed to load VRM:", error);
                }
                
                setLoadError(true);
                
                // Create a friendly fallback avatar
                const geom = new THREE.CapsuleGeometry(0.3, 1.2, 4, 8);
                const mat = new THREE.MeshStandardMaterial({
                    color: "#4f46e5",
                    metalness: 0.1,
                    roughness: 0.4,
                    transparent: true,
                    opacity: 0.8,
                });
                const mesh = new THREE.Mesh(geom, mat);
                mesh.name = "fallback";
                mesh.position.y = 0.1;
                group.current.add(mesh);
                setIsLoading(false);
            });

        return () => {
            active = false;
            // Cleanup old VRM when URL changes or component unmounts
            if (group.current) {
                while (group.current.children.length > 0) {
                    const child = group.current.children[0];
                    group.current.remove(child);
                }
            }
        };
    }, [url]);

    useFrame((_, delta) => {
        // Poll for waveKey changes
        const currentWaveKey = waveKeyRef.current ?? 0;
        if (currentWaveKey !== lastWaveKey.current) {
            lastWaveKey.current = currentWaveKey;
            waveState.current = "raise";
            waveT.current = 0;
            waveCycles.current = 0;
        }

        // Poll for typing state changes
        const currentTypingState = isTypingRef?.current ?? false;
        if (currentTypingState !== lastTypingState.current) {
            lastTypingState.current = currentTypingState;
            if (currentTypingState && peekState.current === "idle") {
                peekState.current = "peeking";
                peekProgress.current = 0;
            } else if (!currentTypingState && (peekState.current === "peeking" || peekState.current === "staring")) {
                peekState.current = "returning";
                peekProgress.current = 0;
            }
        }

        time.current += delta;

        if (vrm) {
            const head = bones.current.head;
            const spine = bones.current.spine;

            // ===== idle head + breathing with peek animation =====
            if (head) {
                // Base idle movement
                const idleY = Math.sin(time.current * 0.6) * 0.12;
                const idleX = Math.sin(time.current * 0.9) * 0.06;

                // Calculate peek offset based on state
                let peekOffsetY = 0;
                let peekOffsetX = 0;

                // Determine peek direction based on panel state
                const peekDirection = isPanelExpanded ? 0.4 : 0.25; // Turn towards right side panel or bottom-right overlay
                const peekDownward = isPanelExpanded ? -0.05 : -0.1; // Slight downward look

                const peekSpeed = 3;
                const returnSpeed = 1.5; // Slower return speed for more subtle transition

                switch (peekState.current) {
                    case "peeking": {
                        peekProgress.current += delta * peekSpeed;
                        const progress = Math.min(peekProgress.current, 1);
                        const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic

                        peekOffsetY = easeProgress * peekDirection;
                        peekOffsetX = easeProgress * peekDownward;

                        // Add subtle curious expression
                        if (vrm.expressionManager) {
                            vrm.expressionManager.setValue("happy", easeProgress * 0.3);
                            vrm.expressionManager.update();
                        }

                        if (progress >= 1) {
                            // Stay in peeking state - don't automatically go to idle
                            // The avatar will keep staring until typing stops
                            peekState.current = "staring";
                        }
                        break;
                    }
                    case "staring": {
                        // Maintain the peek position and expression while user is typing
                        peekOffsetY = peekDirection;
                        peekOffsetX = peekDownward;

                        // Keep the curious expression active
                        if (vrm.expressionManager) {
                            vrm.expressionManager.setValue("happy", 0.3);
                            vrm.expressionManager.update();
                        }
                        break;
                    }
                    case "returning": {
                        peekProgress.current += delta * returnSpeed; // Use slower return speed
                        const progress = Math.min(peekProgress.current, 1);
                        // Use a gentler easing for the return - exponential ease out
                        const easeProgress = 1 - Math.exp(-3 * progress);

                        peekOffsetY = (1 - easeProgress) * peekDirection;
                        peekOffsetX = (1 - easeProgress) * peekDownward;

                        // Gradually reset expression more slowly
                        if (vrm.expressionManager) {
                            vrm.expressionManager.setValue("happy", (1 - easeProgress) * 0.3);
                            vrm.expressionManager.update();
                        }

                        if (progress >= 1) {
                            peekState.current = "idle";
                            // Ensure expression is fully reset
                            if (vrm.expressionManager) {
                                vrm.expressionManager.setValue("happy", 0);
                                vrm.expressionManager.update();
                            }
                        }
                        break;
                    }
                    case "idle":
                    default:
                        peekOffsetY = 0;
                        peekOffsetX = 0;

                        // Ensure mouth is closed when not peeking
                        if (vrm.expressionManager) {
                            vrm.expressionManager.setValue("happy", 0);
                            vrm.expressionManager.update();
                        }
                        break;
                }

                // Apply combined rotation (idle + peek)
                head.rotation.y = idleY + peekOffsetY;
                head.rotation.x = idleX + peekOffsetX;
            }

            // Subtle neck/spine movement during peek
            if (spine) {
                spine.position.y = 0.003 * Math.sin(time.current * 1.5);

                // Add slight spine rotation during peek
                let spineRotationY = 0;
                const spineDirection = isPanelExpanded ? 0.1 : 0.05;

                switch (peekState.current) {
                    case "peeking": {
                        const progress = Math.min(peekProgress.current, 1);
                        const easeProgress = 1 - Math.pow(1 - progress, 3);
                        spineRotationY = easeProgress * spineDirection;
                        break;
                    }
                    case "staring": {
                        // Maintain spine rotation while staring
                        spineRotationY = spineDirection;
                        break;
                    }
                    case "returning": {
                        const progress = Math.min(peekProgress.current, 1);
                        // Use the same gentle easing for spine return
                        const easeProgress = 1 - Math.exp(-3 * progress);
                        spineRotationY = (1 - easeProgress) * spineDirection;
                        break;
                    }
                }

                spine.rotation.y = spineRotationY;
            }

            // ===== blinking
            if (vrm.expressionManager) {
                tBlinkSince.current += delta;

                if (!isBlinking.current) {
                    if (tBlinkSince.current >= blinkGap.current) {
                        isBlinking.current = true;
                        tBlinkSince.current = 0;
                        tBlink.current = 0;
                        blinkGap.current = 2 + Math.random() * 3;
                    }
                }

                if (isBlinking.current) {
                    const dur = 0.18;
                    tBlink.current += delta;
                    const p = Math.min(tBlink.current / dur, 1);
                    const closeAmt = Math.sin(Math.PI * p);

                    vrm.expressionManager.setValue("blink", closeAmt);
                    vrm.expressionManager.setValue("blinkLeft", closeAmt);
                    vrm.expressionManager.setValue("blinkRight", closeAmt);
                    vrm.expressionManager.update();

                    if (p >= 1) {
                        isBlinking.current = false;
                        tBlink.current = 0;
                    }
                }
            }

            // ===== waving (left arm) — rig-agnostic (relative to bind pose) =====
            const LUA = bones.current.leftUpperArm;
            const LLA = bones.current.leftLowerArm;
            const LH = bones.current.leftHand;
            const init = bones.current.init;

            if (LUA && LLA && LH && init?.LUA && init?.LLA && init?.LH) {
                // helper: build a target quaternion = initQ * (rotate around init-local X/Y/Z)
                const targetFromInit = (
                    initQ: THREE.Quaternion,
                    ex = 0, ey = 0, ez = 0, order: THREE.EulerOrder = "XYZ"
                ) => {
                    const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(initQ);
                    const ay = new THREE.Vector3(0, 1, 0).applyQuaternion(initQ);
                    const az = new THREE.Vector3(0, 0, 1).applyQuaternion(initQ);
                    const qx = new THREE.Quaternion().setFromAxisAngle(ax, ex);
                    const qy = new THREE.Quaternion().setFromAxisAngle(ay, ey);
                    const qz = new THREE.Quaternion().setFromAxisAngle(az, ez);

                    // Create rotation quaternion based on order
                    let rotQ = new THREE.Quaternion();
                    if (order === "XYZ") rotQ = qx.clone().multiply(qy).multiply(qz);
                    else if (order === "XZY") rotQ = qx.clone().multiply(qz).multiply(qy);
                    else if (order === "YXZ") rotQ = qy.clone().multiply(qx).multiply(qz);
                    else if (order === "YZX") rotQ = qy.clone().multiply(qz).multiply(qx);
                    else if (order === "ZXY") rotQ = qz.clone().multiply(qx).multiply(qy);
                    else rotQ = qz.clone().multiply(qy).multiply(qx);

                    return rotQ.multiply(initQ);
                };

                // base = neutral pose we saved
                const baseUpper = init.LUA.clone();
                const baseLower = init.LLA.clone();
                const baseHand = init.LH.clone();

                // --- Raise arm to the side for waving ---
                const raisedUpper = targetFromInit(init.LUA,
                    -0.2,        // X: slight forward tilt
                    0.0,        // Y: neutral shoulder rotation
                    -1.57       // Z: abduct to the side (negative because avatar is rotated 180°)
                );

                const raisedLower = targetFromInit(init.LLA,
                    2.2,       // X: bend elbow more to bring hand up
                    -0.4,       // Y: rotate forearm outward (negative for flipped model)
                    0.0
                );

                // Hand orientation: palm facing forward/outward
                const wristCenter = targetFromInit(init.LH,
                    0.0,        // X: neutral
                    0.0,        // Y: neutral (let forearm rotation handle it)
                    0.3         // Z: slight tilt for natural hand position (positive for flipped)
                );

                const speed = 5;

                switch (waveState.current) {
                    case "raise": {
                        slerpTo(LUA, raisedUpper, speed, delta);
                        slerpTo(LLA, raisedLower, speed, delta);
                        slerpTo(LH, wristCenter, speed, delta);
                        if (
                            LUA.quaternion.angleTo(raisedUpper) < 0.05 &&
                            LLA.quaternion.angleTo(raisedLower) < 0.05
                        ) {
                            waveState.current = "wave";
                            waveT.current = 0;
                            waveCycles.current = 0;
                        }
                        break;
                    }
                    case "wave": {
                        // Wave by rotating the wrist side to side
                        const yaw = 0.5 * Math.sin(time.current * 6.0);
                        const tiltZ = 0.2 * Math.sin(time.current * 3.2 + 0.5);
                        const wristQ = targetFromInit(init.LH, 0, yaw, 0.3 + tiltZ);
                        const elbowQ = targetFromInit(init.LLA, 2.2 + 0.15 * Math.sin(time.current * 4.8), -0.4, 0);
                        slerpTo(LH, wristQ, 14, delta);
                        slerpTo(LLA, elbowQ, 10, delta);
                        waveT.current += delta;
                        if (waveT.current >= 0.85) {
                            waveT.current = 0;
                            waveCycles.current += 1;
                            if (waveCycles.current >= 3) waveState.current = "lower";
                        }
                        break;
                    }
                    case "lower": {
                        slerpTo(LUA, baseUpper, speed, delta);
                        slerpTo(LLA, baseLower, speed, delta);
                        slerpTo(LH, baseHand, speed, delta);
                        if (
                            LUA.quaternion.angleTo(baseUpper) < 0.05 &&
                            LLA.quaternion.angleTo(baseLower) < 0.05 &&
                            LH.quaternion.angleTo(baseHand) < 0.05
                        ) {
                            waveState.current = "idle";
                        }
                        break;
                    }
                    case "idle":
                    default:
                        break;
                }
            }
        } else if (!isLoading) {
            const fallback = group.current.getObjectByName("fallback") as THREE.Mesh | null;
            if (fallback) {
                fallback.rotation.y += delta * 0.3;
                fallback.position.y = 0.1 + Math.sin(time.current * 2) * 0.05;
            }
        }
    });

    return <group ref={group} />;
}

interface Message {
    text: string;
    timestamp: Date;
    isUser: boolean;
}

function SpeechBubble({ messagesRef }: { messagesRef: RefObject<Message[]> }) {
    const { theme } = useTheme();
    const [latestMessage, setLatestMessage] = useState<Message | undefined>();

    // Poll for message updates without re-rendering parent
    useEffect(() => {
        const interval = setInterval(() => {
            const messages = messagesRef.current || [];
            const avatarMessages = messages.filter(m => !m.isUser);
            const latest = avatarMessages[avatarMessages.length - 1];

            if (latest && latest !== latestMessage) {
                setLatestMessage(latest);
            }
        }, 100); // Check every 100ms

        return () => clearInterval(interval);
    }, [messagesRef, latestMessage]);

    if (!latestMessage) return null;

    return (
        <div
            className="absolute z-20 top-[12%] left-1/2 transform -translate-x-1/2 max-w-md transition-all duration-500"
            style={{
                animation: 'fadeInDown 0.4s ease-out'
            }}
        >
            <div className="relative">
                <div className={`backdrop-blur-md border rounded-2xl px-6 py-4 shadow-2xl transition-all duration-300 ${theme === 'dark'
                        ? 'bg-white/95 border-white/50 text-gray-900'
                        : 'bg-black/90 border-black/50 text-white'
                    }`}>
                    <p className="text-base leading-relaxed">{latestMessage.text}</p>
                </div>
                <div className={`absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[12px] ${theme === 'dark'
                        ? 'border-t-white/95'
                        : 'border-t-black/90'
                    }`}></div>
            </div>
        </div>
    );
}

export default function AvatarCanvas({ messagesRef, isMinimized = false, waveKeyRef, avatarUrl, isTypingRef, isPanelExpanded, emotionRef, isSpeakingRef }: {
    messagesRef: RefObject<Message[]>;
    isMinimized?: boolean;
    waveKeyRef: RefObject<number>;
    avatarUrl: string;
    isTypingRef?: RefObject<boolean>;
    isPanelExpanded?: boolean;
    emotionRef?: RefObject<string>;
    isSpeakingRef?: RefObject<boolean>;
}) {
    const { theme } = useTheme();
    return (
        <div className="w-full h-full relative">
            {/* Speech Bubble Component - updates independently */}
            <SpeechBubble messagesRef={messagesRef} />

            <style jsx>{`
                @keyframes fadeInDown {
                    from {
                        opacity: 0;
                        transform: translateY(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>

            <Canvas shadows dpr={[1, 2]} className="w-full h-full"
                gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
                <Suspense fallback={null}>
                    <PerspectiveCamera makeDefault position={[0, 0.6, 3]} fov={45} near={0.1} far={100} />

                    {/* Dynamic lighting based on theme */}
                    {theme === 'dark' ? (
                        // Dark mode lighting - Night scene
                        <>
                            <ambientLight intensity={0.6} color="#8A9ABE" />
                            <directionalLight
                                position={[12, 18, 8]}
                                intensity={1.0}
                                color="#D8E8FF"
                                castShadow
                                shadow-mapSize-width={2048}
                                shadow-mapSize-height={2048}
                                shadow-camera-far={60}
                                shadow-camera-left={-20}
                                shadow-camera-right={20}
                                shadow-camera-top={20}
                                shadow-camera-bottom={-20}
                                shadow-bias={-0.0001}
                            />
                            <directionalLight position={[-8, 8, -6]} intensity={0.6} color="#A8B8D8" />
                            <hemisphereLight args={["#7088A8", "#4A5870", 0.8]} />
                            <pointLight position={[0, 2, 3]} intensity={1.2} color="#C8D8F8" distance={10} />
                            <pointLight position={[2, 1.5, 2]} intensity={0.8} color="#E8F0FF" distance={6} />
                            <pointLight position={[-2, 1.5, 2]} intensity={0.8} color="#E8F0FF" distance={6} />
                            <fog attach="fog" args={['#12151f', 12, 40]} />
                        </>
                    ) : (
                        // Light mode lighting - Dark skin tone with cool bright background
                        <>
                            <ambientLight intensity={0.9} color="#FFFFFF" />
                            <directionalLight
                                position={[12, 18, 8]}
                                intensity={1.5}
                                color="#FFFFFF"
                                castShadow
                                shadow-mapSize-width={2048}
                                shadow-mapSize-height={2048}
                                shadow-camera-far={60}
                                shadow-camera-left={-20}
                                shadow-camera-right={20}
                                shadow-camera-top={20}
                                shadow-camera-bottom={-20}
                                shadow-bias={-0.0001}
                            />
                            <directionalLight position={[-8, 12, -6]} intensity={1.0} color="#E3F2FD" />
                            <hemisphereLight args={["#87CEEB", "#E0F6FF", 1.2]} />
                            {/* Strong warm lights specifically targeting avatar for tan skin */}
                            <pointLight position={[0, 1.8, 1.5]} intensity={1.5} color="#DEB887" distance={2} />
                            <pointLight position={[0.8, 1.5, 1]} intensity={1.2} color="#CD853F" distance={1.8} />
                            <pointLight position={[-0.8, 1.5, 1]} intensity={1.2} color="#CD853F" distance={1.8} />
                            <pointLight position={[0, 1.2, 0.5]} intensity={1.0} color="#D2B48C" distance={1.5} />
                            <fog attach="fog" args={['#E3F2FD', 30, 80]} />
                        </>
                    )}

                    {/* Detailed Scenery */}
                    <Sky theme={theme} />
                    <Ground theme={theme} />
                    <Trees />
                    <Rocks />
                    <Flowers />
                    <Crystals />
                    <Grass />
                    <TallGrass />
                    <Particles />
                    <Lanterns />
                    <ContactShadows
                        position={[0, -0.98, 0]}
                        opacity={theme === 'dark' ? 0.4 : 0.6}
                        scale={15}
                        blur={2}
                        far={5}
                        color={theme === 'dark' ? "#3A4A3A" : "#1A1A1A"}
                    />

                    {/* Avatar - conditionally render based on URL */}
                    {avatarUrl === "/avatarmale.vrm" ? (
                        <VRMAvatar2 waveKeyRef={waveKeyRef} />
                    ) : (
                        <VRMAvatar
                            url={avatarUrl}
                            waveKeyRef={waveKeyRef}
                            isTypingRef={isTypingRef}
                            isPanelExpanded={isPanelExpanded}
                            emotionRef={emotionRef}
                            isSpeakingRef={isSpeakingRef}
                        />
                    )}

                    <OrbitControls
                        enablePan={false}
                        enableZoom={true}
                        enableRotate={true}
                        maxPolarAngle={Math.PI / 2.1}
                        minPolarAngle={Math.PI / 6}
                        minDistance={1.5}
                        maxDistance={8}
                        target={[0, 0.3, 0]}
                        enableDamping
                        dampingFactor={0.05}
                        rotateSpeed={0.5}
                        zoomSpeed={0.8}
                    />
                </Suspense>
            </Canvas>
        </div>
    );
}
