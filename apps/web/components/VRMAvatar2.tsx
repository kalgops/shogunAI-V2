"use client";

import { useRef, useState, useEffect, RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { VRM } from "@pixiv/three-vrm";
import { loadVRM } from "@/lib/LoadVRM";

function slerpTo(node: THREE.Object3D, targetQ: THREE.Quaternion, lambda: number, delta: number) {
    node.quaternion.slerp(targetQ, 1 - Math.exp(-lambda * delta));
}

export function VRMAvatar2({ waveKeyRef }: { waveKeyRef: RefObject<number> }) {
    const group = useRef<THREE.Group>(null!);
    const [vrm, setVrm] = useState<VRM | null>(null);
    const [loadFailed, setLoadFailed] = useState(false);

    // blink state
    const tBlinkSince = useRef(0);
    const tBlink = useRef(0);
    const blinkGap = useRef(0); // Initialize to 0, set in useEffect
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
    const lastWaveKey = useRef(waveKeyRef.current ?? 0);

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
            RUA?: THREE.Quaternion;
            RLA?: THREE.Quaternion;
            RH?: THREE.Quaternion;
        };
    }>({});

    // helper: set a neutral, non-T pose for male avatar
    function applyNeutralPose(v: VRM) {
        const h = v.humanoid;
        if (!h) {
            console.warn("No humanoid found in male VRM");
            return;
        }

        const RUA = h.getNormalizedBoneNode("rightUpperArm");
        const RLA = h.getNormalizedBoneNode("rightLowerArm");
        const RH = h.getNormalizedBoneNode("rightHand");
        const LUA = h.getNormalizedBoneNode("leftUpperArm");
        const LLA = h.getNormalizedBoneNode("leftLowerArm");
        const LH = h.getNormalizedBoneNode("leftHand");

        bones.current = {
            head: h.getNormalizedBoneNode("head") || undefined,
            spine: h.getNormalizedBoneNode("spine") || undefined,
            rightUpperArm: RUA ?? undefined,
            rightLowerArm: RLA ?? undefined,
            rightHand: RH ?? undefined,
            leftUpperArm: LUA ?? undefined,
            leftLowerArm: LLA ?? undefined,
            leftHand: LH ?? undefined,
        };

        [RUA, RLA, RH, LUA, LLA, LH].forEach((b) => {
            if (b && 'rotation' in b) {
                (b.rotation as THREE.Euler).order = "XYZ";
            }
        });

        // arms hanging down naturally
        const down = 1.15;

        if (RUA) {
            RUA.rotation.set(0, 0.15, down); // slight inward, down
        }
        if (LUA) {
            LUA.rotation.set(0, -0.15, -down);
        }

        // elbows: small bend ONLY on X (no Z roll)
        if (RLA) {
            RLA.rotation.set(-0.15, 0, 0);
        }
        if (LLA) {
            LLA.rotation.set(-0.15, 0, 0);
        }

        // hands neutral, no twist
        if (RH) RH.rotation.set(0, 0, 0);
        if (LH) LH.rotation.set(0, 0, 0);

        bones.current.init = {
            LUA: LUA?.quaternion.clone(),
            LLA: LLA?.quaternion.clone(),
            LH: LH?.quaternion.clone(),
            RUA: RUA?.quaternion.clone(),
            RLA: RLA?.quaternion.clone(),
            RH: RH?.quaternion.clone(),
        };

        v.update(0);
    }

    useEffect(() => {
        let active = true;

        loadVRM("/avatarmale.vrm")
            .then((v) => {
                if (!active) return;

                v.scene.position.set(0, -1.0, 0);
                v.scene.updateMatrixWorld(true);

                const box = new THREE.Box3().setFromObject(v.scene);
                const size = box.getSize(new THREE.Vector3());
                const modelHeight = size.y;
                const targetSize = 2.0;

                if (modelHeight > 0) {
                    const scale = targetSize / modelHeight;
                    v.scene.scale.setScalar(scale);

                    const center = box.getCenter(new THREE.Vector3());
                    v.scene.position.x = -center.x * scale;
                    v.scene.position.z = -center.z * scale;
                }

                group.current.add(v.scene);

                v.scene.updateMatrixWorld(true);

                // neutral pose first
                applyNeutralPose(v);

                // auto-face camera
                const headDir = new THREE.Vector3();
                const head = v.humanoid?.getBoneNode("head");
                head?.getWorldDirection(headDir);
                if (headDir.z < 0) {
                    v.scene.rotateY(Math.PI);
                    applyNeutralPose(v);
                }

                setVrm(v);
                console.log("Male avatar loaded successfully");
            })
            .catch((error) => {
                console.warn("Failed to load male VRM:", error);
                if (active) setLoadFailed(true);
            });

        return () => {
            active = false;
        };
    }, []);

    useFrame((_, delta) => {
        const currentWaveKey = waveKeyRef.current ?? 0;
        if (currentWaveKey !== lastWaveKey.current) {
            lastWaveKey.current = currentWaveKey;
            waveState.current = "raise";
            waveT.current = 0;
            waveCycles.current = 0;
        }

        time.current += delta;

        if (vrm) {
            const head = bones.current.head;
            const spine = bones.current.spine;
            const RUA = bones.current.rightUpperArm;
            const RLA = bones.current.rightLowerArm;
            const RH = bones.current.rightHand;
            const LUA = bones.current.leftUpperArm;
            const LLA = bones.current.leftLowerArm;
            const LH = bones.current.leftHand;
            const init = bones.current.init;

            // idle head + breathing
            if (head) {
                head.rotation.y = Math.sin(time.current * 0.6) * 0.12;
                head.rotation.x = Math.sin(time.current * 0.9) * 0.06;
            }
            if (spine) {
                spine.position.y = 0.003 * Math.sin(time.current * 1.5);
            }

            // blinking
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

            // when idle, slerp back to neutral
            if (waveState.current === "idle" && init) {
                if (LUA && init.LUA) slerpTo(LUA, init.LUA, 8, delta);
                if (LLA && init.LLA) slerpTo(LLA, init.LLA, 8, delta);
                if (LH && init.LH) slerpTo(LH, init.LH, 8, delta);

                if (RUA && init.RUA) slerpTo(RUA, init.RUA, 8, delta);
                if (RLA && init.RLA) slerpTo(RLA, init.RLA, 8, delta);
                if (RH && init.RH) slerpTo(RH, init.RH, 8, delta);
            }

            // ===== waving (LEFT arm) =====
            if (LUA && LLA && LH && init?.LUA && init?.LLA && init?.LH) {
                const targetFromInit = (
                    initQ: THREE.Quaternion,
                    ex = 0,
                    ey = 0,
                    ez = 0,
                    order: THREE.EulerOrder = "XYZ"
                ) => {
                    const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(initQ);
                    const ay = new THREE.Vector3(0, 1, 0).applyQuaternion(initQ);
                    const az = new THREE.Vector3(0, 0, 1).applyQuaternion(initQ);
                    const qx = new THREE.Quaternion().setFromAxisAngle(ax, ex);
                    const qy = new THREE.Quaternion().setFromAxisAngle(ay, ey);
                    const qz = new THREE.Quaternion().setFromAxisAngle(az, ez);

                    let rotQ = new THREE.Quaternion();
                    if (order === "XYZ") rotQ = qx.clone().multiply(qy).multiply(qz);
                    else if (order === "XZY") rotQ = qx.clone().multiply(qz).multiply(qy);
                    else if (order === "YXZ") rotQ = qy.clone().multiply(qx).multiply(qz);
                    else if (order === "YZX") rotQ = qy.clone().multiply(qz).multiply(qx);
                    else if (order === "ZXY") rotQ = qz.clone().multiply(qx).multiply(qy);
                    else rotQ = qz.clone().multiply(qy).multiply(qx);

                    return rotQ.multiply(initQ);
                };

                const baseUpper = init.LUA.clone();
                const baseLower = init.LLA.clone();
                const baseHand = init.LH.clone();

                // upper arm to shoulder height
                const raisedUpper = targetFromInit(init.LUA,
                    0.2,   // slight forward
                    0.0,
                    1.4    // out to the side
                );

                // forearm up: big bend on X, no twist
                const raisedLower = targetFromInit(init.LLA,
                    -1.8,  // bend upwards
                    0.0,
                    0.0
                );

                // wrist: completely neutral - no rotation at all
                const wristCenter = targetFromInit(init.LH,
                    0.0,  // no X rotation
                    0.0,  // no Y rotation  
                    0.0   // no Z rotation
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
                        // simple side-to-side wrist motion - only Y rotation (yaw)
                        const yaw = 0.4 * Math.sin(time.current * 6.0);

                        const wristQ = targetFromInit(
                            init.LH,
                            0.0,   // no X rotation (no up/down bend)
                            yaw,   // only Y rotation (side-to-side wave)
                            0.0    // no Z rotation (no roll/twist)
                        );

                        const elbowQ = raisedLower; // keep elbow steady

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

            vrm.update(delta);
        }
    });

    if (loadFailed) {
        return (
            <mesh position={[0, -0.4, 0]}>
                <capsuleGeometry args={[0.3, 1.2, 4, 8]} />
                <meshStandardMaterial color="#4f46e5" roughness={0.4} transparent opacity={0.8} />
            </mesh>
        );
    }

    return <group ref={group} />;
}