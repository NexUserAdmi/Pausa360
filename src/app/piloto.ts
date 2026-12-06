import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { PausaSos } from './pausa-sos';
import { DURACIONES, ESTADOS, Estado, Minutos, Pausa, RETOS, RUTA, SEMANA_ACTUAL, TODAS, disponible } from './piloto-datos';
import { Tracking } from './tracking';

type Resultado = 'mejor' | 'igual' | 'peor';

@Component({
  selector: 'app-piloto',
  imports: [NgTemplateOutlet, PausaSos],
  styleUrl: './piloto.css',
  template: `
    <header class="barra">
      <a class="logo" href="#inicio">
        <span aria-hidden="true">
          <img src="logo/logo-svg.svg" alt="Descripción" width="70">
        </span>
        <span><strong>Pausa Activa 360 · Piloto</strong></span>
      </a>
      <a href="#inicio">Página principal</a>
    </header>

    <main>
      @if (reto) {
        <p class="reto"><strong>Reto de la semana: {{ reto.titulo }}.</strong> {{ reto.texto }}</p>
      }

      @if (!estado()) {
        <h1>¿Cómo te sientes ahora mismo?</h1>
        <div class="rejilla">
          @for (e of estados; track e.id) {
            <button type="button" class="opcion" (click)="elegirEstado(e.id)">
              <strong>{{ e.texto }}</strong><small>{{ e.ayuda }}</small>
            </button>
          }
        </div>
      } @else if (!pausa()) {
        @if (opciones().length === 0) {
          <h1>Estamos preparando estas pausas</h1>
          <p>Todavía no hay audio para esta opción. Mientras tanto, prueba la Pausa SOS o mira todas las pausas.</p>
          <button type="button" class="boton" (click)="sos().abrir()">Pausa SOS · 60 segundos</button>
        } @else {
          <h1>¿Cuánto tiempo tienes?</h1>
          <div class="fila">
            @for (m of opciones(); track m) {
              <button type="button" class="opcion tiempo" (click)="tiempo.set(m)">{{ m }} {{ m === 1 ? 'minuto' : 'minutos' }}</button>
            }
          </div>
        }
        <button type="button" class="enlace" (click)="reiniciar()">← Cambiar cómo me siento</button>
      } @else {
        <h1>{{ pausa()!.titulo }}</h1>
        <p class="duracion">{{ pausa()!.minutos }} {{ pausa()!.minutos === 1 ? 'minuto' : 'minutos' }}</p>
        @if (pausa()!.sos) {
          <button type="button" class="boton" (click)="sos().abrir()">Comenzar Pausa SOS</button>
        } @else {
          <ng-container *ngTemplateOutlet="reproductor; context: { $implicit: pausa() }" />
        }

        <h2>¿Cómo te sientes ahora?</h2>
        @if (registrado()) {
          <p class="exito" role="status">¡Gracias! Tu respuesta quedó guardada.</p>
          <button type="button" class="boton" (click)="reiniciar()">Hacer otra pausa</button>
        } @else {
          <div class="fila">
            <button type="button" class="opcion tiempo" (click)="responder('mejor')">🙂 Mejor</button>
            <button type="button" class="opcion tiempo" (click)="responder('igual')">😐 Igual</button>
            <button type="button" class="opcion tiempo" (click)="responder('peor')">🙁 Peor</button>
          </div>
          @if (falloEnvio()) { <p class="error" role="alert">No pudimos guardar tu respuesta. Inténtalo de nuevo.</p> }
          <button type="button" class="enlace" (click)="reiniciar()">← Elegir otra pausa</button>
        }
      }

      <button type="button" class="sos-fijo" (click)="sos().abrir()">Pausa SOS</button>

      <details class="todas">
        <summary>Ver todas las pausas</summary>
        @for (g of todas; track g.titulo) {
          <h3>{{ g.titulo }}</h3>
          @for (p of g.pausas; track p.id) {
            <div class="item">
              <strong>{{ p.titulo }}</strong>
              @if (p.sos) {
                <button type="button" class="enlace" (click)="sos().abrir()">Abrir guía</button>
              } @else {
                <ng-container *ngTemplateOutlet="reproductor; context: { $implicit: p }" />
              }
            </div>
          }
        }
      </details>

      <p class="aviso">Si sientes dolor o mareo, detente. Estas pausas no reemplazan atención médica ni psicológica.</p>
    </main>

    <ng-template #reproductor let-p>
      @if (p.archivo) {
        <audio controls preload="none" [src]="'audio/' + p.archivo" (play)="reproducida(p)" (error)="falloAudio.set(true)"></audio>
        @if (falloAudio()) { <p class="error">No pudimos cargar el audio. Revisa tu conexión.</p> }
      } @else {
        <span class="pronto">Audio en preparación</span>
      }
      @if (p.enlace) { <a [href]="p.enlace" target="_blank" rel="noopener">Ver video</a> }
    </ng-template>

    <app-pausa-sos />
  `,
})
export class Piloto {
  private readonly tracking = inject(Tracking);
  protected readonly sos = viewChild.required(PausaSos);

  readonly estados = ESTADOS;
  readonly todas = TODAS;
  readonly reto = RETOS.find((r) => r.semana === SEMANA_ACTUAL);

  readonly estado = signal<Estado | null>(null);
  readonly tiempo = signal<Minutos | null>(null);
  readonly registrado = signal(false);
  readonly falloEnvio = signal(false);
  readonly falloAudio = signal(false);
  private readonly contadas = new Set<string>();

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

  constructor() {
    this.tracking.evento('piloto_visita');
  }

  elegirEstado(e: Estado): void {
    this.estado.set(e);
    this.registrado.set(false);
    this.falloAudio.set(false);
    const ops = DURACIONES.filter((m) => disponible(RUTA[e][m]));
    this.tiempo.set(ops.length === 1 ? ops[0] : null); // con una sola opción, no se pregunta el tiempo
  }

  reiniciar(): void {
    this.estado.set(null);
    this.tiempo.set(null);
    this.registrado.set(false);
    this.falloEnvio.set(false);
  }

  reproducida(p: Pausa): void {
    if (this.contadas.has(p.id)) return; // una vez por pausa y por visita
    this.contadas.add(p.id);
    this.tracking.evento('pausa_reproducida');
  }

  async responder(resultado: Resultado): Promise<void> {
    const p = this.pausa();
    const e = this.estado();
    if (!p || !e || this.registrado()) return;
    this.falloEnvio.set(false);
    const ok = await this.tracking.progreso({ estado: e, pausa: p.titulo, minutos: p.minutos, resultado });
    if (ok) this.registrado.set(true);
    else this.falloEnvio.set(true);
  }
}
