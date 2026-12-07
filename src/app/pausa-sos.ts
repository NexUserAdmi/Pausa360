import { Component, ElementRef, Injectable, OnDestroy, computed, inject, signal, viewChild } from '@angular/core';
import { SOS } from './piloto-datos';
import { Sensacion } from './sensacion';
import { Sesion } from './sesion';
import { Tracking } from './tracking';
import { Onda } from './onda';
import { Ambiente } from './ambiente';

const DURACION = 60;   // segundos en total
const CICLO = 12;      // 4 s inhalar + 2 s sostener + 6 s exhalar
const MENSAJES = [
  'Sigue el ritmo del círculo', 'Muy bien', 'Suelta los hombros', 'Afloja la mandíbula', 'Ya casi',
];
const FRASES = { inhala: 'Inhala por la nariz', sosten: 'Sostén suave', exhala: 'Exhala lento por la boca' };

/** Permite abrir la guía SOS desde cualquier pantalla del piloto. */
@Injectable({ providedIn: 'root' })
export class SosControl {
  private accion?: () => void;
  registrar(accion?: () => void): void { this.accion = accion; }
  abrir(): void { this.accion?.(); }
}

@Component({
  selector: 'app-pausa-sos',
  imports: [Sensacion, Onda],
  styleUrl: './pausa-sos.css',
  template: `
    <dialog #dlg aria-labelledby="sos-titulo" (close)="reiniciar()" (click)="fuera($event)">
      <div class="caja">
        <button type="button" class="cerrar" (click)="cerrar()" aria-label="Cerrar">×</button>
        <h2 id="sos-titulo">Pausa SOS · 60 segundos</h2>

        @switch (estado()) {
          @case ('inicio') {
            <p>Siéntate con la espalda recta y apoya los pies en el piso. Si puedes, baja la mirada. Cuando estés listo/a, comienza.</p>
            <button type="button" class="sonido" [attr.aria-pressed]="sonido()" (click)="alternarSonido()">
              {{ sonido() ? '🔊 Sonido relajante: activado' : '🔇 Sonido relajante: desactivado' }}
            </button>
            <button type="button" class="boton" (click)="comenzar()" autofocus>Comenzar</button>
            <p class="aviso">Usa audífonos si hay pacientes cerca.</p>
            <p class="aviso">Si sientes mareo o malestar, detente y respira con normalidad. Esta guía no reemplaza atención profesional.</p>
          }
          @case ('curso') {
            <div class="escenario">
              <div class="circulo" [style.transform]="'scale(' + escala() + ')'" [style.transition-duration]="duracion() + 's'"></div>
              <span class="cuenta" aria-hidden="true">{{ cuenta() }}</span>
            </div>
            <app-onda [nivel]="nivelSos" [activa]="true" />
            <p class="fase" aria-live="polite">{{ frase() }}</p>
            <p class="mensaje">{{ mensaje() }}</p>
            <p class="progreso">Ciclo {{ ciclo() + 1 }} de 5 · quedan {{ restantes() }} s</p>
            <button type="button" class="sonido" [attr.aria-pressed]="sonido()" (click)="alternarSonido()">
              {{ sonido() ? '🔊 Sonido activado' : '🔇 Sonido desactivado' }}
            </button>
          }
          @default {
            <p class="fase">Listo. Vuelve a tu atención con un ritmo más tranquilo.</p>
            @if (sesion.activa()) { <app-sensacion estado="sos" [pausa]="pausaSos" /> }
            <div class="acciones">
              <button type="button" class="boton boton-sec" (click)="comenzar()">Hacer otra vez</button>
              <a class="boton" href="#formulario" (click)="irAlPiloto()">Solicitar piloto gratuito</a>
              <button type="button" class="boton boton-sec" (click)="cerrar()">Cerrar</button>
            </div>
          }
        }
      </div>
    </dialog>
  `,
})
export class PausaSos implements OnDestroy {
  private readonly tracking = inject(Tracking);
  private readonly control = inject(SosControl);
  protected readonly sesion = inject(Sesion);
  protected readonly pausaSos = SOS;
  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');

