import * as THREE from 'three';

export function createCookie() {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(1.18, 1.24, 0.28, 96, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const edge = Math.hypot(x, z);
    const wobble = Math.sin(i * 5.13) * 0.035 + Math.cos(i * 2.31) * 0.02;
    if (edge > 0.9) {
      pos.setX(i, x * (1 + wobble));
      pos.setZ(i, z * (1 + wobble));
    }
    pos.setY(i, pos.getY(i) + Math.sin(x * 7 + z * 4) * 0.016);
  }
  geo.computeVertexNormals();
  const cookie = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x8b5133, roughness: 0.82, clearcoat: 0.08 }));
  cookie.castShadow = cookie.receiveShadow = true;
  cookie.rotation.x = -0.5;
  cookie.rotation.z = 0.12;
  group.add(cookie);
  const crackMat = new THREE.MeshBasicMaterial({ color: 0x3a1d13 });
  for (let i = 0; i < 18; i++) {
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.3 + Math.random() * 0.35, 0.012, 0.018), crackMat);
    crack.position.set((Math.random() - 0.5) * 1.55, 0.16, (Math.random() - 0.5) * 1.55);
    crack.rotation.x = -0.5;
    crack.rotation.y = Math.random() * Math.PI;
    group.add(crack);
  }
  const speck = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0x3f2a22, roughness: 1 }));
  for (let i = 0; i < 90; i++) {
    const s = speck.clone();
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 1.05;
    s.position.set(Math.cos(a) * r, 0.17, Math.sin(a) * r);
    s.rotation.x = -0.5;
    group.add(s);
  }
  group.userData.animate = (t, progress = 0) => {
    group.rotation.y = t * 0.12 + progress * Math.PI * 0.7;
    group.rotation.x = -0.45;
    group.position.y = Math.sin(t * 0.7) * 0.04;
    group.scale.setScalar(0.58 + progress * 0.78);
  };
  return group;
}
