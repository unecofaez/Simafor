/* =========================================================================
   Rodal · ilustraciones esquemáticas de fauna (SVG propios, sin conexión)
   -------------------------------------------------------------------------
   Siluetas originales y estilizadas para las fichas técnicas. No provienen
   de bancos de imágenes ni de materiales con derechos de autor. Se dibujan
   con currentColor y las clases .a1/.a2/.a3 definidas en styles.css.
   ========================================================================= */
const BIO_ARTE = {
  guajolote: '' +
    '<g fill="currentColor">' +
      '<path d="M27 51 8 39c-2-1-3 2-1 4l15 14c2 2 4 3 7 3z" opacity=".75"/>' +
      '<path d="M28 50c1-15 15-23 31-23 15 0 25 9 27 20 1 7-2 12-8 16-8 5-21 5-31 1-10-4-17-8-19-14z"/>' +
      '<path d="M76 39c2-12 7-20 13-26 3-3 8-2 9 2 1 5-3 8-6 11-1 8-5 15-10 20z"/>' +
      '<circle cx="99" cy="19" r="6"/>' +
      '<path d="M104 18l10 3-10 4z" class="a1"/>' +
      '<path d="M95 25c3 3 3 8 1 12-5-2-6-7-5-11z" class="a2"/>' +
      '<path d="M48 65v17M65 65v17" class="s1" stroke-width="3"/>' +
      '<path d="M44 82h9M61 82h9" class="s1" stroke-width="3"/>' +
    '</g>',
  buho: '' +
    '<g fill="currentColor">' +
      '<path d="M36 30 28 12l17 9zM75 30l9-18-17 9z"/>' +
      '<ellipse cx="56" cy="49" rx="26" ry="31"/>' +
      '<circle cx="46" cy="42" r="9" class="a3"/><circle cx="66" cy="42" r="9" class="a3"/>' +
      '<circle cx="46" cy="42" r="4"/><circle cx="66" cy="42" r="4"/>' +
      '<path d="M55 47l5 10-6 5-6-5z" class="a1"/>' +
      '<path d="M41 68c4 5 9 7 15 7s11-2 15-7c-4 2-9 3-15 3s-11-1-15-3z" opacity=".5"/>' +
      '<path d="M48 80v8M64 80v8" class="s1" stroke-width="3"/>' +
    '</g>',
  halcon: '' +
    '<g fill="currentColor">' +
      '<path d="M56 42C43 29 25 22 6 24c13 8 24 17 34 28 6 6 12 9 17 10zM64 42c13-13 31-20 50-18-13 8-24 17-34 28-6 6-12 9-17 10z"/>' +
      '<path d="M55 35c-2-9 1-16 5-20 4 4 7 11 5 20z"/>' +
      '<ellipse cx="60" cy="50" rx="7" ry="14"/>' +
      '<path d="M60 64l-7 18 9-12 8 12z"/>' +
      '<path d="M55 53l-10 6 10-1z" class="a1"/>' +
    '</g>',
  carpintero: '' +
    '<g fill="currentColor">' +
      '<rect x="94" y="8" width="10" height="76" rx="4" opacity=".35"/>' +
      '<ellipse cx="60" cy="49" rx="21" ry="16"/>' +
      '<path d="M70 34c3-8 8-12 14-13 4 0 6 4 4 7-4 5-8 8-11 13z"/>' +
      '<path d="M78 16l-2-10 8 7z" class="a2"/>' +
      '<circle cx="83" cy="22" r="6"/>' +
      '<path d="M88 20l16 5-16 5z" class="a1"/>' +
      '<path d="M42 50c-12 4-22 2-30-4 9 13 20 18 31 16z"/>' +
      '<path d="M50 64l-4 15M67 62l7 10" class="s1" stroke-width="3"/>' +
      '<path d="M64 36l5 3" class="s1" stroke-width="2"/>' +
    '</g>',
  trogon: '' +
    '<g fill="currentColor">' +
      '<path d="M31 42c11-12 28-16 43-10 10 4 16 12 14 19-2 6-9 9-16 8-12-2-24-8-41-17z"/>' +
      '<path d="M65 39c6-9 13-13 20-15 4-1 7 3 5 6-3 5-7 7-10 12z"/>' +
      '<circle cx="82" cy="25" r="5.5"/>' +
      '<path d="M87 24l13 3-12 4z" class="a1"/>' +
      '<path d="M35 43C25 56 19 70 18 84c10-7 18-17 27-31zM45 47c-6 14-9 25-9 36 8-9 14-19 20-33z" opacity=".8"/>' +
      '<path d="M31 58c8 3 15 6 22 7-5 6-12 8-18 6-4-2-5-7-4-13z" class="a2"/>' +
      '<path d="M50 61l-2 15M58 58l3 14" class="s1" stroke-width="2.5"/>' +
    '</g>',
  correcaminos: '' +
    '<g fill="currentColor">' +
      '<path d="M18 53c10-14 26-20 43-16 9 2 15 7 20 13l11 5-14 2c-5 6-11 10-19 13-15 5-29 1-41-17z"/>' +
      '<path d="M63 40c4-9 8-15 12-20 2-3 7-2 8 2 1 3-1 6-4 8-2 5-3 9-4 14z"/>' +
      '<circle cx="82" cy="19" r="5"/>' +
      '<path d="M87 19l15 2-14 5z" class="a1"/>' +
      '<path d="M75 15l-2-9 6 8zM80 14l3-9 2 10z" class="a2"/>' +
      '<path d="M21 55 5 68l6 5 18-10z" opacity=".8"/>' +
      '<path d="M42 66l-8 15M57 68l7 13" class="s1" stroke-width="3"/>' +
    '</g>',
  paloma: '' +
    '<g fill="currentColor">' +
      '<ellipse cx="57" cy="52" rx="27" ry="17"/>' +
      '<path d="M34 48C23 42 12 42 2 48c11 2 20 6 29 12z" opacity=".75"/>' +
      '<path d="M74 44c3-10 9-16 15-18 5-1 8 3 6 7-2 5-5 8-8 12z"/>' +
      '<circle cx="91" cy="26" r="6"/>' +
      '<path d="M96 25l10 3-10 3z" class="a1"/>' +
      '<path d="M46 55c9-3 20-2 29 3-8 7-19 9-29 5z" opacity=".45"/>' +
      '<path d="M53 69v12M65 68v13" class="s1" stroke-width="3"/>' +
    '</g>',
  chara: '' +
    '<g fill="currentColor">' +
      '<path d="M28 54c8-13 23-19 40-16 9 2 16 8 18 15l7 8-10 1c-7 6-17 9-28 8-11-1-20-6-27-16z"/>' +
      '<path d="M69 42c3-10 7-16 12-19 3-2 8 0 8 4-1 4-3 6-6 9-2 4-4 8-5 12z"/>' +
      '<circle cx="86" cy="23" r="5.5"/>' +
      '<path d="M91 22l14 3-13 4z" class="a1"/>' +
      '<path d="M65 27l-3-12 8 9z" class="a2"/>' +
      '<path d="M27 57C14 62 6 72 2 84c12-3 22-9 34-18z" opacity=".85"/>' +
      '<path d="M52 66l-4 15M64 65l5 13" class="s1" stroke-width="3"/>' +
      '<path d="M45 55c9 1 17 3 24 6-8 5-16 5-23 1z" class="a3" opacity=".7"/>' +
    '</g>',
  oso: '' +
    '<g fill="currentColor">' +
      '<path d="M17 53c0-15 12-26 32-27 13-1 24 3 33 10 6 1 12 5 14 11 2 5-2 9-7 9h-8l-2 15c-1 4-8 4-9 0l-2-12H51l-2 12c-1 4-8 4-9 0l-2-13c-8 0-15-1-21-5z"/>' +
      '<circle cx="35" cy="27" r="7"/><circle cx="52" cy="24" r="7"/>' +
      '<circle cx="35" cy="27" r="3" class="a1"/><circle cx="52" cy="24" r="3" class="a1"/>' +
      '<circle cx="73" cy="42" r="2.2" class="a3"/>' +
      '<path d="M84 52c4 0 8 1 10 3-4 1-7 0-10-3z" class="a3" opacity=".7"/>' +
      '<path d="M24 49c-5 2-9 7-10 12" class="s1" stroke-width="3"/>' +
    '</g>',
  puma: '' +
    '<g fill="currentColor">' +
      '<path d="M71 52c10 2 20 8 28 18-2-1-5-2-8-2-8-4-15-7-23-8z" opacity=".9"/>' +
      '<path d="M12 55c2-10 10-16 22-17 10-1 18 2 27 6 7 3 15 4 22 2 5 7 4 13 0 17-8 2-17 2-25 0l-3 13c0 4-7 5-8 1l-2-10H43l-2 12c-1 4-8 4-9 0l-1-12c-8 1-14-3-19-12z"/>' +
      '<circle cx="27" cy="36" r="11"/>' +
      '<path d="M18 28l-3-10 10 7zM33 26l5-10 3 12z"/>' +
      '<circle cx="23" cy="35" r="1.8" class="a3"/>' +
      '<path d="M31 42c3 0 5 1 7 3-3 1-6 0-7-3z" class="a3" opacity=".7"/>' +
    '</g>',
  canido: '' +
    '<g fill="currentColor">' +
      '<path d="M70 56c10 4 21 10 30 19-10-2-20-5-31-11z" opacity=".9"/>' +
      '<path d="M15 54c1-10 9-18 23-20 10-2 19 1 27 6 5 3 11 4 16 3 4 7 2 14-4 18l-3 12c-1 4-7 4-8 0l-1-10H46l-2 11c-1 4-7 4-8 0l-2-12c-9 0-16-2-19-8z"/>' +
      '<circle cx="28" cy="35" r="10"/>' +
      '<path d="M19 28l-2-12 10 7zM34 25l5-11 3 13z"/>' +
      '<circle cx="23" cy="34" r="1.7" class="a3"/>' +
      '<path d="M31 42c4 0 8 1 11 3-5 2-9 1-11-3z" class="a3" opacity=".8"/>' +
      '<path d="M18 44c-5 2-8 6-9 11" class="s1" stroke-width="2.5"/>' +
    '</g>',
  ciervo: '' +
    '<g fill="currentColor">' +
      '<path d="M15 54c1-10 9-17 22-19 11-2 21 1 30 7 4 3 9 4 13 2 3 7 0 14-5 18l-4 13c-1 4-7 4-8 0l-1-11H47l-2 13c-1 4-7 4-8 0l-2-13c-9 0-16-3-20-10z"/>' +
      '<path d="M72 45c4-8 7-14 9-20 1-5 6-8 10-11 1 4 0 8-3 11 5-1 9 0 12 3-4 3-8 3-12 2-1 5-4 11-8 17z"/>' +
      '<path d="M88 15l5-9M92 16l9-4M85 22l-7-7M88 24l11 0" class="s1" stroke-width="2.5"/>' +
      '<circle cx="67" cy="37" r="9"/>' +
      '<path d="M63 31l-8-11 12 6zM72 30l5-9 2 10z"/>' +
      '<circle cx="64" cy="36" r="1.7" class="a3"/>' +
      '<path d="M71 41c3 0 5 1 7 3-3 1-6 0-7-3z" class="a3" opacity=".7"/>' +
      '<path d="M23 52c0 5 2 8 4 10-4-2-7-5-8-9z" opacity=".5"/>' +
    '</g>',
  jabali: '' +
    '<g fill="currentColor">' +
      '<path d="M11 56c0-12 11-21 29-22 15-1 27 4 35 12 6 2 10 6 11 11 1 4-3 7-8 6l-9-3-2 10c-1 4-7 4-8 0l-2-10H42l-2 11c-1 4-7 4-8 0l-2-11c-9 0-15-2-19-4z"/>' +
      '<path d="M81 50c6-1 12 1 17 5-6 1-12 1-17 1z"/>' +
      '<path d="M82 58c4 3 8 4 12 2-2 4-5 6-9 5z" class="a1"/>' +
      '<path d="M70 42l-6-8 3 12zM78 43l1-10 3 11z"/>' +
      '<circle cx="76" cy="52" r="1.8" class="a3"/>' +
      '<path d="M24 58c-4 2-6 5-7 9" class="s1" stroke-width="3"/>' +
    '</g>',
  coati: '' +
    '<g fill="currentColor">' +
      '<path d="M70 55c10 4 19 11 27 23-8-9-18-15-29-17z" opacity=".9"/>' +
      '<path d="M16 60c0-10 8-18 21-20 11-2 20 1 27 7 4 3 9 5 14 3 3 7 0 14-6 17l-4 10c-2 3-7 3-8-1l-1-8H43l-2 10c-2 4-8 3-8-1l-1-11c-9 0-15-2-16-6z"/>' +
      '<path d="M76 51c4-7 7-12 10-16 1-3 5-3 6 0 0 3-2 5-4 7-2 4-5 8-8 12z"/>' +
      '<circle cx="89" cy="33" r="5"/>' +
      '<path d="M94 33l10 2-9 4z" class="a1"/>' +
      '<circle cx="86" cy="31" r="1.4" class="a3"/>' +
      '<path d="M21 59c-5 1-8 4-10 8" class="s1" stroke-width="3"/>' +
    '</g>',
  tejon: '' +
    '<g fill="currentColor">' +
      '<path d="M12 59c1-10 12-18 30-18 14 0 25 3 33 9 7 2 12 6 13 11 1 4-3 7-8 6l-8-3-3 9c-1 4-7 4-8 0l-2-9H43l-2 10c-1 4-7 4-8 0l-2-10c-9 0-15-1-19-5z"/>' +
      '<path d="M67 46c4-6 9-9 15-9 5 0 8 4 8 8-2 5-7 8-13 8-3-1-7-3-10-7z"/>' +
      '<path d="M73 42l5 2M84 38l5 1M79 35l2 18" class="s1" stroke-width="3"/>' +
      '<circle cx="86" cy="43" r="1.7" class="a3"/>' +
      '<path d="M27 62l-4 9M36 64l-2 8" class="s1" stroke-width="3"/>' +
    '</g>',
  ardilla: '' +
    '<g fill="currentColor">' +
      '<path d="M43 49c3-14 16-24 31-21 12 2 20 11 20 20 0 8-6 14-14 16 4-7 5-13 1-17-5-5-14-4-20 2-5 5-7 10-6 16z" opacity=".9"/>' +
      '<path d="M33 57c2-9 10-16 20-16 8 0 14 4 16 10 2 7-1 13-7 18l-5 10c-2 4-8 4-9 0l-2-11c-8-1-13-5-13-11z"/>' +
      '<path d="M55 42c2-6 6-10 11-11 4 0 6 4 4 7-2 3-5 5-7 9z"/>' +
      '<circle cx="69" cy="27" r="5"/>' +
      '<path d="M73 27l9 2-8 4z" class="a1"/>' +
      '<path d="M65 21l-1-7 5 6z" class="a2"/>' +
      '<circle cx="67" cy="26" r="1.3" class="a3"/>' +
      '<path d="M42 70v12M50 69v13" class="s1" stroke-width="3"/>' +
    '</g>',
  liebre: '' +
    '<g fill="currentColor">' +
      '<path d="M10 60c5-10 16-17 31-17 14 0 25 5 32 14 4 2 6 6 4 9-2 2-5 3-8 2H55l-5 10c-2 4-8 3-8-1l-1-9H28c-8 0-14-3-18-8z"/>' +
      '<path d="M66 48c2-8 4-14 8-19 2-3 6-3 7 1 1 3 0 6-2 9 3 0 6 2 7 5-1 5-5 8-11 9z"/>' +
      '<path d="M70 31c-2-8-2-14 0-19 3-4 7-1 7 4 0 5-1 10-3 15zM75 33c2-7 6-12 10-14 4-1 6 3 4 6-3 4-6 7-9 11z"/>' +
      '<circle cx="75" cy="39" r="1.6" class="a3"/>' +
      '<path d="M15 60c13 1 27 2 40 8-15 2-29-1-42-6z" opacity=".4"/>' +
      '<path d="M31 72l-8 9M55 73l6 8" class="s1" stroke-width="3"/>' +
    '</g>',
  cascabel: '' +
    '<path d="M12 65c4-12 17-21 34-22 15-1 29 5 38 15 7 8 16 11 25 8" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/>' +
    '<path d="M70 33c8-6 18-5 25 2-5 7-13 9-21 7-3-1-5-5-4-9z" fill="currentColor"/>' +
    '<path d="M92 28l5-4 2 6-5 3zM98 27l5-2 1 5-4 2zM103 28l4 0 1 4-4 1z" fill="var(--gold, #c98a2e)"/>' +
    '<circle cx="80" cy="39" r="1.7" fill="var(--surface, #fff)"/>' +
    '<path d="M27 51l7 5M43 43l5 11M60 44l2 11M75 49l0 10" class="s1" stroke-width="2" opacity=".75"/>',
  coralillo: '' +
    '<path d="M8 58c10 0 15-11 28-11s18 11 30 11 18-11 31-11 19 11 32 11" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/>' +
    '<path d="M8 58c10 0 15-11 28-11s18 11 30 11 18-11 31-11 19 11 32 11" fill="none" stroke="var(--gold, #c98a2e)" stroke-width="14" stroke-dasharray="7 13"/>' +
    '<path d="M8 58c10 0 15-11 28-11s18 11 30 11 18-11 31-11 19 11 32 11" fill="none" stroke="var(--danger, #b3261e)" stroke-width="14" stroke-dasharray="7 13" stroke-dashoffset="10" opacity=".85"/>' +
    '<ellipse cx="101" cy="45" rx="11" ry="7" fill="currentColor" transform="rotate(20 101 45)"/>' +
    '<circle cx="104" cy="43" r="1.5" fill="var(--surface, #fff)"/>',
  lagartija: '' +
    '<g fill="currentColor">' +
      '<ellipse cx="57" cy="57" rx="18" ry="11"/>' +
      '<path d="M42 52 26 45c-2-1-4-3-6-6l6 2 4-5c2 5 7 9 14 11zM47 66l-10 9c-3 3-7 2-8-1l6-5-4-4zM72 64l8 10c3 3 7 2 8-1l-7-5 5-5z"/>' +
      '<path d="M83 51c3-9 9-15 16-19-2 8-6 14-12 19z"/>' +
      '<path d="M38 43c8-10 21-15 35-13 9 2 16 7 22 14-8 2-17 2-25 0-11-3-21-3-32-1z"/>' +
      '<path d="M73 31l8-9 1 11M83 33l10-5-5 9" class="s1" stroke-width="2.5"/>' +
      '<circle cx="81" cy="48" r="1.8" class="a3"/>' +
      '<path d="M54 50l7 8M63 46l5 12M72 48l2 11" class="s1" stroke-width="2" opacity=".7"/>' +
    '</g>',
  culebra: '' +
    '<path d="M7 62c14 0 18-16 34-16 15 0 19 16 35 16 12 0 18-9 28-9" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>' +
    '<ellipse cx="100" cy="47" rx="10" ry="6" fill="currentColor" transform="rotate(-10 100 47)"/>' +
    '<circle cx="103" cy="45" r="1.5" fill="var(--surface, #fff)"/>' +
    '<path d="M20 58l8 2M36 49l5 9M53 50l2 10M69 56l6 6" class="s1" stroke-width="2" opacity=".7"/>'
};
