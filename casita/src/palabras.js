// «Palabras que sienten» (Rincón de las palabras): conversation game by age.
//   edad → (3-4 años) elegir un monstruo → ficha de la emoción.
const IMG = (f) => `./assets/palabras/${f}`;

export const FEELINGS = [
  { id: 'alegria', name: 'Alegría', img: IMG('alegria.png'), scene: IMG('situacion-alegria.jpg'),
    q: '¿Qué es la alegría?',
    what: 'La alegría es lo que sentimos cuando algo nos gusta o nos hace felices. A veces tenemos ganas de sonreír, saltar o reír.',
    story: 'Lucas está jugando en el parque con su mejor amigo. Corren, saltan y se ríen juntos. Lucas se siente muy contento.',
    you: '¿Qué te hace sentir alegre?' },
  { id: 'tristeza', name: 'Tristeza', img: IMG('tristeza.png'), scene: IMG('situacion-tristeza.jpg'),
    q: '¿Qué es la tristeza?',
    what: 'La tristeza es lo que sentimos cuando algo nos duele por dentro o echamos de menos a alguien. A veces tenemos ganas de llorar.',
    story: 'A Sofía se le ha roto su juguete favorito. Le gustaba mucho jugar con él. Ahora Sofía se siente triste.',
    you: '¿Recuerdas algún momento en el que te hayas sentido triste?' },
  { id: 'enfado', name: 'Enfado', img: IMG('enfado.png'), scene: IMG('situacion-enfado.jpg'),
    q: '¿Qué es el enfado?',
    what: 'El enfado es lo que sentimos cuando pasa algo que no nos gusta o cuando alguien nos molesta. A veces tenemos ganas de gritar.',
    story: 'Mateo está construyendo una torre de bloques. Otro niño llega y tira su torre. Mateo se siente enfadado.',
    you: '¿Qué cosas hacen que te enfades?' },
  { id: 'miedo', name: 'Miedo', img: IMG('miedo.png'), scene: IMG('situacion-miedo.jpg'),
    q: '¿Qué es el miedo?',
    what: 'El miedo es lo que sentimos cuando algo nos asusta. A veces nuestro corazón late muy rápido y queremos estar cerca de alguien.',
    story: 'Emma está en su cama cuando escucha un trueno muy fuerte. Se asusta y llama a su papá. Emma siente miedo.',
    you: '¿Hay algo que te dé miedo?' },
  { id: 'sorpresa', name: 'Sorpresa', img: IMG('sorpresa.png'), scene: IMG('situacion-sorpresa.jpg'),
    q: '¿Qué es la sorpresa?',
    what: 'La sorpresa es lo que sentimos cuando pasa algo que no esperábamos. A veces abrimos mucho los ojos y decimos: «¡Oh!».',
    story: 'Hugo abre una caja y, de repente, sale una mariposa de papel. No sabía que estaba allí. ¡Qué sorpresa!',
    you: '¿Alguna vez algo te ha sorprendido?' },
  { id: 'asco', name: 'Asco', img: IMG('asco.png'), scene: IMG('situacion-asco.jpg'),
    q: '¿Qué es el asco?',
    what: 'El asco es lo que sentimos cuando algo nos parece muy desagradable. Puede ser un olor, un sabor o algo que tocamos. A veces arrugamos la nariz y decimos: «¡Puaj!».',
    story: 'Valeria abre una bolsa de basura y nota un olor muy feo. Se tapa la nariz y se aleja. Valeria siente asco.',
    you: '¿Hay algún olor que te dé asco?' },
];

