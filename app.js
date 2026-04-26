/* ══════════════════════════════════════════════════════
   HUNTER'S ARCHIVE — app.js
   All logic: cursor, particles, intro, characters,
   modal, filters, search, quiz, tree, localStorage
══════════════════════════════════════════════════════ */

/* ════════════════════════════
   CURSOR
════════════════════════════ */
const CUR = document.getElementById('cur');
const CUR2 = document.getElementById('cur2');
let mx = 0, my = 0, cx = 0, cy = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  CUR2.style.left = mx + 'px';
  CUR2.style.top  = my + 'px';
});
(function loop() {
  cx += (mx - cx) * .12;
  cy += (my - cy) * .12;
  CUR.style.left = cx + 'px';
  CUR.style.top  = cy + 'px';
  requestAnimationFrame(loop);
})();
document.addEventListener('mousedown', () => document.body.classList.add('clicking'));
document.addEventListener('mouseup',   () => document.body.classList.remove('clicking'));

/* ════════════════════════════
   PARTICLES
════════════════════════════ */
(function () {
  const cv = document.getElementById('ptcl');
  const ctx = cv.getContext('2d');
  let W, H, pts = [], raf;

  function rsz() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  window.addEventListener('resize', rsz);
  rsz();

  class P {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = H + 8;
      this.vx = (Math.random() - .5) * .36;
      this.vy = -(Math.random() * .6 + .16);
      this.life = 1;
      this.dec = Math.random() * .005 + .002;
      this.r = Math.random() * 1.6 + .35;
      const t = Math.random();
      if (t < .6) this.c = `rgba(${150 + ~~(Math.random() * 90)},${50 + ~~(Math.random() * 55)},5,`;
      else if (t < .85) this.c = `rgba(${180 + ~~(Math.random() * 70)},${130 + ~~(Math.random() * 60)},25,`;
      else this.c = `rgba(40,40,${170 + ~~(Math.random() * 66)},`;
    }
    upd() {
      this.x += this.vx + Math.sin(Date.now() * .001 + this.x) * .07;
      this.y += this.vy;
      this.life -= this.dec;
      if (this.life <= 0 || this.y < -8) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.c + (this.life * .52) + ')';
      ctx.fill();
    }
  }

  for (let i = 0; i < 105; i++) {
    const p = new P();
    p.y = Math.random() * H;
    p.life = Math.random();
    pts.push(p);
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => { p.upd(); p.draw(); });
    raf = requestAnimationFrame(tick);
  }
  tick();

  // Pause when tab hidden — performance improvement
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); }
    else { tick(); }
  });
})();

/* ════════════════════════════
   THEME
════════════════════════════ */
function toggleTheme() {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  document.getElementById('theme-btn').textContent = t === 'dark' ? '🌙' : '☀️';
  localStorage.setItem('spn_theme', t);
  renderTree();
}

// Restore saved theme
const savedTheme = localStorage.getItem('spn_theme');
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
  document.getElementById('theme-btn').textContent = savedTheme === 'dark' ? '🌙' : '☀️';
}

/* ════════════════════════════
   BACK TO TOP
════════════════════════════ */
const backTop = document.getElementById('back-top');
window.addEventListener('scroll', () => {
  backTop.classList.toggle('show', window.scrollY > 400);
});
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ════════════════════════════
   INTRO
════════════════════════════ */
function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
function fadeIn(el, dur = 700) {
  return new Promise(r => {
    el.style.transition = `opacity ${dur}ms ease`;
    el.style.opacity = 1;
    setTimeout(r, dur + 50);
  });
}
function fadeOut(el, dur = 500) {
  return new Promise(r => {
    el.style.transition = `opacity ${dur}ms ease`;
    el.style.opacity = 0;
    setTimeout(r, dur + 50);
  });
}

let introDone = false;

async function runIntro() {
  await delay(300);
  await fadeIn(document.getElementById('i-road'), 900);
  await delay(1800);
  await fadeOut(document.getElementById('i-road'), 600);
  if (introDone) return;

  const prevEl = document.getElementById('i-prev');
  const pt = document.getElementById('i-prev-text');
  await fadeIn(prevEl, 600);
  const msg = 'Dois irmãos. Uma família destruída por um demônio. Quinze anos de batalhas que salvaram o mundo mais vezes do que ninguém jamais saberá.';
  pt.innerHTML = '<span class="i-cursor"></span>';
  for (let i = 0; i < msg.length; i++) {
    if (introDone) break;
    pt.textContent = msg.substring(0, i + 1);
    await delay(26);
  }
  await delay(1000);
  await fadeOut(prevEl, 500);
  if (introDone) return;

  const tEl = document.getElementById('i-title');
  await fadeIn(tEl, 300);
  await delay(100);
  document.getElementById('it-eye').style.opacity = 1;
  await delay(350);
  const main = document.getElementById('it-main');
  main.style.opacity = 1; main.style.transform = 'scale(1)';
  await delay(250);
  document.getElementById('it-sub').style.opacity = 1;
  await delay(600);
  document.getElementById('it-quote').style.opacity = 1;
  await delay(1800);
  await fadeOut(tEl, 600);
  if (introDone) return;

  const termEl = document.getElementById('i-term');
  await fadeIn(termEl, 500);
  const linesEl = document.getElementById('term-lines');

  const lines = [
    { t: 'cmd', txt: 'inicializar-hunters-archive --versao=4.0' },
    { t: 'out', txt: '✓ Men of Letters Bunker — Lebanon, KS', cl: 't-ok' },
    { t: 'cmd', txt: 'verificar-ameacas --protocolo=Winchester' },
    { t: 'out', txt: '✓ Nenhuma possessão demoníaca detectada', cl: 't-ok' },
    { t: 'out', txt: '✓ Nenhum anjo rastreando esta conexão', cl: 't-ok' },
    { t: 'cmd', txt: 'carregar-arquivo --acesso=total' },
    { t: 'out', txt: '✓ 20 personagens carregados', cl: 't-ok' },
    { t: 'out', txt: '✓ Fotos persistentes via localStorage', cl: 't-ok' },
    { t: 'out', txt: '✓ 12 livros da saga indexados', cl: 't-ok' },
    { t: 'out', txt: '✓ Anime Madhouse: 22 episódios', cl: 't-ok' },
    { t: 'out', txt: '✓ Árvore genealógica renderizada', cl: 't-ok' },
    { t: 'cmd', txt: 'abrir-bunker --usuario=cacador' },
    { t: 'out', txt: '⚡ Bem-vindo, caçador. O arquivo está pronto.', cl: 't-ok' },
  ];

  for (const l of lines) {
    if (introDone) break;
    const div = document.createElement('div');
    div.className = 'term-line';
    if (l.t === 'cmd') {
      div.innerHTML = `<span class="t-prompt">bunker@lebanon:~$</span><span id="ts${Date.now()}"></span><span class="i-cursor"></span>`;
      linesEl.appendChild(div);
      const sp = div.querySelector('span:nth-child(2)');
      const cu = div.querySelector('.i-cursor');
      for (let i = 0; i < l.txt.length; i++) {
        if (introDone) break;
        sp.textContent = l.txt.substring(0, i + 1);
        await delay(20);
      }
      cu.remove();
    } else {
      div.innerHTML = `<span class="t-prompt">→</span><span class="${l.cl || ''}">${l.txt}</span>`;
      linesEl.appendChild(div);
    }
    div.scrollIntoView({ block: 'nearest' });
    await delay(l.t === 'cmd' ? 80 : 140);
  }

  if (!introDone) {
    await delay(400);
    document.getElementById('t-enter-btn').style.display = 'block';
  }
}

function closeIntro() {
  if (introDone) return;
  introDone = true;
  const intro = document.getElementById('intro');
  intro.style.transition = 'opacity .7s';
  intro.style.opacity = 0;
  setTimeout(() => {
    intro.style.display = 'none';
    document.getElementById('site').style.display = 'block';
    renderAll();
  }, 750);
}

