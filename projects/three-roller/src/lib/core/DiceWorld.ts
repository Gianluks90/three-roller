import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { DiceFactory } from './DiceFactory';
import { Dice3D, DiceType } from './types';

// -------------------------
// DiceWorld aggiornato
// -------------------------
export class DiceWorld {
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private renderer: THREE.WebGLRenderer;
  private world: CANNON.World;
  private clock: THREE.Clock;
  private canvas: HTMLCanvasElement;
  private diceFactory = new DiceFactory();

  private get arenaWidth() {
    return this.camera.right - this.camera.left;
  }

  private get arenaHeight() {
    return this.camera.top - this.camera.bottom;
  }

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    // SCENE
    this.scene = new THREE.Scene();

    // CAMERA ORTOGRAFICA
    const aspect = canvas.clientWidth / canvas.clientHeight;
    const viewSize = 10;

    this.camera = new THREE.OrthographicCamera(
      -viewSize * aspect,
      viewSize * aspect,
      viewSize,
      -viewSize,
      0.1,
      100
    );
    this.camera.position.set(0, 20, 0);
    this.camera.lookAt(0, 0, 0);

    // RENDERER
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);

    // LUCI
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const light = new THREE.DirectionalLight(0xffffff, 0.6);
    light.position.set(5, 10, 5);
    this.scene.add(light);

    // PHYSICS
    this.world = new CANNON.World();
    this.world.gravity.set(0, -9.82, 0);
    this.world.defaultContactMaterial.restitution = 0.25;

    this.createFloor();
    this.createWalls();

    this.clock = new THREE.Clock();
    this.animate();
  }

  private createFloor() {
    const floorBody = new CANNON.Body({ mass: 0 });
    floorBody.addShape(new CANNON.Plane());
    floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(floorBody);
  }

  private createWalls() {
    const wallThickness = 1;
    const wallHeight = 8;

    const positions = [
      [0, wallHeight / 2, this.arenaHeight / 2],   // top
      [0, wallHeight / 2, -this.arenaHeight / 2],  // bottom
      [this.arenaWidth / 2, wallHeight / 2, 0],    // right
      [-this.arenaWidth / 2, wallHeight / 2, 0],   // left
    ];

    const sizes = [
      [this.arenaWidth, wallHeight, wallThickness],
      [this.arenaWidth, wallHeight, wallThickness],
      [wallThickness, wallHeight, this.arenaHeight],
      [wallThickness, wallHeight, this.arenaHeight],
    ];

    positions.forEach((pos, i) => {
      const body = new CANNON.Body({ mass: 0 });
      body.addShape(
        new CANNON.Box(
          new CANNON.Vec3(
            sizes[i][0] / 2,
            sizes[i][1] / 2,
            sizes[i][2] / 2
          )
        )
      );
      body.position.set(pos[0], pos[1], pos[2]);
      this.world.addBody(body);
    });
  }

  private animate = () => {
    requestAnimationFrame(this.animate);

    const delta = this.clock.getDelta();
    this.world.step(1 / 60, delta, 3);

    this.world.bodies.forEach((body: any) => {
      if (!body.mesh) return;

      // sync
      body.mesh.position.copy(body.position as any);
      body.mesh.quaternion.copy(body.quaternion as any);

      // ---- STABILITY CHECK ----
      const dice = body as any;
      const v = body.velocity.length();
      const w = body.angularVelocity.length();

      if (v < 0.15 && w < 0.15) {
        dice._stableFrames = (dice._stableFrames ?? 0) + 1;
      } else {
        dice._stableFrames = 0;
      }

      if (dice._stableFrames === 20 && !dice._hasResult) {
        dice._hasResult = true;
        const result = this.readDiceResult(dice);
        console.log('🎲 RESULT:', result + ((dice as any).modifier ?? 0));
      }
    });

    this.renderer.render(this.scene, this.camera);
  };

  public readDiceResult(body: CANNON.Body): number {
    const up = new CANNON.Vec3(0, 1, 0);

    const faces = [
      { value: 1, normal: new CANNON.Vec3(0, 1, 0) },
      { value: 6, normal: new CANNON.Vec3(0, -1, 0) },
      { value: 2, normal: new CANNON.Vec3(0, 0, 1) },
      { value: 5, normal: new CANNON.Vec3(0, 0, -1) },
      { value: 3, normal: new CANNON.Vec3(1, 0, 0) },
      { value: 4, normal: new CANNON.Vec3(-1, 0, 0) },
    ];

    let best = { value: 0, dot: -Infinity };
    for (const face of faces) {
      const worldNormal = body.quaternion.vmult(face.normal);
      const dot = worldNormal.dot(up);
      if (dot > best.dot) best = { value: face.value, dot };
    }

    return best.value;
  }

  public spawnDice(type: DiceType): Dice3D {
    const dice = this.diceFactory.createDice(type);

    // ✅ Spawn offset casuale per evitare sovrapposizioni e fuori bounds
    const xOffset = (Math.random() - 0.5) * (this.arenaWidth * 0.5);
    // const zOffset = (Math.random() - 0.5) * (this.arenaHeight * 0.5);

    dice.body.position.set(xOffset, 1, 10);

    // Piccola spinta verso l’alto e laterale
    dice.body.velocity.set(
      (Math.random() - 0.5) * 50, // laterale ridotto
      0,
      12 + Math.random() * 24
    );

    // Rotazione iniziale
    dice.body.angularVelocity.set(
      // 20 + Math.random() * 20,
      // 20 + Math.random() * 20,
      // 20 + Math.random() * 20
      40, 40, 40
    );

    // ✅ Damping e sleep per stabilità
    dice.body.linearDamping = 0.1;
    dice.body.angularDamping = 0.1;
    dice.body.allowSleep = true;
    dice.body.sleepSpeedLimit = 0.2;
    dice.body.sleepTimeLimit = 0.5;

    // Aggiungi a world/scene
    this.world.addBody(dice.body);
    this.scene.add(dice.mesh);

    return dice;
  }

  public roll(type: DiceType, modifier = 0): Dice3D {
    const dice = this.spawnDice(type);
    (dice as any).modifier = modifier;
    return dice;
  }
}


