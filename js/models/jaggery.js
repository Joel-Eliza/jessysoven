import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createJaggery() {
  const group = new THREE.Group();
  const geo = new RoundedBoxGeometry(1.8, 1.25, 1.2, 7, 0.16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * 9.1 + y * 5.7) * Math.cos(z * 8.3) * 0.055;
    pos.setXYZ(i, x + n * 0.7, y + n, z + n * 0.8);
  }
  geo.computeVertexNormals();
  const block = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x9a5b23, roughness: 0.86, clearcoat: 0.12, sheen: 0.22 }));
  block.castShadow = block.receiveShadow = true;
  group.add(block);
  const crystalMat = new THREE.MeshPhysicalMaterial({ color: 0xd18b32, roughness: 0.52, clearcoat: 0.28 });
  for (let i = 0; i < 42; i++) {
    const c = new THREE.Mesh(new THREE.TetrahedronGeometry(0.035 + Math.random() * 0.035), crystalMat);
    c.position.set((Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.15, 0.62 + Math.random() * 0.018);
    c.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    group.add(c);
  }
  group.userData.animate = (t, progress = 0) => {
    group.rotation.y = -0.55 + t * 0.13 + progress * 0.75;
    group.rotation.x = 0.18 + Math.sin(t * 0.38) * 0.04;
    group.position.y = Math.sin(t * 0.54) * 0.05;
  };
  return group;
}