/* ════════════════════════════
   CHARACTER DATA
════════════════════════════ */
const CHARS = [
  {
    id: 'dean', f: ['hunter'], emo: '🔫', bg: '#0d1008', ep: 'S01E01', st: 'dead',
    fac: 'Caçador / Cavaleiro do Inferno', name: 'Dean Winchester',
    actor: 'Jensen Ackles', alias: '"Baby" / O Escolhido',
    blurb: 'Caçador implacável, portador da Marca de Caim e vaso de Michael.',
    bio: '<p>Dean Winchester nasceu em 24 de janeiro de 1979 em Lawrence, Kansas. Aos quatro anos viu sua mãe Mary ser assassinada pelo demônio Azazel — e esse momento definiu toda a sua vida. Criado por John Winchester para ser um soldado, tornou-se o mais dedicado e mortífero dos caçadores.</p><p>Ao longo da série, Dean carregou a Marca de Caim, serviu como vaso do arcanjo Michael e sofreu mortes múltiplas — sempre retornando.</p>',
    quote: '"Não posso fazer isso sem meu irmão."', qsrc: 'S05E22',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/JensenAcklesMay09.jpg/440px-JensenAcklesMay09.jpg',
    stats: [{ l: 'Nascimento', v: '24 Jan 1979' }, { l: 'Status', v: 'Morto / Paraíso' }, { l: 'Vaso de', v: 'Michael (Arcanjo)' }, { l: 'Arma', v: 'Colt 1911' }, { l: 'Temporadas', v: '1–15' }, { l: 'Marca', v: 'Marca de Caim' }]
  },
  {
    id: 'sam', f: ['hunter'], emo: '📚', bg: '#080f0c', ep: 'S01E01', st: 'dead',
    fac: 'Caçador / O Garoto Especial', name: 'Sam Winchester',
    actor: 'Jared Padalecki', alias: '"Sammy" / O Predestinado',
    blurb: 'Dotado de poderes psíquicos pelo sangue demoníaco. Vaso predestinado de Lúcifer.',
    bio: '<p>Sam Winchester nasceu em 2 de maio de 1983. Cresceu ansiando por uma vida normal — foi para Stanford em busca dessa normalidade. Mas o destino o puxou de volta.</p><p>O sangue do demônio Azazel despertou poderes psíquicos: visões, telecinese e exorcismo mental. Foi o vaso predestinado de Lúcifer e cometeu seu maior ato de heroísmo jogando a si mesmo e a Lúcifer de volta à Gaiola.</p>',
    quote: '"Nós salvamos o mundo. Eu prefiro que ele exista."', qsrc: 'S05E22',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Jared_Padalecki_2019_by_Gage_Skidmore.jpg/440px-Jared_Padalecki_2019_by_Gage_Skidmore.jpg',
    stats: [{ l: 'Nascimento', v: '2 Mai 1983' }, { l: 'Status', v: 'Morto de velhice / Paraíso' }, { l: 'Vaso de', v: 'Lúcifer' }, { l: 'Poderes', v: 'Telecinese, Visões' }, { l: 'Formação', v: 'Direito, Stanford' }, { l: 'Temporadas', v: '1–15' }]
  },
  {
    id: 'cas', f: ['angel'], emo: '😇', bg: '#080c18', ep: 'S04E01', st: 'unknown',
    fac: 'Anjo / Serafim', name: 'Castiel',
    actor: 'Misha Collins', alias: '"Cas" / O Anjo do Senhor',
    blurb: 'Serafim que tirou Dean do Inferno e nunca mais foi o mesmo.',
    bio: '<p>Castiel pertence à divisão Serafim do exército celestial. Foi escolhido para uma missão improvável: descer ao Inferno e resgatar Dean Winchester por ordem de Deus.</p><p>Ao entrar em contato com Dean, Castiel desenvolveu empatia genuína, dúvida e amor. Seu sacrifício final — confessar seu amor por Dean para invocar A Entidade do Vazio — é um dos momentos mais devastadores da série.</p>',
    quote: '"Eu te tirei do Inferno e te recriei osso por osso."', qsrc: 'S04E01',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Misha_Collins_SDCC_2014.jpg/440px-Misha_Collins_SDCC_2014.jpg',
    stats: [{ l: 'Classe', v: 'Serafim' }, { l: 'Vaso', v: 'Jimmy Novak' }, { l: 'Habilidades', v: 'Cura, Teleporte, Viagem no tempo' }, { l: 'Status', v: 'No Vazio / Paraíso' }, { l: 'Temporadas', v: '4–15' }]
  },
  {
    id: 'crowley', f: ['demon'], emo: '👑', bg: '#140505', ep: 'S05E10', st: 'dead',
    fac: 'Rei do Inferno / Demônio Crossroads', name: 'Crowley',
    actor: 'Mark Sheppard', alias: '"O Rei dos Crossroads" / Fergus MacLeod',
    blurb: 'Escocês sarcástico que ascendeu ao topo do Inferno. Aliado dos Winchester quando convém.',
    bio: '<p>Fergus Roderick MacLeod nasceu na Escócia em 1661, vendeu sua alma por mais seis centímetros e acordou no Inferno como demônio de fumaça vermelha. Através de décadas de manipulação, ascendeu a Rei do Inferno.</p><p>Seu sacrifício final para aprisionar Lúcifer é digno de um rei.</p>',
    quote: '"Moose, Squirrel — deveria ter matado vocês quando tive a chance."', qsrc: 'múltiplos eps.',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Mark_Sheppard_at_the_2012_Phoenix_Comicon.jpg/440px-Mark_Sheppard_at_the_2012_Phoenix_Comicon.jpg',
    stats: [{ l: 'Nome Real', v: 'Fergus MacLeod' }, { l: 'Nascimento', v: '1661, Escócia' }, { l: 'Fumaça', v: 'Vermelha' }, { l: 'Cargo', v: 'Rei do Inferno' }, { l: 'Status', v: 'Morto — sacrificado' }, { l: 'Temporadas', v: '5–12' }]
  },
  {
    id: 'lucifer', f: ['archangel'], emo: '😈', bg: '#120510', ep: 'S04E22', st: 'dead',
    fac: 'Arcanjo / O Portador da Luz', name: 'Lúcifer',
    actor: 'Mark Pellegrino', alias: '"O Diabo" / Nick',
    blurb: 'O primeiro a cair. Expulso do Paraíso por recusar-se a amar a humanidade mais que a Deus.',
    bio: '<p>Lúcifer era o favorito de Deus até ser ordenado a se curvar diante da humanidade. Sua recusa resultou em aprisionamento na Gaiola por milênios.</p><p>Libertado, buscou seu vaso predestinado — Sam Winchester — para desencadear o Apocalipse.</p>',
    quote: '"Não sou um monstro. Só digo a verdade."', qsrc: 'S11E18',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Mark_Pellegrino_July_2014_%28cropped%29.jpg/440px-Mark_Pellegrino_July_2014_%28cropped%29.jpg',
    stats: [{ l: 'Tipo', v: 'Arcanjo — Portador da Luz' }, { l: 'Vasos', v: 'Sam Winchester, Nick, Castiel' }, { l: 'Status', v: 'Morto — por Dean' }, { l: 'Filho', v: 'Jack Kline (Nephilim)' }, { l: 'Temporadas', v: '4–5,7,11–13' }]
  },
  {
    id: 'michael', f: ['archangel'], emo: '⚔️', bg: '#100d18', ep: 'S05E13', st: 'dead',
    fac: 'Arcanjo / General do Paraíso', name: 'Michael',
    actor: 'Matthew Cohen / Jensen Ackles', alias: '"O Primeiro Filho"',
    blurb: 'O arcanjo mais velho e general celestial. Sua obediência cega é tanto virtude quanto tragédia.',
    bio: '<p>Michael é o primogênito dos arcanjos, general das forças celestiais. Sua lealdade ao Pai é absoluta — o que o torna perigoso de forma diferente de Lúcifer.</p>',
    quote: '"O que Deus escreve não pode ser desescrito."', qsrc: 'S05E21',
    stats: [{ l: 'Tipo', v: 'Arcanjo — Primogênito' }, { l: 'Vasos', v: 'Adam Milligan, Dean Winchester' }, { l: 'Status', v: 'Gaiola / Morto (alt.)' }, { l: 'Temporadas', v: '5,13–14' }]
  },
  {
    id: 'gabriel', f: ['archangel'], emo: '🃏', bg: '#18120a', ep: 'S02E15', st: 'dead',
    fac: 'Arcanjo / O Trapaceiro', name: 'Gabriel',
    actor: 'Richard Speight Jr.', alias: '"O Trapaceiro" / Loki',
    blurb: 'O arcanjo mais jovem que fingiu ser um deus nórdico por séculos para escapar da guerra.',
    bio: '<p>Gabriel é o arcanjo mais jovem. Incapaz de suportar a guerra civil no Paraíso, fugiu e assumiu a identidade de Loki.</p><p>Seu sacrifício final foi real — desta vez sem truque.</p>',
    quote: '"Eu me importo com vocês idiotas."', qsrc: 'S05E19',
    stats: [{ l: 'Tipo', v: 'Arcanjo — O Mensageiro' }, { l: 'Disfarce', v: 'Loki, Deus Nórdico' }, { l: 'Status', v: 'Morto — em batalha' }, { l: 'Temporadas', v: '2–5,13' }]
  },
  {
    id: 'bobby', f: ['hunter', 'human'], emo: '🧔', bg: '#100d06', ep: 'S01E22', st: 'dead',
    fac: 'Caçador / Pai Substituto', name: 'Bobby Singer',
    actor: 'Jim Beaver', alias: '"Idjit"',
    blurb: 'A enciclopédia viva dos caçadores. Pai substituto dos Winchester.',
    bio: '<p>Bobby Singer passou décadas como caçador após uma possessão demoníaca forçá-lo a matar sua própria esposa Karen. Seu ferro-velho Singer Salvage tornou-se o hub central da comunidade de caçadores.</p>',
    quote: '"Vocês dois são os filhos mais próximos que eu já tive."', qsrc: 'S07E10',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Jim_Beaver_SDCC_2012.jpg/440px-Jim_Beaver_SDCC_2012.jpg',
    stats: [{ l: 'Base', v: 'Sioux Falls, Dakota do Sul' }, { l: 'Idiomas', v: 'Latim, Grego, Sumério+' }, { l: 'Status', v: 'Morto / Paraíso' }, { l: 'Temporadas', v: '1–15' }]
  },
  {
    id: 'chuck', f: ['god'], emo: '✍️', bg: '#180f02', ep: 'S04E18', st: 'alive',
    fac: 'Deus / O Narrador / O Criador', name: 'Chuck Shurley',
    actor: 'Rob Benedict', alias: '"Carver Edlund" / Deus',
    blurb: 'Aparentemente um profeta alcoólatra. Na realidade, o Criador de toda existência.',
    bio: '<p>Chuck Shurley surgiu como um profeta disfuncional que publicava visões dos Winchesters como ficção. A revelação de que Chuck é na verdade Deus foi tratada como alívio cômico — até a 15ª temporada revelar a verdade perturbadora.</p>',
    quote: '"Eu sou Deus. Posso fazer o que quiser."', qsrc: 'S15E17',
    stats: [{ l: 'Pseudônimo', v: 'Carver Edlund' }, { l: 'Poderes', v: 'Onipotência, Criação' }, { l: 'Fraqueza', v: 'Amara — A Obscuridade' }, { l: 'Status', v: 'Mortal — poderes removidos' }, { l: 'Temporadas', v: '4–5,11,14–15' }]
  },
  {
    id: 'rowena', f: ['witch'], emo: '🔮', bg: '#050e10', ep: 'S10E03', st: 'dead',
    fac: 'Grande Bruxa / Rainha do Inferno', name: 'Rowena MacLeod',
    actor: 'Ruth Connell', alias: 'Mãe de Crowley',
    blurb: 'A bruxa mais poderosa do mundo. Mãe de Crowley. Rainha do Inferno após a morte do filho.',
    bio: '<p>Rowena MacLeod é a mãe biológica de Crowley e a bruxa mais poderosa que já existiu. Nascida séculos atrás na Escócia, sobreviveu à Caça às Bruxas por pura astúcia e magia.</p>',
    quote: '"Eu sou Rowena MacLeod. Sou a bruxa mais poderosa do mundo."', qsrc: 'S14E18',
    stats: [{ l: 'Origem', v: 'Escócia, século XVI' }, { l: 'Poderes', v: 'Magia suprema, Cura' }, { l: 'Cargo Final', v: 'Rainha do Inferno' }, { l: 'Status', v: 'Morta — sacrificada' }, { l: 'Temporadas', v: '10–15' }]
  },
  {
    id: 'jack', f: ['nephilim'], emo: '⚡', bg: '#0e0818', ep: 'S13E01', st: 'alive',
    fac: 'Nephilim / O Novo Deus', name: 'Jack Kline',
    actor: 'Alexander Calvert', alias: 'O Filho Predestinado',
    blurb: 'Filho de Lúcifer com uma humana. Nephilim de poder incalculável. O novo Deus.',
    bio: '<p>Jack Kline nasceu segundos após a morte de sua mãe Kelly — um Nephilim, filho do arcanjo Lúcifer e de uma humana. Criado pelos Winchesters e Castiel como filho e irmão mais novo.</p>',
    quote: '"Não sei o que eu sou. Mas sei o que quero ser."', qsrc: 'S13E02',
    stats: [{ l: 'Pai', v: 'Lúcifer (Arcanjo)' }, { l: 'Mãe', v: 'Kelly Kline (humana)' }, { l: 'Status', v: 'Vivo — O Novo Deus' }, { l: 'Temporadas', v: '13–15' }]
  },
  {
    id: 'death', f: ['reaper'], emo: '💀', bg: '#060606', ep: 'S05E21', st: 'dead',
    fac: 'A Morte / Cavaleiro do Apocalipse', name: 'A Morte',
    actor: 'Julian Richings', alias: '"O Ceifador Maior"',
    blurb: 'Tão antigo quanto Deus — talvez mais. Sua única certeza é que colherá até o próprio Deus.',
    bio: '<p>A Morte é mais do que um personagem — é uma força da natureza tornada entidade. Sua primeira aparição: surgindo em Chicago comendo uma fatia de pizza entre humanos.</p>',
    quote: '"Um dia, eu colecionarei a alma de Deus."', qsrc: 'S05E21',
    stats: [{ l: 'Tipo', v: 'Cavaleiro do Apocalipse' }, { l: 'Existência', v: 'Coeterno com Deus' }, { l: 'Arma', v: 'A Grande Foice' }, { l: 'Status', v: 'Morto — por Dean' }, { l: 'Temporadas', v: '5–6,9–10' }]
  },
  {
    id: 'billie', f: ['reaper'], emo: '🖤', bg: '#040408', ep: 'S11E01', st: 'dead',
    fac: 'Ceifadora / A Nova Morte', name: 'Billie',
    actor: 'Lisa Berry', alias: 'A Nova Morte',
    blurb: 'Ceifadora que odiava os Winchester por quebrarem as regras da morte — até se tornar a própria Morte.',
    bio: '<p>Billie surgiu guardando raiva específica dos Winchester. Quando Dean matou A Morte, Billie foi elevada ao cargo — e tornou-se aliada relutante dos Winchester.</p>',
    quote: '"Cada coisa que vive tem que morrer. Isso inclui vocês dois."', qsrc: 'S11E01',
    stats: [{ l: 'Cargo Anterior', v: 'Ceifadora' }, { l: 'Cargo Atual', v: 'A Nova Morte' }, { l: 'Status', v: 'Morta — por Castiel' }, { l: 'Temporadas', v: '11–15' }]
  },
  {
    id: 'mary', f: ['hunter'], emo: '🕯️', bg: '#0e0a04', ep: 'S01E01', st: 'dead',
    fac: 'Caçadora / Mãe', name: 'Mary Winchester',
    actor: 'Samantha Smith', alias: 'Mary Campbell',
    blurb: 'A mãe que morreu para salvar Dean e moldou o destino do mundo.',
    bio: '<p>Mary Campbell nasceu em uma família de caçadores e foi treinada desde criança. Ela fez um trato com Azazel para ressuscitar John. Na 12ª temporada foi ressuscitada e teve que aprender a conhecer seus filhos já adultos.</p>',
    quote: '"Cuide do seu irmão."', qsrc: 'S01E01',
    stats: [{ l: 'Família', v: 'Clã Campbell (caçadores)' }, { l: 'Trato', v: 'Com Azazel — ressuscitou John' }, { l: 'Status', v: 'Morta — por Jack (acidente)' }, { l: 'Temporadas', v: '1,4,12–14' }]
  },
  {
    id: 'john', f: ['hunter', 'human'], emo: '📓', bg: '#0c0a04', ep: 'S01E01', st: 'dead',
    fac: 'Caçador / Pai', name: 'John Winchester',
    actor: 'Jeffrey Dean Morgan', alias: '"Papai" / O Soldado',
    blurb: 'O pai que transformou luto em missão e seus filhos em soldados.',
    bio: '<p>John Winchester era um mecânico comum de Lawrence, Kansas, até 2 de novembro de 1983, quando sua esposa Mary foi assassinada por Azazel. Essa noite o destruiu e o reconstruiu como um soldado.</p>',
    quote: '"Nós temos trabalho a fazer."', qsrc: 'S01E22',
    stats: [{ l: 'Ocupação', v: 'Mecânico → Caçador' }, { l: 'Missão', v: 'Matar Azazel' }, { l: 'Diário', v: 'A Bíblia dos Caçadores' }, { l: 'Status', v: 'Morto — entregou a alma' }, { l: 'Temporadas', v: '1–2,5,8,12,15' }]
  },
  {
    id: 'benny', f: ['vampire'], emo: '🧛', bg: '#0e0404', ep: 'S08E01', st: 'dead',
    fac: 'Vampiro / Veterano do Purgatório', name: 'Benny Lafitte',
    actor: 'Ty Olsson', alias: '"Camarada"',
    blurb: 'Vampiro cajun honrado que se aliou a Dean no Purgatório.',
    bio: '<p>Benny Lafitte é um vampiro com raízes de piratas cajuns no Louisiana do século XVIII. Sua morte final — voltando voluntariamente ao Purgatório para salvar Sam — é o epítome do sacrifício silencioso.</p>',
    quote: '"Purgatório. Puro. Não apreciei na época."', qsrc: 'S08E01',
    stats: [{ l: 'Origem', v: 'Louisiana, EUA, séc. XVIII' }, { l: 'Vínculo', v: 'Dean Winchester' }, { l: 'Status', v: 'Morto — sacrifício' }, { l: 'Temporadas', v: '8' }]
  },
  {
    id: 'kevin', f: ['human'], emo: '📖', bg: '#0e100a', ep: 'S07E21', st: 'dead',
    fac: 'Profeta / Humano', name: 'Kevin Tran',
    actor: 'Osric Chau', alias: '"O Profeta"',
    blurb: 'Estudante universitário escolhido por Deus como profeta para traduzir as Tábuas de Deus.',
    bio: '<p>Kevin Tran era um estudante superdotado quando foi subitamente designado como profeta. Kevin passou anos fugindo de demônios e anjos, traduzindo as tábuas. Foi morto por Gadreel enquanto possuía Sam.</p>',
    quote: '"Eu sou o único que pode ler isso."', qsrc: 'S08E02',
    stats: [{ l: 'Dom', v: 'Profeta — lê as Tábuas de Deus' }, { l: 'Status', v: 'Morto — por Gadreel' }, { l: 'Temporadas', v: '7–9' }]
  },
  {
    id: 'charlie', f: ['human'], emo: '💻', bg: '#0a0e0e', ep: 'S07E20', st: 'dead',
    fac: 'Hacker / Caçadora', name: 'Charlie Bradbury',
    actor: 'Felicia Day', alias: '"A Rainha dos Nerds"',
    blurb: 'Hacker genial que se tornou caçadora e irmã dos Winchester.',
    bio: '<p>Charlie Bradbury era uma hacker corporativa que descobriu o mundo sobrenatural. Com o tempo, tornou-se uma caçadora e a irmã que os Winchester nunca tiveram. Sua morte desencadeou a raiva final da Marca de Caim em Dean.</p>',
    quote: '"Você não morre. Salve o Winchester, salve o mundo."', qsrc: 'S10E11',
    stats: [{ l: 'Profissão', v: 'Hacker / Caçadora' }, { l: 'Status', v: 'Morta — pelos Styne' }, { l: 'Temporadas', v: '7–10' }]
  },
  {
    id: 'amara', f: ['god'], emo: '🌑', bg: '#080408', ep: 'S11E01', st: 'alive',
    fac: 'A Obscuridade / Irmã de Deus', name: 'Amara',
    actor: 'Emily Swallow', alias: '"A Obscuridade"',
    blurb: 'Irmã de Deus aprisionada antes da criação. Mais antiga que o próprio universo.',
    bio: '<p>Antes da criação, havia apenas dois seres: Deus e Amara — luz e escuridão. Chuck aprisionou Amara usando os Arcanjos e a Marca de Caim. Quando a Marca foi removida de Dean, Amara foi libertada.</p>',
    quote: '"Chuck criou vocês. Mas eu criei Chuck."', qsrc: 'S11E22',
    stats: [{ l: 'Tipo', v: 'A Obscuridade — Primordial' }, { l: 'Existência', v: 'Anterior ao universo' }, { l: 'Status', v: 'Viva — Reconciliada' }, { l: 'Temporadas', v: '11,15' }]
  },
  {
    id: 'raphael', f: ['archangel'], emo: '⚖️', bg: '#0a0a16', ep: 'S04E22', st: 'dead',
    fac: 'Arcanjo / O Governador', name: 'Raphael',
    actor: 'Demore Barnes / Lanette Ware', alias: 'O Arcanjo Curador',
    blurb: 'Administrador do Paraíso na ausência de Chuck. Conservador, poderoso, morto por Castiel.',
    bio: '<p>Raphael é um dos quatro arcanjos originais. Enquanto Michael era o general e Lúcifer o rebelde, Raphael era o administrador: frio, eficiente e dedicado à ordem celestial.</p>',
    quote: '"O Apocalipse deve acontecer. É a vontade de Deus."', qsrc: 'S06E03',
    stats: [{ l: 'Tipo', v: 'Arcanjo — O Curador' }, { l: 'Cargo', v: 'Governador do Paraíso' }, { l: 'Status', v: 'Morto — por Castiel' }, { l: 'Temporadas', v: '4–6' }]
  },
];

