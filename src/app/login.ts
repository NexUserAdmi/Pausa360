import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorLogin, Sesion } from './sesion';

const MENSAJES: Record<ErrorLogin, string> = {
  credenciales: 'Usuario o clave incorrectos.',
  bloqueado: 'Demasiados intentos. Espera 10 minutos e inténtalo de nuevo.',
  inactivo: 'Tu usuario está desactivado. Escríbenos para revisarlo.',
  red: 'No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.',
};

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <section class="pl-login">
      <p class="pl-logo" aria-hidden="true">
        <img src="logo/logo-svg.svg" alt="Pausa Activa 360" width="72">
      </p>
      <h1>Piloto Pausa Activa 360</h1>
      <p class="pl-sub">Ingresa con el usuario y la clave que te entregó el equipo.</p>
      <form [formGroup]="form" (ngSubmit)="entrar()" novalidate>
        <label>Usuario
          <input formControlName="usuario" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" />
        </label>
        <label>Clave
          <span class="pl-clave">
            <input [type]="ver() ? 'text' : 'password'" formControlName="clave" autocomplete="current-password" />
            <button type="button" (click)="ver.set(!ver())">{{ ver() ? 'Ocultar' : 'Mostrar' }}</button>
          </span>
        </label>
        @if (error()) { <p class="pl-error" role="alert">{{ error() }}</p> }
        <button type="submit" class="boton" [disabled]="enviando()">{{ enviando() ? 'Ingresando…' : 'Ingresar' }}</button>
      </form>
      <p class="pl-aviso">Al ingresar aceptas que registremos tus pausas y respuestas para el piloto. La clínica solo recibe resultados del grupo.</p>
      <p class="pl-aviso"><a href="#inicio">Ir a la página principal</a></p>
    </section>
  `,
})
export class Login {
  private readonly sesion = inject(Sesion);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly ver = signal(false);
  readonly enviando = signal(false);
  readonly error = signal('');
  readonly form = this.fb.group({
    usuario: ['', Validators.required],
    clave: ['', Validators.required],
  });

  async entrar(): Promise<void> {
    if (this.form.invalid) { this.error.set('Escribe tu usuario y tu clave.'); return; }
    this.enviando.set(true);
    this.error.set('');
    const { usuario, clave } = this.form.getRawValue();
    const fallo = await this.sesion.iniciar(usuario, clave);
    this.enviando.set(false);
    if (fallo) this.error.set(MENSAJES[fallo]);
  }
}
