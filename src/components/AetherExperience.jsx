import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Aether Motion: a real WebGL textile landscape.
 * Camera parallax follows pointer movement, the fabric surface continuously deforms,
 * and section changes move the camera through a different spatial composition.
 */
export default function AetherExperience({ section = 'floor' }) {
  const hostRef = useRef(null);
  const sectionRef = useRef(section);
  useEffect(() => { sectionRef.current = section; }, [section]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'aether-webgl-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 300);
    camera.position.set(0, 23, 48);
    camera.lookAt(0, 1, 0);

    scene.add(new THREE.AmbientLight(0x9d7890, 1.45));
    const key = new THREE.DirectionalLight(0xffb0c8, 2.7);
    key.position.set(-12, 22, 15); scene.add(key);
    const rim = new THREE.PointLight(0xa64c9b, 85, 100);
    rim.position.set(16, 8, -15); scene.add(rim);
    const cool = new THREE.PointLight(0x5276c4, 45, 90);
    cool.position.set(-22, 5, 12); scene.add(cool);

    const world = new THREE.Group();
    scene.add(world);
    const geometry = new THREE.PlaneGeometry(112, 72, 140, 92);
    geometry.rotateX(-Math.PI / 2);
    const base = geometry.attributes.position.array.slice();
    const colors = new Float32Array(geometry.attributes.position.count * 3);\n    const low = new THREE.Color('#251226');\n    const mid = new THREE.Color('#7b244e');\n    const high = new THREE.Color('#d64e83');
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.78, metalness: 0.08,
      side: THREE.DoubleSide
    });
    const fabric = new THREE.Mesh(geometry, material);
    fabric.position.set(0, -5.2, -8);
    world.add(fabric);

    const wireGeo = new THREE.BufferGeometry();
    const wirePositions = [];
    const cols = 27, rows = 18;
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const x = -54 + c * 4;
        const z = -44 + r * 4;
        wirePositions.push(x, 0, z);
      }
    }
    const wireMat = new THREE.PointsMaterial({ color: 0xffb0cf, size: 0.045, transparent: true, opacity: 0.42 });
    const gridPoints = new THREE.Points(new THREE.BufferGeometry().setFromPoints(
      wirePositions.reduce((arr, _, i) => {
        if (i % 3 === 0) arr.push(new THREE.Vector3(wirePositions[i], wirePositions[i+1], wirePositions[i+2]));
        return arr;
      }, [])
    ), wireMat);
    gridPoints.position.y = -4.7;
    world.add(gridPoints);

    const orbitGroup = new THREE.Group();
    world.add(orbitGroup);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.8 + i * 1.65, 0.018, 6, 150),
        new THREE.MeshBasicMaterial({ color: i === 1 ? 0xf18bb5 : 0x9b70c6, transparent: true, opacity: 0.4 - i * 0.07 })
      );
      ring.rotation.x = Math.PI / 2.8 + i * 0.16;
      ring.rotation.y = i * 0.42;
      ring.position.set((i - 1) * 11, 1.8 + i * 1.6, -16 - i * 2);
      orbitGroup.add(ring);
    }

    const particleCount = 260;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i*3] = (Math.random() - .5) * 92;
      particlePositions[i*3+1] = Math.random() * 18 - 4;
      particlePositions[i*3+2] = -42 + Math.random() * 50;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({
      color: 0xffb4ce, size: 0.07, transparent: true, opacity: 0.58
    }));
    world.add(particles);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (event) => {
      pointer.tx = (event.clientX / Math.max(1, window.innerWidth) - .5) * 2;
      pointer.ty = (event.clientY / Math.max(1, window.innerHeight) - .5) * 2;
    };
    const onScroll = () => { scrollTarget = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)); };
    let scrollTarget = 0, scrollValue = 0, raf = 0, last = 0;
    let targetSection = 0, sectionMix = 0;
    const sectionOrder = ['floor','orders','materials','tasks','sales','maintenance','reports','payroll','directory','copilot'];
    const animate = (now) => {
      raf = requestAnimationFrame(animate);
      const delta = Math.min(.05, (now - last) / 1000 || .016); last = now;
      const time = now * .00022;
      if (!reduced) {
        pointer.x += (pointer.tx - pointer.x) * .035;
        pointer.y += (pointer.ty - pointer.y) * .035;
        scrollValue += (scrollTarget - scrollValue) * .035;
      }
      const idx = Math.max(0, sectionOrder.indexOf(sectionRef.current));
      targetSection += (idx - targetSection) * .045;
      sectionMix += (targetSection - sectionMix) * .04;

      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i*3], z = base[i*3+2];
        const ridge = Math.sin(x * .105 + time * 1.15) * 1.45
          + Math.sin(z * .145 - time * .78 + x * .035) * 1.05
          + Math.cos((x + z) * .075 + time * .6) * .72
          + Math.sin(x * .22 + z * .11 - time * 1.4) * .28;
        pos.array[i*3+1] = ridge;
        const t = THREE.MathUtils.clamp((ridge + 3.4) / 7.1, 0, 1);
        const low = new THREE.Color('#251226');
        const mid = new THREE.Color('#7b244e');
        const high = new THREE.Color('#d64e83');
        const c = t < .56 ? low.clone().lerp(mid, t / .56) : mid.clone().lerp(high, (t - .56) / .44);
        const sheen = Math.max(0, Math.sin(x * .3 + z * .18 + time * 2)) * .12;
        colors[i*3] = Math.min(1, c.r + sheen);
        colors[i*3+1] = Math.min(1, c.g + sheen * .55);
        colors[i*3+2] = Math.min(1, c.b + sheen * .75);
      }
      pos.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
      geometry.computeVertexNormals();
      world.rotation.y = pointer.x * .045 + Math.sin(time * .35) * .025 + (sectionMix - 4.5) * .006;
      world.position.x = pointer.x * -1.6;
      world.position.z = scrollValue * 7 + sectionMix * .25;
      camera.position.x += ((pointer.x * 3.2 + Math.sin(time * .4) * 1.3) - camera.position.x) * .025;
      camera.position.y += ((22 + pointer.y * -1.7 + scrollValue * 3 + Math.sin(time * .55) * .5) - camera.position.y) * .025;
      camera.position.z += ((48 - scrollValue * 8 - Math.sin(sectionMix * .4) * 2) - camera.position.z) * .025;
      camera.lookAt(pointer.x * -1.2, -1 + sectionMix * .08, -5);
      orbitGroup.rotation.y = time * .5 + pointer.x * .12;
      orbitGroup.rotation.x = Math.sin(time * .7) * .12 + pointer.y * .05;
      particles.rotation.y = time * .12;
      renderer.render(scene, camera);
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();
    raf = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      geometry.dispose(); material.dispose(); wireGeo.dispose(); wireMat.dispose();
      orbitGroup.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
      particleGeo.dispose(); particles.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className="aether-scene-layer" aria-hidden="true" />;
}