/* ════════════════════════════
   LORE DATA
════════════════════════════ */
const LORE = [
  { ico: '📖', t: 'O Diário de John Winchester', d: 'A bíblia dos caçadores. Décadas de pesquisa sobre criaturas sobrenaturais, rituais, fraquezas e mapas de caça. Passou de pai para filho e nunca saiu das mãos dos Winchester.' },
  { ico: '🔫', t: 'O Colt', d: 'Forjado por Samuel Colt em 1835. Pode matar quase qualquer coisa. Apenas cinco seres no mundo são imunes: Deus, A Obscuridade, A Morte e os quatro Arcanjos.' },
  { ico: '⛧', t: 'A Armadilha de Demônios', d: 'Um símbolo sagrado desenhado em qualquer superfície. Prende qualquer demônio que entre em seu círculo. Inquebrável — a menos que você literalmente quebre o símbolo no chão.' },
  { ico: '🗝️', t: 'Os Quatro Anéis do Apocalipse', d: 'Os anéis dos Quatro Cavaleiros — Guerra, Fome, Pestilência e Morte — reunidos formam a chave da Gaiola de Lúcifer.' },
  { ico: '🔪', t: 'A Faca de Ruby', d: 'Uma faca demoníaca de origem desconhecida, capaz de matar demônios permanentemente. Sam a usou extensivamente durante suas incursões pelo sangue demoníaco.' },
  { ico: '🪬', t: 'As Runas Enoquianas', d: 'O idioma dos anjos. Gravadas na pele ou nos ossos, bloqueiam a percepção angelical — tornando a pessoa invisível para anjos. Os Winchester as gravaram em seus próprios ossos.' },
  { ico: '🌑', t: 'A Obscuridade', d: 'A força primordial antitética à criação de Deus. Chuck a aprisionou antes do universo existir. Sua libertação na 11ª temporada representou a ameaça mais existencial da série.' },
  { ico: '📜', t: 'Os 66 Selos', d: 'Seiscentos e sessenta e seis selos que, se quebrados, libertam Lúcifer. O primeiro: o sangue de Lilith. O último: o próprio sangue de Lilith — uma armadilha cruel preparada por séculos.' },
  { ico: '🏚️', t: 'O Bunker dos Men of Letters', d: 'Uma instalação subterrânea secreta no Lebanon, Kansas. A base permanente dos Winchester a partir da 8ª temporada. Séculos de conhecimento sobrenatural catalogado.' },
  { ico: '⚔️', t: 'A Lâmina do Morto Vivo', d: 'A única arma capaz de matar um Cavaleiro do Inferno. Funciona apenas na mão de alguém que carrega a Marca de Caim. Dean a usou para matar Abaddon.' },
  { ico: '🧂', t: 'O Sal', d: 'O elemento purificador mais básico da caça. Repele fantasmas, serve de barreira contra demônios, protege locais. Primeiro recurso de qualquer caçador.' },
  { ico: '🚗', t: 'O Impala — Baby', d: 'Um Chevrolet Impala 1967 preto, placa Kansas KAZ 2Y5. O baú guarda um arsenal completo. O banco traseiro viu conversas que mudaram o destino do mundo.' },
];

