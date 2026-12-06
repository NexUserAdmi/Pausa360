import { NgTemplateOutlet } from '@angular/common';
import { Component } from '@angular/core';

/** Vista previa decorativa de la plataforma: laptop y celular con la pantalla de bienvenida. */
@Component({
  selector: 'app-mockup-hero',
  imports: [NgTemplateOutlet],
  styleUrl: './mockup-hero.css',
  template: `
    <figure>
      <div class="escena" role="img" aria-label="Vista previa de la plataforma: pantalla de bienvenida en laptop y celular">
        <div class="laptop" aria-hidden="true">
          <div class="marco"><div class="vista"><ng-container *ngTemplateOutlet="pantalla" /></div></div>
          <div class="base"></div>
        </div>
        <div class="movil" aria-hidden="true">
          <div class="vista"><ng-container *ngTemplateOutlet="pantalla" /></div>
        </div>
      </div>
      <figcaption>Vista previa de la plataforma</figcaption>
    </figure>

    <ng-template #pantalla>
      <div class="app">
        <div class="barra-app">
          <span class="marca">
          <span>
            <img src="logo/logo-svg.svg" alt="Descripción" width="20">
          </span>
          <span class="nombre">Pausa Activa 360</span></span>
          <span class="sos">SOS</span>
        </div>
        <p class="saludo">¡Hola! ¿Cómo te sientes hoy?</p>
        <div class="fichas">
          <span>Tenso</span>
          <span class="activa">Agotado</span>
          <span class="extra">Saturado</span>
          <span class="extra">Desconcentrado</span>
        </div>
        <p class="etiqueta-app">Elige tu pausa de 3 min</p>
        <div class="tiempos">
          <span>1 min</span>
          <span class="activa">3 min</span>
          <span>5 min</span>
        </div>
        <span class="comenzar">Comenzar pausa</span>
      </div>
    </ng-template>
  `,
})
export class MockupHero {}
