import { Injectable } from '@angular/core';
import { SCRIPT_URL } from './config';

export type NombreEvento =
  | 'visita' | 'clic_sos' | 'sos_completada'
  | 'clic_cta' | 'inicio_form' | 'envio_form'
  | 'piloto_visita' | 'pausa_reproducida';

const CANALES = ['whatsapp', 'email', 'facebook', 'sms'];

@Injectable({ providedIn: 'root' })
export class Tracking {
  /** Canal de difusión, tomado del link (?canal=whatsapp). Si no viene, "directo". */
  readonly canal = this.leerCanal();
  /** Id aleatorio por visitante (por pestaña) para contar visitas únicas. */
  readonly sesion = this.leerSesion();
  /** Código de la clínica del piloto, tomado del link (?clinica=nombre). */
  readonly clinica = this.leerClinica();

  evento(evento: NombreEvento): void {
    void this.enviar({ tipo: 'evento', evento, canal: this.canal, sesion: this.sesion });
  }

  /** Devuelve true si no hubo error de red (con no-cors no se puede leer la respuesta). */
  async lead(datos: Record<string, unknown>): Promise<boolean> {
    return this.enviar({ tipo: 'lead', ...datos, canal: this.canal, consentimiento: true });
  }

  /** Registro anónimo de "¿cómo te sientes ahora?" después de una pausa. */
  async progreso(d: { estado: string; pausa: string; minutos: number; resultado: string }): Promise<boolean> {
    return this.enviar({ tipo: 'progreso', ...d, clinica: this.clinica, sesion: this.sesion });
  }

  private async enviar(cuerpo: object): Promise<boolean> {
    if (!SCRIPT_URL.startsWith('https://')) {
      console.warn('[Pausa Activa 360] Falta pegar la URL /exec en src/app/config.ts', cuerpo);
      return true; // en desarrollo sin URL, la página sigue funcionando
    }
    try {
      await fetch(SCRIPT_URL, {
        method: 'POST', mode: 'no-cors', keepalive: true,
        body: JSON.stringify(cuerpo), // sin cabecera Content-Type: evita el bloqueo CORS
      });
      return true;
    } catch {
      return false;
    }
  }

  private leerCanal(): string {
    const delLink = new URLSearchParams(window.location.search).get('canal')?.toLowerCase() ?? '';
    const guardado = this.guardado('pa360_canal');
    const canal = CANALES.includes(delLink) ? delLink : (guardado ?? 'directo');
    this.guardar('pa360_canal', canal);
    return canal;
  }

  private leerClinica(): string {
    const delLink = (new URLSearchParams(window.location.search).get('clinica') ?? '')
      .toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30);
    const clinica = delLink || this.guardado('pa360_clinica') || 'sin-codigo';
    this.guardar('pa360_clinica', clinica);
    return clinica;
  }

  private leerSesion(): string {
    let id = this.guardado('pa360_sesion');
    if (!id) {
      id = crypto.randomUUID();
      this.guardar('pa360_sesion', id);
    }
    return id;
  }

  private guardado(clave: string): string | null {
    try { return sessionStorage.getItem(clave); } catch { return null; }
  }
  private guardar(clave: string, valor: string): void {
    try { sessionStorage.setItem(clave, valor); } catch { /* modo privado: se ignora */ }
  }
}
