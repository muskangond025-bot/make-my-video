"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface Footer3DDogProps {
  onJoinUs?: () => void;
}

export const Footer3DDog: React.FC<Footer3DDogProps> = ({ onJoinUs }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let isDisposed = false;

    // -------------------------------------------------------------
    // 1. SCENE, STUDIO CAMERA & RENDERER WITH ACES TONE MAPPING
    // -------------------------------------------------------------
    const scene = new THREE.Scene();

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 520;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);

    const updateCameraFraming = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      // Pull back gently on narrow portrait phones so the full silhouette + floor text frame cleanly
      const distZ = aspect < 1.0 ? 9.4 : aspect < 1.5 ? 7.4 : 6.7;
      const camY = aspect < 1.0 ? 1.48 : 1.05;
      const lookY = aspect < 1.0 ? -0.05 : -0.18;
      camera.position.set(0, camY, distZ);
      camera.lookAt(0, lookY, 0.1);
      camera.updateProjectionMatrix();
    };
    updateCameraFraming(width, height);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    const maxDpr = width < 768 ? 1 : 1.5;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Studio IBL environment for natural glossy catchlights in eyes & wet nose
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    // -------------------------------------------------------------
    // 2. THREE-POINT COMMERCIAL STUDIO LIGHTING
    // -------------------------------------------------------------
    // Soft neutral hemisphere skylight + warm sand floor bounce
    const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xd8cbb8, 0.85);
    scene.add(hemiLight);

    // Primary softbox key light (upper front-left -> casts crisp natural shadow back-right like reference)
    const shadowSize = width < 768 ? 512 : 1024;
    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.55);
    keyLight.position.set(-2.6, 5.8, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = shadowSize;
    keyLight.shadow.mapSize.height = shadowSize;
    keyLight.shadow.bias = -0.00015;
    keyLight.shadow.normalBias = 0.015;
    keyLight.shadow.radius = 2.6;
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 14;
    scene.add(keyLight);

    // Cool-neutral right fill light for sculptural fur volume without muddying color
    const fillLight = new THREE.DirectionalLight(0xeef3ff, 0.55);
    fillLight.position.set(4.5, 2.2, 2.5);
    scene.add(fillLight);

    // Subtle warm backlight rim separating silhouette edges
    const rimLight = new THREE.DirectionalLight(0xffe9cc, 0.85);
    rimLight.position.set(2.2, 3.6, -4.5);
    scene.add(rimLight);

    scene.fog = new THREE.Fog(0xEAE3DB, 14.0, 28.0);

    // -------------------------------------------------------------
    // 3. ARCHITECTURAL FLOOR, "MAKE MY VID" TYPE & REAL CAST SHADOW
    // -------------------------------------------------------------
    const textureLoader = new THREE.TextureLoader();

    const floorTileTexture = textureLoader.load("/textures/floor_tile.jpg?v=floor-v3");
    floorTileTexture.colorSpace = THREE.SRGBColorSpace;
    floorTileTexture.wrapS = THREE.RepeatWrapping;
    floorTileTexture.wrapT = THREE.RepeatWrapping;
    floorTileTexture.repeat.set(32, 8);
    floorTileTexture.anisotropy = 4;

    const FLOOR_Y = -1.185;
    const floorGeo = new THREE.PlaneGeometry(80, 24);
    const floorMat = new THREE.MeshBasicMaterial({ map: floorTileTexture });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, FLOOR_Y, 0.4);
    scene.add(floorMesh);

    // Real Directional Cast Shadow Plane (captures exact anatomical paw & silhouette shadow)
    const shadowGeo = new THREE.PlaneGeometry(18, 12);
    const shadowMat = new THREE.ShadowMaterial({
      color: 0x1e1812,
      opacity: 0.24,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, FLOOR_Y + 0.004, 0.25);
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Subtle soft ambient occlusion grounding beneath paws
    const createSoftAoTexture = () => {
      const aoCanvas = document.createElement("canvas");
      aoCanvas.width = 256;
      aoCanvas.height = 128;
      const ctx = aoCanvas.getContext("2d");
      if (!ctx) return null;
      ctx.clearRect(0, 0, 256, 128);
      ctx.save();
      ctx.scale(1.0, 0.5);
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 110);
      grad.addColorStop(0, "rgba(24, 18, 12, 0.36)");
      grad.addColorStop(0.5, "rgba(24, 18, 12, 0.14)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(128, 128, 110, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const tex = new THREE.CanvasTexture(aoCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const aoTex = createSoftAoTexture();
    const aoGeo = new THREE.PlaneGeometry(2.4, 1.35);
    const aoMat = new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const aoShadow = new THREE.Mesh(aoGeo, aoMat);
    aoShadow.rotation.x = -Math.PI / 2;
    aoShadow.position.set(0, FLOOR_Y + 0.005, 0.25);
    scene.add(aoShadow);

    // -------------------------------------------------------------
    // 4. HERO POSE GROUP, BAKED ANIMATION MIXER & BONE REFS
    // -------------------------------------------------------------
    const dogMasterGroup = new THREE.Group();
    const BASE_HERO_YAW = -0.44; // Studio 3/4 front-left angle matching reference images
    dogMasterGroup.position.set(0, FLOOR_Y, 0.25);
    dogMasterGroup.rotation.y = BASE_HERO_YAW;
    scene.add(dogMasterGroup);

    const bones: Record<string, THREE.Bone> = {};
    const initialQuats: Record<string, THREE.Quaternion> = {};
    const initialPositions: Record<string, THREE.Vector3> = {};

    const furNormal = textureLoader.load("/textures/glb_extracted/NormalMap.png");
    furNormal.flipY = false;
    furNormal.wrapS = THREE.ClampToEdgeWrapping;
    furNormal.wrapT = THREE.ClampToEdgeWrapping;

    // Deterministic PRNG helper so textures look crisp & consistent across renders
    const makePrng = (initialSeed: number) => {
      let s = initialSeed;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    };

    // UV-matched roughness texture matching dog_animated.glb's bear-rug UV layout:
    // silky coat (0.86), satin moist leather nose (0.34), wet mirror-glossy puppy eyes (0.03)
    const createDogRoughnessTexture = () => {
      const size = 512;
      const rCanvas = document.createElement("canvas");
      rCanvas.width = size;
      rCanvas.height = size;
      const rCtx = rCanvas.getContext("2d");
      if (rCtx) {
        rCtx.fillStyle = "rgb(218, 218, 218)";
        rCtx.fillRect(0, 0, size, size);

        // Wet glossy eye domes (Left u:0.03..0.15, Right u:0.17..0.29, v:0.11..0.19)
        rCtx.fillStyle = "rgb(8, 8, 8)";
        rCtx.beginPath();
        rCtx.ellipse(0.16 * size, 0.145 * size, 0.155 * size, 0.068 * size, 0, 0, Math.PI * 2);
        rCtx.fill();

        // Moist satin leather nose island (u:0.75..0.89, v:0.14..0.24)
        rCtx.fillStyle = "rgb(88, 88, 88)";
        rCtx.beginPath();
        rCtx.ellipse(0.82 * size, 0.185 * size, 0.095 * size, 0.075 * size, 0, 0, Math.PI * 2);
        rCtx.fill();
      }
      const tex = new THREE.CanvasTexture(rCanvas);
      tex.flipY = false;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;
      return tex;
    };

    // High-resolution golden retriever puppy coat texture UV-aligned to NormalMap.png
    const createGoldenCoatTexture = () => {
      const size = 1024;
      const dCanvas = document.createElement("canvas");
      dCanvas.width = size;
      dCanvas.height = size;
      const ctx = dCanvas.getContext("2d");
      if (ctx) {
        const rand = makePrng(4242);

        // Rich warm honey-caramel base coat (not washed out)
        ctx.fillStyle = "#a95e22";
        ctx.fillRect(0, 0, size, size);

        const addZone = (
          ux: number,
          uy: number,
          rx: number,
          ry: number,
          innerColor: string,
          midColor: string
        ) => {
          ctx.save();
          ctx.translate(ux * size, uy * size);
          ctx.scale(rx * size, ry * size);
          const g = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
          g.addColorStop(0, innerColor);
          g.addColorStop(0.6, midColor);
          g.addColorStop(1, "rgba(169, 94, 34, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };

        // Deep warm chestnut-amber back saddle & tail
        addZone(0.5, 0.62, 0.16, 0.28, "rgba(124, 58, 16, 0.78)", "rgba(148, 76, 24, 0.40)");
        // Rich auburn-honey floppy ear flaps
        addZone(0.36, 0.22, 0.08, 0.14, "rgba(118, 52, 14, 0.82)", "rgba(146, 74, 24, 0.38)");
        addZone(0.64, 0.22, 0.08, 0.14, "rgba(118, 52, 14, 0.82)", "rgba(146, 74, 24, 0.38)");
        // Soft sunlit butter-cream chest ruff, muzzle & paw fronts
        addZone(0.5, 0.36, 0.11, 0.10, "rgba(228, 178, 118, 0.62)", "rgba(210, 152, 88, 0.24)");
        addZone(0.5, 0.085, 0.065, 0.055, "rgba(224, 172, 112, 0.48)", "rgba(204, 146, 82, 0.15)");
        // Natural dark lash-liner & brow depth around body eyelid sockets (0.452,0.160 & 0.548,0.160)
        addZone(0.452, 0.160, 0.021, 0.015, "rgba(24, 12, 5, 0.88)", "rgba(68, 34, 14, 0.22)");
        addZone(0.548, 0.160, 0.021, 0.015, "rgba(24, 12, 5, 0.88)", "rgba(68, 34, 14, 0.22)");

        // Layer 110,000+ silky directional brushed hair fibers for authentic coat grain
        const coatPalette = [
          "rgba(88, 40, 11, 0.46)",
          "rgba(122, 58, 18, 0.48)",
          "rgba(166, 90, 30, 0.50)",
          "rgba(196, 118, 48, 0.48)",
          "rgba(218, 148, 76, 0.42)",
          "rgba(236, 182, 118, 0.32)",
        ];
        ctx.lineCap = "round";
        for (let i = 0; i < 110000; i++) {
          const x = rand() * size;
          const y = rand() * size;
          const nx = x / size;
          const ny = y / size;

          let dirAngle = Math.PI * 0.5;
          if (ny > 0.34 && ny < 0.6 && (nx < 0.3 || nx > 0.7)) {
            dirAngle = nx < 0.5 ? Math.PI * 0.92 : Math.PI * 0.08;
          } else if (ny < 0.25 && nx > 0.3 && nx < 0.7) {
            dirAngle = Math.PI * 0.5 + (nx - 0.5) * 1.1;
          }
          const angle = dirAngle + (rand() - 0.5) * 0.34;
          const len = 6 + rand() * 16;
          ctx.strokeStyle = coatPalette[Math.floor(rand() * coatPalette.length)];
          ctx.lineWidth = 0.55 + rand() * 1.05;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
          ctx.stroke();
        }

        // Warm dark-rose inner mouth pocket (hidden when jaw is closed; revealed when mouth opens)
        addZone(0.576, 0.043, 0.024, 0.015, "rgba(116, 36, 44, 0.96)", "rgba(148, 62, 66, 0.25)");
        addZone(0.424, 0.043, 0.024, 0.015, "rgba(116, 36, 44, 0.96)", "rgba(148, 62, 66, 0.25)");

        // Crisp dark espresso paw pads matching NormalMap.png bear-rug paw clusters
        const pawCenters: [number, number][] = [
          [0.052, 0.453],
          [0.948, 0.453],
          [0.153, 0.886],
          [0.847, 0.886],
        ];
        pawCenters.forEach(([px, py]) => {
          addZone(px, py, 0.026, 0.034, "rgba(38, 25, 18, 0.94)", "rgba(82, 50, 32, 0.32)");
        });

        // Satin charcoal-obsidian wet nose on the nose UV island (u:0.75..0.89, v:0.14..0.24)
        ctx.save();
        ctx.fillStyle = "#171210";
        ctx.fillRect(0.73 * size, 0.12 * size, 0.19 * size, 0.14 * size);
        addZone(0.8, 0.165, 0.021, 0.017, "rgba(3, 2, 2, 0.96)", "rgba(18, 13, 12, 0.0)");
        addZone(0.838, 0.165, 0.021, 0.017, "rgba(3, 2, 2, 0.96)", "rgba(18, 13, 12, 0.0)");
        addZone(0.819, 0.195, 0.028, 0.018, "rgba(44, 34, 31, 0.42)", "rgba(23, 18, 16, 0.0)");
        ctx.restore();

        // Soulful photorealistic puppy eyes aligned to TRUE center (v=+y, so v=0.150 is center, +v is top!)
        const paintEyeball = (ex: number, ey: number, uMin: number, uMax: number, catchDir: number) => {
          ctx.save();
          ctx.fillStyle = "#1c0e06";
          ctx.fillRect(uMin * size, 0.105 * size, (uMax - uMin) * size, 0.095 * size);

          // Rich warm chestnut-amber iris gradient -> deep obsidian pupil
          const irisG = ctx.createRadialGradient(
            ex * size,
            ey * size,
            0.004 * size,
            ex * size,
            ey * size,
            0.044 * size
          );
          irisG.addColorStop(0.0, "#040303");
          irisG.addColorStop(0.42, "#080504");
          irisG.addColorStop(0.62, "#542a0e");
          irisG.addColorStop(0.80, "#743c16");
          irisG.addColorStop(0.92, "#241106");
          irisG.addColorStop(1.0, "#120804");
          ctx.fillStyle = irisG;
          ctx.beginPath();
          ctx.arc(ex * size, ey * size, 0.045 * size, 0, Math.PI * 2);
          ctx.fill();

          // Warm subtle lower-iris amber bounce glow (lifelike depth)
          const bounceG = ctx.createRadialGradient(
            ex * size,
            (ey - 0.014) * size,
            0.001 * size,
            ex * size,
            (ey - 0.014) * size,
            0.018 * size
          );
          bounceG.addColorStop(0, "rgba(188, 112, 42, 0.55)");
          bounceG.addColorStop(1, "rgba(120, 64, 20, 0)");
          ctx.fillStyle = bounceG;
          ctx.beginPath();
          ctx.arc(ex * size, (ey - 0.014) * size, 0.018 * size, 0, Math.PI * 2);
          ctx.fill();

          // Crisp primary upper softbox catchlight (+v is UP on eyeball!)
          ctx.fillStyle = "rgba(255, 253, 248, 0.96)";
          ctx.beginPath();
          ctx.ellipse(
            (ex + catchDir * 0.008) * size,
            (ey + 0.008) * size,
            0.0072 * size,
            0.0056 * size,
            -0.35,
            0,
            Math.PI * 2
          );
          ctx.fill();

          // Subtle secondary pinprick sky reflection
          ctx.fillStyle = "rgba(235, 244, 255, 0.72)";
          ctx.beginPath();
          ctx.arc((ex - catchDir * 0.007) * size, (ey - 0.005) * size, 0.003 * size, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        };
        paintEyeball(0.072, 0.150, 0.02, 0.15, -1);
        paintEyeball(0.232, 0.150, 0.165, 0.305, -1);
      }
      const tex = new THREE.CanvasTexture(dCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = false;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      return tex;
    };

    // High-definition 1024px silky combed hair-lock map for fine, realistic fur shells
    const createFurStrandTexture = () => {
      const size = 1024;
      const fCanvas = document.createElement("canvas");
      fCanvas.width = size;
      fCanvas.height = size;
      const fCtx = fCanvas.getContext("2d");
      if (fCtx) {
        // Dark inter-strand gaps create genuine depth & separation between silky hair locks
        fCtx.fillStyle = "#060606";
        fCtx.fillRect(0, 0, size, size);

        const rand = makePrng(1337);

        // 1. Dense fine undercoat follicles
        for (let i = 0; i < 28000; i++) {
          const x = rand() * size;
          const y = rand() * size;
          const heightVal = Math.floor(65 + rand() * 170);
          const radius = 1.0 + rand() * 1.6;
          fCtx.fillStyle = `rgb(${heightVal},${heightVal},${heightVal})`;
          fCtx.beginPath();
          fCtx.arc(x, y, radius, 0, Math.PI * 2);
          fCtx.fill();
        }

        // 2. Silky flowing curved guard hairs (fine needles, NOT thick fuzzy straw)
        fCtx.lineCap = "round";
        for (let i = 0; i < 24000; i++) {
          const x = rand() * size;
          const y = rand() * size;
          const len = 14 + rand() * 24;
          const angle = Math.PI * 0.5 + (rand() - 0.5) * 0.36;
          const bend = (rand() - 0.5) * 4.5;
          const tipVal = Math.floor(170 + rand() * 85);
          fCtx.strokeStyle = `rgba(${tipVal},${tipVal},${tipVal},0.90)`;
          fCtx.lineWidth = 0.85 + rand() * 1.15;
          const ex = x + Math.cos(angle) * len;
          const ey = y + Math.sin(angle) * len;
          fCtx.beginPath();
          fCtx.moveTo(x, y);
          fCtx.quadraticCurveTo((x + ex) * 0.5 + bend, (y + ey) * 0.5, ex, ey);
          fCtx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(fCanvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      return tex;
    };

    const furRoughness = createDogRoughnessTexture();
    const furStrandTex = createFurStrandTexture();
    const furDiffuse = createGoldenCoatTexture();

    const shellMaterials: THREE.Material[] = [];
    let mouthAnchor: THREE.Object3D | null = null;
    const tongueGeo = new THREE.CapsuleGeometry(0.024, 0.046, 6, 12);
    const tongueMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xd96b78),
      roughness: 0.26,
      metalness: 0.0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      fog: false,
    });
    let tongueMesh: THREE.Mesh | null = null;

    const loader = new GLTFLoader();
    loader.load(
      "/models/dog_animated.glb",
      (gltf) => {
        if (isDisposed) return;

        const model = gltf.scene;
        const TARGET_SCALE = 7.5;
        model.scale.set(TARGET_SCALE, TARGET_SCALE, TARGET_SCALE);
        model.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.x = -center.x;
        model.position.y = -box.min.y - 0.015; // Firm paw-to-floor contact
        model.position.z = -center.z;

        const studioMat = new THREE.MeshPhysicalMaterial({
          map: furDiffuse,
          normalMap: furNormal,
          normalScale: new THREE.Vector2(1.15, 1.15),
          roughnessMap: furRoughness,
          roughness: 1.0,
          metalness: 0.0,
          envMapIntensity: 0.78,
          sheen: 0.78,
          sheenRoughness: 0.48,
          sheenColor: new THREE.Color(0xf6cf9d),
          specularIntensity: 1.15,
          fog: false,
        });

        const skinnedMeshes: THREE.SkinnedMesh[] = [];

        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.material = studioMat;
            if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
              skinnedMeshes.push(mesh as THREE.SkinnedMesh);
            }
          }
          if ((child as THREE.Bone).isBone) {
            const bone = child as THREE.Bone;
            bones[bone.name] = bone;
            initialQuats[bone.name] = bone.quaternion.clone();
            initialPositions[bone.name] = bone.position.clone();
          }
        });

        // Weld coincident vertex normals & assign anatomical fur length/comb flow per vertex
        const prepareFurAttributes = (geom: THREE.BufferGeometry) => {
          const posAttr = geom.getAttribute("position") as THREE.BufferAttribute;
          const normAttr = geom.getAttribute("normal") as THREE.BufferAttribute;
          const indexAttr = geom.getIndex();
          const count = posAttr.count;

          // Detect disconnected mesh islands (largest: main body, smaller islands: nose + eyeballs)
          const adj: number[][] = Array.from({ length: count }, () => []);
          if (indexAttr) {
            for (let t = 0; t < indexAttr.count; t += 3) {
              const a = indexAttr.getX(t);
              const b = indexAttr.getX(t + 1);
              const c = indexAttr.getX(t + 2);
              adj[a].push(b, c);
              adj[b].push(a, c);
              adj[c].push(a, b);
            }
          }
          const compId = new Int32Array(count).fill(-1);
          const compSize: number[] = [];
          for (let i = 0; i < count; i++) {
            if (compId[i] !== -1) continue;
            const cid = compSize.length;
            const q = [i];
            compId[i] = cid;
            let n = 0;
            while (q.length > 0) {
              const v = q.pop()!;
              n++;
              const nbs = adj[v];
              for (let j = 0; j < nbs.length; j++) {
                const nb = nbs[j];
                if (compId[nb] === -1) {
                  compId[nb] = cid;
                  q.push(nb);
                }
              }
            }
            compSize.push(n);
          }

          let bodyCompId = 0;
          for (let c = 1; c < compSize.length; c++) {
            if (compSize[c] > compSize[bodyCompId]) bodyCompId = c;
          }

          // Weld normals by quantized 3D position so expanded fur shells never crack along UV seams
          const weldSums = new Map<string, [number, number, number]>();
          for (let i = 0; i < count; i++) {
            const key = `${Math.round(posAttr.getX(i) * 1e4)}_${Math.round(posAttr.getY(i) * 1e4)}_${Math.round(posAttr.getZ(i) * 1e4)}`;
            const entry = weldSums.get(key);
            if (entry) {
              entry[0] += normAttr.getX(i);
              entry[1] += normAttr.getY(i);
              entry[2] += normAttr.getZ(i);
            } else {
              weldSums.set(key, [normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i)]);
            }
          }

          const furNormalArr = new Float32Array(count * 3);
          const furLenArr = new Float32Array(count);
          const furFlowArr = new Float32Array(count * 3);

          for (let i = 0; i < count; i++) {
            const x = posAttr.getX(i);
            const y = posAttr.getY(i);
            const z = posAttr.getZ(i);
            const key = `${Math.round(x * 1e4)}_${Math.round(y * 1e4)}_${Math.round(z * 1e4)}`;
            const sum = weldSums.get(key)!;
            const lenN = Math.hypot(sum[0], sum[1], sum[2]) || 1;
            furNormalArr[i * 3] = sum[0] / lenN;
            furNormalArr[i * 3 + 1] = sum[1] / lenN;
            furNormalArr[i * 3 + 2] = sum[2] / lenN;

            // Open eyeballs slightly forward & rounder so soulful puppy eyes aren't sunken behind eyelids
            if (compId[i] !== bodyCompId && compSize[compId[i]] < 80) {
              const eyeSign = x >= 0 ? 1 : -1;
              const eyeCenterY = 0.2908;
              const newY = eyeCenterY + (y - eyeCenterY) * 1.24 + 0.0004;
              const newZ = z + 0.0017;
              const newX = x + eyeSign * 0.0005;
              posAttr.setXYZ(i, newX, newY, newZ);
            }

            // Keep eyeballs, nose, inner mouth pocket, and paw pad bottoms crisp & uncovered
            const eyeDist = Math.min(
              Math.hypot(x - 0.0205, y - 0.291, z - 0.195),
              Math.hypot(x + 0.0205, y - 0.291, z - 0.195)
            );
            const inMouthPocket = y > 0.242 && y < 0.266 && z < 0.226 && z > 0.192 && Math.abs(x) < 0.016;
            let scale = 0.84;
            if (compId[i] !== bodyCompId || y < 0.008 || eyeDist < 0.0082 || inMouthPocket) {
              scale = 0.0;
            } else if (eyeDist < 0.0155) {
              scale = ((eyeDist - 0.0082) / 0.0073) * 0.22;
            } else if (y > 0.25 && z > 0.17) {
              // Sleek velvety muzzle & forehead so facial features stay sharp and expressive
              scale = 0.22;
            } else if (y > 0.21 && z > 0.13) {
              scale = 0.42;
            } else if (y < 0.085) {
              // Tidy lower legs & groomed paws
              scale = 0.58;
            } else if (
              z < -0.13 ||
              (y > 0.215 && Math.abs(x) > 0.030) ||
              (y > 0.115 && y < 0.245 && z > 0.03 && z < 0.15)
            ) {
              // Lush fluffy chest ruff, floppy ear fringes, and tail plume
              scale = 1.32;
            }
            furLenArr[i] = scale;

            // Sleek backward + downward coat comb direction so hair lies smoothly along the body
            furFlowArr[i * 3] = x * 1.5;
            furFlowArr[i * 3 + 1] = -0.48;
            furFlowArr[i * 3 + 2] = -0.44;
          }

          posAttr.needsUpdate = true;
          geom.setAttribute("aFurNormal", new THREE.BufferAttribute(furNormalArr, 3));
          geom.setAttribute("aFurLenScale", new THREE.BufferAttribute(furLenArr, 1));
          geom.setAttribute("aFurFlow", new THREE.BufferAttribute(furFlowArr, 3));
          geom.computeBoundingBox();
        };

        // Build multi-layer silky volumetric Skinned Shell Fur bound directly to the dog skeleton
        const NUM_SHELLS = width < 768 ? 10 : 20;

        skinnedMeshes.forEach((baseSkinned) => {
          const parentObj = baseSkinned.parent;
          if (!parentObj) return;

          prepareFurAttributes(baseSkinned.geometry);
          const bbox = baseSkinned.geometry.boundingBox;
          const bboxHeight = bbox ? Math.max(0.05, bbox.max.y - bbox.min.y) : 0.313;
          const MAX_FUR_LENGTH = bboxHeight * 0.042; // Sleek sculpted silky coat length

          for (let layer = 1; layer <= NUM_SHELLS; layer++) {
            const layerFrac = layer / NUM_SHELLS;
            const furOffset = layerFrac * MAX_FUR_LENGTH;

            const shellMat = new THREE.MeshStandardMaterial({
              map: furDiffuse,
              normalMap: furNormal,
              normalScale: new THREE.Vector2(0.85, 0.85),
              roughness: 0.86,
              metalness: 0.0,
              envMapIntensity: 0.68,
              side: THREE.FrontSide,
              fog: false,
            });

            shellMat.customProgramCacheKey = () => "dog-fur-shell-v4";
            shellMat.onBeforeCompile = (shader) => {
              shader.uniforms.uFurMap = { value: furStrandTex };
              shader.uniforms.uFurOffset = { value: furOffset };
              shader.uniforms.uLayerFrac = { value: layerFrac };

              shader.vertexShader = shader.vertexShader
                .replace(
                  "#include <common>",
                  `#include <common>
                  attribute vec3 aFurNormal;
                  attribute float aFurLenScale;
                  attribute vec3 aFurFlow;
                  uniform float uFurOffset;
                  uniform float uLayerFrac;
                  varying float vFurLenScale;`
                )
                .replace(
                  "#include <begin_vertex>",
                  `#include <begin_vertex>
                  vFurLenScale = aFurLenScale;
                  vec3 combDir = normalize(aFurNormal + aFurFlow * (0.85 * uLayerFrac));
                  transformed += combDir * (uFurOffset * aFurLenScale);`
                );

              shader.fragmentShader = shader.fragmentShader
                .replace(
                  "#include <common>",
                  `#include <common>
                  uniform sampler2D uFurMap;
                  uniform float uLayerFrac;
                  varying float vFurLenScale;`
                )
                .replace(
                  "#include <alphatest_fragment>",
                  `#include <alphatest_fragment>
                  if (vFurLenScale < 0.04) discard;

                  vec2 fuv = vMapUv;
                  float lockStrands = texture2D(uFurMap, fuv * 10.5).r;
                  float fineStrands = texture2D(uFurMap, fuv * 21.0).r;
                  float furDensity = lockStrands * 0.62 + fineStrands * 0.38;

                  float threshold = pow(uLayerFrac, 0.76) * 0.90 + 0.04;
                  if (furDensity < threshold) discard;

                  // Deep warm root-to-tip coat AO + delicate sunlit rim halo (zero chalky washout)
                  float ao = mix(0.24, 1.04, pow(uLayerFrac, 0.76));
                  diffuseColor.rgb *= ao;

                  float rim = 0.0;
                  #ifndef FLAT_SHADED
                    vec3 fn = normalize(vNormal);
                    vec3 fv = normalize(vViewPosition);
                    rim = pow(clamp(1.0 - abs(dot(fn, fv)), 0.0, 1.0), 2.5);
                  #endif
                  diffuseColor.rgb += vec3(0.11, 0.072, 0.025) * (rim * uLayerFrac) + vec3(0.020, 0.012, 0.004) * uLayerFrac;`
                );
            };

            shellMaterials.push(shellMat);

            const shellMesh = new THREE.SkinnedMesh(baseSkinned.geometry, shellMat);
            shellMesh.position.copy(baseSkinned.position);
            shellMesh.rotation.copy(baseSkinned.rotation);
            shellMesh.scale.copy(baseSkinned.scale);
            shellMesh.bind(baseSkinned.skeleton, baseSkinned.bindMatrix.clone());
            shellMesh.castShadow = false;
            shellMesh.receiveShadow = false;
            shellMesh.frustumCulled = baseSkinned.frustumCulled;
            shellMesh.renderOrder = layer;
            parentObj.add(shellMesh);
          }
        });

        shellMaterials.push(studioMat);

        // Anchor point right at the dog's mouth opening for hover detection
        if (bones["Dog_Neck_TopSHJnt"]) {
          mouthAnchor = new THREE.Object3D();
          mouthAnchor.position.set(0, 0.3394, 0.0936);
          bones["Dog_Neck_TopSHJnt"].add(mouthAnchor);
        }

        // Cute curved moist pink puppy tongue tucked inside jaw (visible only when mouth opens)
        if (bones["Dog_Head_JawSHJnt"]) {
          tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
          tongueMesh.position.set(0, 0.115, 0.004);
          tongueMesh.rotation.set(-0.22, 0, 0);
          tongueMesh.scale.set(0.01, 0.01, 0.01);
          tongueMesh.visible = false;
          bones["Dog_Head_JawSHJnt"].add(tongueMesh);
        }

        dogMasterGroup.add(model);
        setIsLoading(false);
      },
      undefined,
      (error) => {
        console.error("Error loading dog_animated.glb:", error);
      }
    );

    // -------------------------------------------------------------
    // 5. CURSOR TRACKING & LOCOMOTION ENGINE (RESTORED WORKING)
    // -------------------------------------------------------------
    const targetPos = {
      x: 0,
      y: FLOOR_Y,
      z: 0.3,
    };

    const currentPos = {
      x: 0,
      y: FLOOR_Y,
      z: 0.3,
      speed: 0,
      rotationY: 0,
      rotationZ: 0,
      turnYaw: 0,
      trotPhase: 0,
      wagPhase: 0,
      breathPhase: 0,
      normX: 0,
      normY: 0,
      lookYaw: 0,
      lookPitch: 0,
      locomotionWeight: 0,
      mouthHover: 0,
    };

    let lastMouseMoveTime = performance.now();
    let isUserControlling = false;
    let isPointerInside = false;
    let isHoveringMouth = false;
    const mouthWorldVec = new THREE.Vector3();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const inView = rect.bottom > 20 && rect.top < window.innerHeight;
      if (!inView) return;

      isPointerInside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (!isPointerInside && isHoveringMouth) {
        isHoveringMouth = false;
        container.style.cursor = "default";
      }

      lastMouseMoveTime = performance.now();
      isUserControlling = true;

      const normX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1));
      const normY = -Math.max(-1, Math.min(1, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1));

      currentPos.normX = normX;
      currentPos.normY = normY;

      if (isHoveringMouth) {
        // Hold position steadily under the cursor while its mouth is open
        targetPos.x = currentPos.x;
        targetPos.z = currentPos.z;
        targetPos.y = FLOOR_Y;
        return;
      }

      const vHeightAtDog = 2 * (camera.position.z - 0.3) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const vWidthAtDog = vHeightAtDog * camera.aspect;
      const maxDogX = Math.max(2.4, vWidthAtDog / 2 - 1.2);

      targetPos.x = THREE.MathUtils.clamp(normX * maxDogX, -maxDogX, maxDogX);
      targetPos.z = THREE.MathUtils.clamp(0.35 - normY * 0.95, -0.85, 1.35);
      targetPos.y = FLOOR_Y;
    };

    const handlePointerLeave = () => {
      isPointerInside = false;
      if (isHoveringMouth) {
        isHoveringMouth = false;
        container.style.cursor = "default";
      }
      // Freeze target at current position so dog never walks or turns head automatically
      targetPos.x = currentPos.x;
      targetPos.z = currentPos.z;
      targetPos.y = FLOOR_Y;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    const AXIS_X = new THREE.Vector3(1, 0, 0);
    const AXIS_INV_X = new THREE.Vector3(-1, 0, 0);
    const AXIS_Z = new THREE.Vector3(0, 0, 1);
    const AXIS_Y = new THREE.Vector3(0, 1, 0);

    const rotateBoneAxis = (name: string, axis: THREE.Vector3, angle: number) => {
      const bone = bones[name];
      const q0 = initialQuats[name];
      if (!bone || !q0) return;
      const delta = new THREE.Quaternion().setFromAxisAngle(axis, angle);
      bone.quaternion.copy(q0).premultiply(delta);
    };

    const rotateBoneEuler = (name: string, pitch: number, yaw: number = 0, roll: number = 0) => {
      const bone = bones[name];
      const q0 = initialQuats[name];
      if (!bone || !q0) return;
      const delta = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll));
      bone.quaternion.copy(q0).premultiply(delta);
    };

    // -------------------------------------------------------------
    // 6. SMOOTH RENDER LOOP (INTERSECTION-GATED)
    // -------------------------------------------------------------
    let animId = 0;
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      animId = requestAnimationFrame(animate);

      const dt = Math.min((currentTime - lastTime) / 1000, 0.05);
      lastTime = currentTime;

      const dx = targetPos.x - currentPos.x;
      const dz = targetPos.z - currentPos.z;
      const dist = Math.hypot(dx, dz);

      const MAX_WALK_SPEED = 2.45;
      const ACCELERATION = 3.3;
      const DECELERATION = 4.2;
      const STOP_RADIUS = 0.10;
      const SLOW_RADIUS = 1.35;

      let desiredSpeed = 0;
      if (dist > STOP_RADIUS) {
        if (dist < SLOW_RADIUS) {
          const t = dist / SLOW_RADIUS;
          desiredSpeed = MAX_WALK_SPEED * (t * (2 - t));
        } else {
          desiredSpeed = MAX_WALK_SPEED;
        }
      }

      if (currentPos.speed < desiredSpeed) {
        currentPos.speed = Math.min(desiredSpeed, currentPos.speed + ACCELERATION * dt);
      } else {
        currentPos.speed = Math.max(desiredSpeed, currentPos.speed - DECELERATION * dt);
      }

      if (currentPos.speed > 0.01 && dist > 0.02) {
        const moveDist = Math.min(currentPos.speed * dt, dist);
        const dirX = dx / dist;
        const dirZ = dz / dist;
        currentPos.x += dirX * moveDist;
        currentPos.z += dirZ * moveDist;
      }
      currentPos.y = FLOOR_Y;

      const targetWeight = THREE.MathUtils.clamp(currentPos.speed / (MAX_WALK_SPEED * 0.75), 0.0, 1.0);
      currentPos.locomotionWeight = THREE.MathUtils.damp(currentPos.locomotionWeight, targetWeight, 7.5, dt);
      const lw = currentPos.locomotionWeight;

      let targetHeading = currentPos.rotationY;
      if (dist > 0.20 && currentPos.speed > 0.08) {
        const moveAngle = Math.atan2(dx, dz);
        let diff = moveAngle - currentPos.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        targetHeading = currentPos.rotationY + diff;
      } else {
        const idleAngle = THREE.MathUtils.clamp(currentPos.normX * 0.28, -0.36, 0.36);
        let diff = idleAngle - currentPos.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        targetHeading = currentPos.rotationY + diff;
      }

      currentPos.rotationY = THREE.MathUtils.damp(currentPos.rotationY, targetHeading, 6.2, dt);

      const moveSign = dx > 0 ? 1 : -1;
      const targetBank = -moveSign * 0.05 * lw;
      currentPos.rotationZ = THREE.MathUtils.damp(currentPos.rotationZ, targetBank, 5.5, dt);
      currentPos.turnYaw = THREE.MathUtils.damp(currentPos.turnYaw, (targetHeading - currentPos.rotationY) * 0.25, 5.5, dt);

      // Detect cursor hovering directly over the dog's mouth/snout in normalized screen space
      let nextMouthHover = false;
      if (isPointerInside && mouthAnchor) {
        dogMasterGroup.updateMatrixWorld(true);
        mouthAnchor.getWorldPosition(mouthWorldVec);
        mouthWorldVec.project(camera);
        if (mouthWorldVec.z >= -1 && mouthWorldVec.z <= 1) {
          const dxM = (currentPos.normX - mouthWorldVec.x) * camera.aspect;
          const dyM = currentPos.normY - mouthWorldVec.y;
          const mouthDist = Math.hypot(dxM, dyM);
          const hitRadius = isHoveringMouth ? 0.28 : 0.23;
          nextMouthHover = mouthDist < hitRadius;
        }
      }
      if (nextMouthHover !== isHoveringMouth) {
        isHoveringMouth = nextMouthHover;
        container.style.cursor = isHoveringMouth ? "pointer" : "default";
        if (isHoveringMouth) {
          targetPos.x = currentPos.x;
          targetPos.z = currentPos.z;
          targetPos.y = FLOOR_Y;
        }
      }
      currentPos.mouthHover = THREE.MathUtils.damp(
        currentPos.mouthHover,
        isHoveringMouth ? 1.0 : 0.0,
        13.0,
        dt
      );

      if (currentPos.speed > 0.04) {
        currentPos.trotPhase += (currentPos.speed * 2.16 + 1.44) * 2.2 * dt;
      }
      currentPos.wagPhase += dt * (5.0 + 4.5 * currentPos.mouthHover);
      currentPos.breathPhase += dt * 2.6;

      const p = currentPos.trotPhase;
      const legSwing = 0.44 * lw;
      const kneeBend = 0.54 * lw;
      const ankleBend = 0.22 * lw;

      rotateBoneAxis("Dog_l_FrontLeg_HipSHJnt", AXIS_X, Math.sin(p) * legSwing);
      rotateBoneAxis("Dog_l_FrontLeg_KneeSHJnt", AXIS_INV_X, Math.max(0, Math.cos(p)) * kneeBend);
      rotateBoneAxis("Dog_l_FrontLeg_AnkleSHJnt", AXIS_INV_X, Math.max(0, Math.cos(p)) * ankleBend);

      rotateBoneAxis("Dog_r_HindLeg_HipSHJnt", AXIS_Z, Math.sin(p) * legSwing);
      rotateBoneAxis("Dog_r_HindLeg_Knee1SHJnt", AXIS_INV_X, Math.max(0, Math.cos(p)) * kneeBend);
      rotateBoneAxis("Dog_r_HindLeg_AnkleSHJnt", AXIS_INV_X, Math.max(0, -Math.sin(p)) * 0.32 * lw);

      rotateBoneAxis("Dog_r_FrontLeg_HipSHJnt", AXIS_X, Math.sin(p + Math.PI) * legSwing);
      rotateBoneAxis("Dog_r_FrontLeg_KneeSHJnt", AXIS_INV_X, Math.max(0, Math.cos(p + Math.PI)) * kneeBend);
      rotateBoneAxis("Dog_r_FrontLeg_AnkleSHJnt", AXIS_INV_X, Math.max(0, Math.cos(p + Math.PI)) * ankleBend);

      rotateBoneAxis("Dog_l_HindLeg_HipSHJnt", AXIS_Z, Math.sin(p + Math.PI) * legSwing);
      rotateBoneAxis("Dog_l_HindLeg_Knee1SHJnt", AXIS_INV_X, Math.max(0, Math.cos(p + Math.PI)) * kneeBend);
      rotateBoneAxis("Wolf_l_HindLeg_AnkleSHJnt", AXIS_INV_X, Math.max(0, -Math.sin(p + Math.PI)) * 0.32 * lw);

      const strideBounce = -Math.sin(p * 2) * 0.024 * lw;
      const breathBounce = Math.sin(currentPos.breathPhase) * 0.006 * (1.0 - lw);

      if (bones["DogROOTSHJnt"] && initialPositions["DogROOTSHJnt"]) {
        bones["DogROOTSHJnt"].position.y = initialPositions["DogROOTSHJnt"].y + strideBounce + breathBounce;
      }

      rotateBoneAxis("Dog_Spine_TopSHJnt", AXIS_X, Math.cos(p * 2) * 0.022 * lw);
      rotateBoneAxis("DogROOTSHJnt", AXIS_Y, Math.sin(p) * 0.08 * lw);
      rotateBoneAxis("Dog_Spine_TopSHJnt", AXIS_Y, -Math.sin(p) * 0.06 * lw);

      const tailBones = ["Dog_Tail_01_02SHJnt", "Dog_Tail_01_03SHJnt", "Dog_Tail_01_04SHJnt", "Dog_Tail_01_05SHJnt"];
      const idleTailWag = Math.sin(currentPos.wagPhase * 2.5) * 0.18 * (1.0 - lw);

      tailBones.forEach((tName, i) => {
        const lag = i * 0.18;
        const dynamicTailWag = Math.sin(p - 0.4 - lag) * 0.20 * lw + currentPos.turnYaw * 0.22 * (1.0 + i * 0.15) * lw;
        rotateBoneAxis(tName, AXIS_Y, dynamicTailWag + idleTailWag * (1.0 + i * 0.2));
      });

      const baseJawAngle = THREE.MathUtils.lerp(
        0.02 + Math.sin(currentPos.breathPhase * 2.6) * 0.015,
        0.12 + Math.sin(p * 2) * 0.04,
        lw
      );
      const openMouthAngle = 0.78 + Math.sin(currentPos.wagPhase * 3.0) * 0.035;
      const jawAngle = THREE.MathUtils.lerp(baseJawAngle, openMouthAngle, currentPos.mouthHover);
      rotateBoneAxis("Dog_Head_JawSHJnt", AXIS_X, jawAngle);

      if (tongueMesh) {
        const showTongue = currentPos.mouthHover > 0.08;
        tongueMesh.visible = showTongue;
        if (showTongue) {
          const tScale = THREE.MathUtils.smoothstep(currentPos.mouthHover, 0.08, 0.92);
          tongueMesh.scale.set(1.12 * tScale, 1.38 * tScale, 0.36 * tScale);
        }
      }

      const earPerk = currentPos.mouthHover * 0.09;
      rotateBoneAxis("Dog_l_Ear_01_01SHJnt", AXIS_Z, Math.sin(p * 2 - 0.4) * 0.28 * lw + earPerk);
      rotateBoneAxis("Dog_r_Ear_01_01SHJnt", AXIS_Z, -Math.sin(p * 2 - 0.4) * 0.28 * lw - earPerk);

      const cursorOffset = currentPos.normX - currentPos.x / 6.5;
      const targetLookYaw = THREE.MathUtils.clamp(cursorOffset * 0.45 - currentPos.rotationY * 0.35, -0.45, 0.45);
      const targetLookPitch = THREE.MathUtils.clamp(-currentPos.normY * 0.16, -0.14, 0.12);

      currentPos.lookYaw = THREE.MathUtils.damp(currentPos.lookYaw, targetLookYaw, 7.8, dt);
      currentPos.lookPitch = THREE.MathUtils.damp(currentPos.lookPitch, targetLookPitch, 7.8, dt);

      const headBob = Math.cos(p * 2) * 0.03 * lw;
      rotateBoneEuler("Dog_Neck_01SHJnt", currentPos.lookPitch * 0.40 + headBob, currentPos.lookYaw * 0.40);
      rotateBoneEuler("Dog_Neck_TopSHJnt", currentPos.lookPitch * 0.60, currentPos.lookYaw * 0.60, currentPos.lookYaw * 0.05);

      dogMasterGroup.position.set(currentPos.x, currentPos.y, currentPos.z);
      dogMasterGroup.rotation.y = currentPos.rotationY;
      dogMasterGroup.rotation.z = currentPos.rotationZ;

      aoShadow.position.x = currentPos.x;
      aoShadow.position.z = currentPos.z;
      aoShadow.rotation.z = currentPos.rotationY;

      renderer.render(scene, camera);
    };

    let isVisible = false;
    const startRenderLoop = () => {
      if (!isVisible && !isDisposed) {
        isVisible = true;
        lastTime = performance.now();
        animId = requestAnimationFrame(animate);
      }
    };

    const stopRenderLoop = () => {
      isVisible = false;
      cancelAnimationFrame(animId);
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          startRenderLoop();
        } else {
          stopRenderLoop();
        }
      },
      { rootMargin: "40px 0px" }
    );
    intersectionObserver.observe(container);

    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      if (newW === 0 || newH === 0) return;
      updateCameraFraming(newW, newH);
      const nextMaxDpr = newW < 768 ? 1 : 1.5;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nextMaxDpr));
      renderer.setSize(newW, newH);
      if (isVisible) {
        renderer.render(scene, camera);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      isDisposed = true;
      stopRenderLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
      floorGeo.dispose();
      floorMat.dispose();
      floorTileTexture.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      aoGeo.dispose();
      aoMat.dispose();
      aoTex?.dispose();
      furNormal.dispose();
      furRoughness.dispose();
      furStrandTex.dispose();
      furDiffuse.dispose();
      tongueGeo.dispose();
      tongueMat.dispose();
      shellMaterials.forEach((m) => m.dispose());
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[520px] sm:h-[500px] md:h-[540px] lg:h-[580px] overflow-hidden select-none cursor-default flex items-center justify-center bg-[#EAE3DB] bg-dots-pattern"
      style={{
        backgroundColor: "#EAE3DB",
      }}
    >
      {/* Subtle Studio Star Ornaments */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <span
          className="hidden sm:inline absolute top-10 left-[14%] text-blue-500/35 text-sm animate-pulse"
          style={{ animationDuration: "3.2s" }}
        >
          ✦
        </span>
        <span
          className="hidden sm:inline absolute top-16 right-[18%] text-[#2563EB]/40 text-base animate-pulse"
          style={{ animationDuration: "4.2s" }}
        >
          ✦
        </span>
        <span
          className="absolute bottom-28 left-[16%] sm:left-[22%] text-amber-600/30 text-xs animate-pulse"
          style={{ animationDuration: "2.6s" }}
        >
          ✦
        </span>
        <span
          className="absolute bottom-16 right-[14%] sm:right-[20%] text-blue-600/35 text-xs animate-pulse"
          style={{ animationDuration: "3.6s" }}
        >
          ✦
        </span>
      </div>

      {/* Top Overlay Header: Responsive layout that never crowds on phone */}
      <div className="absolute top-6 sm:top-10 inset-x-5 sm:inset-x-10 lg:inset-x-16 z-30 pointer-events-none flex items-start justify-between gap-4">
        {/* Top-Left Block: Logo & Tagline */}
        <div className="pointer-events-auto flex flex-col items-start max-w-[165px] sm:max-w-xs text-left">
          <Link
            href="/"
            className="flex items-center transition-opacity hover:opacity-85"
            aria-label="Make My Vid Home"
          >
            <img
              src="https://storage.googleapis.com/mkv_imagesbackend/navbar_logo/677e52686d8ba_navbarlogo.png"
              alt="MAKE MY VID"
              className="h-6 sm:h-8 w-auto object-contain"
            />
          </Link>

          <p
            className="text-black font-bold text-[11px] sm:text-sm tracking-wide mt-2 leading-snug sm:leading-relaxed"
            style={{ color: "#000000" }}
          >
            ELEVATING/ EMPOWERING/ EVOLVING Brands through videos.
          </p>
        </div>

        {/* Right Block: Directory Navigation Columns */}
        <div className="pointer-events-auto flex items-start gap-5 sm:gap-14 lg:gap-20 text-left">
          {/* Column 1: Home, About, Join Us, Blogs */}
          <div className="flex flex-col gap-2 sm:gap-3.5">
            <Link
              href="/"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Home
            </Link>
            <Link
              href="/about"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              About
            </Link>
            <Link
              href="/join-us"
              className="text-left text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Join Us
            </Link>
            <Link
              href="/blogs"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Blogs
            </Link>
          </div>

          {/* Column 2: Projects, Services, Support */}
          <div className="flex flex-col gap-2 sm:gap-3.5">
            <Link
              href="/projects"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Projects
            </Link>
            <Link
              href="/services"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Services
            </Link>
            <Link
              href="/support"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Support
            </Link>
          </div>
        </div>
      </div>

      {/* 100% Unified WebGL Canvas (Floor, Shadow, Typography & Studio Dog) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full z-20 pointer-events-none"
      />

      {/* Subtle loading state */}
      {isLoading && (
        <div className="absolute inset-0 z-25 flex items-center justify-center pointer-events-none bg-[#EAE3DB]/60 backdrop-blur-xs">
          <div className="flex items-center gap-2 text-zinc-700 font-mono text-xs uppercase tracking-widest font-semibold">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
            Preparing Studio Companion...
          </div>
        </div>
      )}
    </div>
  );
};
