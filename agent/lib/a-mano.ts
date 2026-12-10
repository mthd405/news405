// Lo que el estudio decide a mano sobre el recorte. Va por encima de la curaduría y del jefe de
// redacción. Cada entrada se busca en el título de la nota; las notas viejas salen solas del recorte,
// así que no hace falta borrar las entradas (se pueden limpiar de vez en cuando).
//
// subir: va arriba del recorte, aunque tenga poco texto (no se manda al final).
// bajar: va más abajo, después de las otras notas del recorte. No sale del diario.
export const A_MANO: { subir: RegExp[]; bajar: RegExp[] } = {
  subir: [
    // 10/12/2026: JOYCO, el estudio que es modelo de este diario, con PortalGL.
    /^JOYCO, a Buenos Aires studio, launches PortalGL/i,
  ],
  bajar: [
    // 10/12/2026: está bien, pero no es de lo más importante del día.
    /^Manual rebrands The Social Hub/i,
    // 10/12/2026: una reescritura de la app de Discord no es una herramienta creativa.
    /^Discord rolls out Phoenix/i,
  ],
};
