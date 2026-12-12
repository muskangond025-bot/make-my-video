"use client";

import React, { useEffect, useRef, useState } from "react";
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
    furNormal.wrapS = THREE.RepeatWrapping;
    furNormal.wrapT = THREE.RepeatWrapping;

    const furRoughness = textureLoader.load("/textures/glb_extracted/roughness.png");
    furRoughness.flipY = false;
    furRoughness.wrapS = THREE.RepeatWrapping;
    furRoughness.wrapT = THREE.RepeatWrapping;

    const furDiffuse = textureLoader.load("/textures/dog_bandhu_brown.jpg?v=bandhu-v1");
    furDiffuse.colorSpace = THREE.SRGBColorSpace;
    furDiffuse.flipY = false;
    furDiffuse.wrapS = THREE.RepeatWrapping;
    furDiffuse.wrapT = THREE.RepeatWrapping;
    furDiffuse.anisotropy = 8;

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
          normalScale: new THREE.Vector2(0.9, 0.9),
          roughnessMap: furRoughness,
          roughness: 0.88,
          metalness: 0.0,
          envMapIntensity: 0.8,
          sheen: 0.45,
          sheenRoughness: 0.64,
          sheenColor: new THREE.Color(0xe8be99),
          fog: false,
        });

        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.material = studioMat;
          }
          if ((child as THREE.Bone).isBone) {
            const bone = child as THREE.Bone;
            bones[bone.name] = bone;
            initialQuats[bone.name] = bone.quaternion.clone();
            initialPositions[bone.name] = bone.position.clone();
          }
        });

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
    };

    let lastMouseMoveTime = performance.now();
    let isUserControlling = false;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const inView = rect.bottom > 20 && rect.top < window.innerHeight;
      if (!inView) return;

      lastMouseMoveTime = performance.now();
      isUserControlling = true;

      const normX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1));
      const normY = -Math.max(-1, Math.min(1, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1));

      currentPos.normX = normX;
      currentPos.normY = normY;

      const vHeightAtDog = 2 * (camera.position.z - 0.3) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const vWidthAtDog = vHeightAtDog * camera.aspect;
      const maxDogX = Math.max(2.4, vWidthAtDog / 2 - 1.2);

      targetPos.x = THREE.MathUtils.clamp(normX * maxDogX, -maxDogX, maxDogX);
      targetPos.z = THREE.MathUtils.clamp(0.35 - normY * 0.95, -0.85, 1.35);
      targetPos.y = FLOOR_Y;
    };

    const handlePointerLeave = () => {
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

      if (currentPos.speed > 0.04) {
        currentPos.trotPhase += (currentPos.speed * 2.16 + 1.44) * 2.2 * dt;
      }
      currentPos.wagPhase += dt * 5.0;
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

      const jawAngle = THREE.MathUtils.lerp(
        0.18 + Math.sin(currentPos.breathPhase * 2.8) * 0.04,
        0.26 + Math.sin(p * 2) * 0.08,
        lw
      );
      rotateBoneAxis("Dog_Head_JawSHJnt", AXIS_X, jawAngle);
      rotateBoneAxis("Dog_l_Ear_01_01SHJnt", AXIS_Z, Math.sin(p * 2 - 0.4) * 0.28 * lw);
      rotateBoneAxis("Dog_r_Ear_01_01SHJnt", AXIS_Z, -Math.sin(p * 2 - 0.4) * 0.28 * lw);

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
      furDiffuse.dispose();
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
          <a
            href="/"
            className="flex items-center transition-opacity hover:opacity-85"
            aria-label="Make My Vid Home"
          >
            <img
              src="https://storage.googleapis.com/mkv_imagesbackend/navbar_logo/677e52686d8ba_navbarlogo.png"
              alt="MAKE MY VID"
              className="h-6 sm:h-8 w-auto object-contain"
            />
          </a>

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
            <a
              href="/"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Home
            </a>
            <a
              href="#about"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              About
            </a>
            <button
              type="button"
              onClick={onJoinUs}
              className="text-left text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200 cursor-pointer"
              style={{ color: "#000000" }}
            >
              Join Us
            </button>
            <a
              href="#archive"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Blogs
            </a>
          </div>

          {/* Column 2: Projects, Services, Support */}
          <div className="flex flex-col gap-2 sm:gap-3.5">
            <a
              href="#projects"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Projects
            </a>
            <a
              href="#expertise"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Services
            </a>
            <a
              href="#faq"
              className="text-xs sm:text-base font-bold text-black hover:text-blue-600 transition-colors duration-200"
              style={{ color: "#000000" }}
            >
              Support
            </a>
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
