"use client";

import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

// Simple seeded random function for consistent positioning
function seededRandom(seed: number): number {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
}

// Generate stable random values
function getStableRandom(index: number, offset: number = 0): number {
    return seededRandom(index * 1234.567 + offset * 9876.543);
}

// Sophisticated nighttime fantasy scenery with depth, atmosphere, and realism
export function Ground({ theme = 'dark' }: { theme?: 'light' | 'dark' }) {
    // Use theme for conditional styling if needed
    const groundColor = theme === 'light' ? "#8B9F8E" : "#2F4F3F";

    return (
        <>
            {/* Simplified terrain for better performance - no subdivisions */}
            <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.01, 0]}>
                <planeGeometry args={[100, 100]} />
                <meshStandardMaterial
                    color={groundColor}
                    roughness={0.85}
                    metalness={0.02}
                />
            </mesh>

            {/* Optimized grass field coverage - fewer patches */}
            {[...Array(50)].map((_, i) => {
                const angle = (i / 50) * Math.PI * 2 + getStableRandom(i, 1) * 0.8;
                const radius = 0.8 + getStableRandom(i, 2) * 10;
                const colors = ['#2a3d28', '#2f4230', '#253820', '#2e4028'];
                const size = 0.7 + getStableRandom(i, 3) * 1.0;
                return (
                    <mesh
                        key={i}
                        receiveShadow
                        rotation={[-Math.PI / 2, 0, getStableRandom(i, 4) * Math.PI]}
                        position={[Math.cos(angle) * radius, -0.97, Math.sin(angle) * radius]}
                    >
                        <circleGeometry args={[size, 12]} />
                        <meshStandardMaterial
                            color={colors[Math.floor(getStableRandom(i, 5) * colors.length)]}
                            roughness={0.95}
                        />
                    </mesh>
                );
            })}
            {/* Dirt/path patches - reduced count */}
            {[...Array(15)].map((_, i) => {
                const x = (getStableRandom(i, 10) - 0.5) * 16;
                const z = -1 - getStableRandom(i, 11) * 14;
                return (
                    <mesh
                        key={`dirt-${i}`}
                        receiveShadow
                        rotation={[-Math.PI / 2, 0, getStableRandom(i, 12) * Math.PI]}
                        position={[x, -0.96, z]}
                    >
                        <circleGeometry args={[0.5 + getStableRandom(i, 13) * 0.5, 12]} />
                        <meshStandardMaterial
                            color="#5A4A38"
                            roughness={0.98}
                        />
                    </mesh>
                );
            })}
        </>
    );
}

