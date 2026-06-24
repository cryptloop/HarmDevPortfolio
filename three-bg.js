/* ============================================================
   HARM DEVELOPER — Three.js Background (отдельный модуль)
   Золотые частицы + световые лучи + параллакс мыши.
   Весь модуль обёрнут в try/catch: если что-то пойдёт не так,
   фон просто останется CSS-градиентами — сайт продолжит работать.
   ============================================================ */

import * as THREE from 'three';

export default function initThreeBackground() {
  try {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 18;

    /* --- Золотые частицы --- */
    const COUNT = isMobile ? 600 : 1400;
    const positions = new Float32Array(COUNT * 3);
    const speeds = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
      speeds[i] = Math.random() * 0.5 + 0.1;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Мягкая круглая текстура частицы
    const tex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.3, 'rgba(255,255,255,0.6)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })();

    const mat = new THREE.PointsMaterial({
      color: 0xD4AF37,
      size: 0.18,
      map: tex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    /* --- Световые лучи --- */
    const rayGroup = new THREE.Group();
    const RAYS = isMobile ? 3 : 6;
    for (let i = 0; i < RAYS; i++) {
      const rayMat = new THREE.MeshBasicMaterial({
        color: 0xD4AF37,
        transparent: true,
        opacity: 0.03 + Math.random() * 0.03,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const rayGeo = new THREE.PlaneGeometry(2 + Math.random() * 3, 60);
      const ray = new THREE.Mesh(rayGeo, rayMat);
      ray.position.set((Math.random() - 0.5) * 40, 0, -10 + Math.random() * 5);
      ray.rotation.z = (Math.random() - 0.5) * 0.6;
      ray.userData = { speed: (Math.random() * 0.5 + 0.2) * 0.0015, base: ray.rotation.z };
      rayGroup.add(ray);
    }
    scene.add(rayGroup);

    /* --- Параллакс мыши --- */
    let targetX = 0, targetY = 0, curX = 0, curY = 0;
    window.addEventListener('mousemove', e => {
      targetX = (e.clientX / window.innerWidth - 0.5);
      targetY = (e.clientY / window.innerHeight - 0.5);
    });

    /* --- Анимация --- */
    let t = 0;
    function animate() {
      requestAnimationFrame(animate);
      t += 0.005;

      const pos = geo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        pos[i * 3 + 1] += speeds[i] * 0.01;
        pos[i * 3] += Math.sin(t + i) * 0.002;
        if (pos[i * 3 + 1] > 20) pos[i * 3 + 1] = -20;
      }
      geo.attributes.position.needsUpdate = true;

      points.rotation.y = t * 0.05;

      rayGroup.children.forEach((ray, i) => {
        ray.rotation.z = ray.userData.base + Math.sin(t * (1 + i * 0.2)) * 0.15;
        ray.position.x += ray.userData.speed * 10;
        if (ray.position.x > 25) ray.position.x = -25;
      });

      curX += (targetX - curX) * 0.04;
      curY += (targetY - curY) * 0.04;
      camera.position.x = curX * 4;
      camera.position.y = -curY * 4;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    }

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    if (!prefersReduced) animate();
    else renderer.render(scene, camera);
  } catch (err) {
    console.warn('[HARM] Three.js фон не запустился.', err);
  }
}
