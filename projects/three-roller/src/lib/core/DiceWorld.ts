import * as THREE from 'three';
import * as CANNON from 'cannon-es';

/**
 * DiceWorld is responsible for managing the 3D scene and physics world.
 *
 * It initializes:
 * - Three.js scene, camera and renderer
 * - Cannon-es physics world
 * - render and physics loops
 *
 * DiceWorld does NOT know anything about dice logic or results.
 */
export class DiceWorld {
  private canvas: HTMLCanvasElement;

  // THREE
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;

  // PHYSICS
  private world!: CANNON.World;

  // LOOP
  private animationId: number | null = null;
  private lastTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.initThree();
    this.initPhysics();
    this.startLoop();
    this.handleResize();
  }

  /**
   * Initializes the Three.js scene, camera and renderer.
   */
  private initThree(): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#1e1e1e');

    const { clientWidth, clientHeight } = this.canvas;

    this.camera = new THREE.PerspectiveCamera(
      45,
      clientWidth / clientHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 8, 10);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(clientWidth, clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Basic lighting (will be customizable later)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1);
    // ambientLight.position.set(0, 10, 0);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 5);
    this.scene.add(directionalLight);
  }

  /**
   * Initializes the Cannon-es physics world.
   */
  private initPhysics(): void {
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.82, 0),
    });

    this.world.allowSleep = true;
  }

  /**
   * Starts the render and physics loop.
   */
  private startLoop(): void {
    const loop = (time: number) => {
      const deltaTime =
        this.lastTime === 0 ? 0 : (time - this.lastTime) / 1000;
      this.lastTime = time;

      this.world.step(1 / 60, deltaTime, 3);
      this.renderer.render(this.scene, this.camera);

      this.animationId = requestAnimationFrame(loop);
    };

    this.animationId = requestAnimationFrame(loop);
  }

  /**
   * Handles canvas resize.
   */
  private handleResize(): void {
    window.addEventListener('resize', () => {
      const { clientWidth, clientHeight } = this.canvas;

      this.camera.aspect = clientWidth / clientHeight;
      this.camera.updateProjectionMatrix();

      this.renderer.setSize(clientWidth, clientHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }

  /**
   * Returns the Three.js scene.
   * Used internally to add meshes.
   */
  getScene(): THREE.Scene {
    return this.scene;
  }

  /**
   * Returns the Cannon-es physics world.
   * Used internally to add bodies.
   */
  getPhysicsWorld(): CANNON.World {
    return this.world;
  }

  /**
   * Disposes the world and stops all loops.
   */
  destroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }

    this.renderer.dispose();
    this.scene.clear();
  }
}