export function Sky({ theme }: { theme?: 'light' | 'dark' }) {
    return (
        <>
            {/* Theme-responsive sky dome */}
            <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[50, 32, 32]} />
                <meshBasicMaterial
                    color={theme === 'dark' ? "#1a1d30" : "#87CEEB"}
                    side={THREE.BackSide}
                />
            </mesh>

            {/* Stars only visible in dark mode */}
            {theme === 'dark' && (
                <>
                    {/* Twinkling stars with slight color variation */}
                    {[...Array(200)].map((_, i) => {
                        const theta = getStableRandom(i, 1) * Math.PI * 2;
                        const phi = getStableRandom(i, 2) * Math.PI;
                        const radius = 45;
                        const starColors = ['#ffffff', '#e8f0ff', '#fff8e8'];
                        return (
                            <mesh
                                key={i}
                                position={[
                                    radius * Math.sin(phi) * Math.cos(theta),
                                    radius * Math.cos(phi),
                                    radius * Math.sin(phi) * Math.sin(theta)
                                ]}
                            >
                                <sphereGeometry args={[0.05 + getStableRandom(i, 3) * 0.05, 8, 8]} />
                                <meshBasicMaterial
                                    color={starColors[Math.floor(getStableRandom(i, 4) * starColors.length)]}
                                    transparent
                                    opacity={0.5 + getStableRandom(i, 5) * 0.5}
                                />
                            </mesh>
                        );
                    })}
                </>
            )}

            {/* Clouds only visible in light mode */}
            {theme === 'light' && (
                <>
                    {/* Realistic white clouds for daylight sky */}
                    {[...Array(24)].map((_, i) => {
                        const angle = (i / 24) * Math.PI * 2 + getStableRandom(i, 10) * 0.5;
                        const radius = 20 + getStableRandom(i, 11) * 15;
                        const height = 8 + getStableRandom(i, 12) * 12;
                        const cloudScale = (1.5 + getStableRandom(i, 13) * 2) * 0.25; // Reduced by 75%

                        return (
                            <group key={`cloud-group-${i}`}>
                                {/* Main cloud body */}
                                <mesh
                                    position={[
                                        Math.cos(angle) * radius,
                                        height,
                                        Math.sin(angle) * radius
                                    ]}
                                    scale={[cloudScale * 2, cloudScale * 0.8, cloudScale * 1.5]}
                                >
                                    <sphereGeometry args={[3, 8, 6]} />
                                    <meshBasicMaterial
                                        color="#ffffff"
                                        transparent
                                        opacity={0.9}
                                    />
                                </mesh>

                                {/* Additional cloud puffs for realistic look */}
                                {[...Array(3)].map((_, j) => {
                                    const offsetAngle = getStableRandom(i * 10 + j, 20) * Math.PI * 2;
                                    const offsetRadius = getStableRandom(i * 10 + j, 21) * 2;
                                    const puffScale = (0.6 + getStableRandom(i * 10 + j, 22) * 0.8) * 0.25; // Reduced by 75%

                                    return (
                                        <mesh
                                            key={`puff-${j}`}
                                            position={[
                                                Math.cos(angle) * radius + Math.cos(offsetAngle) * offsetRadius,
                                                height + getStableRandom(i * 10 + j, 23) * 2 - 1,
                                                Math.sin(angle) * radius + Math.sin(offsetAngle) * offsetRadius
                                            ]}
                                            scale={[puffScale * cloudScale, puffScale * cloudScale * 0.7, puffScale * cloudScale]}
                                        >
                                            <sphereGeometry args={[2, 6, 5]} />
                                            <meshBasicMaterial
                                                color="#ffffff"
                                                transparent
                                                opacity={0.8}
                                            />
                                        </mesh>
                                    );
                                })}
                            </group>
                        );
                    })}
                </>
            )}

            {/* Soft moon only in dark mode */}
            {theme === 'dark' && (
                <mesh position={[20, 25, -20]}>
                    <sphereGeometry args={[2.5, 32, 32]} />
                    <meshBasicMaterial color="#E8EFF8" />
                    <pointLight color="#C8D8F0" intensity={0.9} distance={50} />
                </mesh>
            )}
        </>
    );
}

