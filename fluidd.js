// Ajoute la caméra et le CFS au tableau de bord Fluidd d'une imprimante Creality.
(() => {
  // Fluidd des Creality K2 : port 4408. Toutes les autres pages sont ignorées.
  if (location.port !== '4408' || !/fluidd/i.test(document.title + document.documentElement.innerHTML.slice(0, 3000))) return;

  const el = (balise, style, texte) => {
    const e = document.createElement(balise);
    if (style) e.style.cssText = style;
    if (texte !== undefined) e.textContent = texte;
    return e;
  };
  const FOND = 'padding:14px;margin:0 0 16px;border-radius:4px;background:rgba(128,128,128,.12)';
  let panneau, zoneCfs, occupe = false;

  function creer() {
    panneau = el('div');
    const cadre = el('div', FOND);
    cadre.appendChild(el('div', 'font-size:1.1rem;margin-bottom:10px', 'Caméra'));
    const video = el('iframe', 'width:100%;aspect-ratio:16/9;border:0;display:block;background:#000');
    video.src = chrome.runtime.getURL('camera.html') + '?hote=' + encodeURIComponent(location.hostname);
    video.allow = 'autoplay; fullscreen';
    cadre.appendChild(video);
    zoneCfs = el('div', FOND + ';display:none');
    panneau.append(cadre, zoneCfs);
  }

  function dessinerCfs(box) {
    zoneCfs.textContent = '';
    zoneCfs.appendChild(el('div', 'font-size:1.1rem;margin-bottom:10px', 'CFS'));
    const matieres = {};
    (box.same_material || []).forEach((m) => (m[2] || []).forEach((s) => { matieres[s] = m[3]; }));
    let boitiers = 0;
    ['T1', 'T2', 'T3', 'T4'].forEach((t, n) => {
      const u = box[t];
      if (!u || u.state !== 'connect') return;
      boitiers++;
      zoneCfs.appendChild(el('div', 'opacity:.7;margin:6px 0', `Boîtier ${n + 1} · ${u.temperature} °C · humidité ${u.dry_and_humidity} %`));
      const grille = el('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px');
      ['A', 'B', 'C', 'D'].forEach((lettre, i) => {
        const couleur = String(u.color_value[i]);
        const plein = couleur !== '-1' && couleur !== 'None';
        const reste = Number(u.remain_len[i]);
        const actif = box.filament === 1 && u.filament === lettre;
        const c = el('div', `border:2px solid ${actif ? '#2196f3' : 'rgba(128,128,128,.35)'};border-radius:6px;padding:8px;text-align:center`);
        const pastille = el('div', 'width:34px;height:34px;border-radius:50%;margin:0 auto 6px;border:2px solid #888');
        if (plein && /^[0-9a-f]{6,7}$/i.test(couleur)) pastille.style.background = '#' + couleur.slice(-6);
        c.append(
          pastille,
          el('div', 'font-weight:bold', `${n + 1}${lettre}`),
          el('div', '', plein ? matieres[`T${n + 1}${lettre}`] || 'Filament' : 'Vide'),
          el('div', 'opacity:.7', plein && reste >= 0 ? `${reste} %` : '–'),
        );
        grille.appendChild(c);
      });
      zoneCfs.appendChild(grille);
    });
    zoneCfs.style.display = boitiers ? '' : 'none';
  }

  async function tour() {
    const tableauDeBord = location.hash === '' || location.hash === '#/' ;
    const repere = document.querySelector('main .v-card');
    // hors du tableau de bord : on retire le panneau, ce qui libère aussi la caméra
    if (!tableauDeBord || (location.pathname !== '/' && location.pathname !== '/index.html') || !repere) {
      if (panneau) { panneau.remove(); panneau = null; }
      return;
    }
    if (!panneau) creer();
    if (!panneau.isConnected) repere.after(panneau);
    if (occupe) return;
    occupe = true;
    try {
      const r = await (await fetch('/printer/objects/query?box')).json();
      if (r.result.status.box) dessinerCfs(r.result.status.box);
    } catch (e) {
      // imprimante sans CFS ou momentanément injoignable
    } finally {
      occupe = false;
    }
  }
  setInterval(tour, 3000);
  tour();
})();
