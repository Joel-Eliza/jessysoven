import * as THREE from 'three';

function cylinder(radius, height, color, y, rough = 0.62) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 96, 3),
    new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.16 })
  );
  mesh.position.y = y;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function createCake() {
  const group = new THREE.Group();
  const layers = [
    cylinder(1.42, 0.24, 0x8d4b2e, -0.34), cylinder(1.44, 0.12, 0xfff4df, -0.16),
    cylinder(1.42, 0.24, 0x7b3d28, 0.02), cylinder(1.44, 0.12, 0xfff4df, 0.2),
    cylinder(1.42, 0.24, 0x8d4b2e, 0.38)
  ];
  layers.forEach((l) => group.add(l));
  const ganache = cylinder(1.48, 0.1, 0x2c120d, 0.58, 0.3);
  ganache.material.clearcoat = 0.72;
  group.add(ganache);

  const dripMat = new THREE.MeshPhysicalMaterial({ color: 0x2c120d, roughness: 0.28, clearcoat: 0.65 });
  for (let i = 0; i < 22; i++) {
    const h = 0.18 + Math.random() * 0.48;
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.035 + Math.random() * 0.025, h, 5, 8), dripMat);
    const a = i / 22 * Math.PI * 2;
    drip.position.set(Math.cos(a) * 1.47, 0.52 - h * 0.5, Math.sin(a) * 1.47);
    drip.rotation.z = Math.PI;
    drip.rotation.y = -a;
    group.add(drip);
  }

  const slice = new THREE.Group();
  const sliceMat = new THREE.MeshPhysicalMaterial({ color: 0x8d4b2e, roughness: 0.62, clearcoat: 0.08 });
  const wedge = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.84, 3, 3, false, 0, Math.PI * 0.28), sliceMat);
  wedge.position.y = 0.08;
  wedge.rotation.y = -0.22;
  wedge.castShadow = wedge.receiveShadow = true;
  slice.add(wedge);
  const cream = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.9), new THREE.MeshPhysicalMaterial({ color: 0xfff4df, roughness: 0.5 }));
  cream.position.set(0.42, 0.18, 0.08);
  slice.add(cream);
  slice.userData.base = new THREE.Vector3(0.05, 0, 0.05);
  group.add(slice);

  group.userData.animate = (t, progress = 0) => {
    group.rotation.y = -0.35 + t * 0.09 + progress * 0.9;
    group.position.y = Math.sin(t * 0.52) * 0.04;
    layers.forEach((l, i) => { l.position.y = [-0.34, -0.16, 0.02, 0.2, 0.38][i] + (1 - progress) * (0.26 * (i - 2)); });
    slice.position.set(0.05 + progress * 1.35, 0, 0.05 + progress * 0.48);
  };
  return group;
}
