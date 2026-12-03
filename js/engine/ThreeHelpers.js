import * as THREE from 'three';

/**
 * Shared 3D factory helpers for axes, floor grids, glowing nodes, and curves.
 */
export function addStudioFloor(scene, size = 24, divisions = 24) {
  const grid = new THREE.GridHelper(size, divisions, 0x38bdf8, 0x1e293b);
  grid.position.y = -0.01;
  grid.material.opacity = 0.45;
  grid.material.transparent = true;
  scene.add(grid);

  const floorGeo = new THREE.PlaneGeometry(size, size);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0b1222,
    roughness: 0.88,
    metalness: 0.15,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  scene.add(floor);
  return floor;
}

export function addAxes3D(scene, length = 4, origin = [0, 0, 0]) {
  const group = new THREE.Group();
  group.position.set(...origin);
  const colors = [0xfb7185, 0x34d399, 0x38bdf8];
  const dirs = [
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, 0, 1),
  ];
  dirs.forEach((d, i) => {
    const arrow = new THREE.ArrowHelper(d, new THREE.Vector3(0, 0, 0), length, colors[i], 0.25, 0.12);
    group.add(arrow);
  });
  scene.add(group);
  return group;
}

export function createGlowingSphere(radius, color, emissiveIntensity = 0.45) {
  const geo = new THREE.SphereGeometry(radius, 24, 24);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity,
    roughness: 0.25,
    metalness: 0.2,
  });
  return new THREE.Mesh(geo, mat);
}

export function createPipeSegment(radius = 0.55, length = 2.4, color = 0x64748b) {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(radius, radius, length, 24);
  const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.65, roughness: 0.35 });
  const cyl = new THREE.Mesh(geo, mat);
  cyl.rotation.z = Math.PI / 2;
  cyl.castShadow = true;
  group.add(cyl);

  // Weld bead ring in the middle
  const beadGeo = new THREE.TorusGeometry(radius + 0.02, 0.055, 12, 28);
  const beadMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 });
  const bead = new THREE.Mesh(beadGeo, beadMat);
  bead.rotation.y = Math.PI / 2;
  group.add(bead);

  return group;
}
