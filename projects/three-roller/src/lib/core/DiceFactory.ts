import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { DiceType, DiceStyleOptions, Dice3D } from './types';

/**
 * DiceFactory creates 3D dice meshes and physics bodies with numbers.
 */
export class DiceFactory {
  private style: DiceStyleOptions;
  private size = 1.6; // scala base per tutti i dadi (1 unità = 1 cm)

  constructor(style: DiceStyleOptions = {}) {
    this.style = style;
  }

  /**
   * Creates a dice of a given type with numbers rendered (currently only d6 fully supported).
   * @param type - Dice type, e.g., 'd6'
   * @returns Dice3D object
   */
  createDice(type: DiceType): Dice3D {
    const {
      bodyColor = 0xffaa00,
      textColor = 0x000000,
      font = '164px Arial',
      roughness = 0.5,
      metalness = 0.3,
    } = this.style;

    let geometry: THREE.BufferGeometry;
    let mesh: THREE.Mesh;
    let body: CANNON.Body;
    let mass = 3;

    switch (type) {
      case 'd6':
        // Ordine facce BoxGeometry:
        // 0:+X 1:-X 2:+Y 3:-Y 4:+Z 5:-Z
        const faceValues = [
          3, // +X
          4, // -X
          1, // +Y (TOP)
          6, // -Y (BOTTOM)
          2, // +Z
          5  // -Z
        ];

        geometry = new THREE.BoxGeometry(this.size, this.size, this.size);

        // Creazione materiali con canvas per ogni faccia
        const faces = 6;
        const materials: THREE.MeshStandardMaterial[] = [];

        // for (let i = 1; i <= faces; i++) {
        //   const canvas = document.createElement('canvas');
        //   canvas.width = 256;
        //   canvas.height = 256;
        //   const ctx = canvas.getContext('2d')!;

        //   // sfondo
        //   ctx.fillStyle = `#${bodyColor.toString(16).padStart(6, '0')}`;
        //   ctx.fillRect(0, 0, 256, 256);

        //   // numero
        //   ctx.font = font;
        //   ctx.fillStyle = `#${textColor.toString(16).padStart(6, '0')}`;
        //   ctx.textAlign = 'center';
        //   ctx.textBaseline = 'middle';
        //   ctx.fillText(i.toString(), 128, 128);

        //   const tex = new THREE.CanvasTexture(canvas);
        //   tex.needsUpdate = true;

        //   materials.push(new THREE.MeshStandardMaterial({ map: tex }));
        // }

        for (let i = 0; i < faces; i++) {
          const value = faceValues[i];

          const canvas = document.createElement('canvas');
          canvas.width = 256;
          canvas.height = 256;
          const ctx = canvas.getContext('2d')!;

          // sfondo
          ctx.fillStyle = `#${bodyColor.toString(16).padStart(6, '0')}`;
          ctx.fillRect(0, 0, 256, 256);

          // numero CORRETTO
          ctx.font = font;
          ctx.fillStyle = `#${textColor.toString(16).padStart(6, '0')}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(value.toString(), 128, 128);

          const tex = new THREE.CanvasTexture(canvas);
          tex.needsUpdate = true;

          materials.push(new THREE.MeshStandardMaterial({ map: tex }));
        }


        mesh = new THREE.Mesh(geometry, materials);

        // fisica d6
        const half = this.size / 2;
        const shape = new CANNON.Box(new CANNON.Vec3(half, half, half));
        body = new CANNON.Body({ mass });
        body.addShape(shape);
        break;

      default:
        // placeholder generico per altri dadi
        geometry = new THREE.BoxGeometry(this.size, this.size, this.size);
        mesh = new THREE.Mesh(
          geometry,
          new THREE.MeshStandardMaterial({ color: bodyColor, roughness, metalness })
        );
        body = new CANNON.Body({ mass });
        body.addShape(new CANNON.Sphere(this.size / 2));
        break;
    }

    // 🔗 collega body e mesh (fondamentale per il sync nel DiceWorld)
    (body as any).mesh = mesh;

    // 📍 posizione iniziale (bottom-center)
    body.position.set(
      0,        // center X
      5,        // leggermente sopra il floor
      10        // bottom dello schermo (arena lo fermerà)
    );


    body.velocity.set(
      (Math.random() - 0.5) * 75, // un po' laterale
      0,
      12 + Math.random() * 24      // verso l'alto dello schermo
    );


    // 🌀 rotazione iniziale
    body.angularVelocity.set(
      40, 40, 40
    );

    return { type, mesh, body };

  }
}