export function Trees() {
    const trees = [
        { x: -5.5, z: -3.5, scale: 1.4, type: 'oak' },
        { x: 5, z: -3, scale: 1.2, type: 'pine' },
        { x: -7, z: -6, scale: 1.6, type: 'oak' },
        { x: 6.5, z: -5.5, scale: 1.3, type: 'pine' },
        { x: -2, z: -7, scale: 1.1, type: 'oak' },
        { x: 2.5, z: -6.5, scale: 1.0, type: 'pine' },
        { x: -8, z: -9, scale: 1.5, type: 'oak' },
        { x: 7, z: -8, scale: 1.4, type: 'pine' },
        { x: 0, z: -10, scale: 1.3, type: 'oak' },
        // More distant trees for depth
        { x: -10, z: -12, scale: 1.7, type: 'pine' },
        { x: 9, z: -11, scale: 1.5, type: 'oak' },
        { x: -12, z: -15, scale: 1.9, type: 'pine' },
        { x: 11, z: -14, scale: 1.6, type: 'oak' },
    ];

    return (
        <>
            {trees.map((tree, i) => {
                if (tree.type === 'oak') {
                    return (
                        <group key={i} position={[tree.x, -1, tree.z]} scale={tree.scale}>
                            {/* Strong natural trunk */}
                            <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
                                <cylinderGeometry args={[0.20, 0.28, 2.0, 8]} />
                                <meshStandardMaterial
                                    color="#3A2818"
                                    roughness={1.0}
                                    flatShading
                                />
                            </mesh>
                            {/* Natural branch structure */}
                            {[...Array(6)].map((_, j) => {
                                const angle = (j / 6) * Math.PI * 2 + Math.random() * 0.4;
                                const height = 1.4 + j * 0.08;
                                const length = 0.8 + Math.random() * 0.3;

                                return (
                                    <mesh
                                        key={`branch-${j}`}
                                        position={[
                                            Math.cos(angle) * 0.2,
                                            height,
                                            Math.sin(angle) * 0.2
                                        ]}
                                        rotation={[0, angle, Math.PI / 3.5]}
                                        castShadow
                                    >
                                        <cylinderGeometry args={[0.04, 0.08, length, 6]} />
                                        <meshStandardMaterial color="#4A3525" roughness={1.0} flatShading />
                                    </mesh>
                                );
                            })}
                            {/* Full, rounded canopy */}
                            {[...Array(45)].map((_, j) => {
                                const theta = Math.random() * Math.PI * 2;
                                const phi = (Math.random() * 0.55 + 0.25) * Math.PI;
                                const radius = 0.6 + Math.random() * 0.75;
                                const size = 0.16 + Math.random() * 0.16;
                                const baseHeight = 1.85;

                                return (
                                    <mesh
                                        key={`leaf-${j}`}
                                        position={[
                                            Math.sin(phi) * Math.cos(theta) * radius,
                                            baseHeight + Math.cos(phi) * radius * 0.65,
                                            Math.sin(phi) * Math.sin(theta) * radius
                                        ]}
                                        rotation={[Math.random() * 0.5, Math.random() * Math.PI * 2, Math.random() * 0.5]}
                                        castShadow
                                        receiveShadow
                                    >
                                        <dodecahedronGeometry args={[size, 0]} />
                                        <meshStandardMaterial
                                            color={
                                                j < 15 ? "#2A3A20" :
                                                    j < 30 ? "#324225" :
                                                        "#3A4A2C"
                                            }
                                            roughness={0.98}
                                            flatShading
                                        />
                                    </mesh>
                                );
                            })}
                        </group>
                    );
                } else {
                    // Improved pine/conifer tree
                    return (
                        <group key={i} position={[tree.x, -1, tree.z]} scale={tree.scale}>
                            {/* Strong trunk */}
                            <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
                                <cylinderGeometry args={[0.12, 0.18, 2.8, 8]} />
                                <meshStandardMaterial color="#2A1808" roughness={1.0} flatShading />
                            </mesh>
                            {/* Conifer layers - fuller and more natural */}
                            {[...Array(11)].map((_, j) => {
                                const yPos = 0.4 + j * 0.26;
                                const baseRadius = 1.0 - j * 0.08;
                                const height = 0.55;

                                return (
                                    <group key={`layer-${j}`} position={[0, yPos, 0]}>
                                        {/* Main cone layer */}
                                        <mesh castShadow receiveShadow rotation={[0, (j * 0.3) % (Math.PI * 2), 0]}>
                                            <coneGeometry args={[baseRadius, height, 8]} />
                                            <meshStandardMaterial
                                                color={j % 2 === 0 ? "#1A2814" : "#223218"}
                                                roughness={1.0}
                                                flatShading
                                            />
                                        </mesh>
                                        {/* Needle detail clusters - fewer for performance */}
                                        {j < 9 && j % 2 === 0 && [...Array(5)].map((_, k) => {
                                            const angle = (k / 5) * Math.PI * 2 + (j * 0.5);
                                            const dist = baseRadius * 0.7;
                                            return (
                                                <mesh
                                                    key={`needle-${k}`}
                                                    position={[
                                                        Math.cos(angle) * dist,
                                                        0,
                                                        Math.sin(angle) * dist
                                                    ]}
                                                    rotation={[0, angle, Math.PI / 3.2]}
                                                    castShadow
                                                >
                                                    <coneGeometry args={[0.1, 0.28, 6]} />
                                                    <meshStandardMaterial
                                                        color="#2A3A1E"
                                                        roughness={1.0}
                                                        flatShading
                                                    />
                                                </mesh>
                                            );
                                        })}
                                    </group>
                                );
                            })}
                        </group>
                    );
                }
            })}
        </>
    );
}

