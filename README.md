# Pausa Activa 360 – Landing (Angular)

## Cómo correrlo
1. Instala Node.js (versión 20 o superior).
2. En esta carpeta: `npm install` y luego `npm start`.
3. Abre http://localhost:4200. Para probar canales: http://localhost:4200/?canal=whatsapp

## Conectar con tu Google Sheet
Pega la URL de tu Apps Script en `src/app/config.ts`.

## Qué incluye
- Navbar fija, hero y todas las secciones de contenido.
- Formulario reactivo con validación y campo trampa anti-spam.
- Mockup del hero (laptop y celular).
- Modal Pausa SOS de 60 s (5 ciclos: inhala 4 s, sostén 2 s, exhala 6 s).
- Eventos registrados: visita, clic_cta, clic_sos, sos_completada, inicio_form, envio_form (con canal y sesión).

## Pendiente
- Publicar en un hosting público (`npm run build`, carpeta dist/).

## Publicar en GitHub Pages
1. Crea un repositorio en GitHub (público) y sube todo el contenido de esta carpeta a la rama `main`.
2. En el repositorio: Settings > Pages > Build and deployment > Source: **GitHub Actions**.
3. Cada vez que subas cambios a `main`, la pestaña Actions compila y publica sola.
4. El link queda como `https://TU-USUARIO.github.io/NOMBRE-DEL-REPOSITORIO/`.
   Para difundir: `.../NOMBRE-DEL-REPOSITORIO/?canal=whatsapp` (o email, facebook, sms).

## Página del piloto (material para las clínicas)
- Link: `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/?clinica=NOMBRE-CLINICA#/piloto`
  (cambia `NOMBRE-CLINICA` por un código corto sin espacios, uno distinto por clínica).
- No está enlazada desde la página principal: envía el link solo a las clínicas del piloto.
- Para activar un audio: copia el .mp3 a `public/audio/` y escribe su nombre en `src/app/piloto-datos.ts`.
  Mientras no haya archivo, la pausa dice "Audio en preparación".
- Los textos de los retos están en el mismo archivo (`piloto-datos.ts`).
- "Mi progreso" es anónimo y se guarda en la pestaña Progreso del Sheet (con el código de clínica).
- Antes de publicar: actualiza el script de Apps Script con el nuevo `Code.gs`, ejecuta `actualizarParaPiloto`
  y crea una versión nueva de la implementación.
