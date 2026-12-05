import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  sphereGeometry,
  torusGeometry,
  boxGeometry,
  cylinderGeometry,
  capsuleGeometry,
  lowPolySphereGeometry,
  lowPolyTorusGeometry,
  lowPolyBoxGeometry,
  lowPolyCylinderGeometry,
} from './geometries';
import {
  clayMaterial,
  forestMaterial,
  sandMaterial,
  surfaceMaterial,
  applyMaterialMode,
} from './materials';
import { DAMPING } from './constants';
import { scrollStore } from '../hooks/useScrollProgress';
import { mouseStore } from './mouseStore';
import { interactive3DStore } from './interactiveStore';

// Desktop cluster items configuration (right side of viewport)
const DESKTOP_ITEMS = [
  {
    geometry: sphereGeometry,
    material: forestMaterial,
    basePos: [2.2, -0.4, 0.1],
    baseRot: [0, 0, 0],
    scale: 0.88,
    parallaxFactor: 0.25,
    delay: 0.0,
  },
  {
    geometry: cylinderGeometry,
    material: clayMaterial,
    basePos: [1.3, -0.3, 0.4],
    baseRot: [0.15, 0.4, 0.1],
    scale: 0.72,
    parallaxFactor: 0.35,
    delay: 0.08,
  },
  {
    geometry: torusGeometry,
    material: surfaceMaterial,
    basePos: [2.7, 0.6, -0.2],
    baseRot: [0.75, 0.4, 0.2],
    scale: 0.78,
    parallaxFactor: 0.2,
    delay: 0.14,
  },
  {
    geometry: capsuleGeometry,
    material: clayMaterial,
    basePos: [3.3, -0.7, 0.2],
    baseRot: [-0.2, 0.15, 0.3],
    scale: 0.62,
    parallaxFactor: 0.3,
    delay: 0.2,
  },
  {
    geometry: boxGeometry,
    material: forestMaterial,
    basePos: [1.7, 0.85, -0.4],
    baseRot: [0.35, 0.65, -0.2],
    scale: 0.6,
    parallaxFactor: 0.15,
    delay: 0.25,
  },
  {
    geometry: sphereGeometry,
    material: sandMaterial,
    basePos: [0.95, -1.0, 0.6],
    baseRot: [0, 0, 0],
    scale: 0.36,
    parallaxFactor: 0.45,
    delay: 0.3,
  },
];

// Mobile cluster items configuration (3 shapes, compact layout)
const MOBILE_ITEMS = [
  {
    geometry: lowPolySphereGeometry,
    material: forestMaterial,
    basePos: [1.1, 0.6, -0.5],
    baseRot: [0, 0, 0],
    scale: 0.55,
    parallaxFactor: 0.0,
    delay: 0.0,
  },
  {
    geometry: lowPolyCylinderGeometry,
    material: clayMaterial,
    basePos: [0.5, 0.4, -0.3],
    baseRot: [0.15, 0.3, 0.1],
    scale: 0.42,
    parallaxFactor: 0.0,
    delay: 0.08,
  },
  {
    geometry: lowPolyTorusGeometry,
    material: surfaceMaterial,
    basePos: [1.4, 1.1, -0.8],
    baseRot: [0.7, 0.4, 0.2],
    scale: 0.46,
    parallaxFactor: 0.0,
    delay: 0.14,
  },
];

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, option, [role="dialog"], header, nav';

/**
 * HeroCluster - Interactive 3D Spatial Geometry with direct drag/throw physics,
 * click bounce impulses, material morphing, and smooth reset back to formation.
 */
