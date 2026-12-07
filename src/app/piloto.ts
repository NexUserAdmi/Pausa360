import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Login } from './login';
import { PausaSos, SosControl } from './pausa-sos';
import { Sesion } from './sesion';
import { Tracking } from './tracking';
import { VistaEmocional } from './vista-emocional';
import { VistaPausas } from './vista-pausas';
import { VistaReto } from './vista-reto';

type Ruta = 'inicio' | 'pausas' | 'emocional' | 'reto';

function leerRuta(): Ruta {
  const h = location.hash;
  if (h.startsWith('#/piloto/pausas')) return 'pausas';
  if (h.startsWith('#/piloto/emocional')) return 'emocional';
  if (h.startsWith('#/piloto/reto')) return 'reto';
  return 'inicio';
}

@Component({
  selector: 'app-piloto',
  imports: [Login, PausaSos, VistaPausas, VistaEmocional, VistaReto],
  template: `
    @if (!sesion.activa()) {
      <app-login />
    } @else {
      <header class="pl-barra">
        <a class="pl-marca" href="#/piloto">
          <img src="logo/logo-svg.svg" alt="" width="36">
          <span>Pausa Activa 360</span>
        </a>
        <div class="pl-usuario">
          <span class="pl-nombre">{{ sesion.cuenta()?.nombre }}</span>
          <button type="button" class="pl-enlace" (click)="sesion.salir()">Salir</button>
        </div>
      </header>

      <main class="pl-main">
        @switch (ruta()) {
          @case ('pausas') { <app-vista-pausas /> }
          @case ('emocional') { <app-vista-emocional /> }
          @case ('reto') { <app-vista-reto /> }
          @default {
            <h1>Hola, {{ primerNombre() }}</h1>
            <p class="pl-sub">¿Qué necesitas ahora?</p>
            <div class="pl-tarjetas">
              <a class="pl-tarjeta" href="#/piloto/pausas">
                <span class="pl-icono" aria-hidden="true">🧘</span>
                <strong>Pausas activas</strong>
                <small>Estiramientos de 1 a 5 minutos según cómo te sientes</small>
              </a>
              <a class="pl-tarjeta" href="#/piloto/emocional">
                <span class="pl-icono" aria-hidden="true">🎧</span>
                <strong>Bienestar emocional</strong>
                <small>Audios para escuchar sin mirar el celular</small>
              </a>
              <button type="button" class="pl-tarjeta" (click)="sos.abrir()">
                <span class="pl-icono" aria-hidden="true">🆘</span>
                <strong>Pausa SOS</strong>
                <small>60 segundos para bajar las revoluciones</small>
              </button>
              <a class="pl-tarjeta" href="#/piloto/reto">
                <span class="pl-icono" aria-hidden="true">🏆</span>
                <strong>Retos y mi progreso</strong>
                <small>Tu reto de la semana y cómo te has sentido</small>
              </a>
            </div>
          }
        }
      </main>

      @if (ruta() !== 'inicio') {
        <button type="button" class="pl-sos" (click)="sos.abrir()">Pausa SOS</button>
      }
      <app-pausa-sos />
    }
  `,
})
export class Piloto {
  protected readonly sesion = inject(Sesion);
  protected readonly sos = inject(SosControl);
  readonly ruta = signal<Ruta>(leerRuta());

  constructor() {
    if (this.sesion.activa()) inject(Tracking).evento('piloto_visita');
    const alCambiar = () => { this.ruta.set(leerRuta()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', alCambiar);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('hashchange', alCambiar));
  }

  primerNombre(): string {
    return (this.sesion.cuenta()?.nombre ?? '').split(' ')[0];
  }
}
