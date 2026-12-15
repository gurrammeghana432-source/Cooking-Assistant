import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const COLORS = {
  counter: '#555b47',
  counterEdge: '#34392f',
  pot: '#292b27',
  brass: '#bd8d4a',
  tomato: '#bd5941',
  leaf: '#76835a',
  cream: '#d9cdae',
};

function makeMaterial(color, roughness = 0.66, metalness = 0.04) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addMesh(parent, geometry, material, position, rotation = [0, 0, 0], castShadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildKitchen(scene) {
  const props = new THREE.Group();
  scene.add(props);
  const stone = makeMaterial(COLORS.counter);
  const darkStone = makeMaterial(COLORS.counterEdge);
  const potMaterial = makeMaterial(COLORS.pot, 0.29, 0.62);
  const brass = makeMaterial(COLORS.brass, 0.3, 0.65);
  const tomato = makeMaterial(COLORS.tomato, 0.34);
  const leaf = makeMaterial(COLORS.leaf, 0.56);
  const cream = makeMaterial(COLORS.cream, 0.38, 0.12);

  addMesh(props, new THREE.BoxGeometry(15, 0.55, 6), darkStone, [0, -1.65, 0]);
  addMesh(props, new THREE.BoxGeometry(14.8, 0.14, 5.85), stone, [0, -1.3, 0]);

  const pot = new THREE.Group();
  props.add(pot);
  addMesh(pot, new THREE.CylinderGeometry(1.05, 0.82, 0.87, 12, 1, true), potMaterial, [0, -0.72, 0]);
  addMesh(pot, new THREE.CylinderGeometry(0.82, 0.82, 0.08, 12), potMaterial, [0, -1.16, 0]);
  addMesh(pot, new THREE.TorusGeometry(1.04, 0.075, 8, 16), brass, [0, -0.28, 0]);
  addMesh(pot, new THREE.TorusGeometry(1.02, 0.052, 6, 16), potMaterial, [0, -0.53, 0]);
  addMesh(pot, new THREE.CylinderGeometry(0.88, 0.95, 0.13, 12), potMaterial, [0, -0.2, 0]);
  const handle = addMesh(pot, new THREE.CylinderGeometry(0.11, 0.14, 1.1, 8), potMaterial, [1.32, -0.2, 0], [0, 0, -Math.PI / 2]);
  handle.rotation.z = Math.PI / 2;
  addMesh(pot, new THREE.SphereGeometry(0.15, 10, 8), brass, [1.87, -0.2, 0]);
  pot.position.set(1.15, 0.42, 0.05);

  const bowl = new THREE.Group();
  addMesh(bowl, new THREE.SphereGeometry(0.82, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.47), cream, [0, 0, 0], [Math.PI, 0, 0]);
  addMesh(bowl, new THREE.TorusGeometry(0.81, 0.06, 8, 24), brass, [0, 0, 0]);
  bowl.position.set(-2.2, -0.9, 0.05);
  bowl.rotation.x = Math.PI;
  props.add(bowl);

  const tomatoGroup = new THREE.Group();
  addMesh(tomatoGroup, new THREE.IcosahedronGeometry(0.55, 1), tomato, [0, 0, 0]);
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2;
    const leafMesh = addMesh(
      tomatoGroup,
      new THREE.ConeGeometry(0.12, 0.43, 4),
      leaf,
      [Math.cos(angle) * 0.12, 0.48, Math.sin(angle) * 0.12],
      [0.2, angle, -0.48],
    );
    leafMesh.scale.set(0.7, 1, 1);
  }
  tomatoGroup.position.set(-3.55, -0.82, 0.58);
  props.add(tomatoGroup);

  const garlic = new THREE.Group();
  const garlicMat = makeMaterial('#e6dfc7');
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2;
    addMesh(garlic, new THREE.SphereGeometry(0.25, 10, 8), garlicMat, [Math.cos(angle) * 0.2, 0.04, Math.sin(angle) * 0.2]);
  }
  garlic.position.set(-4.3, -0.96, -0.3);
  garlic.rotation.z = -0.12;
  props.add(garlic);

  const spoon = new THREE.Group();
  addMesh(spoon, new THREE.CylinderGeometry(0.065, 0.075, 2.6, 8), brass, [0, 0, 0], [0, 0, Math.PI / 2]);
  addMesh(spoon, new THREE.SphereGeometry(0.3, 12, 8), brass, [-1.25, 0, 0], [Math.PI / 2, 0, 0]);
  spoon.position.set(4.5, -0.82, 0.1);
  spoon.rotation.z = 0.14;
  props.add(spoon);

  const burner = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.09, 32), makeMaterial('#262823', 0.4, 0.48));
  burner.position.set(1.15, -1.18, 0.05);
  burner.receiveShadow = true;
  props.add(burner);

  return { props, pot, bowl, tomatoGroup, garlic, spoon };
}

