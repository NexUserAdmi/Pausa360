import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RETOS, SEMANA_ACTUAL } from './piloto-datos';
import { MiProgreso, Sesion } from './sesion';

@Component({
  selector: 'app-vista-reto',
  template: `
    <a class="pl-volver" href="#/piloto">← Inicio</a>
    <h1>Retos y mi progreso</h1>

    @if (reto) {
      <article class="pl-reto">
        <h2>Semana {{ reto.semana }} · {{ reto.titulo }}</h2>
        <p>{{ reto.texto }}</p>
        @if (reto.metaDiaria && datos()) {
          <p><strong>Hoy: {{ datos()!.hoy }} de {{ reto.metaDiaria }} pausas</strong></p>
          <div class="pl-prog" role="progressbar" aria-label="Avance del reto de hoy" [attr.aria-valuenow]="avance()" aria-valuemin="0" aria-valuemax="100">
            <span [style.width.%]="avance()"></span>
          </div>
          @if (datos()!.hoy >= reto.metaDiaria) { <p class="pl-exito">¡Reto del día cumplido!</p> }
        }
      </article>
    }

    <h2>Mi progreso</h2>
    <p class="pl-sub">Cuenta las pausas en las que respondiste cómo te sentiste. Solo tú lo ves aquí.</p>
    @if (cargando()) {
      <p>Cargando…</p>
    } @else if (datos(); as d) {
      <div class="pl-stats">
        <div><strong>{{ d.total }}</strong><small>pausas registradas</small></div>
        <div><strong>{{ d.semana }}</strong><small>esta semana</small></div>
        <div><strong>{{ porcentajeMejor() }}%</strong><small>te sentiste mejor</small></div>
      </div>
      @if (d.recientes.length) {
        <h3>Últimas pausas</h3>
        <ul class="pl-recientes">
          @for (r of d.recientes; track $index) {
            <li><span>{{ icono(r.resultado) }}</span><span>{{ r.pausa }}</span><small>{{ r.fecha }}</small></li>
          }
        </ul>
      } @else {
        <p>Todavía no tienes pausas registradas. Haz una y cuéntanos cómo te sientes.</p>
      }
    } @else {
      <p class="pl-error">No pudimos cargar tu progreso.</p>
      <button type="button" class="boton" (click)="cargar()">Reintentar</button>
    }
  `,
})
export class VistaReto implements OnInit {
  private readonly sesion = inject(Sesion);
  readonly reto = RETOS.find((r) => r.semana === SEMANA_ACTUAL);
  readonly datos = signal<MiProgreso | null>(null);
  readonly cargando = signal(true);

  readonly avance = computed(() => {
    const meta = this.reto?.metaDiaria;
    const hoy = this.datos()?.hoy ?? 0;
    return meta ? Math.min(100, Math.round((hoy / meta) * 100)) : 0;
  });
  readonly porcentajeMejor = computed(() => {
    const d = this.datos();
    return d && d.total ? Math.round((d.mejor / d.total) * 100) : 0;
  });

  ngOnInit(): void { void this.cargar(); }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.datos.set(await this.sesion.misDatos());
    this.cargando.set(false);
  }

  icono(r: string): string { return r === 'mejor' ? '🙂' : r === 'peor' ? '🙁' : '😐'; }
}
