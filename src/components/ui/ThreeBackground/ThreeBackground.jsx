"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Lightweight animated particle field used as a decorative hero background.
 *
 * Optimisations:
 *  - Disabled entirely when the user prefers reduced motion (CSS gradient remains).
 *  - Fewer particles / connections on small screens and capped devicePixelRatio.
 *  - One pre-allocated LineSegments buffer updated in place (no per-frame allocations).
 *  - Pauses rendering when the tab is hidden or the element is scrolled off-screen.
 *  - All geometries, materials and the WebGL context are disposed on unmount.
 */
export default function ThreeBackground({ style = {}, className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return undefined;

    const isSmall = typeof window.matchMedia === "function" && window.matchMedia("(max-width: 768px)").matches;
    const particleCount = isSmall ? 60 : 130;
    const maxLines = isSmall ? 70 : 180;
    const linkDistance = 24;

    let renderer;
    let scene;
    let camera;
    let geometry;
    let material;
    let lineGeometry;
    let lineMaterial;
    let linePositions;
    let lineColors;
    let rings = [];

    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(75, 2, 0.1, 1000);
      camera.position.z = 80;

      renderer = new THREE.WebGLRenderer({
        antialias: !isSmall,
        alpha: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.position = "absolute";
      canvas.style.inset = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      canvas.setAttribute("aria-hidden", "true");
      mount.appendChild(canvas);
    } catch {
      // WebGL unavailable — the CSS background underneath is enough.
      if (renderer) {
        try {
          renderer.dispose();
        } catch {
          /* ignore */
        }
      }
      return undefined;
    }

    /* ---------- Particles ---------- */
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i += 1) {
      const o = i * 3;
      positions[o] = (Math.random() - 0.5) * 220;
      positions[o + 1] = (Math.random() - 0.5) * 130;
      positions[o + 2] = (Math.random() - 0.5) * 100;
      velocities[o] = (Math.random() - 0.5) * 0.14;
      velocities[o + 1] = (Math.random() - 0.5) * 0.14;
      velocities[o + 2] = (Math.random() - 0.5) * 0.08;
    }

    geometry = new THREE.BufferGeometry();
    const positionsAttr = new THREE.BufferAttribute(positions, 3);
    positionsAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("position", positionsAttr);

    material = new THREE.PointsMaterial({
      size: 1.3,
      color: 0x8b85ff,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    /* ---------- Connection lines (single reusable buffer) ---------- */
    linePositions = new Float32Array(maxLines * 2 * 3);
    lineColors = new Float32Array(maxLines * 2 * 3);
    lineGeometry = new THREE.BufferGeometry();
    const linePosAttr = new THREE.BufferAttribute(linePositions, 3);
    const lineColAttr = new THREE.BufferAttribute(lineColors, 3);
    linePosAttr.setUsage(THREE.DynamicDrawUsage);
    lineColAttr.setUsage(THREE.DynamicDrawUsage);
    lineGeometry.setAttribute("position", linePosAttr);
    lineGeometry.setAttribute("color", lineColAttr);
    lineGeometry.setDrawRange(0, 0);

    lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    lines.frustumCulled = false;
    scene.add(lines);

    /* ---------- Decorative rings ---------- */
    const ringGeometries = [];
    const ringMaterials = [];
    const ringSpeeds = [];
    const ringCount = isSmall ? 3 : 4;

    for (let i = 0; i < ringCount; i += 1) {
      const ringGeo = new THREE.TorusGeometry(
        7 + i * 5,
        0.09 + Math.random() * 0.08,
        6,
        isSmall ? 40 : 64
      );
      const ringMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x6c63ff : 0x00d4aa,
        transparent: true,
        opacity: 0.16 + Math.random() * 0.08,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(
        (Math.random() - 0.5) * 90,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50 - 15
      );
      const rx = Math.random() * Math.PI;
      const ry = Math.random() * Math.PI;
      ring.rotation.set(rx, ry, 0);
      scene.add(ring);

      ringGeometries.push(ringGeo);
      ringMaterials.push(ringMat);
      ringSpeeds.push({
        mesh: ring,
        rx,
        ry,
        sx: 0.12 + i * 0.04,
        sy: 0.09 + i * 0.03,
      });
    }
    rings = ringSpeeds;

    /* ---------- Resize handling ---------- */
    let width = 0;
    let height = 0;

    const resize = () => {
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      if (w === width && h === height) return;
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    resize();

    /* ---------- Line update (throttled, allocation-free) ---------- */
    const linkDistanceSq = linkDistance * linkDistance;

    const updateLines = () => {
      let segment = 0;
      for (let i = 0; i < particleCount && segment < maxLines; i += 1) {
        const ix = i * 3;
        const xi = positions[ix];
        const yi = positions[ix + 1];
        const zi = positions[ix + 2];

        for (let j = i + 1; j < particleCount && segment < maxLines; j += 1) {
          const jx = j * 3;
          const dx = xi - positions[jx];
          if (dx > linkDistance || dx < -linkDistance) continue;
          const dy = yi - positions[jx + 1];
          if (dy > linkDistance || dy < -linkDistance) continue;
          const dz = zi - positions[jx + 2];
          if (dz > linkDistance || dz < -linkDistance) continue;

          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq >= linkDistanceSq) continue;

          const strength = 1 - Math.sqrt(distSq) / linkDistance;
          const o = segment * 6;

          linePositions[o] = xi;
          linePositions[o + 1] = yi;
          linePositions[o + 2] = zi;
          linePositions[o + 3] = positions[jx];
          linePositions[o + 4] = positions[jx + 1];
          linePositions[o + 5] = positions[jx + 2];

          const r = 0.42 * strength;
          const g = 0.39 * strength;
          const b = 1.0 * strength;
          lineColors[o] = r;
          lineColors[o + 1] = g;
          lineColors[o + 2] = b;
          lineColors[o + 3] = r;
          lineColors[o + 4] = g;
          lineColors[o + 5] = b;

          segment += 1;
        }
      }

      lineGeometry.setDrawRange(0, segment * 2);
      linePosAttr.needsUpdate = true;
      lineColAttr.needsUpdate = true;
    };

    updateLines();

    /* ---------- Render loop with visibility controls ---------- */
    let frameId = 0;
    let running = false;
    let frame = 0;
    let inView = true;
    let pageVisible = !document.hidden;
    const startedAt = performance.now();

    const step = () => {
      if (!running) return;
      frameId = requestAnimationFrame(step);
      frame += 1;

      for (let i = 0; i < particleCount; i += 1) {
        const o = i * 3;
        positions[o] += velocities[o];
        positions[o + 1] += velocities[o + 1];
        positions[o + 2] += velocities[o + 2];

        if (positions[o] > 110 || positions[o] < -110) velocities[o] *= -1;
        if (positions[o + 1] > 65 || positions[o + 1] < -65) velocities[o + 1] *= -1;
        if (positions[o + 2] > 50 || positions[o + 2] < -50) velocities[o + 2] *= -1;
      }
      positionsAttr.needsUpdate = true;

      if (frame % 3 === 0) updateLines();

      const t = (performance.now() - startedAt) * 0.001;
      for (let i = 0; i < rings.length; i += 1) {
        const ring = rings[i];
        ring.mesh.rotation.x = ring.rx + t * ring.sx;
        ring.mesh.rotation.y = ring.ry + t * ring.sy;
      }

      camera.position.x = Math.sin(t * 0.12) * 5;
      camera.position.y = Math.cos(t * 0.09) * 3;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    const start = () => {
      if (running) return;
      running = true;
      frameId = requestAnimationFrame(step);
    };

    const stop = () => {
      running = false;
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const syncActivity = () => {
      if (inView && pageVisible) start();
      else stop();
    };

    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      syncActivity();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let resizeObserver;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(mount);
    } else {
      window.addEventListener("resize", resize);
    }

    let intersectionObserver;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          syncActivity();
        },
        { threshold: 0 }
      );
      intersectionObserver.observe(mount);
    }

    // Draw the first frame immediately so the hero never looks empty.
    renderer.render(scene, camera);
    syncActivity();

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (resizeObserver) resizeObserver.disconnect();
      if (intersectionObserver) intersectionObserver.disconnect();
      window.removeEventListener("resize", resize);

      geometry.dispose();
      material.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      ringGeometries.forEach((g) => g.dispose());
      ringMaterials.forEach((m) => m.dispose());

      if (renderer.domElement && renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
      if (typeof renderer.forceContextLoss === "function") {
        try {
          renderer.forceContextLoss();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={className}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
