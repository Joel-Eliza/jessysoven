import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createGiftBox() {
  const group = new THREE.Group();
  const kraft = new THREE.MeshPhysicalMaterial({ color: 0xd7c3a4, roughness: 0.7, clearcoat: 0.08 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xc8893a, roughness: 0.32, metalness: 0.08, clearcoat: 0.45 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.25, 1.0, 1.72, 6, 0.08), kraft);
  base.position.y = -0.2;
  base.castShadow = base.receiveShadow = true;
  group.add(base);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(2.38, 0.28, 1.85, 6, 0.08), kraft);
  lid.position.y = 0.52;
  lid.castShadow = lid.receiveShadow = true;
  group.add(lid);
  const ribbonA = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.08, 0.18), gold);
  ribbonA.position.y = 0.69;
  const ribbonB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 1.96), gold);
  ribbonB.position.y = 0.7;
  group.add(ribbonA, ribbonB);
  const bow = new THREE.Group();
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 24), gold);
    loop.scale.set(1.5, 0.72, 0.25);
    loop.position.set(0.22 * s, 0.8, 0);
    loop.rotation.y = s * 0.42;
    bow.add(loop);
  }
  group.add(bow);
  group.userData.animate = (t, progress = 0) => {
    group.rotation.y = 0.48 + t * 0.12 + progress * 1.2;
    group.position.y = Math.sin(t * 0.5) * 0.04;
    lid.position.y = 0.72 - progress * 0.2;
    bow.scale.setScalar(0.65 + progress * 0.35);
  };
  return group;
}
