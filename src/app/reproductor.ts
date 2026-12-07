import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Onda } from './onda';
import { Pausa } from './piloto-datos';
import { Tracking } from './tracking';

const MUESTRAS_POR_SEGUNDO = 20;

@Component({
  selector: 'app-reproductor',
  imports: [Onda],
  template: `
    @if (pausa().archivo) {
      <audio #audio controls preload="none" [src]="'audio/' + pausa().archivo"
        (play)="alReproducir()" (pause)="sonando.set(false)" (ended)="sonando.set(false)" (error)="fallo.set(true)"></audio>
      @if (onda()) { <app-onda [nivel]="nivel" [activa]="sonando()" /> }
      @if (fallo()) { <p class="pl-error">No pudimos cargar el audio. Revisa tu conexión.</p> }
    } @else {
      <span class="pl-pronto">Audio en preparación</span>
    }
    @if (pausa().enlace) { <a [href]="pausa().enlace" target="_blank" rel="noopener">Ver video</a> }
  `,
})
export class Reproductor {
  private readonly tracking = inject(Tracking);
  private readonly audio = viewChild<ElementRef<HTMLAudioElement>>('audio');

  readonly pausa = input.required<Pausa>();
  /** Muestra la onda bajo el reproductor (se apaga en las listas largas). */
  readonly onda = input(true);
  readonly fallo = signal(false);
  readonly sonando = signal(false);

  private contada = false;
  private envolvente: Float32Array | null = null;

  /** Nivel del audio en este instante, según el volumen de la grabación en esa parte. */
  readonly nivel = (): number => {
    const a = this.audio()?.nativeElement;
    if (!a) return 0;
    const env = this.envolvente;
    if (env && env.length) return env[Math.min(env.length - 1, Math.floor(a.currentTime * MUESTRAS_POR_SEGUNDO))];
    return 0.4 + 0.15 * Math.sin(a.currentTime * 2); // mientras se analiza el audio
  };

  alReproducir(): void {
    this.sonando.set(true);
    if (this.contada) return; // una vez por reproductor
    this.contada = true;
    this.tracking.evento('pausa_reproducida');
    if (this.onda()) void this.analizar();
  }

  /** Lee el audio una vez y guarda su volumen cada 50 ms. No toca la reproducción. */
  private async analizar(): Promise<void> {
    try {
      const datos = await (await fetch('audio/' + this.pausa().archivo)).arrayBuffer();
      const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(datos);
      const canal = audio.getChannelData(0);
      const paso = Math.floor(audio.sampleRate / MUESTRAS_POR_SEGUNDO);
      const env = new Float32Array(Math.ceil(canal.length / paso));
      let max = 0;
      for (let i = 0; i < env.length; i++) {
        let suma = 0;
        const fin = Math.min(canal.length, (i + 1) * paso);
        for (let j = i * paso; j < fin; j++) suma += canal[j] * canal[j];
        env[i] = Math.sqrt(suma / Math.max(1, fin - i * paso));
        if (env[i] > max) max = env[i];
      }
      if (max > 0) for (let i = 0; i < env.length; i++) env[i] = Math.pow(env[i] / max, 0.7);
      // Promedio de ±0,25 s: la onda sigue el "ritmo" de la voz, no cada sílaba
      const radio = Math.round(MUESTRAS_POR_SEGUNDO / 4);
      const calmo = new Float32Array(env.length);
      for (let i = 0; i < env.length; i++) {
        let suma = 0;
        let cuenta = 0;
        for (let k = Math.max(0, i - radio); k <= Math.min(env.length - 1, i + radio); k++) { suma += env[k]; cuenta++; }
        calmo[i] = suma / cuenta;
      }
      this.envolvente = calmo;
    } catch {
      this.envolvente = null; // sin análisis: la onda queda como un pulso suave
    }
  }
}