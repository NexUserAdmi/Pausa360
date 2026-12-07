import { Component, inject, input, signal } from '@angular/core';
import { Pausa } from './piloto-datos';
import { Tracking } from './tracking';

@Component({
  selector: 'app-reproductor',
  template: `
    @if (pausa().archivo) {
      <audio controls preload="none" [src]="'audio/' + pausa().archivo" (play)="alReproducir()" (error)="fallo.set(true)"></audio>
      @if (fallo()) { <p class="pl-error">No pudimos cargar el audio. Revisa tu conexión.</p> }
    } @else {
      <span class="pl-pronto">Audio en preparación</span>
    }
    @if (pausa().enlace) { <a [href]="pausa().enlace" target="_blank" rel="noopener">Ver video</a> }
  `,
})
export class Reproductor {
  private readonly tracking = inject(Tracking);
  readonly pausa = input.required<Pausa>();
  readonly fallo = signal(false);
  private contada = false;

  alReproducir(): void {
    if (this.contada) return; // una vez por reproductor
    this.contada = true;
    this.tracking.evento('pausa_reproducida');
  }
}
