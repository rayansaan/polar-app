import { createClient } from '@supabase/supabase-js';
const app = document.querySelector('#app');
const art = name => '/polar-assets/' + name + '.png';
const introSteps = [
  ['Discover more about your favorite movies.', 'intro', 'Get Started', 314],
  ['Explore by genre', 'genre', 'Next', 206],
  ['Rate & review', 'rate', 'Next', 130],
  ['Build your watchlist', 'list', 'Explore', 200]
];
let films;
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
    const items = Object.entries(films).filter(([,f])=>normalize(f.name+' science-fiction sci-fi Denis Villeneuve '+f.photo).includes(normalize(query.trim())) && (!search || !genre || genre==='Science-fiction') && (!search || !director || director==='Denis Villeneuve'));
    app.querySelector('#results').innerHTML = items.map(([key,f])=>'<a class="film-card" href="#film/'+key+'"><img class="backdrop" alt="" src="'+art(f.cover)+'">'+
      (key==='dune'?'<img class="poster" alt="" src="'+art('poster')+'">':'')+
      '<span class="caption"><strong>'+f.name+'</strong><small>Sci-Fi • '+f.duration+' <span class="chip">'+f.scenes.length+' contributions</span></small></span></a>').join('') || '<p>Aucun film trouvé.</p><button data-clear>Effacer la recherche et les filtres</button>';
  }
  results('');
  if (search) { const field = app.querySelector('input'); field.value=searchText; results(searchText); field.oninput = () => {searchText=field.value;results(field.value);}; field.focus(); }
}
function detail(key) {
  const film = films[key];
  view('detail','<header class="top"><a class="navlink" href="#accueil">‹ Accueil</a></header><div class="hero"><h1>'+film.name+'</h1><p>'+film.year+' • '+film.duration+' • Denis Villeneuve</p></div><button class="watch"></button><nav class="tabs" aria-label="Rubriques du film"></nav><div class="body"></div>');
  app.querySelector('.hero').style.backgroundImage='linear-gradient(180deg,transparent 25%,#f8f8f8 98%),url("'+art(key==='dune'?'poster':'blade')+'")';
  const tabs=app.querySelector('.tabs'), content=app.querySelector('.body');
  function select(name) {
    detailTab=name;
    for (const button of tabs.children) button.setAttribute('aria-pressed',button.textContent===name);
    if (name==='Infos') content.textContent=film.synopsis;
    if (name==='Générique') content.innerHTML='<p>Réalisation · Denis Villeneuve</p><p>Direction de la photographie · '+film.photo+'</p>';
    if (name==='Analyses') {
      content.innerHTML=film.scenes.map((scene,i)=>'<a class="row" href="#oeuvre/'+key+'/'+i+'"><img alt="" src="'+frame(key,i)+'"><span>'+scene[0]+'<small>'+sceneLabel(scene,i)+'</small></span></a>').join('');
      if(!film.scenes.length) content.textContent='Aucune analyse disponible.';
      if(key==='dune' && film.scenes.length>2) content.insertAdjacentHTML('afterbegin','<a class="row" href="#oeuvre/dune/2">Explorer les plans</a>');
    }
  }
  for(const name of ['Infos','Analyses','Générique']){const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(name);tabs.append(b);}
  select(detailTab);
  if(!film.scenes.length && detailTab==='Analyses') content.textContent='Aucune analyse disponible.';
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
  // Geometry of the five visible frames in the 370 × 428 Figma stage.
  const positions = [[-50,96,40],[0,96,40],[46,240,100],[152,296,124],[282,240,100],[388,96,40],[440,96,40]];
  const clamp = value => Math.max(0, Math.min(value, shots.length - 1));
  function paint(position) {
    shots.forEach((shot, i) => {
      const offset = i - position;
      const slot = Math.max(0, Math.min(6, offset + 3));
      const lower = positions[Math.floor(slot)], upper = positions[Math.ceil(slot)];
      const [y, width, height] = lower.map((value, k) => value + (upper[k] - value) * (slot % 1));
      const distance = Math.abs(offset), tone = Math.min(1, distance);
      shot.style.setProperty('--y', y / 428 * 100 + '%');
      shot.style.setProperty('--w', width / 370 * 100 + '%');
      shot.style.setProperty('--h', height / 428 * 100 + '%');
      shot.style.setProperty('--o', Math.max(0, Math.min(1, 3 - distance)));
      shot.style.setProperty('--tone', 'grayscale('+(.85*tone)+') sepia('+(.24*tone)+') brightness('+(1-.23*tone)+')');
      shot.disabled = distance >= 3;
      shot.setAttribute('aria-current', String(i === index));
    });
  }
  function change(next) {
    index = clamp(next);
    history.replaceState(null, '', '#oeuvre/'+key+'/'+index);
    paint(index);
    const scene=film.scenes[index];
    rail.querySelector('output').textContent=sceneLabel(scene,index);
    app.querySelector('.sheet h2').textContent=scene[0];app.querySelector('.sheet p').textContent=scene[2] || 'Ce plan n’a pas encore d’analyse.';
  }
  const [start,end]=rail.querySelectorAll('button');start.onclick=()=>change(0);end.onclick=()=>change(shots.length-1);
  let drag = null, suppressClick = false, wheelEnd = 0;
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {id:event.pointerId, y:event.clientY, start:index, position:index, moved:false};
    suppressClick = false;
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dy = drag.y - event.clientY;
    if (!drag.moved && Math.abs(dy) < 5) return;
    if (!drag.moved) {
      stage.setPointerCapture(event.pointerId);
      stage.classList.add('dragging');
      drag.moved = true;
    }
    drag.position = clamp(drag.start + dy / (stage.clientHeight * 130 / 428));
    paint(drag.position);
  });
  function finish(event, cancelled) {
    if (drag?.id !== event.pointerId) return;
    const gesture = drag;
    drag = null;
    if (!gesture.moved) return;
    suppressClick = true;
    stage.classList.remove('dragging');
    change(cancelled ? gesture.start : Math.round(gesture.position));
  }
  stage.addEventListener('pointerup', event => finish(event, false));
  stage.addEventListener('pointercancel', event => finish(event, true));
  stage.addEventListener('lostpointercapture', event => finish(event, true));
  stage.addEventListener('click', event => {
    if (suppressClick && event.detail) { event.stopImmediatePropagation(); suppressClick = false; }
  }, true);
  stage.addEventListener('wheel',e=>{e.preventDefault();const now=performance.now();if(now>wheelEnd && Math.abs(e.deltaY)>1)change(index+Math.sign(e.deltaY));wheelEnd=now+120;},{passive:false});
  const keyboard=e=>{if(app.querySelector('dialog[open]'))return;const target={ArrowUp:index-1,ArrowDown:index+1,Home:0,End:shots.length-1}[e.key];if(target!==undefined){e.preventDefault();change(target);}};
  window.addEventListener('keydown',keyboard);cleanup=()=>window.removeEventListener('keydown',keyboard);change(index);
}

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const recoveryLink = new URLSearchParams(location.hash.slice(1)).get('type') === 'recovery';
const badLink = new URLSearchParams(location.hash.slice(1)).has('error');
const db = url && anon ? createClient(url, anon) : null;
let session, personal = {watchlist:[],archives:[],ratings:[]}, syncError=false;
let searchText='',genre='',director='',feedFilter='Toutes',mapFilter='Esthétique',mapList=false;
let detailTab='Infos', filmOrigin='#accueil', lastRoute='', revision=0;
const offsets = new Map();
const route=()=>location.hash.slice(1);
const go=target=>{if(location.hash==='#'+target)render();else location.hash=target;};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(text,fn,parent)=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.append(b);return b;};
const element=(tag,cls,parent)=>{const e=document.createElement(tag);e.className=cls;parent.append(e);return e;};
function notice(message){let e=app.querySelector('.feedback');if(!e){e=element('div','feedback',app);e.setAttribute('role','status');}e.textContent=message;}
function panel(title,body){view('panel','<h1>'+esc(title)+'</h1>'+body);return app.firstChild;}
const tabPaths = {
  accueil: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
  recherche: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  constellation: '<path d="m5 17 6-11 8 9-14 2"/><g fill="currentColor"><circle cx="5" cy="17" r="2"/><circle cx="11" cy="6" r="2"/><circle cx="19" cy="15" r="2"/></g>',
  profil: '<circle cx="12" cy="7" r="3.5"/><path d="M4 21a8 8 0 0 1 16 0z"/>'
};
function menu(active){
  const n=element('nav','dock',app);n.setAttribute('aria-label','Navigation principale');
  for(const [key,label] of [['accueil','Accueil'],['recherche','Recherche'],['constellation','Constellation'],['profil','Profil']]){
    const a=element('a','',n);a.href='#'+key;a.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+tabPaths[key]+'</svg>';element('span','',a).textContent=label;if(active===key)a.setAttribute('aria-current','page');
  }
  app.firstChild.classList.add('with-dock');
}
function modal(title,body,setup){
  const trigger=document.activeElement,d=element('dialog','pop',app);
  d.innerHTML='<h2>'+esc(title)+'</h2>'+body;
  d.setAttribute('aria-label',title);
  d.addEventListener('close',()=>{d.remove();trigger?.focus?.()},{once:true});
  setup(d);button('Fermer',()=>d.close(),d);d.showModal();
}
const tables={watchlist:'watchlist',archives:'favorites',ratings:'ratings'};
const hasItem=(type,id)=>personal[type].some(row=>row.movie_id===id);
async function sync(){
  const uid=session?.user.id;
  personal={watchlist:[],archives:[],ratings:[]};syncError=false;
  if(!uid)return;
  try{
    const rows=await Promise.all(Object.entries(tables).map(async ([key,t])=>{
      const {data,error}=await db.from(t).select(key==='ratings'?'movie_id,rating,review':'movie_id').eq('user_id',uid);
      if(error)throw error;return [key,data];
    }));
    if(session?.user.id===uid)personal=Object.fromEntries(rows);
  }catch{if(session?.user.id===uid)syncError=true;}
}
function pending(){try{return JSON.parse(sessionStorage.getItem('polar.intent'))||{};}catch{return {};}}
function intent(value){sessionStorage.setItem('polar.intent',JSON.stringify(value));}
function gate(type,id){
  intent({origin:route()||'profil',type,id});
  modal('Retrouvez votre sélection','<p>Connectez-vous pour enregistrer cette action dans votre compte Polar.</p>',d=>{
    button('Se connecter',()=>go('compte/connexion'),d);button('Créer un compte',()=>go('compte/inscription'),d);
    d.addEventListener('close',()=>intent({}),{once:true});
  });
}
let writing=false;
async function personalAction(type,id,adding){
  if(!session){gate(type,id);return;}
  if(type==='avis'){go('avis/'+id);return;}
  if(writing)return;
  if(syncError){await sync();if(syncError){notice('Synchronisation indisponible. Réessayez.');return;}}
  const uid=session.user.id, add=adding??!hasItem(type,id),row={user_id:uid,movie_id:id};
  if(type==='watchlist')row.status='à_voir';
  writing=true;notice('Enregistrement en cours…');
  try{
    const q=db.from(tables[type]);
    const {error}=await(add?q.upsert(row,{onConflict:'user_id,movie_id'}):q.delete().match({user_id:uid,movie_id:id}));
    if(error)throw error;
    if(session?.user.id!==uid)return;
    personal[type]=personal[type].filter(r=>r.movie_id!==id);
    if(add)personal[type].push(row);
    await render();notice(add?'Enregistré dans votre sélection.':'Retiré de votre sélection.');
  }catch{notice('Modification non enregistrée. Réessayez.');}
  finally{writing=false;}
}
async function resume(){
  const p=pending();intent({});await sync();
  const origin=p.origin||'profil';
  history.replaceState(null,'','#'+origin);await render();
  if(p.type && ['watchlist','archives','avis'].includes(p.type))await personalAction(p.type,p.id,true);
}
function account(mode){
  const titles={connexion:'Se connecter',inscription:'Créer un compte',oubli:'Mot de passe oublié',nouveau:'Nouveau mot de passe',envoye:'Vérifiez votre boîte mail',expire:'Ce lien a expiré'};
  const root=panel(titles[mode]||titles.connexion,'');
  const back=()=>{const p=pending();intent({});go(p.origin||'profil');};
  if(mode==='envoye'||mode==='expire'){
    root.insertAdjacentHTML('beforeend','<p>'+ (mode==='envoye'?'Si votre adresse est concernée, vous recevrez un lien par e-mail.':'Demandez un nouveau lien de récupération.')+'</p>');
    button('Demander un autre lien',()=>go('compte/'+(mode==='envoye'&&sessionStorage.getItem('polar.mailMode')==='inscription'?'inscription':'oubli')),root);button('Se connecter',()=>go('compte/connexion'),root);return;
  }
  const form=element('form','fields',root);
  if(mode!=='nouveau')form.innerHTML='<label>E-mail<input required type="email" name="email" autocomplete="email"></label>';
  if(mode!=='oubli')form.insertAdjacentHTML('beforeend','<label>Mot de passe<input required type="password" name="password" autocomplete="'+(mode==='connexion'?'current-password':'new-password')+'" '+(mode==='connexion'?'':'minlength="6"')+'></label>');
  if(mode==='nouveau'||mode==='inscription')form.insertAdjacentHTML('beforeend','<small>6 caractères minimum.</small>');
  if(form.elements.password){const toggle=button('Afficher le mot de passe',()=>{const f=form.elements.password;f.type=f.type==='password'?'text':'password';toggle.textContent=f.type==='text'?'Masquer le mot de passe':'Afficher le mot de passe';},form);toggle.type='button';}
  const submit=element('button','primary',form);submit.textContent=({oubli:'Envoyer le lien',nouveau:'Enregistrer'})[mode]||titles[mode];
  const msg=element('p','',form);msg.setAttribute('role','status');
  form.onsubmit=async e=>{
    e.preventDefault();if(!db){msg.textContent='Le service de compte est indisponible sur cet environnement.';return;}
    submit.disabled=true;msg.textContent='Vérification en cours…';
    const email=form.elements.email?.value.trim(),password=form.elements.password?.value,redirectTo=location.origin+location.pathname;
    try{
      let result;
      if(mode==='connexion')result=await db.auth.signInWithPassword({email,password});
      else if(mode==='inscription')result=await db.auth.signUp({email,password,options:{emailRedirectTo:redirectTo}});
      else if(mode==='oubli')result=await db.auth.resetPasswordForEmail(email,{redirectTo});
      else result=await db.auth.updateUser({password});
      if(result.error)throw result.error;
      if(mode==='oubli'||(mode==='inscription'&&!result.data.session)){sessionStorage.setItem('polar.mailMode',mode);go('compte/envoye');return;}
      if(mode==='nouveau'){await db.auth.signOut();go('compte/connexion');return;}
      session=result.data.session;await resume();
    }catch{msg.textContent=mode==='connexion'?'Connexion impossible. Vérifiez vos identifiants ou réessayez.':'Impossible de terminer cette demande. Vérifiez la saisie et réessayez.';}
    finally{submit.disabled=false;}
  };
  if(mode==='connexion'){button('Créer un compte',()=>go('compte/inscription'),root);button('Mot de passe oublié',()=>go('compte/oubli'),root);}
  button('Retour',back,root);
}
function tabs(parent,labels,current,select){
  const list=element('div','choices',parent);
  for(const label of labels){const b=button(label,()=>select(label),list);b.setAttribute('aria-pressed',String(label===current));}
}
function collection(archive){
  const root=panel(session?'Mon profil':'Votre espace Polar','');menu('profil');
  if(!session){root.insertAdjacentHTML('beforeend','<p>Retrouvez vos films à voir et vos plans sauvegardés.</p>');button('Se connecter',()=>{intent({origin:'profil'});go('compte/connexion');},root);button('Créer un compte',()=>go('compte/inscription'),root);return;}
  button('Paramètres',()=>go('parametres'),root);
  tabs(root,['Ma watchlist','Mes archives'],archive?'Mes archives':'Ma watchlist',v=>go(v==='Mes archives'?'profil/archives':'profil'));
  if(syncError){button('Synchronisation indisponible · Réessayer',async()=>{await sync();render();},root);return;}
  const rows=personal[archive?'archives':'watchlist'].filter(r=>Object.hasOwn(films,r.movie_id.split('/')[0]));
  if(!rows.length){root.insertAdjacentHTML('beforeend','<p>'+ (archive?'Aucun plan sauvegardé.':'Votre watchlist est vide.')+'</p>');button(archive?'Explorer les analyses':'Découvrir les films',()=>go(archive?'accueil':'recherche'),root);}
  for(const r of rows){const [id,i]=r.movie_id.split('/'),f=films[id];const a=element('a','item',root);a.href='#'+(archive?'oeuvre/':'film/')+r.movie_id;a.textContent=archive?f.name+' · '+(f.scenes[i]?.[0]||'Plan'):f.name;}
}
function review(key){
  if(!session){go('film/'+key);return;}
  const root=panel('Donner mon avis','<p>'+esc(films[key].name)+'</p><form class="fields"><label>Note sur 10<input type="number" required min="1" max="10" name="rating"></label><label>Votre avis<textarea name="review" maxlength="4000"></textarea></label><button class="primary">Publier</button><output role="status"></output></form>');
  const form=root.querySelector('form'),savedReview=personal.ratings.find(r=>r.movie_id===key);
  const draftKey='polar.draft.'+session.user.id+'.'+key;
  const draft=JSON.parse(sessionStorage.getItem(draftKey)||'null')||savedReview||{};
  form.rating.value=draft.rating||'';form.review.value=draft.review||'';
  form.oninput=()=>sessionStorage.setItem(draftKey,JSON.stringify({rating:form.rating.value,review:form.review.value}));
  form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button'),out=form.querySelector('output');b.disabled=true;out.textContent='Publication en cours…';
    try{const row={movie_id:key,rating:Number(form.rating.value),review:form.review.value.trim(),user_id:session.user.id};
      const {error}=await db.from('ratings').upsert(row,{onConflict:'user_id,movie_id'});if(error)throw error;
      personal.ratings=personal.ratings.filter(r=>r.movie_id!==key).concat(row);sessionStorage.removeItem(draftKey);history.replaceState(null,'','#film/'+key);await render();notice('Votre avis est publié.');
    }catch{out.textContent='Publication échouée. Votre brouillon est conservé.';}finally{b.disabled=false;}
  };button('Retour à la fiche',()=>go('film/'+key),root);
}
function constellation(selected){
  const root=panel('Constellation','');menu('constellation');
  tabs(root,['Esthétique','Casting','Studio'],mapFilter,label=>{mapFilter=label;go('constellation');});
  button(mapList?'Voir la carte':'Voir en liste',()=>{mapList=!mapList;render();},root);
  const map=element('div',mapList?'map-list':'map',root);
  button(films.dune.name,()=>go('constellation/dune'),map);
  if(mapFilter==='Casting'){map.insertAdjacentHTML('afterend','<p>Aucun lien de casting dans cette sélection.</p>');button('Afficher les liens esthétiques',()=>{mapFilter='Esthétique';render();},root);}
  else button(films.blade.name,()=>go('constellation/blade'),map);
  if(Object.hasOwn(films,selected)){root.insertAdjacentHTML('beforeend','<h2>'+esc(films[selected].name)+'</h2><p>'+ (mapFilter==='Studio'?'Production · Alcon / Legendary, distribution Warner Bros. aux États-Unis':mapFilter==='Casting'?'Film de départ':'Esthétique · science-fiction de Denis Villeneuve')+'</p>');button('Voir la fiche',()=>go('film/'+selected),root);button('Fermer',()=>go('constellation'),root);}
}
function discover(search){
  catalog(search);const root=app.querySelector('.catalog');menu(search?'recherche':'accueil');
  if(search){
    const filters=document.createElement('button');filters.className='filter';filters.textContent='Filtres'+(genre||director?' · actifs':'');app.querySelector('input').after(filters);
    filters.onclick=()=>modal('Filtrer les films','<label>Genre<select><option value="">Tous</option><option>Science-fiction</option><option>Polar</option></select></label><label>Réalisateur<select><option value="">Tous</option><option>Denis Villeneuve</option></select></label>',d=>{
      const [g,a]=d.querySelectorAll('select');g.value=genre;a.value=director;
      button('Appliquer',()=>{genre=g.value;director=a.value;d.close();render();},d);
      button('Réinitialiser',()=>{genre=director='';d.close();render();},d);
    });
    root.onclick=e=>{if(e.target.hasAttribute('data-clear')){genre=director=searchText='';render();}};
  }else{
    const lead=document.createElement('div');root.prepend(lead);
    lead.innerHTML='<a class="highlight" href="#oeuvre/dune/2"><small>Dune · À la une</small><strong>La focale 35 mm</strong><span>Explorer la scène</span></a>';
    tabs(lead,['Toutes','Photographie','Interviews'],feedFilter,label=>{feedFilter=label;render();});
    if(feedFilter==='Interviews'){app.querySelector('#results').innerHTML='<p>Aucun entretien dans cette sélection.</p>';button('Voir toutes les analyses',()=>{feedFilter='Toutes';render();},lead);}
    if(feedFilter==='Photographie'){app.querySelector('#results').innerHTML=Object.entries(films).map(([k,f])=>'<a class="item" href="#oeuvre/'+k+'/0">'+esc(f.photo)+' · '+esc(f.name)+'</a>').join('');}
  }
}
async function render(){
  const token=++revision,hash=route(),[page,id,num]=hash.split('/');
  if(lastRoute!==hash){offsets.set(lastRoute,app.firstChild?.scrollTop||0);if(page==='film'&&!lastRoute.startsWith('film/')){if(!/^(oeuvre|avis|compte)\//.test(lastRoute)){filmOrigin='#'+(lastRoute||'accueil');detailTab='Infos';}else if(lastRoute.startsWith('oeuvre/'))detailTab='Analyses';}lastRoute=hash;}
  cleanup();cleanup=()=>{};
  if(!films){
    panel('Polar','<p role="status">Chargement…</p>');
    try{const response=await fetch('/polar-catalogue.json');if(!response.ok)throw Error();const data=await response.json();if(token!==revision)return;films=data;}
    catch{if(token!==revision)return;const root=panel('Contenu indisponible','<p>Vérifiez votre connexion.</p>');button('Réessayer',render,root);return;}
  }
  if(page==='intro'||(!page&&!saved('visited'))){
    const step=Math.min(3,Math.max(0,Math.floor(Number(id))||0));intro(step);const root=app.firstChild;
    button('Passer',()=>{remember('visited',true);go('accueil');},root).className='skip';
    element('small','progress',root).textContent=(step+1)+' / 4';
    if(step)button('Précédent',()=>go('intro/'+(step-1)),root).className='prev';
    if(step===3)button('Se connecter',()=>{remember('visited',true);intent({origin:'accueil'});go('compte/connexion');},root).className='login-link';
  }else if(page==='compte')account(id);
  else if(page==='profil')collection(id==='archives');
  else if(page==='parametres'&&session){const root=panel('Paramètres','<p>'+esc(session.user.email)+'</p>');button('Se déconnecter',()=>modal('Se déconnecter de Polar ?','',d=>button('Confirmer',async()=>{const {error}=await db.auth.signOut();if(error){notice('Déconnexion impossible. Réessayez.');return;}session=null;await sync();d.close();go('profil');},d)),root);button('Retour au profil',()=>go('profil'),root);}
  else if(page==='constellation')constellation(id);
  else if(['film','oeuvre','avis'].includes(page)){
    if(!Object.hasOwn(films,id)||(page==='oeuvre'&&(!/^\d+$/.test(num)||!films[id].scenes[num]))){const root=panel('Contenu introuvable','');button('Retour',()=>go(Object.hasOwn(films,id)?'film/'+id:'recherche'),root);return;}
    if(page==='oeuvre')oeuvre(id,+num);
    if(page==='avis')review(id);
    if(page==='film'){
      detail(id);const back=app.querySelector('.navlink');back.href=filmOrigin;back.textContent='‹ Retour';
      const w=app.querySelector('.watch');w.textContent=hasItem('watchlist',id)?'✓ Dans ma watchlist':'+ Ajouter à ma watchlist';w.onclick=()=>personalAction('watchlist',id);
      const reviewButton=document.createElement('button');reviewButton.className='write-review';const rating=personal.ratings.find(r=>r.movie_id===id);
      reviewButton.textContent=rating?'Mon avis · '+rating.rating+'/10':'Donner mon avis';reviewButton.onclick=()=>personalAction('avis',id);w.after(reviewButton);
    }
  }else discover(page==='recherche');
  if(app.firstChild)app.firstChild.scrollTop=offsets.get(hash)||0;
}
async function boot(){
  if(db){
    db.auth.onAuthStateChange((event,next)=>{const old=session;session=next;if(event==='PASSWORD_RECOVERY')go('compte/nouveau');
      if(event==='SIGNED_OUT'&&old){personal={watchlist:[],archives:[],ratings:[]};if(route().startsWith('avis/')){intent({origin:route()});go('compte/connexion');}else setTimeout(render,0);}
    });
    const result=await db.auth.getSession();session=result.data.session;await sync();
  }
  if(badLink)history.replaceState(null,'','#compte/expire');
  else if(recoveryLink)history.replaceState(null,'','#compte/nouveau');
  window.addEventListener('hashchange',render);
  if(session && !route() && pending().origin)await resume();else await render();
}
boot();
