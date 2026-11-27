"use client";

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from './ThemeProvider';

export default function Homepage() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { theme } = useTheme();

    useEffect(() => {
        if (!containerRef.current) return;

        // Scene setup
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ antialias: true });

        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.8;
        containerRef.current.appendChild(renderer.domElement);

        // Theme-aware sky gradient
        const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
        const skyMaterial = new THREE.ShaderMaterial({
            uniforms: {
                topColor: { 
                    value: theme === 'dark' ? new THREE.Color(0x2a2a5a) : new THREE.Color(0x87CEEB) // Night blue or Sky blue
                }, 
                bottomColor: { 
                    value: theme === 'dark' ? new THREE.Color(0x3a3a6a) : new THREE.Color(0xE0F6FF) // Lighter blue or Very light blue
                }, 
                offset: { value: 33 },
                exponent: { value: 0.6 }
            },
            vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
            fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
            side: THREE.BackSide
        });
        const sky = new THREE.Mesh(skyGeometry, skyMaterial);
        scene.add(sky);

        // Theme-aware celestial objects
        let moon: THREE.Mesh | null = null;
        let stars: THREE.Points | null = null;
        let sun: THREE.Mesh | null = null;

        if (theme === 'dark') {
            // Beautiful moon positioned nicely in the night sky
            const moonGeometry = new THREE.SphereGeometry(18, 32, 32);
            const moonMaterial = new THREE.MeshPhongMaterial({
                color: 0xffffff,
                emissive: 0xddddff,
                emissiveIntensity: 0.4,
                shininess: 50
            });
            moon = new THREE.Mesh(moonGeometry, moonMaterial);
            moon.position.set(80, 120, -180); // Top right area
            scene.add(moon);

            // Add stars
            const starCount = 200;
            const starGeometry = new THREE.BufferGeometry();
            const starPositions = new Float32Array(starCount * 3);

            for (let i = 0; i < starCount; i++) {
                starPositions[i * 3] = (Math.random() - 0.5) * 1000;
                starPositions[i * 3 + 1] = Math.random() * 500 + 100;
                starPositions[i * 3 + 2] = (Math.random() - 0.5) * 1000;
            }

            starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));

            const starMaterial = new THREE.PointsMaterial({
                color: 0xffffff,
                size: 2,
                transparent: true,
                opacity: 0.8
            });

            stars = new THREE.Points(starGeometry, starMaterial);
            scene.add(stars);
        } else {
            // Daylight mode - add sun and clouds
            const sunGeometry = new THREE.SphereGeometry(25, 32, 32);
            const sunMaterial = new THREE.MeshBasicMaterial({
                color: 0xFFFFAA
            });
            sun = new THREE.Mesh(sunGeometry, sunMaterial);
            sun.position.set(-100, 150, -200); // Upper left area for daylight
            scene.add(sun);

            // Add white fluffy clouds
            for (let i = 0; i < 15; i++) {
                const cloudGeometry = new THREE.SphereGeometry(8 + Math.random() * 5, 8, 8);
                const cloudMaterial = new THREE.MeshBasicMaterial({
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0.7
                });
                const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
                
                const angle = (i / 15) * Math.PI * 2 + Math.random() * 0.5;
                const radius = 150 + Math.random() * 100;
                cloud.position.set(
                    Math.cos(angle) * radius,
                    80 + Math.random() * 40,
                    Math.sin(angle) * radius
                );
                scene.add(cloud);
            }
        }

        // Theme-aware lighting
        const ambientLight = new THREE.AmbientLight(
            theme === 'dark' ? 0xaaaaff : 0xffffff, 
            theme === 'dark' ? 1.0 : 1.5
        );
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(
            theme === 'dark' ? 0xffffff : 0xffffe6,
            theme === 'dark' ? 1.8 : 2.0
        );
        directionalLight.position.set(
            theme === 'dark' ? 80 : -100,
            theme === 'dark' ? 120 : 150,
            theme === 'dark' ? -180 : -200
        );
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 4096;
        directionalLight.shadow.mapSize.height = 4096;
        directionalLight.shadow.camera.near = 0.1;
        directionalLight.shadow.camera.far = 1000;
        directionalLight.shadow.camera.left = -200;
        directionalLight.shadow.camera.right = 200;
        directionalLight.shadow.camera.top = 200;
        directionalLight.shadow.camera.bottom = -200;
        scene.add(directionalLight);

        // Add fill lights
        const fillLight = new THREE.DirectionalLight(
            theme === 'dark' ? 0xccccff : 0xffffff,
            theme === 'dark' ? 0.8 : 0.6
        );
        fillLight.position.set(100, 100, 100);
        scene.add(fillLight);

        const fillLight2 = new THREE.DirectionalLight(
            theme === 'dark' ? 0xffffcc : 0xffffff,
            theme === 'dark' ? 0.6 : 0.4
        );
        fillLight2.position.set(-100, 80, 50);
        scene.add(fillLight2);

        // Create ultra-realistic floating island with abstract, complex shapes
        const createFloatingIsland = (x: number, y: number, z: number, scale: number = 1, type: string = 'tall') => {
            const islandGroup = new THREE.Group();

            // Create complex organic rock formation base
            const createRockLayer = (radius: number, height: number, yPos: number, segments: number) => {
                const geometry = new THREE.CylinderGeometry(radius * 0.7, radius, height, segments);

                // Deform geometry for organic, natural look
                const positions = geometry.attributes.position;
                for (let i = 0; i < positions.count; i++) {
                    const vertex = new THREE.Vector3();
                    vertex.fromBufferAttribute(positions, i);

                    // Add complex noise for realistic rock formation
                    const noiseX = Math.sin(vertex.x * 0.3) * Math.cos(vertex.z * 0.3) * 2;
                    const noiseY = Math.sin(vertex.y * 0.2) * 1.5;
                    const noiseZ = Math.cos(vertex.x * 0.3) * Math.sin(vertex.z * 0.3) * 2;

                    vertex.x += noiseX;
                    vertex.y += noiseY;
                    vertex.z += noiseZ;

                    positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
                }
                geometry.computeVertexNormals();

                const rockColors = [0xa0826d, 0x8b7355, 0x696969, 0x5d5d5d];
                const material = new THREE.MeshPhongMaterial({
                    color: rockColors[Math.floor(Math.random() * rockColors.length)],
                    shininess: 5,
                    emissive: 0x333333,
                    emissiveIntensity: 0.1
                });

                const rock = new THREE.Mesh(geometry, material);
                rock.position.y = yPos;
                rock.castShadow = true;
                rock.receiveShadow = true;
                return rock;
            };

            // Build inverted teardrop/stalactite shape like the reference image
            const baseHeight = type === 'tall' ? 50 : 35;
            const topRadius = type === 'tall' ? 18 : 15;  // Wide at top
            const bottomRadius = type === 'tall' ? 3 : 4; // Narrow at bottom

            // Create main inverted cone structure (wide top, narrow bottom)
            const mainRockGeometry = new THREE.ConeGeometry(bottomRadius * scale, baseHeight * scale, 12);

            // Flip the cone upside down and deform for organic shape
            const positions = mainRockGeometry.attributes.position;
            for (let i = 0; i < positions.count; i++) {
                const vertex = new THREE.Vector3();
                vertex.fromBufferAttribute(positions, i);

                // Flip Y coordinate to make it upside down
                vertex.y = -vertex.y;

                // Add organic bulging at the top (now bottom after flip)
                const heightRatio = (vertex.y + baseHeight * scale * 0.5) / (baseHeight * scale);
                if (heightRatio > 0.7) { // Top 30% of the island
                    const bulgeFactor = 1.5 + Math.sin(vertex.x * 0.1) * 0.3 + Math.cos(vertex.z * 0.1) * 0.3;
                    vertex.x *= bulgeFactor;
                    vertex.z *= bulgeFactor;
                }

                // Add rocky deformation throughout
                const noise = Math.sin(vertex.x * 0.05) * Math.cos(vertex.z * 0.05) * 2;
                vertex.x += noise;
                vertex.z += noise;

                positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
            }
            mainRockGeometry.computeVertexNormals();

            const rockMaterial = new THREE.MeshPhongMaterial({
                color: 0x8B7355,
                shininess: 10,
                emissive: 0x2d2520,
                emissiveIntensity: 0.1
            });

            const mainRock = new THREE.Mesh(mainRockGeometry, rockMaterial);
            mainRock.position.y = -10 * scale;
            mainRock.castShadow = true;
            mainRock.receiveShadow = true;
            islandGroup.add(mainRock);

            // Create lush vegetation surface on top of the inverted island
            const terrainGeometry = new THREE.CylinderGeometry(
                topRadius * scale,  // Match the wide top of the island
                (topRadius - 2) * scale,
                8 * scale,
                20
            );

            // Deform terrain for natural undulating surface
            const terrainPositions = terrainGeometry.attributes.position;
            for (let i = 0; i < terrainPositions.count; i++) {
                const vertex = new THREE.Vector3();
                vertex.fromBufferAttribute(terrainPositions, i);

                // Create lush, organic surface variations
                const elevation = Math.sin(vertex.x * 0.15) * Math.cos(vertex.z * 0.15) * 2;
                vertex.y += elevation;

                terrainPositions.setXYZ(i, vertex.x, vertex.y, vertex.z);
            }
            terrainGeometry.computeVertexNormals();

            const terrainMaterial = new THREE.MeshBasicMaterial({
                color: 0x00FF00, // Bright green - always green regardless of lighting
            });

            const terrain = new THREE.Mesh(terrainGeometry, terrainMaterial);
            terrain.position.y = 15 * scale;
            terrain.castShadow = true;
            terrain.receiveShadow = true;
            islandGroup.add(terrain);

            // Add dramatic atmospheric mist effects
            const mistCount = type === 'tall' ? 6 : 4;
            for (let i = 0; i < mistCount; i++) {
                const mistSize = (4 + Math.random() * 3) * scale;
                const mistGeometry = new THREE.SphereGeometry(mistSize, 8, 6);
                const mistMaterial = new THREE.MeshPhongMaterial({
                    color: 0x87CEEB,
                    transparent: true,
                    opacity: 0.15,
                    emissive: 0x4682B4,
                    emissiveIntensity: 0.1
                });
                const mist = new THREE.Mesh(mistGeometry, mistMaterial);

                mist.position.set(
                    (Math.random() - 0.5) * topRadius * scale * 1.5,
                    (5 + Math.random() * 8) * scale,
                    (Math.random() - 0.5) * topRadius * scale * 1.5
                );
                mist.scale.y = 0.3;
                islandGroup.add(mist);
            }

            // Create ultra-realistic abstract trees
            const createRealisticTree = (posX: number, posZ: number) => {
                const treeGroup = new THREE.Group();

                // Complex organic trunk with natural curves
                const trunkHeight = (8 + Math.random() * 6) * scale;
                const trunkSegments = 6;

                for (let seg = 0; seg < trunkSegments; seg++) {
                    const segHeight = trunkHeight / trunkSegments;
                    const segRadius = (0.8 - seg * 0.1) * scale;

                    const segGeometry = new THREE.CylinderGeometry(
                        segRadius * 0.8, segRadius, segHeight, 8
                    );

                    // Add natural trunk texture with deformation
                    const positions = segGeometry.attributes.position;
                    for (let j = 0; j < positions.count; j++) {
                        const vertex = new THREE.Vector3();
                        vertex.fromBufferAttribute(positions, j);

                        const barkNoise = Math.sin(vertex.y * 2) * Math.cos(vertex.x * vertex.z) * 0.1;
                        vertex.x += barkNoise;
                        vertex.z += barkNoise;

                        positions.setXYZ(j, vertex.x, vertex.y, vertex.z);
                    }

                    const trunkMaterial = new THREE.MeshPhongMaterial({
                        color: 0x4a2d1a,
                        shininess: 1,
                        emissive: 0x2a1a0a,
                        emissiveIntensity: 0.1
                    });

                    const segment = new THREE.Mesh(segGeometry, trunkMaterial);
                    segment.position.y = seg * segHeight + 8 * scale;
                    segment.castShadow = true;
                    treeGroup.add(segment);
                }

                // Create complex, layered foliage with natural variations
                const foliageLayers = 3 + Math.floor(Math.random() * 2);
                for (let layer = 0; layer < foliageLayers; layer++) {
                    const layerSize = (4 - layer * 0.5 + Math.random()) * scale;
                    const foliageGeometry = new THREE.IcosahedronGeometry(layerSize, 2);

                    // Deform foliage for organic tree crown shape
                    const foliagePositions = foliageGeometry.attributes.position;
                    for (let k = 0; k < foliagePositions.count; k++) {
                        const vertex = new THREE.Vector3();
                        vertex.fromBufferAttribute(foliagePositions, k);

                        const leafNoise = Math.random() * 0.3;
                        vertex.multiplyScalar(1 + leafNoise);

                        foliagePositions.setXYZ(k, vertex.x, vertex.y, vertex.z);
                    }
                    foliageGeometry.computeVertexNormals();

                const foliageColors = [0x00FF00, 0x7CFC00, 0x32CD32, 0x90EE90]; // All bright greens
                    const foliageMaterial = new THREE.MeshBasicMaterial({
                        color: foliageColors[Math.floor(Math.random() * foliageColors.length)],
                    });

                    const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
                    foliage.position.set(
                        (Math.random() - 0.5) * 2,
                        (trunkHeight + layer * 2 + 8) * scale,
                        (Math.random() - 0.5) * 2
                    );
                    foliage.castShadow = true;
                    foliage.receiveShadow = true;
                    treeGroup.add(foliage);
                }

                treeGroup.position.set(posX, 11 * scale, posZ);
                return treeGroup;
            };

            // Add realistic trees
            const treeCount = type === 'tall' ? 5 : 4;
            for (let i = 0; i < treeCount; i++) {
                const posX = (Math.random() - 0.5) * (topRadius - 6) * scale;
                const posZ = (Math.random() - 0.5) * (topRadius - 6) * scale;
                const tree = createRealisticTree(posX, posZ);
                islandGroup.add(tree);
            }

            // Add realistic hanging vegetation
            const vineCount = type === 'tall' ? 8 : 6;
            for (let i = 0; i < vineCount; i++) {
                const vineLength = (15 + Math.random() * 20) * scale;
                const vineGeometry = new THREE.CylinderGeometry(0.1, 0.2, vineLength, 6);

                // Deform vines for natural hanging look
                const vinePositions = vineGeometry.attributes.position;
                for (let j = 0; j < vinePositions.count; j++) {
                    const vertex = new THREE.Vector3();
                    vertex.fromBufferAttribute(vinePositions, j);

                    const sway = Math.sin(vertex.y * 0.3) * 0.5;
                    vertex.x += sway;

                    vinePositions.setXYZ(j, vertex.x, vertex.y, vertex.z);
                }

                const vineMaterial = new THREE.MeshPhongMaterial({
                    color: 0x2d5016,
                    shininess: 10,
                    emissive: 0x1a4a2a,
                    emissiveIntensity: 0.1
                });
                const vine = new THREE.Mesh(vineGeometry, vineMaterial);

                // Position vines naturally around the island edge
                const angle = (i / vineCount) * Math.PI * 2 + Math.random() * 0.5;
                const radius = (topRadius - 2 + Math.random() * 3) * scale;
                vine.position.set(
                    Math.cos(angle) * radius,
                    (vineLength / 2 - 8) * scale,
                    Math.sin(angle) * radius
                );
                vine.rotation.z = (Math.random() - 0.5) * 0.3;
                vine.castShadow = true;
                islandGroup.add(vine);
            }

            // Add complex undergrowth with natural variations
            const undergrowthCount = type === 'tall' ? 12 : 8;
            for (let i = 0; i < undergrowthCount; i++) {
                const bushSize = (0.8 + Math.random() * 1.2) * scale;
                const bushGeometry = new THREE.DodecahedronGeometry(bushSize, 1);

                // Deform bushes for natural organic shapes
                const bushPositions = bushGeometry.attributes.position;
                for (let j = 0; j < bushPositions.count; j++) {
                    const vertex = new THREE.Vector3();
                    vertex.fromBufferAttribute(bushPositions, j);

                    const naturalDeform = Math.random() * 0.4;
                    vertex.multiplyScalar(1 + naturalDeform);

                    bushPositions.setXYZ(j, vertex.x, vertex.y, vertex.z);
                }
                bushGeometry.computeVertexNormals();

                const bushColors = [0x00FF00, 0x7CFC00, 0x32CD32]; // All bright greens
                const bushMaterial = new THREE.MeshBasicMaterial({
                    color: bushColors[Math.floor(Math.random() * bushColors.length)],
                });
                const bush = new THREE.Mesh(bushGeometry, bushMaterial);

                bush.position.set(
                    (Math.random() - 0.5) * (topRadius - 3) * scale,
                    11 * scale,
                    (Math.random() - 0.5) * (topRadius - 3) * scale
                );
                bush.scale.y = 0.7 + Math.random() * 0.4;
                bush.castShadow = true;
                bush.receiveShadow = true;
                islandGroup.add(bush);
            }

            islandGroup.position.set(x, y, z);
            return islandGroup;
        };

        // Create 5 islands: 4 in front semicircle + 1 center mountain in back
        const titleY = 0; // Title will be at center level

        // 4 islands in front semicircle (spaced out wider)
        const island1 = createFloatingIsland(-100, titleY + 30, -20, 0.8, 'tall');   // Left front (wider)
        const island2 = createFloatingIsland(-50, titleY + 35, -35, 0.9, 'large');   // Left-center front
        const island4 = createFloatingIsland(50, titleY + 35, -35, 0.9, 'large');    // Right-center front
        const island5 = createFloatingIsland(100, titleY + 30, -20, 0.8, 'tall');    // Right front (wider)

        // 1 center mountain in the back (behind the title)
        const island3 = createFloatingIsland(0, titleY + 60, -90, 1.2, 'tall');      // Center back mountain

        scene.add(island1);
        scene.add(island2);
        scene.add(island3);
        scene.add(island4);
        scene.add(island5);

        // Theme-aware water surface
        const waterGeometry = new THREE.PlaneGeometry(1500, 1500, 150, 150);

        // Add wave motion to water
        const positions = waterGeometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const vertex = new THREE.Vector3();
            vertex.fromBufferAttribute(positions, i);
            vertex.z = Math.sin(vertex.x * 0.01) * 2 + Math.cos(vertex.y * 0.01) * 1.5;
            positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
        }

        const waterMaterial = new THREE.MeshPhongMaterial({
            color: theme === 'dark' ? 0x1a1a40 : 0x2E86AB, // Dark blue for night, brighter blue for day
            transparent: true,
            opacity: 0.9,
            shininess: 100,
            specular: theme === 'dark' ? 0x6666aa : 0x87CEEB // Different specular highlights
        });
        const water = new THREE.Mesh(waterGeometry, waterMaterial);
        water.rotation.x = -Math.PI / 2;
        water.position.y = -100;
        water.receiveShadow = true;
        scene.add(water);

        // Add some floating rocks in water
        for (let i = 0; i < 8; i++) {
            const rockGeometry = new THREE.SphereGeometry(2 + Math.random() * 3, 8, 6);
            const rockMaterial = new THREE.MeshLambertMaterial({ color: 0x696969 });
            const rock = new THREE.Mesh(rockGeometry, rockMaterial);
            rock.position.set(
                (Math.random() - 0.5) * 200,
                -78,
                (Math.random() - 0.5) * 200
            );
            rock.scale.y = 0.5;
            rock.castShadow = true;
            rock.receiveShadow = true;
            scene.add(rock);
        }



        // Camera positioned for optimal view of islands and moon
        camera.position.set(10, 15, 90);
        camera.lookAt(0, 5, 0);

        // Add mouse interaction for island hover effects
        const mouse = new THREE.Vector2();
        const raycaster = new THREE.Raycaster();
        let hoveredIsland: THREE.Group | null = null;
        const islands = [island1, island2, island3, island4, island5];

        const onMouseMove = (event: MouseEvent) => {
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObjects(islands, true);

            // Reset previously hovered island
            if (hoveredIsland) {
                hoveredIsland.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
            }

            // Scale up newly hovered island
            if (intersects.length > 0) {
                const intersectedObject = intersects[0].object;
                const island = islands.find(isl => isl.children.includes(intersectedObject));
                if (island) {
                    hoveredIsland = island;
                    island.scale.lerp(new THREE.Vector3(1.15, 1.15, 1.15), 0.1);
                    document.body.style.cursor = 'pointer';
                } else {
                    hoveredIsland = null;
                    document.body.style.cursor = 'default';
                }
            } else {
                hoveredIsland = null;
                document.body.style.cursor = 'default';
            }
        };

        window.addEventListener('mousemove', onMouseMove);

        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);

            const time = Date.now() * 0.001;

            // Gentle camera movement showcasing the composition
            camera.position.x = 10 + Math.sin(time * 0.05) * 6;
            camera.position.y = 15 + Math.sin(time * 0.03) * 4;
            camera.position.z = 90 + Math.cos(time * 0.04) * 10;
            camera.lookAt(0, 5, 0);

            // Theme-specific animations
            if (theme === 'dark') {
                // Rotate moon slowly
                if (moon) moon.rotation.y += 0.001;
                // Star twinkling
                if (stars) stars.rotation.y += 0.0002;
            }

            // Gentle water movement
            water.material.opacity = 0.9 + Math.sin(time * 0.5) * 0.05;

            renderer.render(scene, camera);
        };

        // Handle window resize
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };

        window.addEventListener('resize', handleResize);
        animate();

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', onMouseMove);
            document.body.style.cursor = 'default';
            if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
                containerRef.current.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, [theme]);

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 bg-gradient-to-b from-slate-800 via-blue-800 to-indigo-800"
            style={{
                zIndex: 0,
                width: '100vw',
                height: '100vh',
                overflow: 'hidden'
            }}
        />
    );
}