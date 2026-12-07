import { SCRIPT_URL } from './config';

const configurado = () => SCRIPT_URL.startsWith('https://');

/** Envío sin leer la respuesta (visitas, eventos, leads). Evita problemas de CORS. */
export async function enviar(cuerpo: object): Promise<boolean> {
  if (!configurado()) {
    console.warn('[Pausa Activa 360] Falta pegar la URL /exec en src/app/config.ts', cuerpo);
    return true;
  }
  try {
    await fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify(cuerpo) });
    return true;
  } catch {
    return false;
  }
}

/** Envío leyendo la respuesta (login, progreso). Sin URL configurada usa datos de demostración. */
export async function pedir<T>(cuerpo: Record<string, unknown>): Promise<T> {
  if (!configurado()) return demo(cuerpo) as T;
  const r = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(cuerpo) }); // sin cabeceras: evita el preflight
  return (await r.json()) as T;
}

function demo(c: Record<string, unknown>): unknown {
  console.warn('[Pausa Activa 360] Sin URL /exec: modo demostración (usuario "demo", clave "demo")');
  switch (c['tipo']) {
    case 'login':
      return c['usuario'] === 'demo' && c['clave'] === 'demo'
        ? { ok: true, usuario: 'demo', nombre: 'Demo', clinica: 'demo', exp: Date.now() + 864e5, token: 'demo' }
        : { ok: false, error: 'credenciales' };
    case 'miprogreso':
      return { ok: true, total: 0, mejor: 0, igual: 0, peor: 0, hoy: 0, semana: 0, recientes: [] };
    default:
      return { ok: true };
  }
}
