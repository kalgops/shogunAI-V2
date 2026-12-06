import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { VRMUtils, type VRM } from "@pixiv/three-vrm";
import { loadVRM } from "@web/lib/LoadVRM";
import type { Expression } from "../story/types";

const MODEL_URL = `${import.meta.env.BASE_URL}avatar.vrm`;
const EXPRESSIONS: Expression[] = ["happy", "sad", "surprised", "relaxed"];

/** Original placeholder (primitives only, no third-party assets). Replace before any public release. */
function Placeholder({ expression }: { expression: Expression }) {
  const head = useRef<THREE.Mesh>(null!);
  const body = useRef<THREE.Group>(null!);
  const tilt = expression === "sad" ? 0.25 : expression === "surprised" ? -0.15 : 0;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    body.current.position.y = Math.sin(t * 1.4) * 0.01;
    head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, tilt, 0.1);
    head.current.rotation.y = Math.sin(t * 0.6) * 0.1;
  });
  return (
    <group ref={body} position={[0, -1, 0]} name="placeholder">
      <mesh position={[0, 0.55, 0]}><capsuleGeometry args={[0.2, 0.75, 6, 12]} /><meshStandardMaterial color="#c8334a" roughness={0.6} /></mesh>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.24, 0.42, 0.5, 16]} /><meshStandardMaterial color="#2d2a4a" roughness={0.7} /></mesh>
      <mesh ref={head} position={[0, 1.25, 0]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial color="#f3d3bd" roughness={0.55} />
        <mesh position={[0, 0.04, -0.03]}><sphereGeometry args={[0.215, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color="#1c1830" roughness={0.5} /></mesh>
        <mesh position={[-0.07, 0, 0.18]}><sphereGeometry args={[0.025, 10, 10]} /><meshBasicMaterial color="#1c1830" /></mesh>
        <mesh position={[0.07, 0, 0.18]}><sphereGeometry args={[0.025, 10, 10]} /><meshBasicMaterial color="#1c1830" /></mesh>
      </mesh>
    </group>
  );
}

function VrmModel({ expression, onFail, onReady }: { expression: Expression; onFail: () => void; onReady: () => void }) {
  const group = useRef<THREE.Group>(null!);
  const [vrm, setVrm] = useState<VRM | null>(null);
  const spine = useRef<THREE.Object3D | null>(null);
  const blink = useRef({ next: 2.5, t: -1 });
  const weights = useRef<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    loadVRM(MODEL_URL)
      .then((v) => {
        if (!active) return;
        VRMUtils.rotateVRM0(v);
        const h = v.humanoid;
        const set = (bone: "rightUpperArm" | "leftUpperArm" | "rightLowerArm" | "leftLowerArm", z: number) => {
          const n = h.getNormalizedBoneNode(bone);
          if (n) n.rotation.z = z;
        };
        set("rightUpperArm", -1.2); set("leftUpperArm", 1.2);
        set("rightLowerArm", -0.15); set("leftLowerArm", 0.15);
        spine.current = h.getNormalizedBoneNode("spine");
        v.scene.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(v.scene);
        const size = box.getSize(new THREE.Vector3());
        if (size.y > 0) {
          const s = 1.8 / size.y;
          const c = box.getCenter(new THREE.Vector3());
          v.scene.scale.setScalar(s);
          v.scene.position.set(-c.x * s, 0, -c.z * s);
          v.scene.updateMatrixWorld(true);
          const b2 = new THREE.Box3().setFromObject(v.scene);
          v.scene.position.y += -1.0 - b2.min.y;
        }
        group.current.add(v.scene);
        setVrm(v);
        onReady();
      })
      .catch(() => active && onFail());
    return () => { active = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state, delta) => {
    if (!vrm) return;
    const t = state.clock.elapsedTime;
    const em = vrm.expressionManager;
    if (em) {
      for (const e of EXPRESSIONS) {
        const target = e === expression ? 0.7 : 0;
        const w = weights.current[e] ?? 0;
        weights.current[e] = w + (target - w) * Math.min(1, delta * 6);
        em.setValue(e, weights.current[e]);
      }
      const b = blink.current;
      if (b.t < 0 && t > b.next) b.t = 0;
      if (b.t >= 0) {
        b.t += delta;
        em.setValue("blink", Math.sin(Math.min(b.t / 0.18, 1) * Math.PI));
        if (b.t > 0.18) { b.t = -1; b.next = t + 2.5 + ((t * 7) % 2.5); em.setValue("blink", 0); }
      }
    }
    if (spine.current) spine.current.rotation.x = Math.sin(t * 1.3) * 0.012;
    vrm.update(delta);
  });

  return <group ref={group} />;
}

export function Character({ expression, onModelState }: {
  expression: Expression;
  onModelState?: (s: "loading" | "vrm" | "placeholder") => void;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { onModelState?.("loading"); }, [onModelState]);
  if (failed) return <Placeholder expression={expression} />;
  return (
    <VrmModel
      expression={expression}
      onReady={() => onModelState?.("vrm")}
      onFail={() => { setFailed(true); onModelState?.("placeholder"); }}
    />
  );
}
