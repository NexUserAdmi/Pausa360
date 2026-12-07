import { Injectable, inject } from '@angular/core';
import { enviar, pedir } from './api';
import { Sesion } from './sesion';

export type NombreEvento =
  | 'visita' | 'clic_sos' | 'sos_completada'
  | 'clic_demo' | 'lead_enviado'
  | 'piloto_visita' | 'pausa_reproducida' | 'clic_cta' | 'inicio_form' | 'envio_form';

const CANALES = ['whatsapp', 'email', 'facebook', 'sms'];

@Injectable({ providedIn: 'root' })
export class Tracking {
  private readonly cuenta = inject(Sesion);
  /** Canal de difusión, tomado del link (?canal=whatsapp). Si no viene, "directo". */
  readonly canal = this.leerCanal();
  /** Id aleatorio por visitante (por pestaña) para contar visitas únicas. */
  readonly sesion = this.leerSesion();

  evento(evento: NombreEvento): void {
    void enviar({ tipo: 'evento', evento, canal: this.canal, sesion: this.sesion, auth: this.cuenta.auth() });
  }

  /** Devuelve true si no hubo error de red (con no-cors no se puede leer la respuesta). */
  async lead(datos: Record<string, unknown>): Promise<boolean> {
    return enviar({ tipo: 'lead', ...datos, canal: this.canal, consentimiento: true });
  }

  /** Guarda "¿cómo te sientes ahora?" de la persona que ingresó. */
  async progreso(d: { estado: string; pausa: string; minutos: number; resultado: string }): Promise<'ok' | 'sesion' | 'error'> {
    try {
      const r = await pedir<{ ok: boolean; error?: string }>({
        tipo: 'progreso', ...d, sesion: this.sesion, auth: this.cuenta.auth(),
      });
      if (r.ok) return 'ok';
      if (r.error === 'sesion') { this.cuenta.salir(); return 'sesion'; }
      return 'error';
    } catch {
      return 'error';
    }
  }

  private leerCanal(): string {
    const delLink = (new URLSearchParams(window.location.search).get('canal') ?? '').toLowerCase();
    const canal = CANALES.includes(delLink) ? delLink : (this.guardado('pa360_canal') || 'directo');
    this.guardar('pa360_canal', canal);
    return canal;
  }

  private leerSesion(): string {
    let id = this.guardado('pa360_sesion');
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      this.guardar('pa360_sesion', id);
    }
    return id;
  }

  private guardado(clave: string): string {
    try { return sessionStorage.getItem(clave) ?? ''; } catch { return ''; }
  }

  private guardar(clave: string, valor: string): void {
    try { sessionStorage.setItem(clave, valor); } catch { /* navegación privada sin storage */ }
  }
}