  readonly estado = signal<'inicio' | 'curso' | 'fin'>('inicio');
  readonly sonido = signal(this.leerSonido());
  private ambiente?: Ambiente;
  private readonly t = signal(0);
  private temporizador?: ReturnType<typeof setInterval>;
  private inicio = 0;

  readonly ciclo = computed(() => Math.min(Math.floor(this.t() / CICLO), 4));
  private readonly dentro = computed(() => this.t() - this.ciclo() * CICLO);
  readonly fase = computed<'inhala' | 'sosten' | 'exhala'>(() => {
    const d = this.dentro();
    return d < 4 ? 'inhala' : d < 6 ? 'sosten' : 'exhala';
  });
  readonly frase = computed(() => FRASES[this.fase()]);
  readonly mensaje = computed(() => MENSAJES[this.ciclo()]);
  readonly cuenta = computed(() => {
    const d = this.dentro();
    const base = this.fase() === 'inhala' ? 0 : this.fase() === 'sosten' ? 4 : 6;
    return Math.floor(d - base) + 1;
  });
  readonly escala = computed(() => (this.fase() === 'exhala' ? 0.55 : 1));
  readonly duracion = computed(() => (this.fase() === 'inhala' ? 4 : this.fase() === 'exhala' ? 6 : 0));
  readonly restantes = computed(() => Math.max(0, Math.ceil(DURACION - this.t())));

  /** Nivel de la onda: sube al inhalar, se mantiene y baja al exhalar, igual que el sonido. */
  readonly nivelSos = (): number => {
    const d = ((performance.now() - this.inicio) / 1000) % CICLO;
    return d < 4 ? 0.3 + 0.7 * (d / 4) : d < 6 ? 1 : 1 - 0.7 * ((d - 6) / 6);
  };

  constructor() {
    this.control.registrar(() => this.abrir());
  }

  abrir(): void {
    this.reiniciar();
    this.dlg().nativeElement.showModal();
    this.tracking.evento('clic_sos');
  }

  cerrar(): void {
    this.dlg().nativeElement.close(); // dispara (close) y reinicia
  }

  fuera(e: MouseEvent): void {
    if (e.target === this.dlg().nativeElement) this.cerrar(); // clic sobre el fondo
  }

  comenzar(): void {
    this.detener();
    this.t.set(0);
    this.ambiente?.detener();
    try { this.ambiente = new Ambiente(this.sonido(), DURACION, CICLO); } catch { this.ambiente = undefined; }
    this.estado.set('curso');
    this.inicio = performance.now();
    this.temporizador = setInterval(() => {
      const seg = (performance.now() - this.inicio) / 1000;
      if (seg >= DURACION) this.terminar();
      else this.t.set(seg);
    }, 100);
  }

  irAlPiloto(): void {
    this.tracking.evento('clic_cta');
    this.cerrar();
  }

  alternarSonido(): void {
    const v = !this.sonido();
    this.sonido.set(v);
    try { localStorage.setItem('pa360_sonido', v ? 'si' : 'no'); } catch { /* se ignora */ }
    this.ambiente?.sonido(v);
  }

  reiniciar(): void {
    this.ambiente?.detener();
    this.ambiente = undefined;
    this.detener();
    this.t.set(0);
    this.estado.set('inicio');
  }

  ngOnDestroy(): void {
    this.control.registrar(undefined);
    this.ambiente?.detener();
    this.detener();
  }

  private terminar(): void {
    this.detener();
    this.t.set(DURACION - 0.001);
    this.estado.set('fin');
    this.ambiente?.detener(3500); // deja sonar la campana final
    this.tracking.evento('sos_completada');
  }

  private leerSonido(): boolean {
    try { return localStorage.getItem('pa360_sonido') !== 'no'; } catch { return true; }
  }

  private detener(): void {
    if (this.temporizador) clearInterval(this.temporizador);
    this.temporizador = undefined;
  }
}