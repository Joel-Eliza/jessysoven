import * as THREE from 'three';

export function createGrains(count = 1800) {
  const geometry = new THREE.SphereGeometry(0.018, 6, 4);
  geometry.scale(1, 0.62, 0.72);
  const material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.95 });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.castShadow = true;
  const dummy = new THREE.Object3D();
  const target = new THREE.Vector3();
  const position = new THREE.Vector3();
  const colors = [new THREE.Color(0x84372a), new THREE.Color(0x77796b), new THREE.Color(0xd5a63e)];
  const homes = [];
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996;
    const radius = Math.sqrt(i / count) * 3.5;
    const home = new THREE.Vector3(Math.cos(angle) * radius, (Math.random() - 0.5) * 2.2, Math.sin(angle) * radius);
    homes.push(home);
    dummy.position.copy(home);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.copy(colors[i % colors.length]).offsetHSL(0, 0, (Math.random() - 0.5) * 0.08);
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.userData.animate = (t, progress = 0) => {
    const gather = Math.min(1, Math.max(0, progress * 1.35));
    for (let i = 0; i < count; i++) {
      const h = homes[i];
      const a = i * 0.019 + t * 0.42;
      target.set(Math.cos(a) * 1.05, Math.sin(i) * 0.12, Math.sin(a) * 1.05);
      position.lerpVectors(h, target, gather);
      position.y += Math.sin(t + i * 0.13) * 0.09 * (1 - gather * 0.45);
      dummy.position.copy(position);
      dummy.rotation.set(t * 0.2 + i, a, i * 0.07);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.rotation.y = t * 0.05;
  };
  return mesh;
}