/* ════════════════════════════
   BOOK DATA
════════════════════════════ */
const BOOKS = [
  { num: '001', ico: '🔱', bg: '#0e0806', series: 'Novela Oficial', title: 'Nevermore', author: 'Keith R.A. DeCandido', desc: 'Sam e Dean investigam uma série de assassinatos em Nova York ligados às obras de Edgar Allan Poe.', tags: ['Mistério', 'Nova York', 'Poe'] },
  { num: '002', ico: '🌊', bg: '#060a0e', series: 'Novela Oficial', title: "Witch's Canyon", author: 'Jeff Mariotte', desc: 'Um canyon no Arizona se torna o epicentro de mortes misteriosas que se repetem a cada quarenta anos.', tags: ['Arizona', 'Ciclo'] },
  { num: '003', ico: '🌙', bg: '#0e0608', series: 'Novela Oficial', title: 'Bone Key', author: 'Keith R.A. DeCandido', desc: 'Key West, Flórida. Fantasmas nas ruas. Os irmãos Winchester descobrem horrores enterrados na história colonial.', tags: ['Fantasmas', 'Flórida'] },
  { num: '004', ico: '🔥', bg: '#140808', series: 'Novela Oficial', title: 'Heart of the Dragon', author: 'Keith R.A. DeCandido', desc: 'Uma história que entrelaça três gerações de Winchester — John, Dean e Sam — enfrentando o mesmo demônio em épocas diferentes.', tags: ['John Winchester', 'Multi-geração'] },
  { num: '005', ico: '🧛', bg: '#0e0404', series: 'Novela Oficial', title: 'The Unholy Cause', author: 'Joe Schreiber', desc: 'Um campo de batalha da Guerra Civil que esconde um segredo demoníaco.', tags: ['Guerra Civil', 'Mortos-Vivos'] },
  { num: '006', ico: '🌲', bg: '#060e08', series: 'Novela Oficial', title: 'War of the Sons', author: 'Rebecca Dessertine & David Reed', desc: 'Sam e Dean são enviados de volta a 1978 por um anjo misterioso em busca de uma tábua antiga.', tags: ['Viagem no Tempo', 'Apocalipse'] },
  { num: '007', ico: '🎭', bg: '#0e0c04', series: 'Novela Oficial', title: 'One Year Gone', author: 'Rebecca Dessertine', desc: 'O que Sam fez durante o ano em que Dean estava no Purgatório? Esta novela conta a história nunca vista.', tags: ['Sam Solo', 'Inédito'] },
  { num: '008', ico: '📕', bg: '#140a06', series: 'Escrituras de Winchester', title: 'In My Time of Dying', author: 'Chuck Shurley (Carver Edlund)', desc: 'As "Escrituras de Winchester" — os livros do profeta Chuck que aparecem na própria série.', tags: ['Canon', 'Chuck Shurley'] },
  { num: '009', ico: '❄️', bg: '#06080e', series: 'Novela Oficial', title: 'Fresh Meat', author: 'Alice Henderson', desc: 'Uma criatura desconhecida caça humanos nas montanhas de Montana durante o inverno.', tags: ['Criatura', 'Montana'] },
  { num: '010', ico: '🌵', bg: '#0e0a04', series: 'Novela Oficial', title: "Coyote's Kiss", author: 'Christa Faust', desc: 'A fronteira entre EUA e México. Uma entidade da mitologia asteca moderna.', tags: ['Mitologia Asteca', 'México'] },
  { num: '011', ico: '🎪', bg: '#10080e', series: 'Novela Oficial', title: 'Night Terror', author: 'John Passarella', desc: 'Criaturas dos sonhos invadem a realidade em uma pequena cidade do Colorado.', tags: ['Sonhos', 'Colorado'] },
  { num: '012', ico: '⚓', bg: '#06090e', series: 'Novela Oficial', title: 'Rite of Passage', author: 'John Passarella', desc: 'Uma pequena cidade é atingida por mortes sobrenaturais durante um ritual antigo.', tags: ['Ritual', 'Cidade Pequena'] },
];

