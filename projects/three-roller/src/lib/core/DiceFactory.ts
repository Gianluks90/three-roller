import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { DiceType, DiceStyleOptions, Dice3D } from './types';

/**
 * DiceFactory creates 3D dice meshes and physics bodies with numbers.
 */
export class DiceFactory {
  private style: DiceStyleOptions;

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
      font = '64px Arial',
      roughness = 0.5,
      metalness = 0.3,
    } = this.style;

    let geometry: THREE.BufferGeometry;
    let mesh: THREE.Mesh;
    let body: CANNON.Body;
    let mass = 1;

    switch (type) {
      case 'd6':
        geometry = new THREE.BoxGeometry(1, 1, 1);

        // Creazione materiali con canvas per ogni faccia
        const faces = 6;
        const materials: THREE.MeshStandardMaterial[] = [];

        for (let i = 1; i <= faces; i++) {
          const canvas = document.createElement('canvas');
          canvas.width = 256;
          canvas.height = 256;
          const ctx = canvas.getContext('2d')!;
          
          // sfondo
          ctx.fillStyle = `#${bodyColor.toString(16).padStart(6, '0')}`;
          ctx.fillRect(0, 0, 256, 256);

          // numero
          ctx.font = font;
          ctx.fillStyle = `#${textColor.toString(16).padStart(6, '0')}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(i.toString(), 128, 128);

          const tex = new THREE.CanvasTexture(canvas);
          tex.needsUpdate = true;

          materials.push(new THREE.MeshStandardMaterial({ map: tex }));
        }

        mesh = new THREE.Mesh(geometry, materials);

        // fisica d6
        const shape = new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
        body = new CANNON.Body({ mass });
        body.addShape(shape);
        break;

      default:
        // placeholder generico per altri dadi
        geometry = new THREE.BoxGeometry(1, 1, 1);
        mesh = new THREE.Mesh(
          geometry,
          new THREE.MeshStandardMaterial({ color: bodyColor, roughness, metalness })
        );
        body = new CANNON.Body({ mass });
        body.addShape(new CANNON.Sphere(0.9));
        break;
    }

    return { type, mesh, body };
  }
}
