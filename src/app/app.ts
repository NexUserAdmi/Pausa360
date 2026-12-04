import { Component, inject } from '@angular/core';
import { LeadForm } from './lead-form';
import { Tracking } from './tracking';

@Component({
  selector: 'app-root',
  imports: [LeadForm],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly tracking = inject(Tracking);

  constructor() {
    this.tracking.evento('visita');
  }

  clicCta(): void {
    this.tracking.evento('clic_cta');
  }
}
