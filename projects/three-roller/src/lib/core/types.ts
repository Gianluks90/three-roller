import * as THREE from 'three';
import * as CANNON from 'cannon-es';

/**
 * Represents the available types of dice (e.g., d4, d6, d8, etc.).
 * @summary Enumerates supported dice types for rolling.
 */
export type DiceType = 'd4' | 'd6' | 'd8' | 'd10' | 'd100' | 'd12' | 'd20';

/**
 * Represents a single 3D dice object with its mesh and physics body.
 */
export interface Dice3D {
  type: DiceType;
  mesh: THREE.Mesh;
  body: CANNON.Body;

  /** internal */
  _stableFrames?: number;
  _hasResult?: boolean;
}

/**
 * Represents a request to roll a specific type and count of dice.
 * @summary Defines the dice type and optional count for a roll request.
 */
export interface DiceRequest {
  type: DiceType;
  count?: number; // default: 1
}

/**
 * Represents a modifier to be applied to a roll.
 * @summary Contains a modifier value and an optional label (e.g., "Forza", "Competenza").
 */
export interface RollModifier {
  value: number;
  label?: string; // es: "Forza", "Competenza"
}

/**
 * Represents a request to roll one or more dice, possibly with modifiers.
 * @summary Defines the dice and optional modifiers for a roll operation.
 */
export interface RollRequest {
  dice: DiceRequest[];
  modifiers?: RollModifier[];
}

/**
 * Represents the result of rolling a single die.
 * @summary Contains the type and value of a single die roll.
 */
export interface SingleDieResult {
  type: DiceType;
  value: number;
}

/**
 * Represents the result of a complete roll, including all dice and modifiers.
 * @summary Contains the results of all dice, their total, modifiers total, and the final total.
 */
export interface RollResult {
  dice: SingleDieResult[];
  diceTotal: number;
  modifiersTotal: number;
  total: number;
}

/**
 * Represents style options for rendering dice.
 * @summary Defines customizable appearance options for dice (colors, font, material properties).
 */
export interface DiceStyleOptions {
  bodyColor?: string | number; // es: "#ff0000" o 0xff0000
  textColor?: string | number; // es: "#000000" o 0x000000
  font?: string; // es: "bold 32px serif"
  roughness?: number;
  metalness?: number;
}

/**
 * Represents configuration options for the dice roller.
 * @summary Defines UI and style options for the dice roller component.
 */
export interface DiceRollerOptions {
  ui?: boolean; // UI grezza on/off
  style?: DiceStyleOptions;
}
