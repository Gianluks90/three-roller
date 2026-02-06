import {
  DiceRollerOptions,
  RollRequest,
  RollResult,
  SingleDieResult,
} from './types';

/**
 * Main entry point of the three-roller library.
 *
 * DiceRoller is responsible for:
 * - initializing the 3D dice environment
 * - handling dice roll requests
 * - returning normalized roll results
 *
 * It does NOT expose any rendering or physics internals.
 */
export class DiceRoller {
  private canvas: HTMLCanvasElement;
  private options: DiceRollerOptions;

  /**
   * Creates a new DiceRoller instance bound to a canvas element.
   *
   * @param canvas - The HTML canvas used for rendering the dice.
   * @param options - Optional configuration for UI, style and behavior.
   */
  constructor(canvas: HTMLCanvasElement, options: DiceRollerOptions = {}) {
    this.canvas = canvas;
    this.options = options;

    // TODO: initialize world, renderer and optional UI
  }

  /**
   * Rolls one or more dice and returns the computed result.
   *
   * This method:
   * - spawns the requested dice
   * - runs the physics simulation
   * - waits until all dice settle
   * - calculates the final values and modifiers
   *
   * @param request - Dice and modifiers configuration.
   * @returns A promise resolving to the final roll result.
   */
  async roll(request: RollRequest): Promise<RollResult> {
    // TODO: replace with real physics-based roll
    const diceResults: SingleDieResult[] = [];

    for (const diceRequest of request.dice) {
      const count = diceRequest.count ?? 1;

      for (let i = 0; i < count; i++) {
        diceResults.push({
          type: diceRequest.type,
          value: 1, // placeholder
        });
      }
    }

    const diceTotal = diceResults.reduce(
      (sum, die) => sum + die.value,
      0
    );

    const modifiersTotal =
      request.modifiers?.reduce((sum, mod) => sum + mod.value, 0) ?? 0;

    return {
      dice: diceResults,
      diceTotal,
      modifiersTotal,
      total: diceTotal + modifiersTotal,
    };
  }

  /**
   * Clears all dice from the scene.
   *
   * This can be used to reset the canvas between rolls
   * without destroying the DiceRoller instance.
   */
  clear(): void {
    // TODO: remove dice meshes and physics bodies
  }

  /**
   * Completely disposes the DiceRoller instance.
   *
   * This method:
   * - stops the render loop
   * - disposes Three.js resources
   * - removes event listeners
   *
   * After calling destroy(), the instance should not be reused.
   */
  destroy(): void {
    // TODO: full cleanup
  }
}
