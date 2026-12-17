// CONFIGURACIÓN: pegá aquí la URL /exec de Apps Script
const URL_SCRIPT = "https://script.google.com/macros/s/AKfycbxUSpkwRo8j8M02wHVNd_Lz4riwy2nl1Fg9KDqLtXNxe8Raiu3JT55fyC0EcnfkqGE/exec";

const $ = id => document.getElementById(id);
const leer = () => JSON.parse(sessionStorage.getItem("estado") || "null");
const grabar = e => sessionStorage.setItem("estado", JSON.stringify(e));
const ir = p => location.replace(p);

async function enviar(datos) {
  const r = await fetch(URL_SCRIPT, { method: "POST", body: JSON.stringify(datos) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error);
  return j;
}

document.body.insertAdjacentHTML("afterbegin",
  '<h1><img src="img/affectivelab.png" alt="Affective Lab" width="100"> Evaluación de vídeos educativos <img src="img/iii-lidi.png" alt="III-LIDI" width="100"></h1>');

// Reproductor: mide qué tramos se reprodujeron realmente
function reproductor(video) {
  const m = { inicio: 0, ocultamientos: 0, silencios: 0, llego_final: false };
  const play = $("play");
  play.onclick = () => {
    if (!video.paused) return video.pause();
    m.inicio = m.inicio || Date.now();
    video.play();
    try { (video.requestFullscreen || video.webkitEnterFullscreen).call(video); } catch (e) {}
  };
  video.onplay = () => play.textContent = "PAUSA";
  video.onpause = () => play.textContent = "PLAY";
  video.onended = () => {
    m.llego_final = true;
    if (document.fullscreenElement) document.exitFullscreen();
  };
  video.ontimeupdate = () => $("progreso").style.width = 100 * video.currentTime / video.duration + "%";
  let mudo = false;
  video.onvolumechange = () => {
    const ahora = video.muted || video.volume === 0;
    if (ahora && !mudo) m.silencios++;
    mudo = ahora;
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !video.paused) m.ocultamientos++;
  });
  return () => {
    let vistos = 0;
    for (let i = 0; i < video.played.length; i++) vistos += video.played.end(i) - video.played.start(i);
    const dur = video.duration || 0;
    const pct = dur ? Math.min(100, 100 * vistos / dur) : 0;
    return {
      duracion: +dur.toFixed(1), seg_vistos: +vistos.toFixed(1), porcentaje: +pct.toFixed(1),
      completo: pct >= 98, llego_final: m.llego_final,
      tiempo_real: m.inicio ? Math.round((Date.now() - m.inicio) / 1000) : 0,
      ocultamientos: m.ocultamientos, silencios: m.silencios, inicio: m.inicio
    };
  };
}
