/** Sonido relajante de la Pausa SOS, generado con Web Audio (no usa archivos). */

const NOTAS = [110, 164.81, 220, 277.18]; // acorde de La mayor: A2, E3, A3, C#4
const VOLUMEN = 0.8;

/** Arma el sonido en cualquier contexto de audio (en vivo, o sin conexión para pruebas). */
export function armarAmbiente(ctx: BaseAudioContext, destino: AudioNode, duracion: number, ciclo: number): AudioScheduledSourceNode[] {
  const t0 = ctx.currentTime + 0.05;
  const fuentes: AudioScheduledSourceNode[] = [];

  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 900;
  filtro.Q.value = 0.3;
  const oleaje = ctx.createGain(); // sube al inhalar y baja al exhalar
  filtro.connect(oleaje);
  oleaje.connect(destino);

  // Colchón de notas suaves: cada nota con dos osciladores apenas desafinados
  NOTAS.forEach((f) => [-4, 4].forEach((cents) => {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    o.detune.value = cents;
    const g = ctx.createGain();
    g.gain.value = 0.03;
    o.connect(g);
    g.connect(filtro);
    o.start(t0);
    fuentes.push(o);
  }));

  // Oleaje: ruido marrón (graves) con los extremos igualados para que no haga "clic" al repetirse
  const largo = Math.floor(ctx.sampleRate * 6);
  const buf = ctx.createBuffer(1, largo, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let ult = 0;
  for (let i = 0; i < largo; i++) {
    ult = (ult + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = ult * 3.5;
  }
  const desvio = d[largo - 1] - d[0];
  for (let i = 0; i < largo; i++) d[i] -= (desvio * i) / (largo - 1);
  const ruido = ctx.createBufferSource();
  ruido.buffer = buf;
  ruido.loop = true;
  const grave = ctx.createBiquadFilter();
  grave.type = 'lowpass';
  grave.frequency.value = 500;
  const gr = ctx.createGain();
  gr.gain.value = 0.5;
  ruido.connect(grave);
  grave.connect(gr);
  gr.connect(filtro);
  ruido.start(t0);
  fuentes.push(ruido);

  // Movimiento lento del timbre
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lg = ctx.createGain();
  lg.gain.value = 250;
  lfo.connect(lg);
  lg.connect(filtro.frequency);
  lfo.start(t0);
  fuentes.push(lfo);

  // Respiración: inhala 4 s (sube), sostiene 2 s, exhala 6 s (baja)
  const g = oleaje.gain;
  g.setValueAtTime(0.3, t0);
  for (let s = t0; s < t0 + duracion; s += ciclo) {
    g.linearRampToValueAtTime(1, s + 4);
    g.linearRampToValueAtTime(1, s + 6);
    g.linearRampToValueAtTime(0.3, s + ciclo);
  }
  return fuentes;
}

/** Campana suave (inicio y final de la pausa). */
export function campana(ctx: BaseAudioContext, destino: AudioNode, cuando: number): AudioScheduledSourceNode[] {
  return [[440, 0.12], [880, 0.05]].map(([f, a]) => {
    const o = ctx.createOscillator();
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, cuando);
    g.gain.linearRampToValueAtTime(a, cuando + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, cuando + 4.5);
    o.connect(g);
    g.connect(destino);
    o.start(cuando);
    o.stop(cuando + 4.6);
    return o;
  });
}

export class Ambiente {
  private readonly ctx = new AudioContext();
  private readonly maestro = this.ctx.createGain();
  private readonly fuentes: AudioScheduledSourceNode[];
  private cerrado = false;
  private espera?: ReturnType<typeof setTimeout>;

  /** Se crea desde un toque del usuario (el navegador no deja iniciar audio solo). */
  constructor(activo: boolean, duracion: number, ciclo: number) {
    const c = this.ctx;
    void c.resume();
    this.maestro.gain.setValueAtTime(0, c.currentTime);
    this.maestro.gain.linearRampToValueAtTime(activo ? VOLUMEN : 0, c.currentTime + 1.5);
    this.maestro.connect(c.destination);
    this.fuentes = [
      ...armarAmbiente(c, this.maestro, duracion, ciclo),
      ...campana(c, this.maestro, c.currentTime + 0.1),
      ...campana(c, this.maestro, c.currentTime + 0.05 + duracion),
    ];
  }

  /** Activa o silencia el sonido sin cortar la animación. */
  sonido(activo: boolean): void {
    if (this.cerrado) return;
    const p = this.maestro.gain;
    p.cancelScheduledValues(this.ctx.currentTime);
    p.setTargetAtTime(activo ? VOLUMEN : 0, this.ctx.currentTime, 0.15);
  }

  /** Apaga con un fundido, de inmediato o después de "espera" milisegundos. */
  detener(espera = 0): void {
    if (this.cerrado) return;
    clearTimeout(this.espera);
    if (espera > 0) this.espera = setTimeout(() => this.cerrar(), espera);
    else this.cerrar();
  }

  private cerrar(): void {
    if (this.cerrado) return;
    this.cerrado = true;
    const p = this.maestro.gain;
    p.cancelScheduledValues(this.ctx.currentTime);
    p.setTargetAtTime(0, this.ctx.currentTime, 0.15);
    setTimeout(() => {
      this.fuentes.forEach((f) => { try { f.stop(); } catch { /* ya estaba detenida */ } });
      void this.ctx.close();
    }, 700);
  }
}