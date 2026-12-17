// Muestra en qué video está el participante y cuántos le faltan
(() => {
  const e = leer();
  if (!e) return;
  const faltan = e.videos.length - e.i - 1;
  const resto = faltan === 0 ? "es el último" : faltan === 1 ? "falta 1 más" : `faltan ${faltan} más`;
  document.querySelector("h1").insertAdjacentHTML("afterend",
    `<p><b>Video ${e.i + 1} de ${e.videos.length}</b>: ${resto}.</p>`);
})();