/* ════════════════════════════
   ANIME DATA
════════════════════════════ */
const ANIME_EPS = [
  { num: 'Ep. 01', title: 'Lazarus Rising — Versão Anime', desc: 'Castiel extrai Dean do Inferno em uma sequência visual completamente reimaginada.' },
  { num: 'Ep. 07', title: 'O Passado de John — Original', desc: 'Um episódio completamente novo que expande a história de John Winchester. Canon oficial.' },
  { num: 'Ep. 09', title: 'O Caçador Perdido — Original', desc: 'Segundo episódio totalmente original do anime. Uma caçada inédita sobre a infância dos irmãos.' },
  { num: 'Ep. 16', title: 'Crossroad Blues — Reimaginado', desc: 'A história dos crossroad demons com uma abordagem visual sombria e musical.' },
  { num: 'Ep. 22', title: 'All Hell Breaks Loose — Finale', desc: 'O épico final reimagina os eventos da 2ª temporada com a estética expressiva da Madhouse.' },
  { num: 'Especial', title: 'Áudio com Jensen Ackles', desc: 'Jensen Ackles gravou comentários especiais e dublou Dean em episódios selecionados.' },
];

/* ════════════════════════════
   SEASONS DATA
════════════════════════════ */
const SEASONS = [
  { s: 'T01', t: 'O Início da Caçada', tx: 'Sam e Dean seguem as pistas do pai desaparecido pelo interior americano. O fio condutor: o demônio de olhos amarelos que matou sua mãe.', v: 'Azazel' },
  { s: 'T02', t: 'Sangue de Demônio', tx: 'A natureza dos filhos especiais é revelada. John Winchester morre. Azazel é finalmente destruído — mas o Inferno se abre.', v: 'Azazel' },
  { s: 'T03', t: 'O Trato do Diabo', tx: 'Dean tem um ano de vida após o trato que salvou Sam. Ruby entra em cena. O prazo de Dean vence — ele vai ao Inferno.', v: 'Lilith' },
  { s: 'T04', t: 'Anjos e Demônios', tx: 'Castiel aparece e revela a existência dos anjos. Os 66 Selos se quebram. Lúcifer é libertado. O Apocalipse começa.', v: 'Lilith / Lúcifer' },
  { s: 'T05', t: 'O Apocalipse', tx: 'A temporada mais épica. Os Quatro Cavaleiros. Michael vs Lúcifer. Sam se joga na Gaiola.', v: 'Lúcifer / Michael' },
  { s: 'T06–07', t: 'Memória e Monstros', tx: 'Sam retorna sem alma. Castiel absorve as almas do Purgatório e proclama-se Novo Deus. Os Leviathans invadem.', v: 'Leviathans / Dick Roman' },
  { s: 'T08–09', t: 'Provações e Queda', tx: 'Dean escapa do Purgatório com Benny. As Provações que fechariam o Inferno. Os Anjos caem do Céu.', v: 'Metatron' },
  { s: 'T10–11', t: 'Marcas e Trevas', tx: 'Dean torna-se Cavaleiro do Inferno com a Marca de Caim. A Marca é removida — libertando A Obscuridade.', v: 'Marca de Caim / Amara' },
  { s: 'T12–14', t: 'Legados', tx: 'Mary Winchester retorna. Os Men of Letters Britânicos. Jack, o Nephilim. Um universo alternativo sem Winchester.', v: 'Men of Letters / Michael Alt.' },
  { s: 'T15', t: 'O Fim de Tudo', tx: 'Chuck é revelado como o verdadeiro vilão. Sam e Dean morrem e voltam. O universo é salvo. Eles se reencontram no Paraíso.', v: 'Chuck / Deus' },
];