// 4-6 años: «¡Ahora tú!» has several questions (an array).
export const FEELINGS_46 = [
  { id: 'ilusion', anim: 'jump', name: 'Ilusión', img: IMG('ilusion.png'), scene: IMG('situacion-ilusion.jpg'),
    q: '¿Qué es la ilusión?',
    what: 'Sentimos ilusión cuando tenemos muchas ganas de que llegue algo que nos gusta. Nos ponemos contentos al pensar en lo que va a pasar.',
    story: 'Mañana es el cumpleaños de Lucía. Va a jugar con sus amigos y a soplar las velas de su tarta. ¡Tiene muchas ganas de que llegue mañana! Lucía siente ilusión.',
    you: ['¿Qué tienes muchas ganas de hacer?', '¿Qué te hace ilusión?', '¿Cómo te sientes cuando piensas en ese momento?'] },
  { id: 'calma', anim: 'breathe', name: 'Calma', img: IMG('calma.png'), scene: IMG('situacion-calma.jpg'),
    q: '¿Qué es la calma?',
    what: 'Sentimos calma cuando estamos tranquilos. Nuestro cuerpo está relajado y podemos respirar despacito.',
    story: 'Después de jugar y correr mucho, Pablo se sienta en el sofá con su abuela. Escuchan un cuento mientras descansan. Pablo se siente tranquilo.',
    you: ['¿Dónde te sientes tranquilo?', '¿Qué te ayuda a sentir calma?', '¿Cómo está tu cuerpo cuando estás tranquilo?'] },
  { id: 'verguenza', anim: 'shy', name: 'Vergüenza', img: IMG('verguenza.png'), scene: IMG('situacion-verguenza.jpg'),
    q: '¿Qué es la vergüenza?',
    what: 'A veces sentimos vergüenza cuando otras personas nos miran y no sabemos qué decir o qué hacer. Podemos ponernos colorados o tener ganas de escondernos.',
    story: 'La profesora invita a Daniel a cantar una canción delante de sus compañeros. Todos le están mirando. Daniel baja la cabeza y habla muy bajito porque siente vergüenza.',
    you: ['¿Alguna vez te ha dado vergüenza hablar delante de otras personas?', '¿Qué haces cuando tienes vergüenza?', '¿Qué te ayudaría a sentirte más cómodo?'] },
  { id: 'orgullo', anim: 'proud', name: 'Orgullo', img: IMG('orgullo.png'), scene: IMG('situacion-orgullo.jpg'),
    q: '¿Qué es el orgullo?',
    what: 'Sentimos orgullo cuando conseguimos hacer algo que nos ha costado o cuando estamos contentos con algo que hemos hecho.',
    story: 'Martina está aprendiendo a montar en bicicleta. Al principio necesita ayuda, pero sigue practicando. Un día consigue pedalear ella sola. ¡Se siente muy orgullosa!',
    you: ['¿Qué has aprendido a hacer tú solo?', '¿Qué te ha costado mucho aprender?', '¿De qué te sientes orgulloso?'] },
  { id: 'frustracion', anim: 'stomp', name: 'Frustración', img: IMG('frustracion.png'), scene: IMG('situacion-frustracion.jpg'),
    q: '¿Qué es la frustración?',
    what: 'Sentimos frustración cuando queremos hacer algo, pero no nos sale como queremos. A veces nos entran ganas de llorar, enfadarnos o dejar de intentarlo.',
    story: 'Leo está haciendo un puzle, pero no consigue colocar una pieza. Lo intenta muchas veces y la pieza sigue sin encajar. Leo se siente frustrado.',
    you: ['¿Alguna vez has intentado hacer algo que no te salía?', '¿Cómo te has sentido?', '¿Qué podrías hacer si necesitas ayuda?'] },
  { id: 'preocupacion', anim: 'worry', name: 'Preocupación', img: IMG('preocupacion.png'), scene: IMG('situacion-preocupacion.jpg'),
    q: '¿Qué es la preocupación?',
    what: 'Sentimos preocupación cuando pensamos mucho en algo que puede pasar y no sabemos si todo saldrá bien.',
    story: 'Mañana Hugo va a empezar en un colegio nuevo. No conoce a los niños ni a su profesora. Piensa: «¿Y si no encuentro a nadie con quien jugar?». Hugo se siente preocupado.',
    you: ['¿Hay algo que te preocupa?', '¿En qué piensas cuando estás preocupado?', '¿Con quién puedes hablar de lo que te preocupa?'] },
];
const ANIM_OF = { alegria: 'jump', tristeza: 'droop', enfado: 'stomp', miedo: 'shiver', sorpresa: 'pop', asco: 'yuck' };
const GROUPS = { '3-4': { title: '3-4 años', list: FEELINGS }, '4-6': { title: '4-6 años', list: FEELINGS_46 } };

