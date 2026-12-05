# Pausa Activa 360 – Landing (Angular)

## Cómo correrlo
1. Instala Node.js (versión 20 o superior).
2. En esta carpeta: `npm install` y luego `npm start`.
3. Abre http://localhost:4200. Para probar canales: http://localhost:4200/?canal=whatsapp

## Conectar con tu Google Sheet
Pega la URL de tu Apps Script (la que termina en /exec) en `src/app/config.ts`.
Mientras diga PEGA_AQUI..., la página funciona pero no envía nada (verás avisos en la consola).

## Qué ya está hecho
- Navbar fija, hero y todas las secciones de contenido (problema, cómo funciona, módulos, beneficios, piloto y preguntas frecuentes).
- Formulario reactivo con validación y campo trampa anti-spam.
- Registro de eventos: visita, clic_cta, inicio_form, envio_form (canal y sesión incluidos).

## Pendiente
- Botón "Probar Pausa SOS" en el hero y en el módulo 3.
- Modal Pausa SOS (eventos clic_sos y sos_completada).
- Mockup del hero y publicación en un hosting público (`npm run build`, carpeta dist/).
