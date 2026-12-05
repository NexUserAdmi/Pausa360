import { Component, inject, viewChild } from '@angular/core';
import { LeadForm } from './lead-form';
import { PausaSos } from './pausa-sos';
import { Tracking } from './tracking';
import { MockupHero } from './mockup-hero';

@Component({
  selector: 'app-root',
  imports: [LeadForm, MockupHero, PausaSos],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly tracking = inject(Tracking);
  private readonly sos = viewChild.required(PausaSos);

  constructor() {
    this.tracking.evento('visita');
  }

  clicCta(): void {
    this.tracking.evento('clic_cta');
  }

  abrirSos(): void {
    this.sos().abrir();
  }
}