const CSS = `
.casita-pal{position:absolute;inset:0;z-index:7;background:#f4e7d1;opacity:0;pointer-events:none;transition:opacity .35s;display:flex;flex-direction:column}
.casita-pal.open{opacity:1;pointer-events:auto}
.pal-scr{display:none;flex:1;min-height:0;flex-direction:column}
.pal-scr.on{display:flex}
.casita-pal header{display:flex;align-items:center;gap:12px;padding:12px 16px;flex:none}
.casita-pal header h2{margin:0;flex:1;text-align:center;font-size:clamp(22px,3.2vw,32px);line-height:1.05;font-weight:800;padding-right:150px}
.casita-pal .casita-btn{padding:9px 18px 7px;font-size:16px;font-weight:700;min-height:44px;white-space:nowrap}
.pal-body{flex:1;min-height:0;overflow:auto;padding:4px 16px 24px}
.pal-lead{text-align:center;margin:6px auto 22px;max-width:640px}
.pal-lead b{display:block;font-size:clamp(24px,3.6vw,36px);line-height:1.15;font-weight:800}
.pal-lead span{font-size:17px}
.pal-ages{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:620px;margin:0 auto}
.pal-age{position:relative;border:3px solid #4e2a17;border-radius:28px;background:#fffdf8;padding:26px 16px 22px;font:inherit;color:#4e2a17;cursor:pointer;box-shadow:0 5px 0 #4e2a1733;transition:transform .15s}
.pal-age:hover{transform:translateY(-3px)}
.pal-age:focus-visible{outline:3px solid #e6b443;outline-offset:3px}
.pal-age b{display:block;font-size:clamp(34px,6vw,52px);font-weight:800;line-height:1}
.pal-age span{display:block;font-size:17px;font-weight:600;margin-top:6px}
.pal-age.a1{background:#fff3cf}.pal-age.a2{background:#e3efd2}
.pal-age.soon{opacity:.75}
.pal-age.soon i{position:absolute;top:-12px;left:50%;transform:translateX(-50%);background:#4e2a17;color:#fbf2df;font-style:normal;font-size:13px;font-weight:700;border-radius:999px;padding:3px 12px 2px;white-space:nowrap}
.pal-toast{text-align:center;min-height:26px;margin:14px 0 0;font-weight:600}
.pal-hero{margin:4px auto 0;width:min(760px,100%)}
.pal-hero img{display:block;width:100%;height:auto;max-height:calc(100dvh - 400px);min-height:220px;object-fit:cover;object-position:50% 70%;-webkit-mask-image:linear-gradient(to right,transparent,#000 9%,#000 91%,transparent),linear-gradient(to bottom,transparent,#000 12%,#000 86%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent,#000 9%,#000 91%,transparent),linear-gradient(to bottom,transparent,#000 12%,#000 86%,transparent);mask-composite:intersect}
.pal-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;width:min(760px,100%,calc((100dvh - 250px) * 1.45));margin:0 auto}
.pal-card{border:3px solid #4e2a1733;border-radius:22px;background:#fffdf8;padding:8px 8px 6px;cursor:pointer;font:inherit;color:#4e2a17;transition:transform .15s,border-color .15s}
.pal-card:hover,.pal-card:focus-visible{transform:translateY(-3px);border-color:#4e2a17;outline:none;box-shadow:0 0 0 4px #e6b443}
.pal-card img{display:block;width:100%;aspect-ratio:1;object-fit:contain;transform-origin:50% 92%;will-change:transform}
.pal-card.play img{animation-duration:1.6s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.pal-card.play[data-anim=jump] img{animation-name:pal-jump;animation-duration:.9s}
.pal-card.play[data-anim=droop] img{animation-name:pal-droop;animation-duration:2.4s}
.pal-card.play[data-anim=stomp] img{animation-name:pal-stomp;animation-duration:.5s}
.pal-card.play[data-anim=shiver] img{animation-name:pal-shiver;animation-duration:.18s;animation-timing-function:linear}
.pal-card.play[data-anim=pop] img{animation-name:pal-pop;animation-duration:1.2s}
.pal-card.play[data-anim=yuck] img{animation-name:pal-yuck;animation-duration:1.4s}
.pal-card.play[data-anim=breathe] img{animation-name:pal-breathe;animation-duration:3.2s}
.pal-card.play[data-anim=shy] img{animation-name:pal-shy;animation-duration:2s}
.pal-card.play[data-anim=proud] img{animation-name:pal-proud;animation-duration:1.4s}
.pal-card.play[data-anim=worry] img{animation-name:pal-worry;animation-duration:1.6s}
@keyframes pal-breathe{0%,100%{transform:scale(1) translateY(0)}45%,55%{transform:scale(1.06,1.08) translateY(-3%)}}
@keyframes pal-shy{0%,100%{transform:rotate(0) translateX(0) scale(1)}30%,60%{transform:rotate(-6deg) translateX(-4%) scale(.94)}45%{transform:rotate(-4deg) translateX(-3%) scale(.95)}}
@keyframes pal-proud{0%,100%{transform:scale(1) translateY(0)}30%{transform:scale(1.08,1.12) translateY(-5%)}55%{transform:scale(1.1,1.1) translateY(-5%) rotate(-2deg)}75%{transform:scale(1.08) translateY(-4%) rotate(2deg)}}
@keyframes pal-worry{0%,100%{transform:rotate(0) translateX(0)}20%{transform:rotate(-3deg) translateX(-2%)}40%{transform:rotate(2deg) translateX(1%)}60%{transform:rotate(-2deg) translateX(-1%)}80%{transform:rotate(3deg) translateX(2%)}}
@keyframes pal-jump{0%,100%{transform:translateY(0) scale(1,1)}15%{transform:translateY(0) scale(1.08,.9)}45%{transform:translateY(-16%) scale(.95,1.06) rotate(-4deg)}60%{transform:translateY(-16%) rotate(4deg)}85%{transform:translateY(0) scale(1.06,.93)}}
@keyframes pal-droop{0%,100%{transform:rotate(0) translateY(0) scaleY(1)}50%{transform:rotate(-5deg) translateY(4%) scaleY(.94)}}
@keyframes pal-stomp{0%,100%{transform:translateX(0) rotate(0) scale(1)}20%{transform:translateX(-4%) rotate(-3deg) scale(1.05)}40%{transform:translateX(4%) rotate(3deg) scale(1.05)}60%{transform:translateX(-3%) rotate(-2deg) scale(1.03)}80%{transform:translateX(3%) rotate(2deg)}}
@keyframes pal-shiver{0%,100%{transform:translate(0,0) scale(.97)}25%{transform:translate(-1.5%,.5%) scale(.97)}50%{transform:translate(1.5%,0) scale(.97)}75%{transform:translate(-1%,-.5%) scale(.97)}}
@keyframes pal-pop{0%,100%{transform:scale(1)}12%{transform:scale(.9,1.08) translateY(2%)}28%{transform:scale(1.14) translateY(-8%)}45%{transform:scale(1.08) translateY(-6%) rotate(-3deg)}62%{transform:scale(1.08) translateY(-6%) rotate(3deg)}80%{transform:scale(1)}}
@keyframes pal-yuck{0%,100%{transform:rotate(0) translateX(0)}20%{transform:rotate(-9deg) translateX(-5%) scale(.97)}35%{transform:rotate(-7deg) translateX(-4%) scale(.97)}50%{transform:rotate(-10deg) translateX(-6%) scale(.96)}70%{transform:rotate(-3deg) translateX(-1%)}}
.pal-sound{display:inline-flex;align-items:center;gap:8px;margin:10px auto 0;border:2px solid #4e2a1755;background:#fffdf8;border-radius:999px;padding:6px 14px 4px 8px;font:inherit;font-size:15px;font-weight:700;color:#4e2a17;cursor:pointer;min-height:44px}
.pal-sound svg{width:22px;height:22px;fill:#4e2a17}
.pal-sound[aria-pressed=false]{opacity:.7}
.pal-sound:focus-visible{outline:3px solid #e6b443;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.pal-card.play img{animation:none!important}}
.pal-card span{display:block;font-size:19px;font-weight:700;padding:2px 0}
.pal-sheet{max-width:860px;margin:0 auto;display:grid;gap:18px}
.pal-sec{background:#fffdf8;border-radius:24px;padding:18px 22px 20px;box-shadow:0 6px 18px #4e2a1720}
.pal-sec h3{margin:0 0 10px;font-size:clamp(24px,3.4vw,32px);line-height:1.1;font-weight:800}
.pal-sec p{margin:0;font-size:clamp(18px,2.2vw,21px);line-height:1.5}
.pal-what{display:grid;grid-template-columns:200px minmax(0,1fr);gap:20px;align-items:center}
.pal-what img{width:100%;aspect-ratio:1;object-fit:contain}
.pal-story img{display:block;width:100%;max-width:min(100%,calc(48vh * 1.777));margin:0 auto 14px;aspect-ratio:1672/941;object-fit:cover;border-radius:16px}
.pal-you{background:#fff3cf;border:3px dashed #e6b443;text-align:center}
.pal-you p{font-size:clamp(22px,3vw,28px);font-weight:700}
.pal-you ul{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.pal-you li{font-size:clamp(20px,2.6vw,25px);font-weight:700;line-height:1.3}
.pal-you li{position:relative;padding-left:30px;text-align:left}
.pal-you li::before{content:'';position:absolute;left:4px;top:.42em;width:16px;height:12px;border-radius:50%;background:#e6b443;border:2px solid #4e2a17}
.pal-you ul{max-width:640px;margin:0 auto}
.pal-say{display:inline-flex;align-items:center;gap:10px;margin-top:14px;border:3px solid #4e2a17;border-radius:999px;background:#e6b443;color:#4e2a17;font:inherit;font-size:18px;font-weight:800;padding:8px 20px 6px 10px;min-height:52px;cursor:pointer;box-shadow:0 4px 0 #4e2a1733}
.pal-say[hidden]{display:none}
.pal-say:focus-visible{outline:3px solid #4e2a17;outline-offset:3px}
.pal-say .ic{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#fffdf8;border:2px solid #4e2a17}
.pal-say svg{width:20px;height:20px;fill:#4e2a17}
.pal-say.on{background:#fffdf8}
.pal-say.on .ic{animation:pal-pulse 1s ease-in-out infinite}
@keyframes pal-pulse{50%{transform:scale(1.12)}}
.pal-nav{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;padding-top:4px}
@media (max-width:640px){.casita-pal header h2{padding-right:0;text-align:right}.pal-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.pal-what{grid-template-columns:1fr}.pal-what img{width:min(220px,60%);margin:0 auto}.pal-ages{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.casita-pal,.casita-pal *{transition:none!important}}
`;

