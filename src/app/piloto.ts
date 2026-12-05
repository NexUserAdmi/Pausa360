import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PausaSos } from './pausa-sos';
import { EMOCIONALES, PAUSA_COMPLETA, Pausa, RETOS, ZONAS } from './piloto-datos';
import { Tracking } from './tracking';

@Component({
  selector: 'app-piloto',
  imports: [NgTemplateOutlet, ReactiveFormsModule, PausaSos],
  styleUrl: './piloto.css',
  template: `
    <header class="barra">
      <strong>🪷 Pausa Activa 360 · Material del piloto</strong>
      <a href="#inicio">Ir a la página principal</a>
    </header>

    <main>
      <section>
        <h1>Tus pausas del piloto</h1>
        <p class="intro">Elige la pausa que necesitas y el tiempo que tienes. Puedes hacerlas sentado/a, sin salir de tu puesto. Si sientes dolor o mareo, detente.</p>
        <button type="button" class="boton" (click)="sos().abrir()">Pausa SOS · 60 segundos</button>
      </section>

      <section>
        <h2>Pausas activas por zona de tensión</h2>
        @for (z of zonas; track z.id) {
          <h3>{{ z.nombre }}</h3>
          @for (p of z.pausas; track p.id) {
            <ng-container *ngTemplateOutlet="item; context: { $implicit: p }" />
          }
        }
        <h3>Pausa completa</h3>
        <ng-container *ngTemplateOutlet="item; context: { $implicit: completa }" />
      </section>

      <section>
        <h2>Bienestar emocional</h2>
        <p class="intro">Para escuchar con audífonos o parlante, sin mirar el celular.</p>
        @for (p of emocionales; track p.id) {
          <ng-container *ngTemplateOutlet="item; context: { $implicit: p }" />
        }
      </section>

      <section>
        <h2>Reto de la semana</h2>
        @for (r of retos; track r.semana) {
          <article class="reto"><h3>Semana {{ r.semana }} · {{ r.titulo }}</h3><p>{{ r.texto }}</p></article>
        }
      </section>

      <section>
        <h2>Mi progreso</h2>
        <p class="intro">Después de una pausa, cuéntanos cómo te sientes. Es anónimo: la jefatura solo verá resultados del grupo.</p>
        @if (guardado()) {
          <p class="exito" role="status">¡Gracias! Tu registro quedó guardado.</p>
        }
        <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
          <fieldset>
            <legend>¿Cómo te sentías ANTES de la pausa?</legend>
            <div class="escala">
              @for (n of escala; track n) {
                <label><input type="radio" formControlName="antes" [value]="n" />{{ n }}</label>
              }
            </div>
          </fieldset>
          <fieldset>
            <legend>¿Cómo te sientes AHORA?</legend>
            <div class="escala">
              @for (n of escala; track n) {
                <label><input type="radio" formControlName="despues" [value]="n" />{{ n }}</label>
              }
            </div>
            <small>1 = muy tenso/a · 5 = muy tranquilo/a</small>
          </fieldset>
          <label class="campo">¿Qué pausa hiciste?
            <select formControlName="pausa">
              <option value="" disabled>Selecciona una</option>
              @for (o of opciones; track o) { <option [value]="o">{{ o }}</option> }
            </select>
          </label>
          @if (form.touched && form.invalid) { <p class="error">Completa las tres preguntas.</p> }
          @if (falloEnvio()) { <p class="error" role="alert">No pudimos guardar tu registro. Inténtalo de nuevo.</p> }
          <button type="submit" class="boton" [disabled]="enviando()">{{ enviando() ? 'Guardando…' : 'Guardar mi progreso' }}</button>
        </form>
      </section>
    </main>

    <ng-template #item let-p>
      <div class="item">
        <div><strong>{{ p.titulo }}</strong></div>
        @if (p.archivo) {
          <audio controls preload="none" [src]="'audio/' + p.archivo" (play)="reproducida(p)"></audio>
        } @else {
          <span class="pronto">Audio en preparación</span>
        }
        @if (p.enlace) { <a [href]="p.enlace" target="_blank" rel="noopener">Ver video</a> }
      </div>
    </ng-template>

    <app-pausa-sos />
  `,
})
export class Piloto {
  private readonly tracking = inject(Tracking);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly sos = viewChild.required(PausaSos);

  readonly zonas = ZONAS;
  readonly completa = PAUSA_COMPLETA;
  readonly emocionales = EMOCIONALES;
  readonly retos = RETOS;
  readonly escala = [1, 2, 3, 4, 5];
  readonly opciones = [
    ...ZONAS.flatMap((z) => z.pausas), PAUSA_COMPLETA, ...EMOCIONALES,
  ].map((p) => p.titulo).concat('Pausa SOS (60 s)');

  readonly enviando = signal(false);
  readonly guardado = signal(false);
  readonly falloEnvio = signal(false);
  private readonly contadas = new Set<string>();

  readonly form = this.fb.group({
    antes: [0, Validators.min(1)],
    despues: [0, Validators.min(1)],
    pausa: ['', Validators.required],
  });

  constructor() {
    this.tracking.evento('piloto_visita');
    this.form.valueChanges.subscribe(() => this.guardado.set(false));
  }

  reproducida(p: Pausa): void {
    if (this.contadas.has(p.id)) return; // cuenta una vez por pausa y por visita
    this.contadas.add(p.id);
    this.tracking.evento('pausa_reproducida');
  }

  async guardar(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.enviando.set(true);
    this.falloEnvio.set(false);
    const ok = await this.tracking.progreso(this.form.getRawValue());
    this.enviando.set(false);
    if (!ok) { this.falloEnvio.set(true); return; }
    this.form.reset({ antes: 0, despues: 0, pausa: '' });
    this.guardado.set(true);
  }
}
