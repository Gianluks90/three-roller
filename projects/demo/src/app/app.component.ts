import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { DiceWorld } from 'three-roller';
import { DiceFactory } from 'three-roller';

@Component({
  selector: 'app-root',
  template: `<canvas #diceCanvas style="width: 600px; height: 400px; border:1px solid black"></canvas>`,
})
export class AppComponent implements AfterViewInit {
  @ViewChild('diceCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private world!: DiceWorld;

  ngAfterViewInit(): void {
    this.world = new DiceWorld(this.canvasRef.nativeElement);

    const factory = new DiceFactory({
      bodyColor: 0xffaa00,
      textColor: 0x000000,
      font: '164px Times New Roman',
    });

    const d6 = factory.createDice('d6');

    this.world.getScene().add(d6.mesh);
    this.world.getPhysicsWorld().addBody(d6.body);
  }
}