export function Rocks() {
    const rocks = [...Array(20)].map(() => ({
        x: (Math.random() - 0.5) * 12,
        z: -1 - Math.random() * 9,
        scale: 0.3 + Math.random() * 0.7,
        rotation: Math.random() * Math.PI,
    }));

    return (
        <>
            {rocks.map((rock, i) => (
                <mesh
                    key={i}
                    position={[rock.x, -0.85 - rock.scale * 0.2, rock.z]}
                    rotation={[
                        (Math.random() - 0.5) * 0.3,
                        rock.rotation,
                        (Math.random() - 0.5) * 0.3
                    ]}
                    scale={rock.scale}
                    castShadow
                    receiveShadow
                >
                    <dodecahedronGeometry args={[0.4, 0]} />
                    <meshStandardMaterial
                        color={i % 3 === 0 ? "#6A6560" : i % 3 === 1 ? "#5A5550" : "#7A7570"}
                        roughness={0.9}
                        flatShading
                    />
                </mesh>
            ))}
        </>
    );
}

export function Flowers() {
    const flowers = [...Array(40)].map(() => ({
        x: (Math.random() - 0.5) * 16,
        z: -0.5 - Math.random() * 12,
        color: ['#7A6A84', '#8A7A94', '#6A5A70', '#9A8AA0', '#8A7A8A'][Math.floor(Math.random() * 5)],
        rotation: Math.random() * Math.PI,
        size: 0.04 + Math.random() * 0.03,
        height: 0.12 + Math.random() * 0.08,
    }));

    return (
        <>
            {flowers.map((flower, i) => (
                <group
                    key={i}
                    position={[flower.x, -0.93, flower.z]}
                    rotation={[0, flower.rotation, 0]}
                >
                    {/* Delicate stem */}
                    <mesh position={[0, flower.height / 2, 0]}>
                        <cylinderGeometry args={[0.008, 0.012, flower.height, 6]} />
                        <meshStandardMaterial color="#3A4530" roughness={0.9} />
                    </mesh>
                    {/* Flower center */}
                    <mesh position={[0, flower.height, 0]}>
                        <sphereGeometry args={[flower.size * 0.6, 8, 8]} />
                        <meshStandardMaterial
                            color={flower.color}
                            roughness={0.6}
                            emissive={flower.color}
                            emissiveIntensity={0.1}
                        />
                    </mesh>
                    {/* Realistic petals */}
                    {[...Array(6)].map((_, j) => {
                        const angle = (j / 6) * Math.PI * 2;
                        return (
                            <mesh
                                key={j}
                                position={[
                                    Math.cos(angle) * flower.size * 1.2,
                                    flower.height,
                                    Math.sin(angle) * flower.size * 1.2
                                ]}
                                rotation={[0, angle, Math.PI / 8]}
                            >
                                <sphereGeometry args={[flower.size * 0.5, 8, 8]} />
                                <meshStandardMaterial
                                    color={flower.color}
                                    transparent
                                    opacity={0.85}
                                    roughness={0.7}
                                />
                            </mesh>
                        );
                    })}
                </group>
            ))}
        </>
    );
}

