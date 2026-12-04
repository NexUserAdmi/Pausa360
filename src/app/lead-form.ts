import { Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ENCUESTA_URL } from './config';
import { Tracking } from './tracking';

/** Acepta un correo o un celular peruano (9 dígitos, con o sin +51). */
function contactoValido(c: AbstractControl): ValidationErrors | null {
  const v = String(c.value ?? '').trim();
  if (!v) return null; // "required" ya se encarga del vacío
  const correo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const celular = /^(\+?51)?\s?9\d{2}\s?\d{3}\s?\d{3}$/.test(v);
  return correo || celular ? null : { contacto: true };
}

@Component({
  selector: 'app-lead-form',
  imports: [ReactiveFormsModule],
  styleUrl: './lead-form.css',
  template: `
    @if (enviado()) {
      <div class="exito" role="status">
        <h3>¡Gracias, {{ nombreEnviado() }}!</h3>
        <p>Recibimos tu solicitud. Te contactaremos en las próximas 48 horas para coordinar el piloto.</p>
        @if (encuesta) {
          <p>Mientras tanto, ayúdanos a mejorar con <a [href]="encuesta" target="_blank" rel="noopener">esta breve encuesta</a> (2 minutos).</p>
        }
      </div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="enviar()" (focusin)="alEmpezar()" novalidate>
        <label>Nombre y apellido
          <input formControlName="nombre" autocomplete="name" />
          @if (error('nombre')) { <span class="error">Escribe tu nombre y apellido.</span> }
        </label>

        <label>Institución o clínica
          <input formControlName="institucion" autocomplete="organization" />
          @if (error('institucion')) { <span class="error">Cuéntanos de qué institución eres.</span> }
        </label>

        <label>Cargo
          <select formControlName="cargo">
            <option value="" disabled>Selecciona tu cargo</option>
            @for (c of cargos; track c) { <option [value]="c">{{ c }}</option> }
          </select>
          @if (error('cargo')) { <span class="error">Selecciona tu cargo.</span> }
        </label>

        <label>WhatsApp o correo corporativo
          <input formControlName="contacto" autocomplete="email" />
          @if (error('contacto')) { <span class="error">Ingresa un WhatsApp de 9 dígitos o un correo válido.</span> }
        </label>

        <label>Personas en tu equipo de atención <small>(opcional)</small>
          <select formControlName="tamano">
            @for (t of tamanos; track t) { <option [value]="t">{{ t }}</option> }
          </select>
        </label>

        <!-- Campo trampa anti-spam: las personas no lo ven, los bots sí lo llenan -->
        <input class="trampa" formControlName="web" tabindex="-1" autocomplete="off" aria-hidden="true" />

        <label class="check">
          <input type="checkbox" formControlName="consentimiento" />
          <span>Acepto que Pausa Activa 360 use mis datos solo para contactarme sobre el piloto, conforme a la Ley 29733 de Protección de Datos Personales.</span>
        </label>
        @if (error('consentimiento')) { <span class="error">Necesitamos tu autorización para contactarte.</span> }

        @if (falloEnvio()) {
          <p class="error" role="alert">No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo.</p>
        }
        <button type="submit" [disabled]="enviando()">
          {{ enviando() ? 'Enviando…' : 'Solicitar piloto gratuito' }}
        </button>
      </form>
    }
  `,
})
export class LeadForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly tracking = inject(Tracking);

  readonly encuesta = ENCUESTA_URL;
  readonly cargos = ['Jefatura / RR.HH.', 'Supervisión de atención', 'Colaborador de atención', 'Otro'];
  readonly tamanos = ['No estoy seguro/a', 'Menos de 20', '20 a 40', 'Más de 40'];

  readonly enviando = signal(false);
  readonly enviado = signal(false);
  readonly falloEnvio = signal(false);
  readonly nombreEnviado = signal('');
  private iniciado = false;

  readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    institucion: ['', Validators.required],
    cargo: ['', Validators.required],
    contacto: ['', [Validators.required, contactoValido]],
    tamano: ['No estoy seguro/a'],
    web: [''],
    consentimiento: [false, Validators.requiredTrue],
  });

  error(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  alEmpezar(): void {
    if (this.iniciado) return;
    this.iniciado = true;
    this.tracking.evento('inicio_form');
  }

  async enviar(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.enviando.set(true);
    this.falloEnvio.set(false);
    const v = this.form.getRawValue();
    const ok = await this.tracking.lead({
      nombre: v.nombre, institucion: v.institucion, cargo: v.cargo,
      contacto: v.contacto, tamano: v.tamano, web: v.web,
    });
    this.enviando.set(false);
    if (!ok) { this.falloEnvio.set(true); return; }
    this.tracking.evento('envio_form');
    this.nombreEnviado.set(v.nombre.trim().split(' ')[0]);
    this.enviado.set(true);
  }
}
