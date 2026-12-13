import * as THREE from 'three';

/**
 * Critically / under-damped second-order spring integrator for organic,
 * weight-bearing 3D motion (zero robotic linear motion!).
 */
export class SpringValue {
  public value: number;
  public velocity = 0;

  constructor(initial: number) {
    this.value = initial;
  }

  public step(target: number, dt: number, stiffness = 42, damping = 11): number {
    const safeDt = Math.min(dt, 0.04);
    const force = (target - this.value) * stiffness;
    const damp = -this.velocity * damping;
    this.velocity += (force + damp) * safeDt;
    this.value += this.velocity * safeDt;
    return this.value;
  }
}

export class SpringVec3 {
  public x: SpringValue;
  public y: SpringValue;
  public z: SpringValue;

  constructor(ix = 0, iy = 0, iz = 0) {
    this.x = new SpringValue(ix);
    this.y = new SpringValue(iy);
    this.z = new SpringValue(iz);
  }

  public step(
    tx: number,
    ty: number,
    tz: number,
    dt: number,
    stiffness = 38,
    damping = 10.5
  ) {
    this.x.step(tx, dt, stiffness, damping);
    this.y.step(ty, dt, stiffness, damping);
    this.z.step(tz, dt, stiffness, damping);
  }

  public applyTo(vec: THREE.Vector3) {
    vec.set(this.x.value, this.y.value, this.z.value);
  }
}

/**
 * Procedural Luxury Studio Softbox Environment Map via PMREMGenerator.
 * Gives every PBR obsidian, titanium, glass, and piano key surface rich
 * architectural reflections without loading heavy external HDRI files.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x04070f);

  // Overhead wide cool-white key softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 10),
    new THREE.MeshBasicMaterial({ color: 0xdbeeff, side: THREE.DoubleSide })
  );
  topBox.position.set(0, 9.5, 1);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Left cool moonlight rim strip
  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 14),
    new THREE.MeshBasicMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide })
  );
  leftStrip.position.set(-10.5, 1.5, 2);
  leftStrip.rotation.y = Math.PI / 2;
  envScene.add(leftStrip);

  // Right pale pearl fill softbox
  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 12),
    new THREE.MeshBasicMaterial({ color: 0xe8e4dc, side: THREE.DoubleSide })
  );
  rightStrip.position.set(10.5, 2.2, 3.5);
  rightStrip.rotation.y = -Math.PI / 2;
  envScene.add(rightStrip);

  // Front-top crisp specular glint bar (gives glossy piano & glass edges razor shine)
  const glintBar = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 1.4),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  glintBar.position.set(0, 5.5, 9.5);
  glintBar.lookAt(0, 0, 0);
  envScene.add(glintBar);

  // Subtle deep cobalt floor bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({ color: 0x0c1b36, side: THREE.DoubleSide })
  );
  floorBounce.position.set(0, -9, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const envRT = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();

  // Clean up temporary geometry/materials
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  return envRT.texture;
}

/**
 * Rounded rectangle THREE.Shape helper for luxury beveled bezels & glass frames.
 */
export function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const radius = Math.min(r, w / 2, h / 2);

  shape.moveTo(x + radius, y);
  shape.lineTo(x + w - radius, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + radius);
  shape.lineTo(x + w, y + h - radius);
  shape.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  shape.lineTo(x + radius, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}
