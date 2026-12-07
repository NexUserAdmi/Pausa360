import { Component, ElementRef, OnDestroy, effect, input, viewChild } from '@angular/core';

/**
 * Línea suave que se desplaza como un monitor de pulso, con la altura de la onda
 * siguiendo el nivel del audio (0 a 1) en cada momento. Es solo visual: no mide nada de la persona.
 */
@Component({
  selector: 'app-onda',
  styles: [':host { display: block; } canvas { display: block; width: 100%; height: 56px; }'],
  template: '<canvas #lienzo aria-hidden="true"></canvas>',
})
export class Onda implements OnDestroy {
  /** Función que devuelve el nivel actual (0 a 1). Se consulta en cada cuadro. */
  readonly nivel = input<(() => number) | null>(null);
  readonly activa = input(false);
  private readonly lienzo = viewChild<ElementRef<HTMLCanvasElement>>('lienzo');

  private raf = 0;
  private historial: number[] = [];
  private n = 0;
  private suave = 0;

  constructor() {
    effect(() => {
      const cv = this.lienzo()?.nativeElement;
      const f = this.nivel();
      const on = this.activa();
      this.parar();
      if (!cv) return;
      const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (on && f && !quieto) this.animar(cv, f);
      else this.reposo(cv);
    });
  }

  ngOnDestroy(): void {
    this.parar();
  }

  private parar(): void {
    cancelAnimationFrame(this.raf);
  }

  private reposo(cv: HTMLCanvasElement): void {
    this.historial = new Array(90).fill(0);
    this.suave = 0;
    this.pintar(cv);
  }

  private animar(cv: HTMLCanvasElement, f: () => number): void {
    const PASO = 30; // un punto nuevo cada 30 ms
    this.historial = new Array(90).fill(0);
    this.suave = 0;
    let ult = performance.now();
    const bucle = (ahora: number) => {
      if (ahora - ult > 500) ult = ahora - PASO; // pestaña en segundo plano: no acumular
      while (ahora - ult >= PASO) {
        ult += PASO;
        this.suave += (f() - this.suave) * 0.08;
        this.historial.push(this.suave);
        this.historial.shift();
        this.n++;
      }
      this.pintar(cv);
      this.raf = requestAnimationFrame(bucle);
    };
    this.raf = requestAnimationFrame(bucle);
  }

  private pintar(cv: HTMLCanvasElement): void {
    const g = cv.getContext('2d');
    if (!g) return;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    const total = this.historial.length;
    const color = getComputedStyle(cv).getPropertyValue('--agua').trim() || '#7b3fe4';
    const reloj = performance.now() / 1000;
    const capas = [
      { ciclos: 2.2, velocidad: 1.6, fase: 0, alfa: 1, ancho: 2.6 },
      { ciclos: 1.6, velocidad: 1.1, fase: 2.1, alfa: 0.3, ancho: 2 },
    ];
    g.strokeStyle = color;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const c of capas) {
      g.globalAlpha = c.alfa;
      g.lineWidth = c.ancho;
      g.beginPath();
      for (let i = 0; i < total; i++) {
        const u = i / (total - 1);
        const amp = Math.min(1, this.historial[i]) * (h / 2 - 5);
        const y = h / 2 + Math.sin(u * Math.PI * 2 * c.ciclos + reloj * c.velocidad + c.fase) * amp;
        if (i === 0) g.moveTo(u * w, y); else g.lineTo(u * w, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;

    // Bordes difuminados
    const m = g.createLinearGradient(0, 0, w, 0);
    m.addColorStop(0, 'rgba(0,0,0,0)');
    m.addColorStop(0.15, 'rgba(0,0,0,1)');
    m.addColorStop(0.85, 'rgba(0,0,0,1)');
    m.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = m;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  }
}