/**
 * DiceWorld
 * - Top-down camera
 * - Transparent canvas
 * - Physics arena with walls
 */
// export class DiceWorld {
//   private scene: THREE.Scene;
//   private camera: THREE.OrthographicCamera;
//   private renderer: THREE.WebGLRenderer;
//   private world: CANNON.World;
//   private clock: THREE.Clock;
//   private canvas: HTMLCanvasElement;
//   private diceFactory = new DiceFactory();

//   // dimensioni area di gioco
//   private get arenaWidth() {
//     return (this.camera.right - this.camera.left);
//   }

//   private get arenaHeight() {
//     return (this.camera.top - this.camera.bottom);
//   }

//   constructor(canvas: HTMLCanvasElement) {
//     this.canvas = canvas;
//     // SCENE (trasparente)
//     this.scene = new THREE.Scene();

//     // CAMERA TOP-DOWN (ortografica)
//     const aspect = canvas.clientWidth / canvas.clientHeight;
//     const viewSize = 10;

//     this.camera = new THREE.OrthographicCamera(
//       -viewSize * aspect,
//       viewSize * aspect,
//       viewSize,
//       -viewSize,
//       0.1,
//       100
//     );
//     this.camera.position.set(0, 20, 0);
//     this.camera.lookAt(0, 0, 0);

//     // RENDERER (TRASPARENTE)
//     this.renderer = new THREE.WebGLRenderer({
//       canvas,
//       antialias: true,
//       alpha: true, // FONDAMENTALE
//     });
//     this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
//     this.renderer.setPixelRatio(window.devicePixelRatio);

//     // LUCI
//     this.scene.add(new THREE.AmbientLight(0xffffff, 0.9));
//     const light = new THREE.DirectionalLight(0xffffff, 0.6);
//     light.position.set(5, 10, 5);
//     this.scene.add(light);

//     // PHYSICS
//     this.world = new CANNON.World();
//     this.world.gravity.set(0, -9.82, 0);
//     // this.world.gravity.set(0, 0, -20);
//     this.world.defaultContactMaterial.restitution = 0.25;


//     this.createFloor();
//     this.createWalls();

//     this.clock = new THREE.Clock();
//     this.animate();
//   }

//   getScene(): THREE.Scene {
//     return this.scene;
//   }

//   getPhysicsWorld(): CANNON.World {
//     return this.world;
//   }

//   // ----- ARENA -----

//   private createFloor() {
//     // Fisica
//     const floorBody = new CANNON.Body({ mass: 0 });
//     floorBody.addShape(new CANNON.Plane());
//     floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
//     this.world.addBody(floorBody);
//   }

//   private createWalls() {
//     const wallThickness = 0.5;
//     const wallHeight = 8;

