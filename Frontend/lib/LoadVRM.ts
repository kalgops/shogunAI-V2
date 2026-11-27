import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRM, VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

/**
 * Load a VRM model from the specified URL
 * @param url - Path to the VRM file
 * @returns Promise that resolves to the loaded VRM instance
 */
export async function loadVRM(url: string): Promise<VRM> {
    const loader = new GLTFLoader();
    
    // Register VRM plugin
    loader.register((parser) => {
        return new VRMLoaderPlugin(parser);
    });

    // Load the VRM
    const gltf = await loader.loadAsync(url);
    
    // Get VRM from the loaded GLTF
    const vrm = gltf.userData.vrm as VRM;
    
    if (!vrm) {
        throw new Error("Failed to load VRM from GLTF");
    }

    // Disable frustum culling for VRM
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.removeUnnecessaryJoints(gltf.scene);

    vrm.scene.traverse((obj) => {
        obj.frustumCulled = false;
    });

    return vrm;
}
