import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { DiceWorld, DiceFactory } from 'three-roller';

@Component({
  selector: 'app-root',
  template: `
    <canvas
      #diceCanvas
      style="width: 800px; height: 500px; display:block; border:1px solid #ccc; margin:20px auto;"
    ></canvas>
  `,
})
export class AppComponent implements AfterViewInit {
  @ViewChild('diceCanvas', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  ngAfterViewInit(): void {
    const world = new DiceWorld(this.canvasRef.nativeElement);

    // Lancio un dado con modificatore +3
    const dice = world.roll('d6', 3);
    const dice2 = world.roll('d6', 5);
    const dice3 = world.roll('d6', 1);
    const dice4 = world.roll('d6', 2);
    const dice5 = world.roll('d6', 4);
    const dice6 = world.roll('d6', 6);
  }
}