// ---------- reading aloud ----------
// Claude's voice where this view offers it (tts capability), otherwise the
// browser's own Spanish voice, slowed and brightened for young children.
const ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const ICON_STOP = '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
export function makeVoice() {
  let tts = null, ttsState = 'idle', blocked = false, onChange = () => {}, synthOn = false, sayGen = 0;
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  const pickEs = () => {
    const vs = synth ? synth.getVoices().filter((v) => /^es(-|_|$)/i.test(v.lang)) : [];
    const pref = ['Mónica', 'Monica', 'Paulina', 'Google español', 'Helena', 'Laura', 'Elvira', 'Lucía', 'Lucia'];
    return vs.find((v) => pref.some((p) => v.name.includes(p)) && /es-ES/i.test(v.lang))
      || vs.find((v) => /es-ES/i.test(v.lang)) || vs[0] || null;
  };
  // claude.use('tts') can resolve some seconds after the page opens: until then say() waits
  // for it, so the first words are not read by the browser's voice instead of Claude's.
  let ttsReady = null;
  try {
    ttsReady = window.claude?.use?.('tts').then((t) => {
      tts = t;
      t?.onState(({ state, reason }) => {
        ttsState = state;
        if (reason === 'not_granted' || reason === 'unavailable') blocked = true;
        onChange();
      });
      onChange();
    }).catch(() => {}) || null;
  } catch { /* fuera de claude.ai */ }
  return {
    get available() { return !blocked && !!(tts || synth); },
    get speaking() { return tts ? ttsState !== 'idle' : synthOn; },
    onChange(fn) { onChange = fn; },
    // Resolves true when the text was spoken to the end, false if it was cut off.
    async say(text) {
      const gen = ++sayGen;
      if (!tts && ttsReady) {
        await Promise.race([ttsReady, new Promise((r) => setTimeout(r, 8000))]);
        if (gen !== sayGen) return false;
      }
      if (tts) {
        ttsState = 'starting';
        try { await tts.speak(text, { language: 'es-ES', voice: 'airy', rate: 0.85 }); return gen === sayGen; }
        catch (e) { if (e?.code === 'not_granted' || e?.code === 'unavailable') { blocked = true; } onChange(); return false; }
      }
      if (!synth) return false;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'es-ES'; const v = pickEs(); if (v) u.voice = v;
      u.rate = 0.82; u.pitch = 1.25; u.volume = 1;
      return new Promise((res) => {
        u.onend = () => { synthOn = false; onChange(); res(gen === sayGen); };
        u.onerror = () => { synthOn = false; onChange(); res(false); };
        synthOn = true; synth.speak(u); onChange();
      });
    },
    stop() { sayGen++; if (tts) tts.stop().catch(() => {}); if (synth) { synthOn = false; synth.cancel(); } onChange(); },
  };
}

