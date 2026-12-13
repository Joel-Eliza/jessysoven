import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function chip(seed, radius = 0.045) {
  const geo = new THREE.DodecahedronGeometry(radius, 0);
  const mat = new THREE.MeshPhysicalMaterial({ color: seed % 2 ? 0x2a1710 : 0xbe8b52, roughness: 0.54, clearcoat: 0.28 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function browniePiece(y, offset, rot = 0) {
  const group = new THREE.Group();
  const bodyGeo = new RoundedBoxGeometry(2.2, 0.34, 1.75, 10, 0.11);
  const bodyPos = bodyGeo.attributes.position;
  for (let i = 0; i < bodyPos.count; i++) {
    const x = bodyPos.getX(i), yy = bodyPos.getY(i), z = bodyPos.getZ(i);
    const n = Math.sin(x * 11.7 + z * 5.3) * Math.cos(yy * 9.1 + z * 3.2) * 0.018;
    bodyPos.setXYZ(i, x + n * 0.6, yy + n, z + n * 0.6);
  }
  bodyGeo.computeVertexNormals();
  const base = new THREE.Mesh(
    bodyGeo,
    new THREE.MeshPhysicalMaterial({ color: 0x2a160e, roughness: 0.68, clearcoat: 0.1, sheen: 0.25 })
  );
  base.position.y = y;
  base.rotation.y = rot;
  base.castShadow = base.receiveShadow = true;
  group.add(base);

  const crustGeo = new RoundedBoxGeometry(2.22, 0.052, 1.77, 18, 0.09);
  const crustPos = crustGeo.attributes.position;
  for (let i = 0; i < crustPos.count; i++) {
    const x = crustPos.getX(i), yy = crustPos.getY(i), z = crustPos.getZ(i);
    const crack = Math.sin(x * 18.5) * Math.sin(z * 15.2) * 0.016 + Math.cos((x + z) * 22) * 0.008;
    crustPos.setXYZ(i, x, yy + crack, z);
  }
  crustGeo.computeVertexNormals();
  const top = new THREE.Mesh(
    crustGeo,
    new THREE.MeshPhysicalMaterial({ color: 0x5a3423, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.25, sheen: 0.55 })
  );
  top.position.set(0, y + 0.192, 0);
  top.rotation.y = rot;
  top.castShadow = true;
  group.add(top);

  const crackMat = new THREE.MeshBasicMaterial({ color: 0x1e0f0a, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 18; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.18 + Math.random() * 0.42, 0.006, 0.012), crackMat);
    line.position.set((Math.random() - 0.5) * 1.78, y + 0.224, (Math.random() - 0.5) * 1.32);
    line.rotation.y = Math.random() * Math.PI;
    group.add(line);
  }

  for (let i = 0; i < 26; i++) {
    const c = chip(i, i % 3 ? 0.035 : 0.06);
    c.position.set((Math.random() - 0.5) * 1.82, y + 0.04 + Math.random() * 0.2, (Math.random() - 0.5) * 1.38);
    c.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    c.scale.y = 0.45 + Math.random() * 0.65;
    c.userData.home = c.position.clone();
    group.add(c);
  }
  group.position.copy(offset);
  return group;
}

export function createBrownieStack() {
  const root = new THREE.Group();
  const pieces = [
    browniePiece(-0.24, new THREE.Vector3(0.06, 0, 0.03), 0.04),
    browniePiece(0.14, new THREE.Vector3(-0.05, 0, -0.03), -0.08),
    browniePiece(0.52, new THREE.Vector3(0.03, 0, 0.02), 0.1)
  ];
  pieces.forEach((p) => root.add(p));
  root.scale.setScalar(1.15);
  root.userData.animate = (t, progress = 0) => {
    root.rotation.y = t * 0.18 + progress * 0.9;
    root.rotation.x = -0.12 + Math.sin(t * 0.34) * 0.025;
    root.position.y = Math.sin(t * 0.55) * 0.055;
    pieces.forEach((p, i) => {
      const explode = Math.max(0, progress - 0.48) * 2.3;
      p.position.x = (i - 1) * 0.5 * explode + (i === 1 ? -0.05 : 0.03);
      p.position.z = (i - 1) * -0.22 * explode;
    });
  };
  return root;
}
