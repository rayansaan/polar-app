const app = document.querySelector('#app');
const art = name => '/polar-assets/' + name + '.png';
const introSteps = [
  ['Discover more about your favorite movies.', 'intro', 'Get Started', 314],
  ['Explore by genre', 'genre', 'Next', 206],
  ['Rate & review', 'rate', 'Next', 130],
  ['Build your watchlist', 'list', 'Explore', 200]
];
const films = {
  dune: {
    name: 'Dune : Part One', year: 2021, duration: '2h35', cover: 'dune', photo: 'Greig Fraser',
    synopsis: 'Paul Atréides rejoint Arrakis avec sa famille. Sur cette planète désertique, l’épice attire les convoitises et le pouvoir change de mains.',
    scenes: [
      ['Le relief', '', 'Les lignes de profondeur guident le regard vers l’arrière-plan.'],
      ['La maison Atréides', '', 'Le duc occupe le centre du cadre. La disposition des silhouettes derrière lui donne au groupe son unité.'],
      ['La focale 35mm', '01:30:45', "L’utilisation d’une focale courte permet d’ancrer le personnage dans son environnement tout en conservant une intimité troublante. Notez la distorsion subtile sur les bords du cadre."],
      ['Deux visages', '', 'Les deux visages se rapprochent dans un cadre resserré. Le décor passe au second plan.'],
      ['L’échelle du paysage', '', 'Comparez la taille des silhouettes à celle du décor. Leur petitesse donne sa mesure au paysage.']
    ]
  },
  blade: {
    name: 'Blade Runner 2049', year: 2017, duration: '2h44', cover: 'blade', photo: 'Roger Deakins',
    synopsis: 'À Los Angeles, la découverte de l’officier K le conduit sur la piste de Rick Deckard, disparu depuis trente ans.',
    scenes: [
      ['L’arrivée au complexe', '00:14:20', 'Observez la place laissée au décor autour du personnage et la façon dont les lignes du cadre orientent le regard.'],
      ['Face à face', '01:05:12', 'La distance entre les figures compte autant que leurs expressions. Suivez les regards dans le plan.'],
      ['La pluie de cendres', '02:22:05', 'Les matières en suspension adoucissent les contours et modifient la perception de la profondeur.']
    ]
  }
};
const frame = (key, index) => key === 'dune' ? '/polar-assets/scene' + index + '.jpg' : art('b' + index);
const sceneLabel = (scene, i) => scene[1] || 'Plan ' + (i + 1);
function saved(key) {
  try { return localStorage.getItem('polar.' + key) === '1'; } catch { return false; }
}
function remember(key, value) {
  try { localStorage.setItem('polar.' + key, value ? '1' : '0'); } catch {}
}
function view(name, html) {
  app.innerHTML = '<section class="view ' + name + '" tabindex="-1">' + html + '</section>';
  app.firstChild.focus({preventScroll:true});
}
function intro(step) {
  const [title, still, label, width] = introSteps[step];
  const corners = ['ul','ur','dl','dr'].map(p => '<img alt="" class="corner '+p+'" src="'+art(p)+'">').join('');
  view('intro', corners + '<img alt="" class="intro-shot" src="'+art(still)+'"><span class="fade"></span>' +
    '<img alt="" class="mesh '+(step ? 'other':'')+'" src="'+art(step ? 'decor':'mesh')+'">' +
    '<h1 class="headline '+(step ? 'other':'')+'" style="--w:'+width/402*100+'%"><img alt="'+title+'" src="'+art('title'+step)+'"></h1>' +
    '<button class="cta" lang="en">'+label+'</button>');
  app.querySelector('.cta').onclick = () => {
    if (step === 3) remember('visited', true);
    location.hash = step < 3 ? 'intro/'+(step+1) : 'accueil';
  };
}
function catalog(search) {
  view('home','<header class="top"><a class="brand" href="#accueil" aria-label="Polar, accueil">Polar</a><a class="navlink" href="#'+(search?'accueil':'recherche')+'">'+(search?'Fermer':'Recherche')+'</a></header><div class="catalog">'+
    (search?'<input type="search" class="search" placeholder="Film, genre, réalisateur…" aria-label="Rechercher un film">':'')+'<div id="results"></div></div>');
  function results(query) {
    const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const items = Object.entries(films).filter(([,f])=>normalize(f.name+' science-fiction sci-fi Denis Villeneuve '+f.photo).includes(normalize(query.trim())));
    app.querySelector('#results').innerHTML = items.map(([key,f])=>'<a class="film-card" href="#film/'+key+'"><img class="backdrop" alt="" src="'+art(f.cover)+'">'+
      (key==='dune'?'<img class="poster" alt="" src="'+art('poster')+'">':'')+
      '<span class="caption"><strong>'+f.name+'</strong><small>Sci-Fi • '+f.duration+' <span class="chip">'+f.scenes.length+' contributions</span></small></span></a>').join('') || '<p>Aucun film trouvé.</p>';
  }
  results('');
  if (search) { const field = app.querySelector('input'); field.oninput = () => results(field.value); field.focus(); }
}
function detail(key) {
  const film = films[key];
  view('detail','<header class="top"><a class="navlink" href="#accueil">‹ Accueil</a></header><div class="hero"><h1>'+film.name+'</h1><p>'+film.year+' • '+film.duration+' • Denis Villeneuve</p></div><button class="watch"></button><nav class="tabs" aria-label="Rubriques du film"></nav><div class="body"></div>');
  app.querySelector('.hero').style.backgroundImage='linear-gradient(180deg,transparent 28%,#0a0a0a),url("'+art(key==='dune'?'poster':'blade')+'")';
  const watch = app.querySelector('.watch');
  let marked = saved(key);
  function updateWatch(){ watch.textContent=marked?'✓ Dans ma watchlist':'+ Ajouter à la watchlist'; watch.setAttribute('aria-pressed',marked); }
  watch.onclick=()=>{ marked=!marked;remember(key,marked);updateWatch(); };updateWatch();
  const tabs=app.querySelector('.tabs'), content=app.querySelector('.body');
  function select(name) {
    for (const button of tabs.children) button.setAttribute('aria-pressed',button.textContent===name);
    if (name==='Infos') content.textContent=film.synopsis;
    if (name==='Générique') content.innerHTML='<p>Réalisation · Denis Villeneuve</p><p>Direction de la photographie · '+film.photo+'</p>';
    if (name==='Analyses') {
      content.innerHTML=film.scenes.map((scene,i)=>'<a class="row" href="#oeuvre/'+key+'/'+i+'"><img alt="" src="'+frame(key,i)+'"><span>'+scene[0]+'<small>'+sceneLabel(scene,i)+'</small></span></a>').join('');
      if(key==='dune') content.insertAdjacentHTML('afterbegin','<a class="row" href="#oeuvre/dune/2">Explorer les plans</a>');
    }
  }
  for(const name of ['Infos','Analyses','Générique']){const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(name);tabs.append(b);}
  select('Analyses');
}
let cleanup = () => {};
function oeuvre(key,index) {
  const film=films[key];
  view('scene','<header class="top"><a class="navlink" href="#film/'+key+'">‹ '+film.name+'</a></header><div class="stage" tabindex="0" role="region" aria-label="Plans du film, flèches haut et bas"><div class="rail"><button aria-label="Premier plan">Start</button><output></output><button aria-label="Dernier plan">End</button></div></div><article class="sheet" aria-live="polite"><div class="handle"></div><h2></h2><p></p></article>');
  const stage=app.querySelector('.stage'), rail=app.querySelector('.rail');
  const shots=film.scenes.map((scene,i)=>{
    const b=document.createElement('button');b.className='shot';b.setAttribute('aria-label',scene[0]);
    b.innerHTML='<img draggable="false" alt="" src="'+frame(key,i)+'">';b.onclick=()=>change(i);stage.insertBefore(b,rail);return b;
  });
  function change(next) {
    index=Math.max(0,Math.min(next,shots.length-1));
    history.replaceState(null,'','#oeuvre/'+key+'/'+index);
    shots.forEach((b,i)=>{
      const d=i-index, distance=Math.abs(d), visible=distance<=2;
      const size=distance===0?[296,124]:distance===1?[240,100]:[96,40];
      const y=[0,46,152,282,388][d+2] ?? (d<0?-50:440);
      b.style.setProperty('--y',y/428*100+'%');b.style.setProperty('--w',size[0]/370*100+'%');b.style.setProperty('--h',size[1]/428*100+'%');
      b.style.setProperty('--o',visible?1:0);b.style.setProperty('--tone',distance?'grayscale(.85) sepia(.24) brightness(.77)':'none');
      b.disabled=!visible;b.setAttribute('aria-current',i===index?'true':'false');
    });
    const scene=film.scenes[index];
    rail.querySelector('output').textContent=sceneLabel(scene,index);
    app.querySelector('.sheet h2').textContent=scene[0];app.querySelector('.sheet p').textContent=scene[2];
  }
  const [start,end]=rail.querySelectorAll('button');start.onclick=()=>change(0);end.onclick=()=>change(shots.length-1);
  let touchY=null, suppressClick=false, wheelEnd=0;
  stage.addEventListener('pointerdown',e=>{touchY=e.clientY;suppressClick=false;});
  stage.addEventListener('pointerup',e=>{if(touchY!==null && Math.abs(e.clientY-touchY)>25){suppressClick=true;change(index+Math.sign(touchY-e.clientY));}touchY=null;});
  stage.addEventListener('pointercancel',()=>{touchY=null;});
  stage.addEventListener('click',e=>{if(suppressClick){e.stopImmediatePropagation();suppressClick=false;}},true);
  stage.addEventListener('wheel',e=>{e.preventDefault();const now=performance.now();if(now>wheelEnd && Math.abs(e.deltaY)>1)change(index+Math.sign(e.deltaY));wheelEnd=now+120;},{passive:false});
  const keyboard=e=>{const target={ArrowUp:index-1,ArrowDown:index+1,Home:0,End:shots.length-1}[e.key];if(target!==undefined){e.preventDefault();change(target);}};
  window.addEventListener('keydown',keyboard);cleanup=()=>window.removeEventListener('keydown',keyboard);change(index);
}
function render() {
  cleanup();cleanup=()=>{};
  const [page,id,num]=location.hash.slice(1).split('/');
  if(page==='film' && Object.hasOwn(films,id)) return detail(id);
  if(page==='oeuvre' && Object.hasOwn(films,id)) return oeuvre(id,Number.isInteger(+num)?+num:0);
  if(page==='intro' || (!page && !saved('visited'))) return intro(Math.max(0,Math.min(3,parseInt(id)||0)));
  catalog(page==='recherche');
}
window.addEventListener('hashchange',render);render();