// ---------- little tunes (Web Audio, no files) ----------
const TUNES = {
  // [waveform, tempo s/note, [[midi, beats], ...], extra]
  alegria:  ['triangle', 0.13, [[72, 1], [76, 1], [79, 1], [84, 2], [79, 1], [84, 3]]],
  tristeza: ['sine', 0.34, [[69, 2], [67, 1], [65, 1], [64, 3], [62, 1], [60, 4]]],
  enfado:   ['square', 0.11, [[43, 1], [0, 1], [43, 1], [0, 1], [46, 1], [0, 1], [43, 3]], { vol: 0.07 }],
  miedo:    ['sine', 0.09, [[71, 1], [72, 1], [71, 1], [72, 1], [70, 1], [71, 1], [70, 1], [71, 1], [66, 4]], { trem: true }],
  sorpresa: ['triangle', 0.08, [[60, 1], [64, 1], [67, 1], [72, 1], [76, 1], [0, 1], [96, 4]], { bell: true }],
  asco:     ['sawtooth', 0.2, [[62, 1], [61, 1], [60, 1], [55, 4]], { vol: 0.05, bend: true }],
  ilusion:  ['triangle', 0.11, [[67, 1], [72, 1], [76, 1], [79, 1], [76, 1], [79, 1], [84, 4]]],
  calma:    ['sine', 0.4, [[64, 2], [67, 2], [72, 4], [67, 4]]],
  verguenza: ['sine', 0.18, [[76, 1], [74, 1], [72, 2], [0, 1], [71, 1], [72, 3]], { vol: 0.08 }],
  orgullo:  ['triangle', 0.12, [[60, 1], [60, 1], [67, 2], [64, 1], [67, 1], [72, 4]]],
  frustracion: ['square', 0.14, [[55, 1], [54, 1], [55, 1], [54, 1], [50, 4]], { vol: 0.06, bend: true }],
  preocupacion: ['sine', 0.16, [[69, 1], [68, 1], [69, 1], [68, 1], [65, 2], [64, 4]], { trem: true }],
};
function makeMusic() {
  let ctx = null, master = null, live = [];
  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  return {
    unlock() { ensure(); },
    stop() { for (const o of live) { try { o.stop(); } catch { /* ya parado */ } } live = []; },
    play(id) {
      const c = ensure(); if (!c) return 0;
      this.stop();
      const [type, step, notes, opt = {}] = TUNES[id];
      let t = c.currentTime + 0.03;
      for (const [m, beats] of notes) {
        const dur = step * beats;
        if (m) {
          const o = c.createOscillator(), g = c.createGain();
          o.type = opt.bell && m > 90 ? 'sine' : type;
          o.frequency.setValueAtTime(hz(m), t);
          if (opt.bend) o.frequency.linearRampToValueAtTime(hz(m) * 0.94, t + dur);
          const v = opt.vol ?? 0.12;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(v, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur * (opt.bell && m > 90 ? 1.6 : 0.95));
          if (opt.trem) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 9; lg.gain.value = v * 0.6; l.connect(lg).connect(g.gain); l.start(t); l.stop(t + dur); live.push(l); }
          o.connect(g).connect(master); o.start(t); o.stop(t + dur * 1.7); live.push(o);
        }
        t += dur;
      }
      return (t - c.currentTime) * 1000;
    },
  };
}

