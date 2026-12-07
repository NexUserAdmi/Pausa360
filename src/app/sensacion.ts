import { Component, inject, input, output, signal } from '@angular/core';
import { Pausa } from './piloto-datos';
import { Tracking } from './tracking';

type Resultado = 'mejor' | 'igual' | 'peor';

@Component({
  selector: 'app-sensacion',
  template: `
    <div class="pl-sensacion">
      <h2>¿Cómo te sientes ahora?</h2>
      @if (guardado()) {
        <p class="pl-exito" role="status">¡Gracias! Quedó guardado en tu progreso.</p>
      } @else {
        <div class="pl-fila">
          <button type="button" class="pl-opcion pl-corta" [disabled]="enviando()" (click)="responder('mejor')">🙂 Mejor</button>
          <button type="button" class="pl-opcion pl-corta" [disabled]="enviando()" (click)="responder('igual')">😐 Igual</button>
          <button type="button" class="pl-opcion pl-corta" [disabled]="enviando()" (click)="responder('peor')">🙁 Peor</button>
        </div>
        @if (error()) { <p class="pl-error" role="alert">{{ error() }}</p> }
      }
    </div>
  `,
})
export class Sensacion {
  private readonly tracking = inject(Tracking);
  readonly estado = input.required<string>();
  readonly pausa = input.required<Pausa>();
  readonly listo = output<void>();

  readonly enviando = signal(false);
  readonly guardado = signal(false);
  readonly error = signal('');

  async responder(resultado: Resultado): Promise<void> {
    this.enviando.set(true);
    this.error.set('');
    const r = await this.tracking.progreso({
      estado: this.estado(), pausa: this.pausa().titulo, minutos: this.pausa().minutos, resultado,
    });
    this.enviando.set(false);
    if (r === 'ok') {
      this.guardado.set(true);
      this.listo.emit();
    } else {
      this.error.set(r === 'sesion' ? 'Tu sesión venció. Vuelve a ingresar.' : 'No pudimos guardar tu respuesta. Inténtalo de nuevo.');
    }
  }
}
