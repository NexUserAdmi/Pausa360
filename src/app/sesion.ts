import { Injectable, computed, signal } from '@angular/core';
import { pedir } from './api';

export interface Cuenta { usuario: string; nombre: string; clinica: string; exp: number; token: string; }
export interface MiProgreso {
  total: number; mejor: number; igual: number; peor: number; hoy: number; semana: number;
  recientes: { fecha: string; pausa: string; resultado: string }[];
}
export type ErrorLogin = 'credenciales' | 'bloqueado' | 'inactivo' | 'red';

const CLAVE = 'pa360_cuenta';

@Injectable({ providedIn: 'root' })
export class Sesion {
  readonly cuenta = signal<Cuenta | null>(this.leer());
  readonly activa = computed(() => this.cuenta() !== null);

  /** Datos de autenticación que viajan con cada envío del piloto. */
  auth(): { usuario: string; exp: number; token: string } | null {
    const c = this.cuenta();
    return c ? { usuario: c.usuario, exp: c.exp, token: c.token } : null;
  }

  /** Devuelve null si ingresó bien, o el motivo del error. */
  async iniciar(usuario: string, clave: string): Promise<ErrorLogin | null> {
    try {
      const r = await pedir<{ ok: boolean; error?: string } & Partial<Cuenta>>({
        tipo: 'login', usuario: usuario.trim().toLowerCase(), clave,
      });
      if (!r.ok || !r.usuario || !r.token) {
        return r.error === 'bloqueado' || r.error === 'inactivo' ? r.error : 'credenciales';
      }
      const cuenta: Cuenta = {
        usuario: r.usuario, nombre: r.nombre ?? r.usuario, clinica: r.clinica ?? '', exp: r.exp ?? 0, token: r.token,
      };
      this.guardar(cuenta);
      this.cuenta.set(cuenta);
      return null;
    } catch {
      return 'red';
    }
  }

  salir(): void {
    try { localStorage.removeItem(CLAVE); } catch { /* se ignora */ }
    this.cuenta.set(null);
  }

  /** Resumen privado de la persona que ingresó. */
  async misDatos(): Promise<MiProgreso | null> {
    try {
      const r = await pedir<{ ok: boolean; error?: string } & Partial<MiProgreso>>({ tipo: 'miprogreso', auth: this.auth() });
      if (!r.ok) {
        if (r.error === 'sesion') this.salir();
        return null;
      }
      return {
        total: r.total ?? 0, mejor: r.mejor ?? 0, igual: r.igual ?? 0, peor: r.peor ?? 0,
        hoy: r.hoy ?? 0, semana: r.semana ?? 0, recientes: r.recientes ?? [],
      };
    } catch {
      return null;
    }
  }

  private leer(): Cuenta | null {
    try {
      const c = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Cuenta | null;
      return c && c.exp > Date.now() ? c : null;
    } catch {
      return null;
    }
  }

  private guardar(c: Cuenta): void {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch { /* modo privado: la sesión dura la pestaña */ }
  }
}