/* ════════════════════════════
   QUIZ DATA
════════════════════════════ */
const QUIZ = [
  { q: 'Você encontra um suspeito que pode estar possuído. O que você faz primeiro?', opts: ['Joga água benta nele', 'Recita o exorcismo completo', 'Desenha uma armadilha de demônios', 'Pergunta o nome dele três vezes'], ok: 0, fb: '✓ Água benta é o primeiro teste — rápido, discreto e eficaz.', fw: '✕ O primeiro passo é testar com água benta.' },
  { q: 'Qual símbolo te protege de anjos que tentam te localizar?', opts: ['Armadilha de demônio', 'Círculo de sal', 'Runa enoquiana', 'Estrela de Davi'], ok: 2, fb: '✓ As runas enoquianas bloqueiam a percepção angélica.', fw: '✕ São as runas enoquianas — a linguagem dos anjos.' },
  { q: 'Como destruir um fantasma permanentemente?', opts: ['Jogue sal nele repetidamente', 'Queime os restos mortais ou o objeto ao qual está ligado', 'Recite uma oração de exorcismo', 'Use a Faca de Ruby'], ok: 1, fb: '✓ Queime os restos mortais para liberar a alma permanentemente.', fw: '✕ O sal apenas dispersa. Queime os restos mortais.' },
  { q: 'Como matar um vampiro no universo de Supernatural?', opts: ['Estaca de madeira no coração', 'Expô-lo à luz do sol', 'Decapitação — única forma eficaz', 'Água benta e crucifixos'], ok: 2, fb: '✓ Vampiros de Supernatural só morrem por decapitação!', fw: '✕ Apenas decapitação.' },
  { q: 'O que são as Escrituras de Winchester?', opts: ['Os diários de John', 'Os livros escritos pelo profeta Chuck Shurley', 'As tábuas de Deus', 'Os registros dos Men of Letters'], ok: 1, fb: '✓ As Escrituras de Winchester são os livros do profeta Chuck Shurley.', fw: '✕ São os livros do profeta Chuck Shurley — que é Deus!' },
  { q: 'Qual estúdio produziu o anime de Supernatural em 2011?', opts: ['Studio Ghibli', 'Madhouse', 'Gainax', 'Bones'], ok: 1, fb: '✓ Madhouse! O mesmo estúdio de Death Note e Hunter x Hunter.', fw: '✕ Foi a Madhouse — famosa por Death Note e Trigun.' },
];

/* ════════════════════════════
   PHOTO STORAGE (localStorage)
════════════════════════════ */
// Load all saved photos from localStorage on startup
const photos = {};
CHARS.forEach(c => {
  const saved = localStorage.getItem('spn_photo_' + c.id);
  if (saved) photos[c.id] = saved;
  // If no saved photo but character has a default URL, use it
  else if (c.photo) photos[c.id] = c.photo;
});

function savePhoto(id, dataUrl) {
  photos[id] = dataUrl;
  try {
    localStorage.setItem('spn_photo_' + id, dataUrl);
  } catch (e) {
    // localStorage might be full (5MB limit for base64 images)
    console.warn('localStorage full, photo saved only in memory:', e);
  }
}

/* ════════════════════════════
   HELPERS
════════════════════════════ */
const TAGLBL = { hunter: 'Caçador', demon: 'Demônio', angel: 'Anjo', archangel: 'Arcanjo', god: 'Divindade', reaper: 'Ceifador', vampire: 'Vampiro', witch: 'Bruxa', nephilim: 'Nephilim', human: 'Humano' };
const DOTCLS = { alive: 'dot-a', dead: 'dot-d', unknown: 'dot-u' };
const LVLS   = ['Recruta', 'Iniciante', 'Intermediário', 'Veterano', 'Lendário'];
const QUOTES = ['"Todo herói começa sem saber nada." — Bobby Singer', '"O que importa é quanto você está disposto a aprender." — Sam Winchester', '"Você está ficando bom nisso." — Dean Winchester', '"Você é um Winchester. O destino não te define." — Dean Winchester', '"Você é lendário. Até eu, a Morte, te respeitaria." — A Morte'];

/* ════════════════════════════
   STATE
════════════════════════════ */
let afilt = 'all';
let searchQ = '';
let modalId = null;
let uploadTarget = null;
let sqIdx = 0, sqScore = 0, sqAnswered = false, sqDone = false;

/* ════════════════════════════
   RENDER ALL
════════════════════════════ */
function renderAll() {
  renderChars();
  renderLore();
  renderTree();
  renderBooks();
  renderAnime();
  renderTimeline();
  renderQuiz();
  document.getElementById('char-count').textContent = CHARS.length;
}

/* ════════════════════════════
   CHARACTERS
════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Filter buttons
  document.getElementById('filter-bar').addEventListener('click', e => {
    const btn = e.target.closest('.fb');
    if (!btn) return;
    afilt = btn.dataset.f;
    document.querySelectorAll('.fb').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    renderChars();
  });

  // Search input
  const si = document.getElementById('char-search-input');
  if (si) {
    si.addEventListener('input', e => {
      searchQ = e.target.value.toLowerCase().trim();
      renderChars();
    });
  }
});

function getFilteredChars() {
  let list = afilt === 'all' ? CHARS : CHARS.filter(c => c.f.includes(afilt));
  if (searchQ) {
    list = list.filter(c =>
      c.name.toLowerCase().includes(searchQ) ||
      c.actor.toLowerCase().includes(searchQ) ||
      c.fac.toLowerCase().includes(searchQ) ||
      c.alias.toLowerCase().includes(searchQ)
    );
  }
  return list;
}

function renderChars() {
  const grid = document.getElementById('chars-grid');
  if (!grid) return;
  const list = getFilteredChars();

  if (list.length === 0) {
    grid.innerHTML = '<div class="no-results">Nenhum personagem encontrado para "' + searchQ + '"</div>';
    return;
  }

  grid.innerHTML = list.map(c => {
    const tags = c.f.map(f => `<span class="ctag ctag-${f}">${TAGLBL[f] || f}</span>`).join('');
    const photo = photos[c.id];
    const port = photo
      ? `<img class="card-img" src="${photo}" alt="${c.name}" onerror="this.style.display='none'">`
      : `<div class="card-emo-bg">${c.emo}</div><div class="card-emo">${c.emo}</div>`;
    return `<div class="card" data-f="${c.f.join(' ')}" onclick="openModal('${c.id}')">
      <div class="card-glow"></div>
      <div class="card-port" style="background:radial-gradient(ellipse at center,${c.bg} 0%,var(--bg0) 100%)">
        ${port}
        <div class="card-ep">${c.ep}</div>
        <div class="card-dot ${DOTCLS[c.st] || 'dot-u'}"></div>
        <button class="card-upload" onclick="triggerUpload('${c.id}',event)">
          <span class="card-upload-label">📷 Trocar foto</span>
        </button>
      </div>
      <div class="card-body">
        <div class="card-fac">${c.fac}</div>
        <div class="card-name">${c.name}</div>
        <div class="card-actor">por ${c.actor}</div>
        <div class="card-alias">${c.alias}</div>
        <div class="card-blurb">${c.blurb}</div>
        <div class="card-tags">${tags}</div>
        <div class="card-more">Ver ficha completa</div>
      </div>
    </div>`;
  }).join('');
}

/* ════════════════════════════
   PHOTO UPLOAD
════════════════════════════ */
function triggerUpload(id, e) {
  e.stopPropagation();
  uploadTarget = id;
  document.getElementById('photo-input').click();
}

function handleUpload(e) {
  const file = e.target.files[0];
  if (!file || !uploadTarget) return;
  const reader = new FileReader();
  reader.onload = ev => {
    savePhoto(uploadTarget, ev.target.result);
    renderChars();
    if (modalId === uploadTarget) openModal(uploadTarget);
    uploadTarget = null;
    e.target.value = '';
  };
  reader.readAsDataURL(file);
}