export function Crystals() {
    const crystals = [
        { x: -3.5, z: -2.5, color: "#6ABAFF", height: 0.7, glow: 0.8 },
        { x: 3.2, z: -3, color: "#BA6AFF", height: 0.6, glow: 0.7 },
        { x: -2, z: -4.5, color: "#7AAAFF", height: 0.65, glow: 0.75 },
        { x: 4.5, z: -4, color: "#FFBA6A", height: 0.55, glow: 0.65 },
        { x: 1, z: -3.2, color: "#6AFFBA", height: 0.5, glow: 0.6 },
    ];

    return (
        <>
            {crystals.map((crystal, i) => (
                <group key={i} position={[crystal.x, -1, crystal.z]}>
                    {/* Crystal cluster */}
                    {[...Array(3)].map((_, j) => {
                        const offset = j * 0.15;
                        const angle = (j / 3) * Math.PI * 2;
                        return (
                            <mesh
                                key={j}
                                castShadow
                                rotation={[0, angle, Math.PI / 12]}
                                position={[
                                    Math.cos(angle) * offset,
                                    0,
                                    Math.sin(angle) * offset
                                ]}
                            >
                                <coneGeometry args={[0.12, crystal.height - j * 0.1, 6]} />
                                <meshStandardMaterial
                                    color={crystal.color}
                                    emissive={crystal.color}
                                    emissiveIntensity={crystal.glow}
                                    metalness={0.7}
                                    roughness={0.2}
                                    transparent
                                    opacity={0.9}
                                />
                            </mesh>
                        );
                    })}
                    {/* Enhanced glow for night */}
                    <pointLight
                        color={crystal.color}
                        intensity={1.2}
                        distance={4}
                        position={[0, crystal.height / 2, 0]}
                    />
                    {/* Ground circle with more glow */}
                    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.4, 16]} />
                        <meshBasicMaterial
                            color={crystal.color}
                            transparent
                            opacity={0.3}
                        />
                    </mesh>
                </group>
            ))}
        </>
    );
}

export function Particles() {
    return <FloatingParticles />;
}

function FloatingParticles() {
    const particlesRef = useRef<THREE.Points>(null);

    // Optimized dreamy particle count
    const particleCount = 100;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount); // For floating motion

    for (let i = 0; i < particleCount; i++) {
        // Position - spread across scene
        positions[i * 3] = (Math.random() - 0.5) * 22;
        positions[i * 3 + 1] = Math.random() * 5 + 0.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 22;

        // Dreamy soft colors - subtle purples, blues, whites
        const colorChoice = Math.random();
        if (colorChoice < 0.3) {
            // Soft white/cream
            colors[i * 3] = 0.95 + Math.random() * 0.05;
            colors[i * 3 + 1] = 0.92 + Math.random() * 0.05;
            colors[i * 3 + 2] = 0.85 + Math.random() * 0.1;
        } else if (colorChoice < 0.6) {
            // Very soft blue
            colors[i * 3] = 0.6 + Math.random() * 0.15;
            colors[i * 3 + 1] = 0.7 + Math.random() * 0.15;
            colors[i * 3 + 2] = 0.9 + Math.random() * 0.1;
        } else {
            // Subtle purple/lavender
            colors[i * 3] = 0.75 + Math.random() * 0.15;
            colors[i * 3 + 1] = 0.65 + Math.random() * 0.1;
            colors[i * 3 + 2] = 0.85 + Math.random() * 0.15;
        }

        sizes[i] = 0.02 + Math.random() * 0.03;

        // Very slow gentle drift with floating behavior
        velocities[i * 3] = (Math.random() - 0.5) * 0.008;
        velocities[i * 3 + 1] = 0.003 + Math.random() * 0.008;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.008;

        phases[i] = Math.random() * Math.PI * 2;
    }

    useFrame(({ clock }) => {
        if (particlesRef.current) {
            const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
            const time = clock.getElapsedTime();

            for (let i = 0; i < particleCount; i++) {
                // Gentle floating motion - like fireflies or magic dust
                const floatX = Math.sin(time * 0.3 + phases[i]) * 0.015;
                const floatY = Math.sin(time * 0.5 + phases[i] * 1.3) * 0.02;
                const floatZ = Math.cos(time * 0.4 + phases[i] * 0.7) * 0.015;

                // Update position with floating motion
                positions[i * 3] += velocities[i * 3] + floatX;
                positions[i * 3 + 1] += velocities[i * 3 + 1] + floatY;
                positions[i * 3 + 2] += velocities[i * 3 + 2] + floatZ;

                // Wrap around smoothly
                if (positions[i * 3 + 1] > 6) positions[i * 3 + 1] = 0.5;
                if (positions[i * 3] > 11) positions[i * 3] = -11;
                if (positions[i * 3] < -11) positions[i * 3] = 11;
                if (positions[i * 3 + 2] > 11) positions[i * 3 + 2] = -11;
                if (positions[i * 3 + 2] < -11) positions[i * 3 + 2] = 11;
            }

            particlesRef.current.geometry.attributes.position.needsUpdate = true;
        }
    });

    return (
        <points ref={particlesRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={particleCount}
                    array={positions}
                    itemSize={3}
                    args={[positions, 3]}
                />
                <bufferAttribute
                    attach="attributes-color"
                    count={particleCount}
                    array={colors}
                    itemSize={3}
                    args={[colors, 3]}
                />
                <bufferAttribute
                    attach="attributes-size"
                    count={particleCount}
                    array={sizes}
                    itemSize={1}
                    args={[sizes, 1]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.12}
                vertexColors
                transparent
                opacity={0.7}
                sizeAttenuation
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                map={createCircleTexture()}
            />
        </points>
    );
}