function createParticleSystem(scene, count, color, size, opacity) {
  const positions = new Float32Array(count * 3);
  const seeds = [];
  for (let i = 0; i < count; i += 1) {
    seeds.push({
      phase: Math.random() * Math.PI * 2,
      speed: 0.35 + Math.random() * 0.8,
      radius: 0.12 + Math.random() * 0.65,
      height: Math.random(),
    });
    positions[i * 3] = 1.15 + (Math.random() - 0.5) * 0.3;
    positions[i * 3 + 1] = -0.1 + Math.random() * 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color,
    size,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  return { points, seeds, positions };
}

export default function KitchenScene({ isGenerating, hasRecipe }) {
  const canvasRef = useRef(null);
  const sceneState = useRef({ isGenerating, hasRecipe });

  useEffect(() => {
    sceneState.current = { isGenerating, hasRecipe };
  }, [isGenerating, hasRecipe]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#11130f');
    scene.fog = new THREE.Fog('#11130f', 9, 22);
    const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 2.6, 12.9);
    camera.lookAt(0, -0.05, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    scene.add(new THREE.HemisphereLight('#e9e4d1', '#32382d', 2.05));
    const keyLight = new THREE.DirectionalLight('#fff0d6', 3.2);
    keyLight.position.set(-4, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#d99e4c', 46, 14, 2);
    rimLight.position.set(3.2, 3.1, -2);
    scene.add(rimLight);

    const { props, pot, bowl, tomatoGroup, garlic, spoon } = buildKitchen(scene);
    const dust = createParticleSystem(scene, 90, '#d6d3bc', 0.035, 0.48);
    const steam = createParticleSystem(scene, 125, '#f2ead8', 0.075, 0.72);
    const sparkles = createParticleSystem(scene, 160, '#eab963', 0.06, 0);
    const pointer = { x: 0, y: 0 };
    const targetPointer = { x: 0, y: 0 };
    let animationFrame = 0;
    let previousRecipe = false;
    const clock = new THREE.Clock();

    const handlePointerMove = (event) => {
      targetPointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    const animateParticles = (system, elapsed, mode, intensity = 1) => {
      const { positions, seeds, points } = system;
      for (let i = 0; i < seeds.length; i += 1) {
        const seed = seeds[i];
        const t = elapsed * seed.speed + seed.phase;
        if (mode === 'dust') {
          positions[i * 3] = (Math.sin(t * 0.45 + seed.phase) * 5.8) + seed.radius * 0.2;
          positions[i * 3 + 1] = -0.4 + ((seed.height * 3.6 + elapsed * seed.speed * 0.17) % 4.4);
          positions[i * 3 + 2] = Math.cos(t * 0.62) * 2.1;
        } else {
          const progress = (seed.height + elapsed * seed.speed * (mode === 'steam' ? 0.5 : 0.9)) % 1;
          const spread = mode === 'steam' ? 0.13 + progress * 0.72 : 0.18 + Math.sin(progress * Math.PI) * 1.4;
          const angle = t + progress * (mode === 'steam' ? 6.2 : 13);
          positions[i * 3] = 1.15 + Math.cos(angle) * spread * seed.radius * intensity;
          positions[i * 3 + 1] = -0.06 + progress * (mode === 'steam' ? 2.9 : 2.3);
          positions[i * 3 + 2] = 0.05 + Math.sin(angle) * spread * 0.5;
        }
      }
      points.geometry.attributes.position.needsUpdate = true;
    };

    const tick = () => {
      animationFrame = requestAnimationFrame(tick);
      const elapsed = clock.getElapsedTime();
      pointer.x += (targetPointer.x - pointer.x) * 0.035;
      pointer.y += (targetPointer.y - pointer.y) * 0.035;
      props.rotation.y = pointer.x * 0.075 + Math.sin(elapsed * 0.18) * 0.018;
      props.rotation.x = -pointer.y * 0.025;
      camera.position.x += (pointer.x * 0.42 - camera.position.x) * 0.012;
      camera.position.y += (2.6 - pointer.y * 0.13 - camera.position.y) * 0.012;
      pot.rotation.y = Math.sin(elapsed * 0.32) * 0.035;
      tomatoGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.11;
      garlic.rotation.y = Math.sin(elapsed * 0.38 + 1) * 0.08;
      bowl.position.y = -0.9 + Math.sin(elapsed * 0.55) * 0.035;
      spoon.rotation.z = 0.14 + Math.sin(elapsed * 0.5) * 0.025;

      const { isGenerating, hasRecipe } = sceneState.current;
      animateParticles(dust, elapsed, 'dust');
      steam.points.material.opacity += ((isGenerating ? 0.82 : 0) - steam.points.material.opacity) * 0.035;
      animateParticles(steam, elapsed, 'steam', isGenerating ? 1.2 : 0.6);
      if (hasRecipe && !previousRecipe) {
        sparkles.points.material.opacity = 0.94;
      }
      previousRecipe = hasRecipe;
      sparkles.points.material.opacity *= 0.992;
      animateParticles(sparkles, elapsed, 'sparkle', 1);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    };
  }, []);

  return <canvas className="scene-canvas" ref={canvasRef} aria-hidden="true" />;
}
