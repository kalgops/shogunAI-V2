import { Canvas } from "@react-three/fiber";
import { ContactShadows, PerspectiveCamera } from "@react-three/drei";
import { Suspense, useEffect, useState } from "react";
import {
  Crystals, Flowers, Grass, Ground, Lanterns, Particles, Rocks, Sky, TallGrass, Trees,
} from "@web/components/Scenery";
import type { Expression, Mood } from "../story/types";
import { Character } from "./Character";

const LIGHTS: Record<Mood, { ambient: string; key: string; fill: string; fog: string; intensity: number }> = {
  night: { ambient: "#8A9ABE", key: "#D8E8FF", fill: "#C8D8F8", fog: "#12151f", intensity: 1 },
  warm: { ambient: "#C9A27A", key: "#FFD9A0", fill: "#FFB45E", fog: "#20150f", intensity: 1.25 },
  cold: { ambient: "#6C86B8", key: "#B8D4FF", fill: "#88AEEF", fog: "#0c1424", intensity: 0.85 },
};

function CameraRig({ narrow }: { narrow: boolean }) {
  // On narrow screens the dialogue panel covers the lower part, so back off and aim lower.
  return <PerspectiveCamera makeDefault position={[0, narrow ? 0.2 : 0.3, narrow ? 3.8 : 3.2]} fov={45} near={0.1} far={100} onUpdate={(c) => c.lookAt(0, narrow ? -0.15 : -0.1, 0)} />;
}

export default function Stage({ expression, mood, onModelState }: {
  expression: Expression;
  mood: Mood;
  onModelState?: (s: "loading" | "vrm" | "placeholder") => void;
}) {
  const l = LIGHTS[mood];
  const [narrow, setNarrow] = useState(() => window.innerWidth < 720);
  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 720);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}>
      <Suspense fallback={null}>
        <color attach="background" args={[l.fog]} />
        <CameraRig narrow={narrow} />
        <ambientLight intensity={0.6 * l.intensity} color={l.ambient} />
        <directionalLight position={[6, 10, 6]} intensity={1.0 * l.intensity} color={l.key} />
        <directionalLight position={[-6, 6, -4]} intensity={0.5 * l.intensity} color={l.fill} />
        <hemisphereLight args={["#7088A8", "#4A5870", 0.7 * l.intensity]} />
        <pointLight position={[0, 2, 3]} intensity={1.2 * l.intensity} color={l.fill} distance={10} />
        <fog attach="fog" args={[l.fog, 12, 40]} />
        <Sky theme="dark" />
        <Ground theme="dark" />
        <Trees />
        <Rocks />
        <Flowers />
        <Crystals />
        <Grass />
        <TallGrass />
        <Particles />
        <Lanterns />
        <ContactShadows position={[0, -0.98, 0]} opacity={0.4} scale={15} blur={2} far={5} color="#3A4A3A" />
        <Character expression={expression} onModelState={onModelState} />
      </Suspense>
    </Canvas>
  );
}
