import { Component, computed, signal } from '@angular/core';
import { Reproductor } from './reproductor';
import { Sensacion } from './sensacion';
import { EMOCIONALES, Pausa } from './piloto-datos';

@Component({
  selector: 'app-vista-emocional',
  imports: [Reproductor, Sensacion],
  template: `
    <a class="pl-volver" href="#/piloto">← Inicio</a>
    <h1>Bienestar emocional</h1>
    <p class="pl-sub">Audios para escuchar con audífonos o parlante, sin mirar el celular.</p>
    <div class="pl-lista">
      @for (p of audios; track p.id) {
        <button type="button" class="pl-opcion pl-item-fila" [class.pl-sel]="elegida()?.id === p.id" (click)="elegida.set(p)">
          <strong>{{ p.titulo }}</strong><small>{{ p.minutos }} min</small>
        </button>
      }
    </div>
    @for (p of seleccion(); track p.id) {
      <section class="pl-detalle">
        <h2>{{ p.titulo }}</h2>
        <app-reproductor [pausa]="p" />
        <app-sensacion estado="emocional" [pausa]="p" />
      </section>
    }
  `,
})
export class VistaEmocional {
  readonly audios = EMOCIONALES;
  readonly elegida = signal<Pausa | null>(null);
  readonly seleccion = computed(() => { const p = this.elegida(); return p ? [p] : []; });
}