// Create a circular texture so particles are round, not square
function createCircleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;

    // Create soft circular gradient
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);

    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    return texture;
} export function Lanterns() {
    const lanterns = [
        { x: -4, z: -2, height: 1.5, color: "#FFB86C" },
        { x: 4, z: -3, height: 1.6, color: "#FF9A6C" },
        { x: -3, z: -6, height: 1.4, color: "#FFC86C" },
        { x: 3, z: -5.5, height: 1.55, color: "#FFA86C" },
    ];

    return (
        <>
            {lanterns.map((lantern, i) => (
                <group key={i} position={[lantern.x, -1, lantern.z]}>
                    {/* Pole */}
                    <mesh position={[0, lantern.height / 2, 0]}>
                        <cylinderGeometry args={[0.03, 0.04, lantern.height, 8]} />
                        <meshStandardMaterial color="#2A2520" metalness={0.6} roughness={0.4} />
                    </mesh>
                    {/* Lantern cage */}
                    <mesh position={[0, lantern.height, 0]} castShadow>
                        <cylinderGeometry args={[0.15, 0.12, 0.3, 6]} />
                        <meshStandardMaterial
                            color="#3A3A3A"
                            metalness={0.8}
                            roughness={0.3}
                            transparent
                            opacity={0.7}
                        />
                    </mesh>
                    {/* Light source - enhanced glow */}
                    <mesh position={[0, lantern.height, 0]}>
                        <sphereGeometry args={[0.1, 16, 16]} />
                        <meshStandardMaterial
                            color={lantern.color}
                            emissive={lantern.color}
                            emissiveIntensity={1.5}
                        />
                    </mesh>
                    <pointLight
                        color={lantern.color}
                        intensity={1.5}
                        distance={6}
                        position={[0, lantern.height, 0]}
                        castShadow
                    />
                    {/* Ground glow */}
                    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.8, 16]} />
                        <meshBasicMaterial
                            color={lantern.color}
                            transparent
                            opacity={0.2}
                        />
                    </mesh>
                </group>
            ))}
        </>
    );
}

// Optimized grass field - balanced for performance
export function Grass() {
    const grassBlades = [...Array(120)].map(() => ({
        x: (Math.random() - 0.5) * 18,
        z: -0.5 - Math.random() * 14,
        rotation: Math.random() * Math.PI * 2,
        height: 0.08 + Math.random() * 0.12,
        tilt: Math.PI / 16 + Math.random() * (Math.PI / 20),
    }));

    return (
        <>
            {grassBlades.map((blade, i) => (
                <mesh
                    key={i}
                    position={[blade.x, -0.96, blade.z]}
                    rotation={[0, blade.rotation, blade.tilt]}
                >
                    <planeGeometry args={[0.015, blade.height]} />
                    <meshStandardMaterial
                        color={i % 4 === 0 ? "#3A4A2E" : i % 4 === 1 ? "#405030" : i % 4 === 2 ? "#4A5A38" : "#354528"}
                        side={THREE.DoubleSide}
                        transparent
                        opacity={0.9}
                        roughness={1.0}
                    />
                </mesh>
            ))}
        </>
    );
}

