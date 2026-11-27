"use client";

import { useRef, useState, useEffect, RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { VRM } from "@pixiv/three-vrm";
import { loadVRM } from "@/lib/LoadVRM";

function qFromEuler(x = 0, y = 0, z = 0, order: THREE.EulerOrder = "XYZ") {
    const e = new THREE.Euler(x, y, z, order);
    const q = new THREE.Quaternion();
    q.setFromEuler(e);
    return q;
}

function slerpTo(node: THREE.Object3D, targetQ: THREE.Quaternion, lambda: number, delta: number) {
    // lambda controls speed; higher = faster
    node.quaternion.slerp(targetQ, 1 - Math.exp(-lambda * delta));
}

// get world quaternion of a bone
function getWorldQuat(obj: THREE.Object3D) {
    const q = new THREE.Quaternion();
    obj.getWorldQuaternion(q);
    return q;
}

/** Remove twist of q around the given world-space axis (swing–twist decomposition) */
function removeTwist(q: THREE.Quaternion, axisWorld: THREE.Vector3) {
    const n = axisWorld.clone().normalize();
    // project q's (x,y,z) onto n
    const dot = q.x * n.x + q.y * n.y + q.z * n.z;
    const twist = new THREE.Quaternion(n.x * dot, n.y * dot, n.z * dot, q.w).normalize();
    const twistInv = twist.clone().invert();
    return q.clone().multiply(twistInv).normalize(); // swing (no twist)
}

export function VRMAvatar2({ waveKeyRef }: { waveKeyRef: RefObject<number> }) {
    const group = useRef<THREE.Group>(null!);
    const [vrm, setVrm] = useState<VRM | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // blink state
    const tBlinkSince = useRef(0);
    const tBlink = useRef(0);
    const blinkGap = useRef(2 + Math.random() * 3);
    const isBlinking = useRef(false);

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

        // Try getNormalizedBoneNode - this returns bones that might respond better
        const RUA = h.getNormalizedBoneNode("rightUpperArm");
        const RLA = h.getNormalizedBoneNode("rightLowerArm");
        const RH = h.getNormalizedBoneNode("rightHand");
        const LUA = h.getNormalizedBoneNode("leftUpperArm");
        const LLA = h.getNormalizedBoneNode("leftLowerArm");
        const LH = h.getNormalizedBoneNode("leftHand");

        // save to refs for animation use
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

        console.log("Male avatar bones found:", {
            RUA: !!RUA,
            RLA: !!RLA,
            RH: !!RH,
            LUA: !!LUA,
            LLA: !!LLA,
            LH: !!LH
        });

        // Set Euler order for consistency
        [RUA, RLA, RH, LUA, LLA, LH].forEach(b => {
            if (b) (b as any).rotation.order = "XYZ";
        });

        // Flip the signs - the male VRM needs opposite rotation
        const down = 1.15;

        if (RUA) {
            RUA.rotation.x = 0.0;     // No forward tilt
            RUA.rotation.z = down;    // RIGHT arm down = POSITIVE Z (flipped)
            RUA.rotation.y = 0.15;    // slight inward = POSITIVE Y (flipped)
            console.log("Male RUA rotation applied:", RUA.rotation.x, RUA.rotation.y, RUA.rotation.z);
        }

        if (LUA) {
            LUA.rotation.x = 0.0;     // No forward tilt
            LUA.rotation.z = -down;   // LEFT arm down = NEGATIVE Z (flipped)
            LUA.rotation.y = -0.15;   // slight inward = NEGATIVE Y (flipped)
            console.log("Male LUA rotation applied:", LUA.rotation.x, LUA.rotation.y, LUA.rotation.z);
        }

        // bend elbows - tiny bend on X so the elbow isn't rolled
        if (RLA) {
            RLA.rotation.set(-0.15, 0, 0); // small bend on X only
        }
        if (LLA) {
            LLA.rotation.set(-0.15, 0, 0);
        }

        // hands neutral
        if (RH) RH.rotation.set(0, 0, 0);      // no roll at rest
        if (LH) LH.rotation.set(0, 0, 0);

        // Save BOTH sides so we can slerp back later
        bones.current.init = {
            LUA: LUA?.quaternion.clone(),
            LLA: LLA?.quaternion.clone(),
            LH: LH?.quaternion.clone(),
            RUA: RUA?.quaternion.clone(),
            RLA: RLA?.quaternion.clone(),
            RH: RH?.quaternion.clone(),
        };

        console.log("Male avatar neutral pose applied. Init quaternions saved.");
        console.log("LUA quaternion:", bones.current.init.LUA);
        console.log("LLA quaternion:", bones.current.init.LLA);

        // CRITICAL: Update the VRM to apply bone rotations
        v.update(0);
    }

    useEffect(() => {
        let active = true;
        setIsLoading(true);

        loadVRM("/avatarmale.vrm")
            .then((v) => {
                if (!active) return;

                // Position and scale FIRST
                v.scene.position.set(0, -1.0, 0);

                // Update world matrices
                v.scene.updateMatrixWorld(true);

                const box = new THREE.Box3().setFromObject(v.scene);
                const size = box.getSize(new THREE.Vector3());

                // Scale male avatar to be taller (2.0 vs 1.8 for female)
                const modelHeight = size.y;
                const targetSize = 2.0; // Taller than female avatar

                if (modelHeight > 0) {
                    const scale = targetSize / modelHeight;
                    v.scene.scale.setScalar(scale);

                    const center = box.getCenter(new THREE.Vector3());
                    v.scene.position.x = -center.x * scale;
                    v.scene.position.z = -center.z * scale;
                }

                // Add to scene
                group.current.add(v.scene);

                // AUTO-FACE CAMERA - rotate to face forward
                v.scene.updateMatrixWorld(true);
                const headDir = new THREE.Vector3();

                // APPLY NEUTRAL POSE AFTER everything is set up
                applyNeutralPose(v);

                const head = v.humanoid?.getBoneNode("head");
                head?.getWorldDirection(headDir);
                // If facing away from camera (z < 0), rotate 180
                if (headDir.z < 0) {
                    v.scene.rotateY(Math.PI);
                    // Re-apply neutral pose after rotation
                    applyNeutralPose(v);
                }

                setVrm(v);
                setIsLoading(false);
                console.log("Male avatar loaded successfully");
            })
            .catch((error) => {
                console.warn("Failed to load male VRM:", error);
                setIsLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    useFrame((_, delta) => {
        // Poll for waveKey changes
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

            // ===== idle head + breathing
            if (head) {
                head.rotation.y = Math.sin(time.current * 0.6) * 0.12;
                head.rotation.x = Math.sin(time.current * 0.9) * 0.06;
            }
            if (spine) {
                spine.position.y = 0.003 * Math.sin(time.current * 1.5);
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

            // ===== waving (LEFT arm for male)
            const init = bones.current.init;

            // When idle, slerp back to saved neutral instead
            if (waveState.current === "idle" && init) {
                if (LUA && init.LUA) slerpTo(LUA, init.LUA, 8, delta);
                if (LLA && init.LLA) slerpTo(LLA, init.LLA, 8, delta);
                if (LH && init.LH) slerpTo(LH, init.LH, 8, delta);

                if (RUA && init.RUA) slerpTo(RUA, init.RUA, 8, delta);
                if (RLA && init.RLA) slerpTo(RLA, init.RLA, 8, delta);
                if (RH && init.RH) slerpTo(RH, init.RH, 8, delta);
            }

            if (LUA && LLA && LH && init?.LUA && init?.LLA && init?.LH) {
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

                // --- LEFT arm wave targets (no roll) ---
                const raisedUpper = targetFromInit(
                    init.LUA,
                    0.2,    // X: slight forward
                    0.0,    // Y: neutral
                    1.57    // Z: abduct ~90° to the side (UP)
                );

                // IMPORTANT: bend elbow on X negative, a little outward on Y
                const raisedLower = targetFromInit(
                    init.LLA,
                    -2.2,   // X: big bend
                    0.4,    // Y: a touch outward
                    0.0     // Z: no roll (prevents twist)
                );

                // Palm facing camera baseline (yaw ~ +90°)
                const wristCenterRaw = targetFromInit(
                    init.LH,
                    0.0,               // X
                    Math.PI * 0.5,     // Y: face camera
                    0.0                // Z: no roll baseline
                );

                // compute forearm's local X axis in world space (twist axis)
                const forearmAxisWorld = new THREE.Vector3(1, 0, 0).applyQuaternion(getWorldQuat(LLA));

                // remove twist from baseline
                const wristCenter = removeTwist(wristCenterRaw, forearmAxisWorld);

                const speed = 5;

                switch (waveState.current) {
                    case "raise": {
                        slerpTo(LUA, raisedUpper, speed, delta);
                        slerpTo(LLA, raisedLower, speed, delta);

                        const wristNoTwist = removeTwist(wristCenterRaw, forearmAxisWorld);
                        slerpTo(LH, wristNoTwist, speed, delta);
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
                        const yaw = 0.35 * Math.sin(time.current * 6.0);
                        const tiltZ = 0.12 * Math.sin(time.current * 3.0);

                        const wristRaw = targetFromInit(init.LH, 0, Math.PI * 0.5 + yaw, tiltZ);
                        const wristQ = removeTwist(wristRaw, forearmAxisWorld); // <— kill the roll

                        const elbowQ = targetFromInit(
                            init.LLA,
                            -2.2 + 0.12 * Math.sin(time.current * 4.8), // bend on X
                            0.4,
                            0.0                                          // keep Z=0 to avoid forearm roll
                        );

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

            // Update VRM every frame to apply bone transformations
            vrm.update(delta);
        }
    });

    return <group ref={group} />;
}
