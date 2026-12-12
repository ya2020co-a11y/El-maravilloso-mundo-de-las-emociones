/* Recursos: guía en tres estados (intro → explanation → library) y filtros de la biblioteca de cuentos.
   La biblioteca se ve siempre bajo la portada; los botones del bocadillo solo bajan hasta ella.
   El estado vive en data-estado de .recursos; todo ocurre en esta misma página, sin recargar. */
(()=>{
  const raiz=document.querySelector('.recursos');
  const guia=document.getElementById('guia');
  const biblioteca=document.getElementById('biblioteca');
  const titulo=document.getElementById('biblioteca-titulo');
  const reducido=matchMedia('(prefers-reduced-motion: reduce)');
  const FUNDIDO=()=>reducido.matches?0:320;
  const espera=ms=>new Promise(r=>setTimeout(r,ms));
  let ocupado=false;

  const mostrarPaso=paso=>guia.querySelectorAll('.guia-paso').forEach(p=>{p.hidden=p.dataset.paso!==paso});

  async function irA(estado){
    if(ocupado||raiz.dataset.estado===estado)return;
    ocupado=true;
    const antes=raiz.dataset.estado;
    if(antes!=='library'){guia.classList.add('saliendo');await espera(FUNDIDO());}
    raiz.dataset.estado=estado;
    if(estado==='library'){
      guia.hidden=true;guia.classList.remove('saliendo');
      biblioteca.hidden=false;
      requestAnimationFrame(()=>{
        biblioteca.classList.add('visible');
        biblioteca.scrollIntoView({behavior:reducido.matches?'auto':'smooth',block:'start'});
        titulo.focus({preventScroll:true});
      });
    }else{
      if(antes==='library'){
        window.scrollTo({top:0,behavior:reducido.matches?'auto':'smooth'});
      }
      mostrarPaso(estado);
      guia.hidden=false;guia.classList.remove('entrando');void guia.offsetWidth;
      guia.classList.remove('saliendo');guia.classList.add('entrando');
      const boton=guia.querySelector(`.guia-paso[data-paso="${estado}"] .guia-boton`);
      if(boton&&document.activeElement&&document.activeElement!==document.body)boton.focus({preventScroll:true});
    }
    ocupado=false;
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(b){e.preventDefault();irA(b.dataset.ir);}});
  mostrarPaso('intro');guia.classList.add('entrando');

  /* Biblioteca: datos de recursos/books.json (sin modificar). Reglas del README: cada filtro es opcional;
     dentro de un grupo basta una etiqueta (O), entre grupos deben cumplirse todos (Y); edad: min <= edad <= max. */
  const COLOR={'Alegría':'#f2c94c','Tristeza':'#7fa7d6','Enfado':'#e0796b','Miedo':'#9c8bb8','Calma':'#8fbf9a','Amor':'#eaa0b4',
    'Sorpresa':'#f0a35e','Asco':'#9fbf6b','Frustración':'#d99a7a','Cariño':'#f1b8c4','Vergüenza':'#e8a3a0','Celos':'#a8c48a',
    'Envidia':'#b5c77c','Nerviosismo':'#c9b48f','Inquietud':'#b9a9c9'};
  const ORDEN_EMO=['Alegría','Tristeza','Enfado','Miedo','Calma','Amor','Sorpresa','Asco','Frustración','Cariño','Vergüenza','Celos','Envidia','Nerviosismo','Inquietud'];
  const activos={edad:new Set(),objetivos:new Set(),emociones:new Set()};
  const lista=document.getElementById('libros'), vacio=document.getElementById('sin-libros'), cargando=document.getElementById('cargando');
  const resultado=document.getElementById('resultado'), quitar=document.getElementById('quitar');
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
  const punto=c=>{const d=el('span','punto');d.style.background=COLOR[c]||'#cfc6b4';d.setAttribute('aria-hidden','true');return d;};
  const rutaPortada=r=>'recursos/'+r.replace(/\.(png|jpe?g)$/i,'.webp');

  function chips(grupo,opciones){
    const caja=document.querySelector(`.filtro[data-grupo="${grupo}"] .chips`);
    opciones.forEach(op=>{
      const b=el('button','chip');b.type='button';b.dataset.grupo=grupo;b.dataset.id=op.id;b.setAttribute('aria-pressed','false');
      if(grupo==='emociones')b.append(punto(op.id));
      b.append(op.nombre);caja.append(b);
    });
  }
  function tarjeta(l,i){
    const li=el('li','libro');li.style.setProperty('--n',i);li._libro=l;
    li.dataset.licencia=l.portada&&l.portada.licencia||'';
    const tapa=el('div','libro-tapa');
    const sinPortada=()=>{tapa.replaceChildren(el('span','libro-tapa-titulo',l.titulo));tapa.classList.add('sin-imagen');};
    if(l.portada&&l.portada.ruta){
      const img=new Image();img.src=rutaPortada(l.portada.ruta);img.alt=`Portada de «${l.titulo}»`;img.loading='lazy';img.decoding='async';
      img.addEventListener('error',sinPortada,{once:true});tapa.append(img);
    }else sinPortada();
    const cuerpo=el('div','libro-cuerpo');
    cuerpo.append(el('h3',null,l.titulo),el('p','libro-autor',l.autoria+(l.editorial?' · '+l.editorial:'')));
    const edad=el('p','libro-edad',`${l.edad_recomendada.min}–${l.edad_recomendada.max} años`);
    edad.title=l.edad_recomendada.tipo||'';cuerpo.append(edad,el('p','libro-resumen',l.descripcion));
    const obj=el('ul','libro-etiquetas');obj.setAttribute('aria-label','Objetivos educativos');
    l.objetivos.forEach(o=>{const t=el('li','et-obj'+(o===l.objetivo_principal?' principal':''),o);obj.append(t);});
    cuerpo.append(obj);
    if(l.emociones.length){
      const emo=el('p','libro-emociones');emo.setAttribute('aria-label','Emociones');
      l.emociones.forEach(e=>{const s=el('span','emo');s.append(punto(e),e);emo.append(s);});cuerpo.append(emo);
    }
    if(l.temas&&l.temas.length)cuerpo.append(el('p','libro-temas','Temas: '+l.temas.join(', ')));
    const f=(l.fuentes||[])[0];
    if(f&&f.url){const a=el('a','libro-fuente','Ficha bibliográfica');a.href=f.url;a.target='_blank';a.rel='noopener noreferrer';cuerpo.append(a);}
    li.append(tapa,cuerpo);return li;
  }
  const cumple=l=>
    (!activos.edad.size||[...activos.edad].some(e=>+e>=l.edad_recomendada.min&&+e<=l.edad_recomendada.max))&&
    (!activos.objetivos.size||l.objetivos.some(o=>activos.objetivos.has(o)))&&
    (!activos.emociones.size||l.emociones.some(e=>activos.emociones.has(e)));
  function aplicar(){
    let n=0;
    lista.querySelectorAll('.libro').forEach(li=>{const ok=cumple(li._libro);li.hidden=!ok;if(ok)n++;});
    vacio.hidden=n>0;resultado.textContent=n===1?'1 cuento':`${n} cuentos`;
    quitar.hidden=!Object.values(activos).some(s=>s.size);
  }
  document.querySelector('.filtros').addEventListener('click',e=>{
    const b=e.target.closest('.chip');if(!b)return;
    const s=activos[b.dataset.grupo], on=!s.has(b.dataset.id);
    on?s.add(b.dataset.id):s.delete(b.dataset.id);b.setAttribute('aria-pressed',String(on));aplicar();
  });
  quitar.addEventListener('click',()=>{Object.values(activos).forEach(s=>s.clear());document.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed','false'));aplicar();});

  fetch('recursos/books.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(datos=>{
    const libros=datos.books||[];
    const edades=[];for(let e=Math.min(...libros.map(l=>l.edad_recomendada.min));e<=Math.max(...libros.map(l=>l.edad_recomendada.max));e++)edades.push(e);
    chips('edad',edades.map(e=>({id:String(e),nombre:`${e} años`})));
    chips('objetivos',(datos.categorias||[]).map(c=>({id:c,nombre:c})));
    const rango=e=>{const i=ORDEN_EMO.indexOf(e);return i<0?999:i;};
    const emos=[...new Set(libros.flatMap(l=>l.emociones))].sort((a,b)=>rango(a)-rango(b)||a.localeCompare(b,'es'));
    chips('emociones',emos.map(e=>({id:e,nombre:e})));
    libros.forEach((l,i)=>lista.append(tarjeta(l,i)));
    const plantilla=document.getElementById('tarjeta-sugerencia');
    if(plantilla)lista.append(plantilla.content.firstElementChild.cloneNode(true));
    document.dispatchEvent(new CustomEvent('libros-listos'));
    cargando.remove();aplicar();
  }).catch(()=>{cargando.textContent='No se han podido cargar los cuentos. Vuelve a intentarlo más tarde.';});
})();
