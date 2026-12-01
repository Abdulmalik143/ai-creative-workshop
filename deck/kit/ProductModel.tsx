"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { animate, cancelFrame, frame, type AnimationSequence } from "motion";
import { threeEffect } from "motion/three";
import { prefersReducedMotion } from "./beats";

// lets animate() target three.js objects directly (x/y/z, rotateY, ...); registered once for the deck
animate.addEffect(threeEffect);

/**
 * A product built in Blender through Blender MCP and exported as a GLB (MEDIA.s27.model, slide 33's drone).
 * Every top-level node is one part, and carries glTF extras written from Blender's custom properties:
 *   phase    "base" (shown in the first, wireframe phase) or "detail"
 *   explode  [x, y, z] offset of the exploded view, in the file's own units and axes (y up, z toward the front)
 *   order    stagger order of the explode
 * Parts named "Propeller*" spin.
 *
 * `phase` shows how a model comes together, as an illustration (not a claim about how every real build runs):
 *   0 hidden · 1 base shape (base parts, wireframe) · 2 details (every part, clay) · 3 materials · 4 final
 * `loop` (with phase 4) plays the closing loop with Motion: the propellers spin up and stop, the product explodes
 * into its parts, holds, reassembles, and starts again. Under reduced motion it holds the exploded view instead.
 * Nothing is rendered in Blender (owner, 2026-11-30): everything on screen is drawn here, live.
 */

type Part = { obj: THREE.Object3D; base: THREE.Vector3; off: THREE.Vector3; order: number; isBase: boolean; prop: boolean };

/** the loop, in seconds */
const T = { spin: 2.6, turns: 5, explodeAt: 2.9, explode: 0.9, stagger: 0.05, hold: 2.2, back: 0.8, rest: 0.8 };
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
/** how much closer the camera sits while the product is assembled (Blender phases) than during the loop */
const ZOOM_BUILD = 1.6;

