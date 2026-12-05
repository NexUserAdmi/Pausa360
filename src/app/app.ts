import { Component, inject, signal, viewChild } from '@angular/core';
import { LeadForm } from './lead-form';
import { MockupHero } from './mockup-hero';
import { PausaSos } from './pausa-sos';
import { Tracking } from './tracking';
import { Piloto } from './piloto';

@Component({
  selector: 'app-root',
  imports: [LeadForm, MockupHero, PausaSos, Piloto],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly tracking = inject(Tracking);
  private readonly sos = viewChild(PausaSos);

  /** La página del piloto vive en el link con #/piloto y no está enlazada desde la principal. */
  readonly enPiloto = signal(location.hash.startsWith('#/piloto'));

  constructor() {
    if (!this.enPiloto()) this.tracking.evento('visita');
    window.addEventListener('hashchange', () => {
      const piloto = location.hash.startsWith('#/piloto');
      if (piloto !== this.enPiloto()) {
        this.enPiloto.set(piloto);
        window.scrollTo(0, 0);
      }
    });
  }

  clicCta(): void {
    this.tracking.evento('clic_cta');
  }

  abrirSos(): void {
    this.sos()?.abrir();
  }
}
