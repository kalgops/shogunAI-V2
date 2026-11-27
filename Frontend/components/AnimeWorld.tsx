"use client";

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme } from './ThemeProvider';

export default function AnimeWorld() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);

  // Prevent hydration issues by only rendering on client
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || !containerRef.current) return;

    const container = containerRef.current;

    // Scene setup
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({ 
      antialias: false, // Disable for better performance
      alpha: true,
      powerPreference: "high-performance", // Use dedicated GPU if available
      stencil: false, // Disable stencil buffer if not needed
      depth: true,
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Limit pixel ratio for performance
    container.appendChild(renderer.domElement);

    camera.position.set(0, 0, 30);

    let moon = null;
    // Lighting
    if (theme === 'light') {
      // Sun and bright sky for day mode
      const sunLight = new THREE.DirectionalLight(0xfff7ae, 2.2);
      sunLight.position.set(20, 30, 10);
      sunLight.castShadow = true;
      scene.add(sunLight);
      const ambient = new THREE.AmbientLight(0xffffff, 1.1);
      scene.add(ambient);
      // 3D Sun sphere with phong material for highlights
      const sunGeometry = new THREE.SphereGeometry(3.5, 64, 64);
      const sunMaterial = new THREE.MeshPhongMaterial({
        color: 0xfff7ae,
        emissive: 0xffe066,
        emissiveIntensity: 0.5,
        shininess: 80,
        specular: 0xffffff,
      });
      const sun = new THREE.Mesh(sunGeometry, sunMaterial);
      sun.position.set(15, 18, -10);
      scene.add(sun);
      // Add a subtle glow using a transparent sphere
      const glowGeometry = new THREE.SphereGeometry(4.2, 64, 64);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xfff7ae,
        transparent: true,
        opacity: 0.25,
      });
      const sunGlow = new THREE.Mesh(glowGeometry, glowMaterial);
      sunGlow.position.copy(sun.position);
      scene.add(sunGlow);
    } else {
      // Moon and night sky for dark mode
      const ambientLight = new THREE.AmbientLight(0x4466aa, 0.4);
      scene.add(ambientLight);
      const moonLight = new THREE.DirectionalLight(0xaaccff, 1.5);
      moonLight.position.set(-15, 15, 5);
      moonLight.castShadow = true;
      scene.add(moonLight);
      // Create a smoother, more detailed moon at top left
      const moonGeometry = new THREE.SphereGeometry(4, 128, 128);
      // Add subtle craters and surface noise for realism (deterministic)
      const positions = moonGeometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        const z = positions.getZ(i);
        // Use only deterministic math for SSR/CSR consistency
        const crater = (Math.sin(x * 2.5) * Math.cos(y * 2.5) * Math.sin(z * 2.5)) * 0.12;
        // Add a second deterministic noise layer for more variety
        const crater2 = (Math.sin(x * 7.1 + y * 3.3 + z * 5.7) * Math.cos(x * 2.2 - y * 1.7 + z * 4.1)) * 0.03;
        const noise = crater + crater2;
        const length = Math.sqrt(x * x + y * y + z * z);
        positions.setXYZ(
          i,
          x + (x / length) * noise,
          y + (y / length) * noise,
          z + (z / length) * noise
        );
      }
      moonGeometry.computeVertexNormals();
      const moonMaterial = new THREE.MeshPhongMaterial({
        color: 0xbfc1c2, // more gray
        emissive: 0x222233,
        emissiveIntensity: 0.12,
        shininess: 6,
        specular: 0x888899,
        bumpScale: 0.7,
      });
      moon = new THREE.Mesh(moonGeometry, moonMaterial);
      moon.position.set(-20, 20, -30);
      scene.add(moon);
      // Soft fill light
      const fillLight = new THREE.PointLight(0x8899ff, 0.5, 100);
      fillLight.position.set(10, 5, 10);
      scene.add(fillLight);
    }

    // Create undulating terrain (optimized)
    const terrainGeometry = new THREE.PlaneGeometry(200, 200, 50, 50); // Reduced from 100x100 to 50x50
    const terrainPositions = terrainGeometry.attributes.position;

    for (let i = 0; i < terrainPositions.count; i++) {
      const x = terrainPositions.getX(i);
      const y = terrainPositions.getY(i);
      const height = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 3 +
        Math.sin(x * 0.1) * Math.cos(y * 0.1) * 1.5;
      terrainPositions.setZ(i, height);
    }
    terrainGeometry.computeVertexNormals();

    const terrainMaterial = new THREE.MeshPhongMaterial({
      color: 0x2a4a1f,
      flatShading: false,
    });

    const terrain = new THREE.Mesh(terrainGeometry, terrainMaterial);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = -5;
    scene.add(terrain);

    // Create swaying trees
    const trees: THREE.Group[] = [];
    const createTree = (x: number, z: number, scale: number = 1) => {
      const treeGroup = new THREE.Group();

      // Trunk
      const trunkGeometry = new THREE.CylinderGeometry(0.3 * scale, 0.4 * scale, 4 * scale, 8);
      const trunkMaterial = new THREE.MeshPhongMaterial({ color: 0x4a2511 });
      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
      trunk.position.y = 2 * scale;
      treeGroup.add(trunk);

      // Layered foliage
      const foliageColors = [0x2d5016, 0x3a6b1e, 0x4a7c2e];
      for (let i = 0; i < 3; i++) {
        const foliageGeometry = new THREE.ConeGeometry(
          (1.5 - i * 0.3) * scale,
          2.5 * scale,
          8
        );
        const foliageMaterial = new THREE.MeshPhongMaterial({
          color: foliageColors[i],
          shininess: 10,
        });
        const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
        foliage.position.y = (4 + i * 1.5) * scale;
        treeGroup.add(foliage);
      }

      treeGroup.position.set(x, -5, z);
      return treeGroup;
    };

    // Add trees
    const treePositions = [
      [-8, -5], [8, -6], [-12, -8], [10, -9],
      [-15, -3], [15, -4], [-6, -10], [6, -12],
      [-10, -15], [12, -14], [-18, -6], [18, -7],
      [-5, -18], [7, -17], [-14, -12], [16, -11]
    ];

    treePositions.forEach(([x, z]) => {
      const tree = createTree(x, z, 0.8 + Math.random() * 0.4);
      trees.push(tree);
      scene.add(tree);
    });

    // Create swaying grass blades
    const grassBlades: THREE.Mesh[] = [];
    const createGrassBlade = (x: number, z: number) => {
      const bladeGeometry = new THREE.PlaneGeometry(0.1, 0.8);
      const bladeMaterial = new THREE.MeshPhongMaterial({
        color: 0x4a7c2e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      });
      const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
      blade.position.set(x, -4.6, z);
      blade.rotation.x = -Math.PI / 2 + Math.random() * 0.2;
      return blade;
    };

    // Add grass field (optimized - reduced count)
    const grassCount = 200; // Reduced from 500 to 200
    
    for (let i = 0; i < grassCount; i++) {
      const x = (Math.random() - 0.5) * 40;
      const z = (Math.random() - 0.5) * 40;
      const grassBlade = createGrassBlade(x, z);
      grassBlades.push(grassBlade);
      scene.add(grassBlade);
    }

    // Add colorful flowers
    const flowers: THREE.Group[] = [];
    const createFlower = (x: number, z: number, color: number) => {
      const flowerGroup = new THREE.Group();

      // Stem
      const stemGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4);
      const stemMaterial = new THREE.MeshPhongMaterial({ color: 0x2d5016 });
      const stem = new THREE.Mesh(stemGeometry, stemMaterial);
      stem.position.y = -4.75;
      flowerGroup.add(stem);

      // Petals
      for (let i = 0; i < 5; i++) {
        const petalGeometry = new THREE.CircleGeometry(0.15, 8);
        const petalMaterial = new THREE.MeshPhongMaterial({
          color: color,
          side: THREE.DoubleSide,
          emissive: color,
          emissiveIntensity: 0.3,
        });
        const petal = new THREE.Mesh(petalGeometry, petalMaterial);
        const angle = (i / 5) * Math.PI * 2;
        petal.position.set(
          Math.cos(angle) * 0.15,
          -4.5,
          Math.sin(angle) * 0.15
        );
        petal.rotation.x = -Math.PI / 2;
        flowerGroup.add(petal);
      }

      // Center
      const centerGeometry = new THREE.CircleGeometry(0.08, 8);
      const centerMaterial = new THREE.MeshPhongMaterial({
        color: 0xffff00,
        emissive: 0xffff00,
        emissiveIntensity: 0.5,
      });
      const center = new THREE.Mesh(centerGeometry, centerMaterial);
      center.position.y = -4.49;
      center.rotation.x = -Math.PI / 2;
      flowerGroup.add(center);

      flowerGroup.position.set(x, 0, z);
      return flowerGroup;
    };

    // Add scattered flowers (optimized)
    const flowerColors = [0xff69b4, 0xff1493, 0xffa500, 0xff4500, 0xff6347];
    for (let i = 0; i < 20; i++) { // Reduced from 40 to 20
      const x = (Math.random() - 0.5) * 35;
      const z = (Math.random() - 0.5) * 35;
      const color = flowerColors[Math.floor(Math.random() * flowerColors.length)];
      const flower = createFlower(x, z, color);
      flowers.push(flower);
      scene.add(flower);
    }

    // Add floating fireflies (optimized)
    const fireflies: { light: THREE.PointLight; mesh: THREE.Mesh; offset: number }[] = [];
    for (let i = 0; i < 10; i++) { // Reduced from 20 to 10
      const fireflyLight = new THREE.PointLight(0xffff00, 0.5, 3);
      const startPos = new THREE.Vector3(
        (Math.random() - 0.5) * 30,
        -3 + Math.random() * 3,
        (Math.random() - 0.5) * 30
      );
      fireflyLight.position.copy(startPos);
      scene.add(fireflyLight);

      const glowGeo = new THREE.SphereGeometry(0.1, 8, 8);
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xffff00,
        transparent: true,
        opacity: 0.8,
      });
      const glowMesh = new THREE.Mesh(glowGeo, glowMat);
      glowMesh.position.copy(startPos);
      scene.add(glowMesh);

      fireflies.push({ light: fireflyLight, mesh: glowMesh, offset: Math.random() * 100 });
    }

    // Add Japanese lanterns
    const createLantern = (x: number, y: number, z: number) => {
      const lanternGroup = new THREE.Group();

      const bodyGeo = new THREE.CylinderGeometry(0.5, 0.5, 1.5, 8);
      const bodyMat = new THREE.MeshPhongMaterial({
        color: 0xff4444,
        emissive: 0xff6666,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.9,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      lanternGroup.add(body);

      const topGeo = new THREE.CylinderGeometry(0.6, 0.5, 0.2, 8);
      const topMat = new THREE.MeshPhongMaterial({ color: 0x8b4513 });
      const top = new THREE.Mesh(topGeo, topMat);
      top.position.y = 0.85;
      lanternGroup.add(top);

      const bottom = new THREE.Mesh(topGeo, topMat);
      bottom.position.y = -0.85;
      lanternGroup.add(bottom);

      const lanternLight = new THREE.PointLight(0xff6666, 1, 5);
      lanternLight.position.set(x, y, z);
      scene.add(lanternLight);

      lanternGroup.position.set(x, y, z);
      return lanternGroup;
    };

    const lantern1 = createLantern(-8, -3, -3);
    const lantern2 = createLantern(8, -3, -4);
    scene.add(lantern1);
    scene.add(lantern2);

    // Animation (optimized)
    let time = 0;
    let frameCount = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.01;
      frameCount++;

      // Reduce animation frequency for performance
      const shouldUpdateAnimations = frameCount % 2 === 0; // Update every other frame

      if (shouldUpdateAnimations) {
        // Sway trees
        trees.forEach((tree, index) => {
          tree.rotation.z = Math.sin(time + index * 0.5) * 0.05;
          tree.children.forEach((child, childIndex) => {
            if (childIndex > 0) {
              child.rotation.z = Math.sin(time * 1.5 + index + childIndex) * 0.03;
            }
          });
        });

        // Wave grass
        grassBlades.forEach((blade, index) => {
          blade.rotation.y = Math.sin(time * 2 + index * 0.1) * 0.15;
        });

        // Animate fireflies
        fireflies.forEach(({ light, mesh, offset }) => {
          const t = time + offset;
          light.position.x += Math.sin(t * 0.5) * 0.02;
          light.position.y += Math.cos(t * 0.3) * 0.01;
          light.position.z += Math.sin(t * 0.4) * 0.02;
          mesh.position.copy(light.position);
          light.intensity = 0.3 + Math.sin(t * 3) * 0.2;
        });
      }

      if (moon) {
        moon.rotation.y += 0.001;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      container.removeChild(renderer.domElement);
      scene.clear();
      renderer.dispose();
    };
  }, [theme, isMounted]);

  if (!isMounted) {
    return (
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-purple-800 to-pink-700" style={{ zIndex: 0 }} />
    );
  }

  return (
    <div
      ref={containerRef}
      className={theme === 'light' ? 'absolute inset-0 bg-gradient-to-b from-sky-200 via-yellow-100 to-blue-200' : 'absolute inset-0 bg-gradient-to-b from-indigo-950 via-purple-800 to-pink-700'}
      style={{ zIndex: 0 }}
    />
  );
}
