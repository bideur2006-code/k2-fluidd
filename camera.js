// Flux WebRTC de la K2. Cette page doit appartenir à l'extension : le navigateur y donne
// la vraie adresse du PC, dont l'imprimante a besoin pour envoyer l'image.
const hote = new URLSearchParams(location.search).get('hote') || '';
const video = document.querySelector('video');
const message = document.getElementById('message');
let pc, minuteur;

function relancer(texte) {
  message.textContent = texte;
  clearTimeout(minuteur);
  minuteur = setTimeout(connecter, 5000);
}

async function connecter() {
  try {
    if (pc) pc.close();
    pc = new RTCPeerConnection({ iceServers: [] });
    pc.addTransceiver('video', { direction: 'recvonly' });
    pc.ontrack = (e) => { video.srcObject = new MediaStream([e.track]); };
    pc.onconnectionstatechange = () => {
      if (/failed|disconnected/.test(pc.connectionState)) relancer('Reconnexion…');
    };
    await pc.setLocalDescription(await pc.createOffer());
    await new Promise((fini) => {
      if (pc.iceGatheringState === 'complete') return fini();
      pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && fini();
      setTimeout(fini, 2000);
    });
    const reponse = await fetch(`http://${hote}:8000/call/webrtc_local`, {
      method: 'POST',
      headers: { 'Content-Type': 'plain/text' },
      body: btoa(JSON.stringify({ type: 'offer', sdp: pc.localDescription.sdp })),
    });
    await pc.setRemoteDescription(JSON.parse(atob((await reponse.text()).trim())));
    clearTimeout(minuteur);
    minuteur = setTimeout(() => {
      if (!video.videoWidth) relancer('Pas d’image : fermez Creality Print. Nouvel essai…');
    }, 10000);
  } catch (e) {
    relancer('Caméra injoignable, nouvel essai…');
  }
}

video.onplaying = () => { message.textContent = ''; };
if (/^[a-z0-9.-]+$/i.test(hote)) connecter();