export function ProductModel({ src, phase, loop, width, height }: { src: string; phase: number; loop: boolean; width: number; height: number }) {
  const host = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  const api = useRef<{ apply: (p: number) => void; setLoop: (on: boolean) => void } | null>(null);
  phaseRef.current = phase;
  const loopRef = useRef(loop);
  loopRef.current = loop;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, Math.max(1, window.devicePixelRatio || 1)));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // keeps the orange saturated (AgX washed it out)
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const camera = new THREE.PerspectiveCamera(26, width / height, 0.01, 100);
    camera.position.set(0, 3.7, 5.4);
    camera.lookAt(0, 0, 0);
    // graphite on a near-black slide: a warm key, a cool rim from behind, a soft fill from below
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(-3, 5, 4);
    const rim = new THREE.DirectionalLight(0xa5d8ff, 2.2);
    rim.position.set(3, 2.5, -5);
    const fill = new THREE.DirectionalLight(0xffe2c4, 0.5);
    fill.position.set(2, -3, 3);
    scene.add(key, rim, fill, new THREE.AmbientLight(0xffffff, 0.2));

    const pivot = new THREE.Group();
    scene.add(pivot);
    const clay = new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.72, metalness: 0.05 });
    const wire = new THREE.MeshBasicMaterial({ color: 0xa5d8ff, wireframe: true, transparent: true, opacity: 0.75 });
    const meshes: { mesh: THREE.Mesh; orig: THREE.Material | THREE.Material[]; isBase: boolean }[] = [];
    const parts: Part[] = [];
    let controls: ReturnType<typeof animate> | null = null;
    let disposed = false;

    const apply = (p: number) => {
      for (const m of meshes) {
        m.mesh.visible = p >= 2 || (p === 1 && m.isBase);
        m.mesh.material = p === 1 ? wire : p === 2 ? clay : m.orig;
      }
      scene.environment = p >= 3 ? env : null;
      scene.environmentIntensity = p >= 4 ? 0.5 : 0.4;
      renderer.toneMappingExposure = p >= 4 ? 1.0 : 0.95;
    };

    const assemble = () => {
      for (const pt of parts) {
        pt.obj.position.copy(pt.base);
        if (pt.prop) pt.obj.rotation.y = 0;
      }
    };

    let zoom: ReturnType<typeof animate> | null = null;
    const setLoop = (on: boolean) => {
      controls?.stop();
      controls = null;
      if (!parts.length) return;
      assemble();
      // closer while it is built in Blender; pulled back on the last click so the exploded view fits
      zoom?.stop();
      const z = on ? 1 : ZOOM_BUILD;
      if (prefersReducedMotion()) pivot.scale.setScalar(z);
      else zoom = animate(pivot, { scale: z }, { duration: 0.9, ease: EASE_IN_OUT });
      if (!on) return;
      if (prefersReducedMotion()) {
        for (const pt of parts) pt.obj.position.copy(pt.base).add(pt.off);
        return;
      }
      const props = parts.filter((pt) => pt.prop).map((pt) => pt.obj);
      const maxOrder = Math.max(...parts.map((pt) => pt.order));
      const backAt = T.explodeAt + maxOrder * T.stagger + T.explode + T.hold;
      const seq: unknown[] = [[props, { rotateY: [0, 360 * T.turns] }, { duration: T.spin, ease: "easeInOut", at: 0 }]];
      for (const pt of parts) {
        const { base: b, off: o } = pt;
        if (!o.lengthSq()) continue;
        seq.push([pt.obj, { x: [b.x, b.x + o.x], y: [b.y, b.y + o.y], z: [b.z, b.z + o.z] }, { duration: T.explode, ease: EASE_OUT, at: T.explodeAt + pt.order * T.stagger }]);
        seq.push([pt.obj, { x: [b.x + o.x, b.x], y: [b.y + o.y, b.y], z: [b.z + o.z, b.z] }, { duration: T.back, ease: EASE_IN_OUT, at: backAt + (maxOrder - pt.order) * T.stagger * 0.6 }]);
      }
      // the sequence typing doesn't know threeEffect's keys (x, rotateY, ...); each segment is [object, keyframes, options]
      controls = animate(seq as AnimationSequence, { repeat: Infinity, repeatDelay: T.rest });
    };
    api.current = { apply, setLoop };

    new GLTFLoader().load(src, (gltf) => {
      if (disposed) return;
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      const all = new THREE.Box3();
      for (const obj of [...root.children]) {
        const u = obj.userData as { phase?: string; explode?: number[]; order?: number };
        // pivot each part on its own centre, so a propeller spins in place (parts carry no rotation or scale; the
        // root sits at the origin here, so world space is the parent's space)
        const c = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
        const local = obj.worldToLocal(c.clone());
        obj.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.geometry.translate(-local.x, -local.y, -local.z);
          // brushed-metal anisotropy needs tangents the file doesn't carry, and breaks into patches without them;
          // Blender keeps it, the slide shows plain metal
          for (const mt of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
            const phys = mt as THREE.MeshPhysicalMaterial;
            if (phys.isMeshPhysicalMaterial) phys.anisotropy = 0;
          }
          meshes.push({ mesh, orig: mesh.material, isBase: u.phase === "base" });
        });
        obj.position.copy(c);
        const off = new THREE.Vector3(...((u.explode ?? [0, 0, 0]) as [number, number, number]));
        parts.push({ obj, base: obj.position.clone(), off, order: u.order ?? 0, isBase: u.phase === "base", prop: obj.name.startsWith("Propeller") });
      }
      // frame the exploded view too, so the loop never leaves the canvas
      root.updateMatrixWorld(true);
      for (const pt of parts) {
        const box = new THREE.Box3().setFromObject(pt.obj);
        all.union(box).union(box.clone().translate(pt.off));
      }
      const fit = new THREE.Group();
      fit.add(root);
      // scale by the exploded extent, centre on the assembled product
      const size = all.getSize(new THREE.Vector3());
      const centre = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3());
      const k = 2.6 / Math.max(size.x, size.y, size.z);
      fit.scale.setScalar(k);
      fit.position.copy(centre).multiplyScalar(-k);
      pivot.add(fit);
      pivot.scale.setScalar(ZOOM_BUILD);
      apply(phaseRef.current);
      setLoop(loopRef.current && phaseRef.current >= 4);
    });

    const still = prefersReducedMotion();
    let last = performance.now();
    let sway = 0;
    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (phaseRef.current <= 0) return;
      if (!still) sway += dt;
      pivot.rotation.y = -0.62 + Math.sin(sway * 0.45) * 0.22;
      renderer.render(scene, camera);
    };
    frame.render(render, true);

    return () => {
      disposed = true;
      cancelFrame(render);
      controls?.stop();
      zoom?.stop();
      for (const m of meshes) {
        m.mesh.geometry.dispose();
        (Array.isArray(m.orig) ? m.orig : [m.orig]).forEach((mt) => mt.dispose());
      }
      [clay, wire].forEach((mt) => mt.dispose());
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
  }, [src, width, height]);

  useEffect(() => {
    api.current?.apply(phase);
  }, [phase]);

  useEffect(() => {
    api.current?.setLoop(loop && phase >= 4);
  }, [loop, phase]);

  return <div ref={host} className="absolute inset-0" aria-label="مجسم الدرون ثلاثي الأبعاد" role="img" />;
}
