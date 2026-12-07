import { Component, computed, inject, signal } from '@angular/core';
import { Reproductor } from './reproductor';
import { Sensacion } from './sensacion';
import { SosControl } from './pausa-sos';
import { DURACIONES, ESTADOS, Estado, Minutos, Pausa, RUTA, TODAS, disponible } from './piloto-datos';

@Component({
  selector: 'app-vista-pausas',
  imports: [Reproductor, Sensacion],
  template: `
    <a class="pl-volver" href="#/piloto">← Inicio</a>

    @if (!estado()) {
      <h1>¿Cómo te sientes ahora mismo?</h1>
      <div class="pl-rejilla">
        @for (e of estados; track e.id) {
          <button type="button" class="pl-opcion" (click)="elegirEstado(e.id)">
            <strong>{{ e.texto }}</strong><small>{{ e.ayuda }}</small>
          </button>
        }
      </div>
    } @else if (!pausa()) {
      @if (opciones().length === 0) {
        <h1>Estamos preparando estas pausas</h1>
        <p>Todavía no hay audio para esta opción. Mientras tanto, prueba la Pausa SOS o mira todas las pausas.</p>
        <button type="button" class="boton" (click)="sos.abrir()">Pausa SOS · 60 segundos</button>
      } @else {
        <h1>¿Cuánto tiempo tienes?</h1>
        <div class="pl-fila">
          @for (m of opciones(); track m) {
            <button type="button" class="pl-opcion pl-corta" (click)="tiempo.set(m)">{{ m }} {{ m === 1 ? 'minuto' : 'minutos' }}</button>
          }
        </div>
      }
      <button type="button" class="pl-enlace" (click)="reiniciar()">← Cambiar cómo me siento</button>
    } @else {
      <h1>{{ pausa()!.titulo }}</h1>
      <p class="pl-sub">{{ pausa()!.minutos }} {{ pausa()!.minutos === 1 ? 'minuto' : 'minutos' }}</p>
      @if (pausa()!.sos) {
        <button type="button" class="boton" (click)="sos.abrir()">Comenzar Pausa SOS</button>
      } @else {
        <app-reproductor [pausa]="pausa()!" />
      }
      <app-sensacion [estado]="estado()!" [pausa]="pausa()!" (listo)="registrado.set(true)" />
      @if (registrado()) {
        <button type="button" class="boton" (click)="reiniciar()">Hacer otra pausa</button>
      } @else {
        <button type="button" class="pl-enlace" (click)="reiniciar()">← Elegir otra pausa</button>
      }
    }

    <details class="pl-todas">
      <summary>Ver todas las pausas</summary>
      @for (g of todas; track g.titulo) {
        <h3>{{ g.titulo }}</h3>
        @for (p of g.pausas; track p.id) {
          <div class="pl-item">
            <strong>{{ p.titulo }}</strong>
            @if (p.sos) {
              <button type="button" class="pl-enlace" (click)="sos.abrir()">Abrir guía</button>
            } @else {
              <app-reproductor [pausa]="p" />
            }
          </div>
        }
      }
    </details>
  `,
})
export class VistaPausas {
  protected readonly sos = inject(SosControl);
  readonly estados = ESTADOS;
  readonly todas = TODAS;

  readonly estado = signal<Estado | null>(null);
  readonly tiempo = signal<Minutos | null>(null);
  readonly registrado = signal(false);

  /** Solo los tiempos que tienen audio para el estado elegido. */
  readonly opciones = computed<Minutos[]>(() => {
    const e = this.estado();
    return e ? DURACIONES.filter((m) => disponible(RUTA[e][m])) : [];
  });

  readonly pausa = computed<Pausa | undefined>(() => {
    const e = this.estado();
    const t = this.tiempo();
    return e && t ? RUTA[e][t] : undefined;
  });

  elegirEstado(e: Estado): void {
    this.estado.set(e);
    this.registrado.set(false);
    const ops = DURACIONES.filter((m) => disponible(RUTA[e][m]));
    this.tiempo.set(ops.length === 1 ? ops[0] : null); // con una sola opción no se pregunta el tiempo
  }

  reiniciar(): void {
    this.estado.set(null);
    this.tiempo.set(null);
    this.registrado.set(false);
  }
}