/* ════════════════════════════
   MODAL
════════════════════════════ */
function openModal(id) {
  modalId = id;
  const c = CHARS.find(x => x.id === id);
  const tags = c.f.map(f => `<span class="ctag ctag-${f}">${TAGLBL[f] || f}</span>`).join('');
  const photo = photos[id];

  document.getElementById('m-port').innerHTML = `
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at center,${c.bg} 0%,var(--bg0) 100%)"></div>
    <div class="m-port-bg">${c.emo}</div>
    ${photo ? `<img class="m-port-img" src="${photo}" alt="${c.name}" onerror="this.style.display='none'">` : `<div class="m-port-emo">${c.emo}</div>`}
    <div class="m-fade"></div>
    <button class="m-upload" onclick="triggerUpload('${c.id}',event)">📷 ${photo ? 'Trocar foto' : 'Adicionar foto'}</button>`;

  document.getElementById('m-body').innerHTML = `
    <div class="m-ep">⚡ ${c.ep}</div>
    <div class="m-name">${c.name}</div>
    <div class="m-actor">Interpretado por: <strong>${c.actor}</strong></div>
    <div class="m-alias">${c.alias}</div>
    <div class="m-hr"></div>
    <div class="m-tags">${tags}</div>
    ${c.quote ? `<div class="m-quote"><p>${c.quote}</p><cite>— ${c.qsrc}</cite></div>` : ''}
    <div class="m-bio">${c.bio}</div>
    <div class="m-stats">${c.stats.map(s => `<div class="mst"><div class="mst-l">${s.l}</div><div class="mst-v">${s.v}</div></div>`).join('')}</div>`;

  document.getElementById('modal-ov').classList.add('on');
  document.body.style.overflow = 'hidden';
}

function closeM() {
  document.getElementById('modal-ov').classList.remove('on');
  document.body.style.overflow = '';
  modalId = null;
}

function handleMov(e) {
  if (e.target === document.getElementById('modal-ov')) closeM();
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeM(); });

/* ════════════════════════════
   LORE
════════════════════════════ */
function renderLore() {
  const g = document.getElementById('lore-grid');
  if (!g) return;
  g.innerHTML = LORE.map(l =>
    `<div class="lc"><span class="lc-i">${l.ico}</span><div class="lc-t">${l.t}</div><div class="lc-d">${l.d}</div></div>`
  ).join('');
}

/* ════════════════════════════
   ÁRVORE GENEALÓGICA
════════════════════════════ */
function renderTree() {
  const svg = document.getElementById('tree-svg');
  if (!svg) return;
  const dk = document.documentElement.dataset.theme === 'dark';
  const C = {
    tx:   dk ? '#e0c898' : '#18100a',
    tx2:  dk ? '#8a7050' : '#4a3020',
    gold: dk ? '#c8881e' : '#a06010',
    bg1:  dk ? '#1a1208' : '#ddd0b8',
    br1:  dk ? '#5a3814' : '#987850',
    blood:dk ? '#7a0e0e' : '#880808',
    angel:dk ? '#283870' : '#284880',
    pur:  dk ? '#4a1870' : '#601890',
    grn:  dk ? '#1a3810' : '#1a5010',
  };

  const nodes = [
    { x: 80,  y: 20,  w: 130, h: 46, label: 'Chuck / Deus',   sub: 'Rob Benedict',        fill: dk?'#180f02':'#f0ddb0', stroke: C.gold,  id: 'chuck' },
    { x: 260, y: 20,  w: 130, h: 46, label: 'Amara',           sub: 'Emily Swallow',        fill: dk?'#080408':'#d8c8d8', stroke: C.pur,   id: 'amara' },
    { x: 30,  y: 120, w: 118, h: 46, label: 'Michael',         sub: 'Jensen Ackles',        fill: dk?'#100d18':'#d8d0e8', stroke: C.pur,   id: 'michael' },
    { x: 185, y: 120, w: 118, h: 46, label: 'Lúcifer',          sub: 'Mark Pellegrino',      fill: dk?'#120510':'#f0d0d0', stroke: C.blood, id: 'lucifer' },
    { x: 340, y: 120, w: 118, h: 46, label: 'Raphael',          sub: 'Demore Barnes',        fill: dk?'#0a0a16':'#d0d8f0', stroke: C.angel, id: 'raphael' },
    { x: 495, y: 120, w: 118, h: 46, label: 'Gabriel',          sub: 'Richard Speight',      fill: dk?'#18120a':'#edd8b0', stroke: C.gold,  id: 'gabriel' },
    { x: 650, y: 120, w: 118, h: 46, label: 'Castiel',          sub: 'Misha Collins',        fill: dk?'#080c18':'#c8d8e8', stroke: C.angel, id: 'cas' },
    { x: 185, y: 220, w: 118, h: 46, label: 'Jack Kline',       sub: 'Alexander Calvert',    fill: dk?'#0e0818':'#d8c8e8', stroke: C.pur,   id: 'jack' },
    { x: 345, y: 220, w: 110, h: 40, label: 'Kelly Kline',      sub: 'Courtney Ford',        fill: dk?'#100c06':'#e8ddc0', stroke: C.gold,  id: null },
    { x: 530, y: 220, w: 118, h: 46, label: 'John Winchester',  sub: 'Jeffrey Dean Morgan',  fill: dk?'#0c0a04':'#e8ddc0', stroke: C.gold,  id: 'john' },
    { x: 685, y: 220, w: 118, h: 46, label: 'Mary Winchester',  sub: 'Samantha Smith',       fill: dk?'#0e0a04':'#e8ddc0', stroke: C.gold,  id: 'mary' },
    { x: 468, y: 320, w: 110, h: 44, label: 'Adam Milligan',    sub: 'Jake Abel',            fill: dk?'#100d06':'#e8ddc0', stroke: C.gold,  id: null },
    { x: 595, y: 320, w: 110, h: 44, label: 'Dean Winchester',  sub: 'Jensen Ackles',        fill: dk?'#0d1008':'#d0e0c0', stroke: dk?'#4a8830':'#287018', id: 'dean' },
    { x: 730, y: 320, w: 110, h: 44, label: 'Sam Winchester',   sub: 'Jared Padalecki',      fill: dk?'#080f0c':'#d0e0c0', stroke: dk?'#4a8830':'#287018', id: 'sam' },
    { x: 875, y: 120, w: 118, h: 46, label: 'Rowena',           sub: 'Ruth Connell',         fill: dk?'#050e10':'#c8e0e0', stroke: dk?'#1e6060':'#1a8080', id: 'rowena' },
    { x: 875, y: 220, w: 118, h: 46, label: 'Crowley',          sub: 'Mark Sheppard',        fill: dk?'#140505':'#f0caca', stroke: C.blood, id: 'crowley' },
    { x: 875, y: 320, w: 118, h: 46, label: 'Bobby Singer',     sub: 'Jim Beaver',           fill: dk?'#100d06':'#e8ddc0', stroke: C.gold,  id: 'bobby' },
    { x: 30,  y: 220, w: 118, h: 46, label: 'A Morte',          sub: 'Julian Richings',      fill: dk?'#060606':'#c8c8c8', stroke: '#888',  id: 'death' },
    { x: 30,  y: 320, w: 118, h: 46, label: 'Billie',           sub: 'Lisa Berry',           fill: dk?'#040408':'#c0c0c8', stroke: '#666',  id: 'billie' },
  ];

  const lines = [
    [145, 66,  89,  120, C.gold,  ''],
    [145, 66,  244, 120, C.gold,  ''],
    [145, 66,  399, 120, C.gold,  ''],
    [145, 66,  554, 120, C.gold,  ''],
    [260, 43,  210, 43,  C.pur,   '4,3'],
    [244, 166, 244, 220, C.blood, ''],
    [400, 240, 270, 243, C.gold,  '4,3'],
    [589, 266, 523, 320, C.gold,  ''],
    [589, 266, 650, 320, C.gold,  ''],
    [744, 266, 785, 320, C.gold,  ''],
    [589, 243, 744, 243, C.gold,  '4,3'],
    [934, 166, 934, 220, dk?'#1e6060':'#1a8080', ''],
    [89,  166, 650, 342, C.pur,   '5,4'],
    [244, 166, 785, 342, C.blood, '5,4'],
    [89,  166, 523, 320, C.pur,   '5,4'],
    [709, 166, 650, 342, C.angel, '4,3'],
    [934, 366, 705, 342, C.gold,  '5,4'],
    [89,  266, 89,  320, '#888',  ''],
  ];

  const legend = [
    { x: 40,  col: C.gold,  dash: '',    label: 'Família / Criação' },
    { x: 200, col: C.pur,   dash: '5,4', label: 'Vaso / Possessão' },
    { x: 380, col: C.blood, dash: '5,4', label: 'Antagonismo' },
    { x: 545, col: C.angel, dash: '4,3', label: 'Aliança' },
    { x: 695, col: C.gold,  dash: '5,4', label: 'Mentoria' },
  ];

  svg.innerHTML = `
<defs>
  <marker id="arr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
    <polygon points="0,0 5,2.5 0,5" fill="${C.gold}" opacity=".55"/>
  </marker>
</defs>
${lines.map(([x1,y1,x2,y2,col,dash]) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="1.4" stroke-opacity=".5" ${dash?`stroke-dasharray="${dash}"`:''}  marker-end="url(#arr)"/>`
).join('\n')}
${nodes.map(n => `
<g class="t-node" style="cursor:${n.id?'pointer':'default'}" onclick="${n.id ? `treeClick('${n.id}')` : ''}">
  <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" fill="${n.fill}" stroke="${n.stroke}" stroke-width="1.5" opacity=".92"/>
  <text x="${n.x + n.w/2}" y="${n.y + 16}" font-family="Cinzel, serif" font-size="10" fill="${C.tx}" text-anchor="middle" font-weight="600">${n.label}</text>
  <text x="${n.x + n.w/2}" y="${n.y + 29}" font-family="IM Fell English, serif" font-size="8.5" fill="${C.tx2}" text-anchor="middle" font-style="italic">${n.sub}</text>
</g>`).join('\n')}
<rect x="30" y="610" width="1040" height="1" fill="${C.gold}" opacity=".2"/>
${legend.map(l => `
<line x1="${l.x}" y1="628" x2="${l.x + 28}" y2="628" stroke="${l.col}" stroke-width="1.5" ${l.dash ? `stroke-dasharray="${l.dash}"` : ''}/>
<text x="${l.x + 34}" y="632" font-family="Cinzel, serif" font-size="9" fill="${C.tx2}">${l.label}</text>`
).join('')}`;
}

function treeClick(id) {
  const wikiEl = document.getElementById('wiki');
  if (wikiEl) wikiEl.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => openModal(id), 600);
}

/* ════════════════════════════
   BOOKS
════════════════════════════ */
function renderBooks() {
  const g = document.getElementById('books-grid');
  if (!g) return;
  g.innerHTML = BOOKS.map(b => `