//     const positions = [
//       [0, wallHeight / 2, this.arenaHeight / 2],   // top
//       [0, wallHeight / 2, -this.arenaHeight / 2],   // bottom
//       [this.arenaWidth / 2, wallHeight / 2, 0],    // right
//       [-this.arenaWidth / 2, wallHeight / 2, 0],    // left
//     ];

//     const sizes = [
//       [this.arenaWidth, wallHeight, wallThickness],
//       [this.arenaWidth, wallHeight, wallThickness],
//       [wallThickness, wallHeight, this.arenaHeight],
//       [wallThickness, wallHeight, this.arenaHeight],
//     ];


//     positions.forEach((pos, i) => {
//       const body = new CANNON.Body({ mass: 0 });
//       body.addShape(
//         new CANNON.Box(
//           new CANNON.Vec3(
//             sizes[i][0] / 2,
//             sizes[i][1] / 2,
//             sizes[i][2] / 2
//           )
//         )
//       );
//       body.position.set(pos[0], pos[1], pos[2]);
//       this.world.addBody(body);
//     });
//   }

//   // ----- LOOP -----

//   private animate = () => {
//     requestAnimationFrame(this.animate);

//     const delta = this.clock.getDelta();
//     this.world.step(1 / 60, delta, 3);

//     this.world.bodies.forEach((body: any) => {
//       if (!body.mesh) return;

//       // sync
//       body.mesh.position.copy(body.position as any);
//       body.mesh.quaternion.copy(body.quaternion as any);

//       // ---- STABILITY CHECK ----
//       const dice = body as any;

//       const v = body.velocity.length();
//       const w = body.angularVelocity.length();

//       if (v < 0.15 && w < 0.15) {
//         dice._stableFrames = (dice._stableFrames ?? 0) + 1;
//       } else {
//         dice._stableFrames = 0;
//       }

//       if (dice._stableFrames === 20 && !dice._hasResult) {
//         dice._hasResult = true;
//         const result = this.readDiceResult(dice);
//         console.log('🎲 RESULT:', result);
//       }
//     });


//     // sync mesh <-> body
//     this.world.bodies.forEach((body: any) => {
//       if (body.mesh) {
//         body.mesh.position.copy(body.position as any);
//         body.mesh.quaternion.copy(body.quaternion as any);
//       }
//     });

//     this.renderer.render(this.scene, this.camera);
//   };

//   public readDiceResult(body: CANNON.Body): number {
//     const up = new CANNON.Vec3(0, 1, 0);

//     const faces = [
//       { value: 1, normal: new CANNON.Vec3(0, 1, 0) },
//       { value: 6, normal: new CANNON.Vec3(0, -1, 0) },
//       { value: 2, normal: new CANNON.Vec3(0, 0, 1) },
//       { value: 5, normal: new CANNON.Vec3(0, 0, -1) },
//       { value: 3, normal: new CANNON.Vec3(1, 0, 0) },
//       { value: 4, normal: new CANNON.Vec3(-1, 0, 0) },
//     ];

//     let best = { value: 0, dot: -Infinity };

//     for (const face of faces) {
//       const worldNormal = body.quaternion.vmult(face.normal);
//       const dot = worldNormal.dot(up);

//       if (dot > best.dot) {
//         best = { value: face.value, dot };
//       }
//     }

//     return best.value;
//   }

//   /**
//  * Spawn a dice in the world at bottom-center with random velocity
//  * @param type - dice type (d6, etc.)
//  * @returns Dice3D object
//  */
//   spawnDice(type: DiceType): Dice3D {
//     const dice = this.diceFactory.createDice(type);

//     // Posizione bottom-center
//     dice.body.position.set(0, 5, 10);

//     // Piccola spinta verso l’alto con random
//     dice.body.velocity.set(
//       (Math.random() - 0.5) * 75, // un po’ laterale
//       0,
//       12 + Math.random() * 24      // verso l’alto dello schermo
//     );

//     // Rotazione iniziale
//     dice.body.angularVelocity.set(40, 40, 40);

//     // Aggiungi a world/scene
//     this.world.addBody(dice.body);
//     this.scene.add(dice.mesh);

//     return dice;
//   }

//   /**
//  * Roll a dice of given type with optional modifier
//  * @param type - dice type
//  * @param modifier - number to add/subtract after physics
//  */
//   roll(type: DiceType, modifier = 0): Dice3D {
//     const dice = this.spawnDice(type);

//     // Applica il modificatore direttamente sul risultato finale
//     // (se usi readDiceResult, basta aggiungere modifier)
//     (dice as any).modifier = modifier;

//     return dice;
//   }


// }