export function mountPalabras(root, { onClose, onFeeling } = {}) {
  if (!document.getElementById('casita-pal-css')) {
    const s = document.createElement('style'); s.id = 'casita-pal-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const el = document.createElement('section');
  el.className = 'casita-pal'; el.setAttribute('aria-hidden', 'true'); el.setAttribute('aria-label', 'Palabras que sienten');
  el.innerHTML = `
  <div class="pal-scr" data-s="edad">
    <header><button class="casita-btn" type="button" data-home>← Volver a la casita</button><h2>Palabras que sienten</h2></header>
    <div class="pal-body">
      <p class="pal-lead"><b>Elige el juego según tu edad</b><span>Vamos a hablar de lo que sentimos. Pide a un adulto que juegue contigo.</span></p>
      <div class="pal-ages">
        <button class="pal-age a1" type="button" data-age="3-4"><b>3-4 años</b><span>Conocer las emociones</span></button>
        <button class="pal-age a2" type="button" data-age="4-6"><b>4-6 años</b><span>Hablar de las emociones</span></button>
      </div>
      <p class="pal-toast" role="status" aria-live="polite"></p>
      <figure class="pal-hero"><img src="./assets/palabras/picnic.jpg" alt="Una familia charla tranquila durante un pícnic en el parque mientras otros niños juegan."></figure>
    </div>
  </div>
  <div class="pal-scr" data-s="monstruos">
    <header><button class="casita-btn" type="button" data-to="edad">← Volver</button><h2 data-gtitle>3-4 años</h2></header>
    <div class="pal-body">
      <p class="pal-lead"><b>Elige un monstruo de las emociones que quieras conocer</b><button class="pal-sound" type="button" data-sound aria-pressed="true"></button></p>
      <div class="pal-grid" role="group" aria-label="Monstruos de las emociones"></div>
    </div>
  </div>
  <div class="pal-scr" data-s="ficha">
    <header><button class="casita-btn" type="button" data-to="monstruos">← Volver a los monstruos</button><h2 data-fname></h2></header>
    <div class="pal-body"><article class="pal-sheet">
      <section class="pal-sec pal-what"><img data-fimg alt=""><div><h3 data-fq></h3><p data-fwhat></p><button class="pal-say" type="button" data-say="what" hidden></button></div></section>
      <section class="pal-sec pal-story"><h3>Una pequeña historia</h3><img data-fscene alt=""><p data-fstory></p><button class="pal-say" type="button" data-say="story" hidden></button></section>
      <section class="pal-sec pal-you"><h3>¡Ahora tú!</h3><div data-fyou></div><button class="pal-say" type="button" data-say="you" hidden></button></section>
      <div class="pal-nav"><button class="casita-btn" type="button" data-to="monstruos">Conocer otro monstruo</button><button class="casita-btn" type="button" data-home style="background:#e6b443">Volver a la casita</button></div>
    </article></div>
  </div>`;
  root.appendChild(el);
  const $ = (q) => el.querySelector(q), $$ = (q) => [...el.querySelectorAll(q)];

  const grid = $('.pal-grid');
  let group = null;
  function buildGrid(key) {
    if (group === key) return;
    group = key; grid.innerHTML = '';
    $('[data-gtitle]').textContent = GROUPS[key].title;
  for (const f of GROUPS[key].list) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pal-card';
    b.innerHTML = `<img src="${f.img}" alt="" loading="lazy"><span></span>`;
    b.querySelector('span').textContent = f.name;
    b.setAttribute('aria-label', `Conocer: ${f.name}`);
    b.dataset.id = f.id; b.dataset.anim = f.anim || ANIM_OF[f.id];
    b.addEventListener('click', () => { stopCard(); showFeeling(f); });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') startCard(b, f); });
    b.addEventListener('pointerleave', () => { if (playing === b) stopCard(); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) startCard(b, f); });
    b.addEventListener('blur', () => { if (playing === b) stopCard(); });
    grid.appendChild(b);
  }
  }
  // Hover: the monster moves, a short tune plays, then its name is said.
  const music = makeMusic();
  let playing = null, wordT = null, soundOn = true;
  try { soundOn = localStorage.getItem('casita-pal-sound') !== 'off'; } catch { /* sin almacenamiento */ }
  const soundBtn = $('[data-sound]');
  const paintSound = () => {
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.innerHTML = soundOn
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9zm16.6 3 2.1-2.1-1.4-1.4-2.1 2.1-2.1-2.1-1.4 1.4 2.1 2.1-2.1 2.1 1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4z"/></svg>';
    soundBtn.append(soundOn ? 'Sonido activado' : 'Sonido apagado');
  };
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn; paintSound(); music.unlock();
    try { localStorage.setItem('casita-pal-sound', soundOn ? 'on' : 'off'); } catch { /* */ }
    if (!soundOn) { music.stop(); voice.stop(); }
  });
  paintSound();
  el.addEventListener('pointerdown', () => music.unlock(), { once: true });
  function startCard(b, f) {
    if (playing === b) return;
    stopCard();
    playing = b; b.classList.add('play');
    if (!soundOn) return;
    const ms = music.play(f.id);
    wordT = setTimeout(() => { if (playing === b && soundOn) voice.say(`¡${f.name}!`); }, Math.min(ms, 1500) + 80);
  }
  function stopCard() {
    clearTimeout(wordT);
    if (playing) { playing.classList.remove('play'); playing = null; }
    music.stop();
    if (!speakingKey) voice.stop();
  }
  const voice = makeVoice();
  let speakingKey = null, cur = null;
  const sayBtns = $$('[data-say]');
  function paintSay() {
    if (speakingKey && !voice.speaking) speakingKey = null;
    for (const b of sayBtns) {
      b.hidden = !voice.available;
      const on = speakingKey === b.dataset.say;
      b.classList.toggle('on', on);
      const label = on ? 'Parar' : ({ what: 'Escuchar', story: 'Escuchar la historia', you: Array.isArray(cur?.you) ? 'Escuchar las preguntas' : 'Escuchar la pregunta' })[b.dataset.say];
      b.innerHTML = `<span class="ic" aria-hidden="true">${on ? ICON_STOP : ICON_PLAY}</span>`;
      b.append(label);
      b.setAttribute('aria-pressed', String(on));
    }
  }
  voice.onChange(() => setTimeout(paintSay, 30));
  for (const b of sayBtns) b.addEventListener('click', () => {
    if (speakingKey === b.dataset.say) { speakingKey = null; voice.stop(); paintSay(); return; }
    speakingKey = b.dataset.say;
    voice.say(({ what: `${cur.q} ${cur.what}`, story: `Una pequeña historia. ${cur.story}`, you: `¡Ahora tú! ${[].concat(cur.you).join(' ')}` })[b.dataset.say]);
    paintSay();
  });
  setInterval(() => { if (speakingKey && !voice.speaking) paintSay(); }, 400);

  function showFeeling(f) {
    cur = f; speakingKey = null; voice.stop(); paintSay();
    $('[data-fname]').textContent = f.name;
    $('[data-fimg]').src = f.img; $('[data-fimg]').alt = `Monstruo de la emoción: ${f.name}`;
    $('[data-fq]').textContent = f.q;
    $('[data-fwhat]').textContent = f.what;
    $('[data-fscene]').src = f.scene; $('[data-fscene]').alt = `Ilustración de la historia: ${f.story}`;
    $('[data-fstory]').textContent = f.story;
    const youEl = $('[data-fyou]'); youEl.innerHTML = '';
    if (Array.isArray(f.you)) {
      const ul = document.createElement('ul');
      for (const q of f.you) { const li = document.createElement('li'); li.textContent = q; ul.appendChild(li); }
      youEl.appendChild(ul);
    } else { const p = document.createElement('p'); p.textContent = f.you; youEl.appendChild(p); }
    go('ficha');
    $('.pal-scr[data-s="ficha"] .pal-body').scrollTop = 0;
    root.dispatchEvent(new CustomEvent('casita:palabras', { detail: { id: f.id } }));
    onFeeling?.(f);
  }

  let toastT = null;
  void toastT;
  for (const k of Object.keys(GROUPS)) $(`[data-age="${k}"]`).addEventListener('click', () => { buildGrid(k); go('monstruos'); });

  let screen = 'edad';
  function go(name) {
    stopCard();
    if (name !== 'ficha') { speakingKey = null; voice.stop(); }
    screen = name;
    for (const s of $$('.pal-scr')) s.classList.toggle('on', s.dataset.s === name);
    el.querySelector(`.pal-scr[data-s="${name}"] header button`)?.focus({ preventScroll: true });
  }
  $$('[data-to]').forEach((b) => b.addEventListener('click', () => go(b.dataset.to)));
  $$('[data-home]').forEach((b) => b.addEventListener('click', () => api.close()));
  const onKey = (e) => {
    if (e.key !== 'Escape' || !api.isOpen) return;
    if (screen === 'ficha') go('monstruos'); else if (screen === 'monstruos') go('edad'); else api.close();
  };
  document.addEventListener('keydown', onKey);

  const api = {
    get isOpen() { return el.classList.contains('open'); },
    open() { el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); go('edad'); },
    close() { voice.stop(); el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); onClose?.(); },
    dispose() { document.removeEventListener('keydown', onKey); el.remove(); },
  };
  return api;
}
