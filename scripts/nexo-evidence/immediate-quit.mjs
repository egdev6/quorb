// Sonda para una pregunta concreta de la revisión (#281): en un escritorio de
// Windows, ¿un «Salir» enviado **justo** después del registro se rechaza
// porque el hilo de UI todavía está ocupado?
//
// No es una prueba de aceptación: es una observación. El hilo de UI atiende la
// decisión del «Salir» (`dispatch_session` → `run_on_main_thread`), y en el
// arranque está creando la ventana del selector. El resultado se publica tal
// cual para contrastarlo con la prueba manual en un equipo real.
//
//   NEXO_SIM_HUB     ruta al ejecutable de sim_hub
//   NEXO_APP         ruta al ejecutable de Quorb
//   NEXO_TRANSCRIPT  fichero donde volcar la transcripción (opcional)
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseTranscript } from './transcript.mjs';
import { createWatcher } from './watcher.mjs';

export async function runImmediateQuit({ hub: hubPath, app: appPath, out, timeout = 120_000 }) {
  const transcript = createWatcher({ timeout });
  const hub = spawn(hubPath, [], { stdio: ['pipe', 'pipe', 'pipe'] });
  hub.stdout.setEncoding('utf8');
  hub.stderr.setEncoding('utf8');
  hub.stdout.on('data', (chunk) => transcript.push(chunk));
  hub.stderr.on('data', (chunk) => transcript.push(chunk));

  let app = null;
  const cleanup = () => {
    for (const child of [app, hub]) {
      try {
        if (child && child.exitCode === null) child.kill();
      } catch {
        /* nada que hacer */
      }
    }
  };

  try {
    await transcript.waitFor(/^Listening on /, 'a que el hub abra el pipe');
    const from = transcript.mark();
    app = spawn(appPath, [], { stdio: ['ignore', 'pipe', 'pipe'] });
    app.stdout.resume();
    app.stderr.resume();

    // En cuanto la app consta registrada se pide el «Salir», sin margen: es
    // justo el caso que se quiere observar.
    await transcript.waitFor(/^Registered app: /, 'a que la app se registre', { from });
    const sentAt = Date.now();
    hub.stdin.write('q\n');

    const resultFrom = transcript.mark();
    await transcript.waitFor(/^<- .*"type":"quit_result"/, 'el resultado del «Salir»', { from: resultFrom, timeout: 30_000 });
    const elapsed = Date.now() - sentAt;
    const line = transcript.lines.filter((entry) => /^<- .*"type":"quit_result"/.test(entry)).at(-1) ?? '';
    const result = JSON.parse(line.slice(line.indexOf('{')));

    const detail = `accepted=${result.accepted}${result.reason ? ` · motivo: "${result.reason}"` : ''} · respuesta en ${elapsed} ms tras el registro`;
    console.log(`\nINFO · quit inmediato · «Salir» pedido nada más registrarse — ${detail}`);
    if (out) writeFileSync(out, transcript.text());
    return { ok: result.accepted === true, detail };
  } finally {
    cleanup();
  }
}

/** Entrada directa: `node immediate-quit.mjs` con las mismas variables de entorno. */
// Se ejecuta solo si se invoca como script, para poder importar `runImmediateQuit`.
export async function main() {
  const hub = process.env.NEXO_SIM_HUB;
  const app = process.env.NEXO_APP;
  if (!hub || !app) {
    console.error('Faltan NEXO_SIM_HUB y/o NEXO_APP.');
    return 2;
  }
  try {
    await runImmediateQuit({ hub, app, out: process.env.NEXO_TRANSCRIPT });
    return 0;
  } catch (error) {
    // Es una observación, no una puerta: un timeout aquí también es un dato.
    console.log(`\nINFO · quit inmediato · no se pudo observar: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`);
    return 0;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await main());
}
