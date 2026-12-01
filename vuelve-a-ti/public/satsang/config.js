// Satsang abierto · configuración de la fecha vigente (playbook: claude/playbook-satsang-abierto.md).
// Para la próxima vez: cambiar fecha, inicio, abreSala, el formulario de MailerLite y, al subir el video, videoId y duracionSeg.
window.SATSANG = {
  fecha: 'lunes 30 de noviembre',
  fechaCorta: 'lun 30-nov',
  clave: 'satsang-2026-11-30',
  inicio: '2026-12-01T00:00:00Z',      // 21:00 de Chile (UTC−3)
  abreSala: '2026-11-30T23:50:00Z',    // 20:50 de Chile
  duracionSeg: 3127,                   // duración del video editado (52:07)
  videoId: 'bzn9U3tf6H8',              // YouTube no listado, versión editada (sin participantes)
  ctaSeg: 0,                           // segundo en que aparece la invitación (0 = al terminar el video)
  grabacionHasta: '2026-12-01T23:00:00Z', // mar 1-dic 20:00 de Chile: la grabación abierta (excepción pedida por Satya el lun 30, 21:20)
  mantraCierra: '2026-12-05T13:00:00Z',// sáb 5-dic 10:00 de Chile: cierre real de MAN·TRA
  formInscritos: '205562916022257021', // grupo «Satsang abierto · lun 30-nov · inscritos»
  despues: 'https://satsang.schooloflove.cl/?utm_source=vuelveati&utm_medium=redirect&utm_campaign=satsang_abierto', // a dónde va /satsang cuando ya terminó
  formSala: ''                         // opcional: formulario «entró a la sala»
};
