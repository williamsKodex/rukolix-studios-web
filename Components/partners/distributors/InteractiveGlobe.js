"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import LocalStoriesHeader from "./LocalStoriesHeader";
import { getCountryLatLng } from "@/lib/geo/countryCoordinates";

const DOT_COLOR = 0x38bdf8;
const DOT_COLOR_ACTIVE = 0xffd166;

// Convert geographic coordinates (lat, lng) to a 3D point on a sphere
function latLngToVector3(lat, lng, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

// Group raw distributor records (each with a `country` field like "NG" or
// "Nigeria") into one cluster per country, so distributors sharing a
// country produce a single pin instead of stacked/overlapping ones.
function resolveClusters(rawMarkers) {
  if (!Array.isArray(rawMarkers)) return [];

  const clusters = new Map();

  rawMarkers.forEach((item) => {
    const geo = getCountryLatLng(item?.country);
    if (!geo) return;

    if (!clusters.has(geo.code)) {
      clusters.set(geo.code, {
        code: geo.code,
        name: geo.name,
        lat: geo.lat,
        lng: geo.lng,
        distributors: [],
      });
    }

    clusters.get(geo.code).distributors.push({
      company_name: item?.company_name || "Unnamed distributor",
      logo_path: item?.logo_path || null,
    });
  });

  return Array.from(clusters.values());
}

export default function InteractiveGlobe({ MARKERS }) {
  const mountRef = useRef(null);
  const overlayRef = useRef(null);

  // Cross-render state that both the WebGL loop and the outer React UI
  // (the panel's close button) need to read/write.
  const cameraRef = useRef(null);
  const autoRotateRef = useRef(true);
  const rotationAnimRef = useRef(null); // { fromY, toY, start, duration }
  const zoomAnimRef = useRef(null); // { fromZ, toZ, start, duration }
  const activeDotRef = useRef(null);

  const [focusedCluster, setFocusedCluster] = useState(null);

  const clusters = useMemo(() => resolveClusters(MARKERS), [MARKERS]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Reset cross-render state for a fresh scene.
    autoRotateRef.current = true;
    rotationAnimRef.current = null;
    zoomAnimRef.current = null;
    activeDotRef.current = null;
    setFocusedCluster(null);

    // Nothing to plot yet (e.g. distributor data hasn't loaded) — skip
    // building the scene rather than rendering an empty globe.
    if (clusters.length === 0) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene, Camera, Renderer Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 240);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.rotateSpeed = 0.7;
    controls.enableZoom = false;
    controls.enablePan = false;

    // 3. Globe Mesh Creation
    const globeRadius = 80;
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const textureLoader = new THREE.TextureLoader();

    const earthTexture = textureLoader.load(
      "https://unpkg.com/three-globe/example/img/earth-night.jpg",
    );

    const sphereGeometry = new THREE.SphereGeometry(globeRadius, 64, 64);
    const sphereMaterial = new THREE.MeshPhongMaterial({
      map: earthTexture,
      shininess: 15,
    });
    const globeMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
    globeGroup.add(globeMesh);

    // Outer Atmosphere Blue Glow Ring
    const atmosphereGeometry = new THREE.SphereGeometry(
      globeRadius * 1.15,
      64,
      64,
    );
    const atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.6 - dot(vNormal, vec3(0, 0, 1.0)), 2.5);
          gl_FragColor = vec4(0.2, 0.6, 1.0, 1.0) * intensity;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
    });
    const atmosphereMesh = new THREE.Mesh(
      atmosphereGeometry,
      atmosphereMaterial,
    );
    scene.add(atmosphereMesh);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(200, 100, 200);
    scene.add(dirLight);

    // 4. Create one interactive pin per country cluster
    const pinElements = [];
    const overlayContainer = overlayRef.current;

    const focusOnCluster = (cluster, pos, dotMesh) => {
      // Rotate the globe so this pin faces the camera (Y-axis rotation
      // only — the scene never rotates on X/Z).
      const targetY = Math.atan2(-pos.x, pos.z);
      const current = globeGroup.rotation.y;
      const twoPi = Math.PI * 2;
      let delta =
        ((((targetY - current + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;

      rotationAnimRef.current = {
        fromY: current,
        toY: current + delta,
        start: performance.now(),
        duration: 900,
      };
      zoomAnimRef.current = {
        fromZ: camera.position.z,
        toZ: 150,
        start: performance.now(),
        duration: 900,
      };
      autoRotateRef.current = false;

      if (activeDotRef.current && activeDotRef.current !== dotMesh) {
        activeDotRef.current.material.color.set(DOT_COLOR);
        activeDotRef.current.scale.setScalar(1);
      }
      dotMesh.material.color.set(DOT_COLOR_ACTIVE);
      dotMesh.scale.setScalar(1.8);
      activeDotRef.current = dotMesh;

      setFocusedCluster(cluster);
    };

    clusters.forEach((cluster) => {
      const pos = latLngToVector3(cluster.lat, cluster.lng, globeRadius);

      const dotGeo = new THREE.SphereGeometry(1.2, 16, 16);
      const dotMat = new THREE.MeshBasicMaterial({ color: DOT_COLOR });
      const dotMesh = new THREE.Mesh(dotGeo, dotMat);
      dotMesh.position.copy(pos);
      globeGroup.add(dotMesh);

      const previewLogo = cluster.distributors.find(
        (d) => d.logo_path,
      )?.logo_path;
      const label =
        cluster.distributors.length > 1
          ? `${cluster.name} · ${cluster.distributors.length}`
          : cluster.name;

      const el = document.createElement("div");
      el.className =
        "absolute flex items-center gap-2.5 px-3 py-1.5 bg-[#050b18]/80 backdrop-blur-md border border-white/20 rounded-xl shadow-2xl transition-opacity duration-300 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap";
      el.style.pointerEvents = "auto";
      el.style.cursor = "pointer";
      el.innerHTML = `
        ${
          previewLogo
            ? `<img src="${previewLogo}" alt="${cluster.name}" style="width:24px; height:32px; border-radius:4px; object-fit:cover; border:1px solid rgba(255,255,255,0.2);" />`
            : ""
        }
        <span style="color:#ffffff; font-weight:800; font-size:11px; letter-spacing:0.05em; text-transform:uppercase; font-family:sans-serif;">${label}</span>
      `;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        focusOnCluster(cluster, pos, dotMesh);
      });

      overlayContainer.appendChild(el);
      pinElements.push({ element: el, pos });
    });

    // Initial orientation to show North/South America upfront
    globeGroup.rotation.y = -Math.PI / 2.2;

    // 5. Animation and Position Sync Loop
    let animationFrameId;
    const tempV = new THREE.Vector3();

    const animate = (now) => {
      animationFrameId = requestAnimationFrame(animate);

      if (rotationAnimRef.current) {
        const { fromY, toY, start, duration } = rotationAnimRef.current;
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        globeGroup.rotation.y = fromY + (toY - fromY) * eased;
        if (t >= 1) rotationAnimRef.current = null;
      } else if (autoRotateRef.current) {
        globeGroup.rotation.y += 0.001;
      }

      if (zoomAnimRef.current) {
        const { fromZ, toZ, start, duration } = zoomAnimRef.current;
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        camera.position.z = fromZ + (toZ - fromZ) * eased;
        if (t >= 1) zoomAnimRef.current = null;
      }

      controls.update();

      pinElements.forEach(({ element, pos }) => {
        tempV.copy(pos);
        tempV.applyMatrix4(globeGroup.matrixWorld);

        const distanceToCamera = tempV.distanceTo(camera.position);
        const isBehindGlobe = distanceToCamera > 240;

        tempV.project(camera);
        const x = (tempV.x * 0.5 + 0.5) * width;
        const y = (-(tempV.y * 0.5) + 0.5) * height;

        element.style.transform = `translate(-50%, -50%) translate(${x}px,${y}px)`;
        element.style.opacity = isBehindGlobe ? "0" : "1";
        element.style.zIndex = Math.floor(1000 - distanceToCamera);
      });

      renderer.render(scene, camera);
    };

    animate(performance.now());

    // 6. Handle Container Resize
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      overlayContainer.innerHTML = "";
    };
  }, [clusters]);

  const handleClosePanel = () => {
    setFocusedCluster(null);
    autoRotateRef.current = true;
    if (activeDotRef.current) {
      activeDotRef.current.material.color.set(DOT_COLOR);
      activeDotRef.current.scale.setScalar(1);
      activeDotRef.current = null;
    }
    if (cameraRef.current) {
      zoomAnimRef.current = {
        fromZ: cameraRef.current.position.z,
        toZ: 240,
        start: performance.now(),
        duration: 800,
      };
    }
  };

  return (
    <section className="relative w-full bg-[#030712] py-8 px-4 flex flex-col items-center justify-center font-sans overflow-hidden">
      <LocalStoriesHeader />
      <div className="relative w-full max-w-6xl h-[500px] xs:h-[580px] sm:h-[650px] md:h-[720px] bg-[#050608] rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex items-center justify-center">
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(15, 32, 67, 0.8) 0%, rgba(3, 7, 18, 1) 85%)",
          }}
        />

        <div
          ref={mountRef}
          className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
        />

        <div
          ref={overlayRef}
          className="absolute inset-0 z-20 pointer-events-none"
        />

        {/* Distributor list panel for the focused country */}
        {focusedCluster && (
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-40 w-[260px] sm:w-[300px] max-h-[70%] flex flex-col bg-[#0a0f1c]/90 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div>
                <p className="text-white font-bold text-sm uppercase tracking-wide">
                  {focusedCluster.name}
                </p>
                <p className="text-white/50 text-xs mt-0.5">
                  {focusedCluster.distributors.length}{" "}
                  {focusedCluster.distributors.length === 1
                    ? "distributor"
                    : "distributors"}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={handleClosePanel}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/70"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="overflow-y-auto px-3 py-2 flex flex-col gap-2">
              {focusedCluster.distributors.map((d, i) => (
                <div
                  key={`${d.company_name}-${i}`}
                  className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/5"
                >
                  {d.logo_path ? (
                    <img
                      src={d.logo_path}
                      alt={d.company_name}
                      className="w-9 h-9 rounded-lg object-cover border border-white/15 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-white/10 flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {d.company_name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          aria-label="Previous"
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full bg-black/40 hover:bg-black/70 border border-white/15 text-white/80 transition-all backdrop-blur-md"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <button
          type="button"
          aria-label="Next"
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full bg-black/40 hover:bg-black/70 border border-white/15 text-white/80 transition-all backdrop-blur-md"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