export function HeroCluster({ isReady, isMobile, isLowPower, prefersReducedMotion }) {
  const { camera } = useThree();
  const groupRef = useRef(null);
  const itemsRef = useRef([]);
  const entranceProgressRef = useRef(prefersReducedMotion ? 1 : 0);
  const explodeOffsets = useRef([]);

  // Per-shape interactive drag, velocity glide, spin torque, and click bounce state
  const userOffsetsRef = useRef([]);
  const velocitiesRef = useRef([]);
  const spinOffsetsRef = useRef([]);
  const spinVelRef = useRef([]);
  const bounceRef = useRef([]);
  const isResettingRef = useRef(false);
  const lastResetNonceRef = useRef(interactive3DStore.resetNonce);

  const dragRef = useRef({
    activeIndex: null,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    totalMoved: 0,
    velX: 0,
    velY: 0,
    plane: new THREE.Plane(),
    grabOffset: new THREE.Vector3(),
  });

  const isCompact = isMobile || isLowPower;
  const items = isCompact ? MOBILE_ITEMS : DESKTOP_ITEMS;

  const initShapePhysicsArrays = (count) => {
    userOffsetsRef.current = Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0 }));
    velocitiesRef.current = Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0 }));
    spinOffsetsRef.current = Array.from({ length: count }, () => ({ x: 0, y: 0 }));
    spinVelRef.current = Array.from({ length: count }, () => ({ x: 0, y: 0 }));
    bounceRef.current = Array.from({ length: count }, () => 0);
  };

  useEffect(() => {
    itemsRef.current.length = items.length;
    initShapePhysicsArrays(items.length);

    explodeOffsets.current = items.map(() => ({
      x: (Math.random() - 0.3) * 3.5 + 1.0,
      y: (Math.random() - 0.5) * 3.5,
      z: (Math.random() - 0.5) * 3.5,
    }));

    const unsubscribe = interactive3DStore.subscribe(() => {
      applyMaterialMode(interactive3DStore.materialMode);
      if (interactive3DStore.resetNonce !== lastResetNonceRef.current) {
        lastResetNonceRef.current = interactive3DStore.resetNonce;
        isResettingRef.current = true;
        velocitiesRef.current.forEach((v) => {
          v.x = 0;
          v.y = 0;
          v.z = 0;
        });
      }
    });

    return () => unsubscribe();
  }, [items.length]);

  // Direct window-level raycast drag & click interaction so UI controls & scroll stay unaffected
  useEffect(() => {
    if (typeof window === 'undefined' || !isReady || prefersReducedMotion) return;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const camDir = new THREE.Vector3();
    const worldPos = new THREE.Vector3();
    const intersectPt = new THREE.Vector3();
    const localTarget = new THREE.Vector3();

    const getHeroVisibility = () => {
      const rawHero = scrollStore.sectionProgress.hero ?? 0.5;
      const heroScroll = Math.max(0, Math.min(1, (rawHero - 0.5) * 2));
      return heroScroll < 0.72;
    };

    const setBodyCursor = (value) => {
      if (document.body.style.cursor !== value) {
        document.body.style.cursor = value;
      }
    };

    const clampWorldOffset = (index, ox, oy) => {
      const base = items[index].basePos;
      const dist = Math.max(1.5, camera.position.z - base[2]);
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
      const halfW = halfH * (window.innerWidth / Math.max(1, window.innerHeight));

      const maxX = halfW * 0.86 - base[0];
      const minX = -halfW * 0.86 - base[0];
      const maxY = halfH * 0.8 - base[1];
      const minY = -halfH * 0.8 - base[1];

      return {
        x: Math.max(minX, Math.min(maxX, ox)),
        y: Math.max(minY, Math.min(maxY, oy)),
      };
    };

    const hitTestMeshes = (clientX, clientY) => {
      if (!getHeroVisibility()) return null;
      const meshes = itemsRef.current.filter(Boolean);
      if (!meshes.length) return null;

      ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (!hits.length) return null;

      const idx = itemsRef.current.indexOf(hits[0].object);
      return idx >= 0 ? { index: idx, mesh: hits[0].object } : null;
    };

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target && typeof e.target.closest === 'function' && e.target.closest(INTERACTIVE_SELECTOR)) {
        return;
      }

      const hit = hitTestMeshes(e.clientX, e.clientY);
      if (!hit) return;

      isResettingRef.current = false;
      hit.mesh.getWorldPosition(worldPos);
      camera.getWorldDirection(camDir);
      dragRef.current.plane.setFromNormalAndCoplanarPoint(camDir, worldPos);

      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(dragRef.current.plane, intersectPt)) {
        dragRef.current.grabOffset.copy(worldPos).sub(intersectPt);
      } else {
        dragRef.current.grabOffset.set(0, 0, 0);
      }

      dragRef.current.activeIndex = hit.index;
      dragRef.current.pointerId = e.pointerId;
      dragRef.current.startX = e.clientX;
      dragRef.current.startY = e.clientY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.lastTime = performance.now();
      dragRef.current.totalMoved = 0;
      dragRef.current.velX = 0;
      dragRef.current.velY = 0;

      // Cancel active residual glide on this shape while grabbed
      const vel = velocitiesRef.current[hit.index];
      if (vel) {
        vel.x = 0;
        vel.y = 0;
      }

      interactive3DStore.setHoveredShape(hit.index);
      document.body.style.userSelect = 'none';
      setBodyCursor('grabbing');
    };

    const onPointerMove = (e) => {
      const drag = dragRef.current;

      if (drag.activeIndex !== null) {
        if (drag.pointerId !== null && e.pointerId !== drag.pointerId) return;

        const now = performance.now();
        const dt = Math.max(0.004, (now - drag.lastTime) / 1000);
        const dxPx = e.clientX - drag.lastX;
        const dyPx = e.clientY - drag.lastY;
        drag.totalMoved += Math.hypot(dxPx, dyPx);
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        drag.lastTime = now;

        ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);

        if (groupRef.current && raycaster.ray.intersectPlane(drag.plane, intersectPt)) {
          localTarget.copy(intersectPt).add(drag.grabOffset);
          groupRef.current.worldToLocal(localTarget);

          const base = items[drag.activeIndex].basePos;
          const clamped = clampWorldOffset(
            drag.activeIndex,
            localTarget.x - base[0],
            localTarget.y - base[1]
          );

          const curOffset = userOffsetsRef.current[drag.activeIndex];
          if (curOffset) {
            const instVx = (clamped.x - curOffset.x) / dt;
            const instVy = (clamped.y - curOffset.y) / dt;
            drag.velX = THREE.MathUtils.lerp(drag.velX, instVx, 0.45);
            drag.velY = THREE.MathUtils.lerp(drag.velY, instVy, 0.45);

            curOffset.x = clamped.x;
            curOffset.y = clamped.y;

            // Impart subtle physical tumble spin matching pointer drag direction
            const sv = spinVelRef.current[drag.activeIndex];
            if (sv) {
              sv.y = THREE.MathUtils.clamp(sv.y + dxPx * 0.014, -7, 7);
              sv.x = THREE.MathUtils.clamp(sv.x + dyPx * 0.014, -7, 7);
            }
          }

          if (drag.totalMoved > 6) {
            interactive3DStore.setHasMovedShapes(true);
          }
        }
        return;
      }

      // Passive hover detection
      if (e.target && typeof e.target.closest === 'function' && e.target.closest(INTERACTIVE_SELECTOR)) {
        interactive3DStore.setHoveredShape(null);
        setBodyCursor('');
        return;
      }

      const hit = hitTestMeshes(e.clientX, e.clientY);
      if (hit) {
        interactive3DStore.setHoveredShape(hit.index);
        setBodyCursor('grab');
      } else {
        interactive3DStore.setHoveredShape(null);
        setBodyCursor('');
      }
    };

    const endDrag = (e) => {
      const drag = dragRef.current;
      if (drag.activeIndex === null) return;
      if (e && drag.pointerId !== null && e.pointerId !== drag.pointerId) return;

      const idx = drag.activeIndex;
      const moved = drag.totalMoved;

      document.body.style.userSelect = '';
      setBodyCursor('grab');

      if (moved < 7) {
        // Click/tap: tactile bounce + spin impulse + gentle cluster burst
        bounceRef.current[idx] = 1.0;
        const sv = spinVelRef.current[idx];
        if (sv) {
          sv.x += (Math.random() - 0.5) * 5.0;
          sv.y += (Math.random() - 0.5) * 5.0;
        }
        interactive3DStore.triggerExplode();
      } else {
        // Released drag: transfer damped throw inertia
        const vel = velocitiesRef.current[idx];
        if (vel) {
          vel.x = THREE.MathUtils.clamp(drag.velX * 0.42, -5.5, 5.5);
          vel.y = THREE.MathUtils.clamp(drag.velY * 0.42, -5.5, 5.5);
        }
      }

      drag.activeIndex = null;
      drag.pointerId = null;
    };

    const onDoubleClick = (e) => {
      if (e.target && typeof e.target.closest === 'function' && e.target.closest(INTERACTIVE_SELECTOR)) {
        return;
      }
      const hit = hitTestMeshes(e.clientX, e.clientY);
      if (hit && interactive3DStore.hasMovedShapes) {
        interactive3DStore.resetShapes();
      }
    };

    const onTouchMove = (e) => {
      if (dragRef.current.activeIndex !== null) {
        e.preventDefault();
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', endDrag, { passive: true });
    window.addEventListener('pointercancel', endDrag, { passive: true });
    window.addEventListener('dblclick', onDoubleClick);
    window.addEventListener('touchmove', onTouchMove, { passive: false });

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('dblclick', onDoubleClick);
      window.removeEventListener('touchmove', onTouchMove);
      document.body.style.userSelect = '';
      setBodyCursor('');
      interactive3DStore.setHoveredShape(null);
    };
  }, [camera, items, isReady, prefersReducedMotion]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // 1. Entrance animation interpolation
    const targetEntrance = isReady || prefersReducedMotion ? 1 : 0;
    if (prefersReducedMotion) {
      entranceProgressRef.current = 1;
    } else {
      entranceProgressRef.current = THREE.MathUtils.damp(
        entranceProgressRef.current,
        targetEntrance,
        DAMPING.entrance,
        delta
      );
    }

    const entrance = entranceProgressRef.current;

    // 2. Scroll retreat (zero React re-renders)
    const rawHeroProgress = scrollStore.sectionProgress.hero ?? 0.5;
    const heroScroll = Math.max(0, Math.min(1, (rawHeroProgress - 0.5) * 2));

    const scrollLift = heroScroll * 2.8;
    const scrollZ = -heroScroll * 2.2;
    const entranceDepth = prefersReducedMotion ? 0 : (1 - entrance) * -1.2;
    const scrollScale = Math.max(0, 1 - heroScroll * 1.1);

    // 3. Mouse parallax (desktop idle depth when not actively dragging)
    let mouseX = 0;
    let mouseY = 0;
    if (!isMobile && !isLowPower && !prefersReducedMotion) {
      mouseStore.x = THREE.MathUtils.damp(mouseStore.x, mouseStore.targetX, DAMPING.mouse, delta);
      mouseStore.y = THREE.MathUtils.damp(mouseStore.y, mouseStore.targetY, DAMPING.mouse, delta);
      mouseX = mouseStore.x;
      mouseY = mouseStore.y;
    }

    // 4. Subtle idle float & orbital mode
    const time = prefersReducedMotion ? 0 : state.clock.getElapsedTime();
    const motionMode = interactive3DStore.motionMode;

    const idleY = prefersReducedMotion ? 0 : Math.sin(time * 0.8) * 0.08;
    const idleRotY = prefersReducedMotion ? 0 : Math.sin(time * 0.4) * 0.05;

    groupRef.current.position.y = idleY + scrollLift;
    groupRef.current.position.z = scrollZ + entranceDepth;
    groupRef.current.rotation.y =
      idleRotY + (motionMode === 'orbit' ? time * 0.6 : heroScroll * 0.4);
    groupRef.current.rotation.x = -heroScroll * 0.2;

    const isExploding = motionMode === 'exploded';
    const elapsedSinceImpulse = (Date.now() - interactive3DStore.impulseTime) / 1000;
    const explosionFactor = isExploding
      ? Math.max(0, Math.sin(Math.min(Math.PI, elapsedSinceImpulse * 1.4)))
      : 0;

    let maxRemainingOffset = 0;

    // 5. Integrate per-shape physics, inertia, hover scale, and target position
    items.forEach((item, index) => {
      const mesh = itemsRef.current[index];
      if (!mesh) return;

      const userOffset = userOffsetsRef.current[index];
      const vel = velocitiesRef.current[index];
      const spinOffset = spinOffsetsRef.current[index];
      const spinVel = spinVelRef.current[index];
      const isDragged = dragRef.current.activeIndex === index;

      // Smooth spring back to basePos when reset is active
      if (isResettingRef.current && userOffset && spinOffset) {
        userOffset.x = THREE.MathUtils.damp(userOffset.x, 0, 8, delta);
        userOffset.y = THREE.MathUtils.damp(userOffset.y, 0, 8, delta);
        userOffset.z = THREE.MathUtils.damp(userOffset.z, 0, 8, delta);
        spinOffset.x = THREE.MathUtils.damp(spinOffset.x, 0, 7, delta);
        spinOffset.y = THREE.MathUtils.damp(spinOffset.y, 0, 7, delta);
        maxRemainingOffset = Math.max(
          maxRemainingOffset,
          Math.abs(userOffset.x),
          Math.abs(userOffset.y)
        );
      } else if (!isDragged && userOffset && vel) {
        // Apply post-drag throw glide with air friction & soft viewport bounce
        userOffset.x += vel.x * delta;
        userOffset.y += vel.y * delta;
        const dragDecay = Math.exp(-5.2 * delta);
        vel.x *= dragDecay;
        vel.y *= dragDecay;

        const dist = Math.max(1.5, camera.position.z - item.basePos[2]);
        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
        const halfW = halfH * (window.innerWidth / Math.max(1, window.innerHeight));
        const minX = -halfW * 0.86 - item.basePos[0];
        const maxX = halfW * 0.86 - item.basePos[0];
        const minY = -halfH * 0.8 - item.basePos[1];
        const maxY = halfH * 0.8 - item.basePos[1];

        if (userOffset.x < minX || userOffset.x > maxX) {
          userOffset.x = Math.max(minX, Math.min(maxX, userOffset.x));
          vel.x *= -0.45;
        }
        if (userOffset.y < minY || userOffset.y > maxY) {
          userOffset.y = Math.max(minY, Math.min(maxY, userOffset.y));
          vel.y *= -0.45;
        }
      }

      if (spinOffset && spinVel) {
        spinOffset.x += spinVel.x * delta;
        spinOffset.y += spinVel.y * delta;
        const spinDecay = Math.exp(-3.4 * delta);
        spinVel.x *= spinDecay;
        spinVel.y *= spinDecay;
      }

      if (bounceRef.current[index] > 0.001) {
        bounceRef.current[index] = Math.max(0, bounceRef.current[index] - delta * 2.8);
      } else {
        bounceRef.current[index] = 0;
      }

      const isHovered = interactive3DStore.hoveredShapeIndex === index;
      const hoverScaleMult = isDragged ? 1.1 : isHovered ? 1.15 : 1.0;
      const bounceScaleMult = 1 + Math.sin(bounceRef.current[index] * Math.PI) * 0.18;

      const itemProgress = Math.max(0, Math.min(1, (entrance - item.delay) / (1 - item.delay || 1)));
      const finalScale = item.scale * itemProgress * scrollScale * hoverScaleMult * bounceScaleMult;

      mesh.scale.set(finalScale, finalScale, finalScale);

      const pFactor = item.parallaxFactor || 0.2;
      let targetX =
        item.basePos[0] + (userOffset?.x || 0) + (isDragged ? 0 : mouseX * pFactor * (1 - heroScroll));
      let targetY =
        item.basePos[1] + (userOffset?.y || 0) + (isDragged ? 0 : mouseY * pFactor * (1 - heroScroll));
      let targetZ = item.basePos[2] + (userOffset?.z || 0) + (isDragged ? 0.35 : 0);

      if (motionMode === 'orbit' && !isDragged) {
        const orbitAngle = time * 0.9 + (index * Math.PI * 2) / items.length;
        const orbitRadius = 1.6 + Math.sin(time * 0.5 + index) * 0.4;
        targetX = 2.0 + Math.cos(orbitAngle) * orbitRadius + (userOffset?.x || 0);
        targetY = Math.sin(orbitAngle) * orbitRadius * 0.6 + (userOffset?.y || 0);
        targetZ = Math.sin(orbitAngle * 2) * 0.5;
      }

      if (explosionFactor > 0 && explodeOffsets.current[index] && !isDragged) {
        const exp = explodeOffsets.current[index];
        targetX += exp.x * explosionFactor * 1.45;
        targetY += exp.y * explosionFactor * 1.45;
        targetZ += exp.z * explosionFactor * 1.45;
      }

      const posDamp = isDragged ? 28 : 11;
      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, posDamp, delta);
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, targetY, posDamp, delta);
      mesh.position.z = THREE.MathUtils.damp(mesh.position.z, targetZ, posDamp, delta);

      if (!prefersReducedMotion) {
        const spinSpeed = isDragged ? 1.8 : isHovered ? 2.4 : 1.0;
        mesh.rotation.x =
          item.baseRot[0] + (spinOffset?.x || 0) + Math.sin(time * 0.6 * spinSpeed + index) * 0.08;
        mesh.rotation.y =
          item.baseRot[1] + (spinOffset?.y || 0) + Math.cos(time * 0.5 * spinSpeed + index) * 0.08;
        mesh.rotation.z = item.baseRot[2];
      }
    });

    if (isResettingRef.current && maxRemainingOffset < 0.005) {
      userOffsetsRef.current.forEach((o) => {
        o.x = 0;
        o.y = 0;
        o.z = 0;
      });
      isResettingRef.current = false;
    }
  });

  return (
    <group ref={groupRef}>
      {items.map((item, index) => (
        <mesh
          key={`${isCompact ? 'm' : 'd'}-${index}`}
          ref={(el) => (itemsRef.current[index] = el)}
          geometry={item.geometry}
          material={item.material}
          position={item.basePos}
          rotation={item.baseRot}
          scale={prefersReducedMotion ? item.scale : 0}
        />
      ))}
    </group>
  );
}