// Optimized tall grass - fewer clusters
export function TallGrass() {
    const clusters = [...Array(40)].map(() => ({
        x: (Math.random() - 0.5) * 18,
        z: -0.5 - Math.random() * 14,
        rotation: Math.random() * Math.PI * 2,
        height: 0.35 + Math.random() * 0.35,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: 0.6 + Math.random() * 0.4,
        swayAmount: 0.1 + Math.random() * 0.12,
    }));

    return (
        <>
            {clusters.map((cluster, i) => (
                <TaperedGrassCluster key={i} {...cluster} />
            ))}
        </>
    );
}

function TaperedGrassCluster({ x, z, rotation, height, swayOffset, swaySpeed, swayAmount }: {
    x: number;
    z: number;
    rotation: number;
    height: number;
    swayOffset: number;
    swaySpeed: number;
    swayAmount: number;
}) {
    const groupRef = useRef<THREE.Group>(null);

    useFrame(({ clock }) => {
        if (groupRef.current) {
            const time = clock.getElapsedTime();
            // Natural gentle swaying
            const sway = Math.sin(time * swaySpeed + swayOffset) * swayAmount;
            const secondarySway = Math.sin(time * swaySpeed * 1.4 + swayOffset + 1.5) * swayAmount * 0.4;
            const tertiarySway = Math.cos(time * swaySpeed * 0.7 + swayOffset) * swayAmount * 0.25;

            groupRef.current.rotation.z = sway;
            groupRef.current.rotation.x = secondarySway + tertiarySway;
        }
    });

    const bladesInCluster = 3 + Math.floor(Math.random() * 3);
    const colors = ['#4A5A3E', '#556A46', '#5A6A4E', '#4F5F40'];

    return (
        <group ref={groupRef} position={[x, -0.92, z]} rotation={[0, rotation, 0]}>
            {[...Array(bladesInCluster)].map((_, i) => {
                const angleOffset = (i / bladesInCluster) * Math.PI * 2 + Math.random() * 0.4;
                const spreadRadius = 0.04 + Math.random() * 0.06;
                const bladeHeight = height * (0.85 + Math.random() * 0.3);

                return (
                    <TaperedGrassBlade
                        key={i}
                        position={[
                            Math.cos(angleOffset) * spreadRadius,
                            0,
                            Math.sin(angleOffset) * spreadRadius
                        ]}
                        rotation={[0, angleOffset, Math.PI / 40 + Math.random() * 0.05]}
                        height={bladeHeight}
                        color={colors[Math.floor(Math.random() * colors.length)]}
                    />
                );
            })}
        </group>
    );
}

// Individual grass blade with proper taper to sharp point
function TaperedGrassBlade({ position, rotation, height, color }: {
    position: [number, number, number];
    rotation: [number, number, number];
    height: number;
    color: string;
}) {
    // Create tapered geometry - wider at base, sharp point at tip
    const shape = new THREE.Shape();
    const baseWidth = 0.025;

    // Draw blade shape - tapers to point
    shape.moveTo(-baseWidth / 2, 0);
    shape.lineTo(-baseWidth / 3, height * 0.5);
    shape.lineTo(-baseWidth / 6, height * 0.8);
    shape.lineTo(0, height); // Sharp point at top
    shape.lineTo(baseWidth / 6, height * 0.8);
    shape.lineTo(baseWidth / 3, height * 0.5);
    shape.lineTo(baseWidth / 2, 0);
    shape.lineTo(-baseWidth / 2, 0);

    return (
        <mesh
            position={position}
            rotation={rotation}
            castShadow
            receiveShadow
        >
            <shapeGeometry args={[shape]} />
            <meshStandardMaterial
                color={color}
                side={THREE.DoubleSide}
                transparent
                opacity={0.92}
                roughness={1.0}
            />
        </mesh>
    );
}