<div class="book-card">
  <div class="book-spine"></div>
  <div class="book-cover" style="background:radial-gradient(ellipse at center,${b.bg} 0%,var(--bg0) 100%)">
    <div class="book-cover-bg">${b.ico}</div>
    <div class="book-art">${b.ico}</div>
    <div class="book-num">Vol. ${b.num}</div>
  </div>
  <div class="book-body">
    <div class="book-series">${b.series}</div>
    <div class="book-title">${b.title}</div>
    <div class="book-author">por ${b.author}</div>
    <div class="book-desc">${b.desc}</div>
    <div class="book-tags">${b.tags.map(t => `<span class="book-tag">${t}</span>`).join('')}</div>
  </div>
</div>`).join('');
}

/* ════════════════════════════
   ANIME
════════════════════════════ */
function renderAnime() {
  const g = document.getElementById('anime-eps');
  if (!g) return;
  g.innerHTML = ANIME_EPS.map(e => `
<div class="anime-ep">
  <div class="anime-ep-num">${e.num}</div>
  <div class="anime-ep-title">${e.title}</div>
  <div class="anime-ep-desc">${e.desc}</div>
</div>`).join('');
}

/* ════════════════════════════
   TIMELINE
════════════════════════════ */
function renderTimeline() {
  const g = document.getElementById('timeline');
  if (!g) return;
  g.innerHTML = SEASONS.map(s => `
<div class="ti">
  <div class="ti-dot"></div>
  <div class="ti-s">${s.s}</div>
  <div class="ti-t">${s.t}</div>
  <div class="ti-tx">${s.tx}</div>
  <div class="ti-v">⚡ Antagonista: ${s.v}</div>
</div>`).join('');
}

/* ════════════════════════════
   QUIZ
════════════════════════════ */
function renderQuiz() {
  sqIdx = 0; sqScore = 0; sqAnswered = false; sqDone = false;
  renderSQ();
}

function renderSQ() {
  const c = document.getElementById('quiz-c');
  if (!c) return;
  if (sqDone) {
    const li = Math.min(sqScore, LVLS.length - 1);
    c.innerHTML = `<div style="text-align:center;padding:18px 0">
      <div style="font-size:2.8rem;margin-bottom:12px">🏆</div>
      <div style="font-family:'Cinzel Decorative',serif;font-size:1.25rem;color:var(--goldl);margin-bottom:7px">${LVLS[li]}</div>
      <div style="font-family:'Cinzel',serif;font-size:.58rem;letter-spacing:.22em;color:var(--tx2);text-transform:uppercase;margin-bottom:16px">Pontuação: ${sqScore} / ${QUIZ.length}</div>
      <div style="border-left:2px solid var(--goldd);padding:9px 14px;font-family:'IM Fell English',serif;font-style:italic;font-size:.9rem;color:var(--goldp);line-height:1.75;text-align:left;margin-bottom:22px">${QUOTES[Math.min(li, QUOTES.length - 1)]}</div>
      <button class="btn btn-g" style="max-width:260px;margin:0 auto" onclick="renderQuiz()">↺ Tentar novamente</button>
    </div>`;
    return;
  }
  const q = QUIZ[sqIdx];
  sqAnswered = false;
  c.innerHTML = `
    <div class="qprog">Pergunta <span>${sqIdx + 1}</span> de ${QUIZ.length} &nbsp;|&nbsp; Pontuação: <span class="quiz-score">${sqScore}</span></div>
    <div class="qq">${q.q}</div>
    <div class="qopts" id="sq-opts">${q.opts.map((o, i) => `<div class="qo" onclick="answerSQ(${i},this)"><span class="qol">${'ABCD'[i]}</span><span>${o}</span></div>`).join('')}</div>
    <div id="sq-fb" style="display:none"><div class="msg on" id="sq-fbm"></div></div>
    <button class="btn btn-g" id="sq-nxt" style="display:none;margin-top:3px" onclick="sqNext()">Próxima →</button>`;
}

function answerSQ(idx, el) {
  if (sqAnswered) return;
  sqAnswered = true;
  const q = QUIZ[sqIdx];
  document.querySelectorAll('#sq-opts .qo').forEach(o => o.style.pointerEvents = 'none');
  document.querySelectorAll('#sq-opts .qo')[q.ok].classList.add('ok');
  if (idx === q.ok) {
    sqScore++;
    el.classList.add('ok');
    const m = document.getElementById('sq-fbm');
    m.className = 'msg ok on';
    m.textContent = q.fb;
  } else {
    el.classList.add('no');
    const m = document.getElementById('sq-fbm');
    m.className = 'msg err on';
    m.textContent = q.fw;
  }
  document.getElementById('sq-fb').style.display = 'block';
  const nxt = document.getElementById('sq-nxt');
  nxt.style.display = 'block';
  nxt.textContent = sqIdx < QUIZ.length - 1 ? 'Próxima →' : 'Ver resultado 🏆';
}

function sqNext() {
  sqIdx++;
  if (sqIdx >= QUIZ.length) sqDone = true;
  renderSQ();
}

/* ════════════════════════════
   NAV SCROLL
════════════════════════════ */
function go(e, id) { e.preventDefault(); scrollS(id); }
function scrollS(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ════════════════════════════
   INIT
════════════════════════════ */
window.addEventListener('load', () => runIntro());
