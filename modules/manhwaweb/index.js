'use strict';
(() => {
 const base='https://manhwaweb.com', api='https://api.manhwaweb.com';
 const headers={Accept:'application/json',Referer:base+'/',Origin:base};
 const slug=x=>String(x||'').split(/[?#]/)[0].replace(/\/$/,'').split('/').pop();
 const url=x=>typeof x==='string'&&x.startsWith('https://')?x:'';
 async function get(path){const r=await globalThis.fetchv2(api+path,headers,'GET',null,{followRedirects:true,maxBytesHint:2097152,responseClass:'json'});if(!r||r.ok===false||r.bodyDropped||Number(r.status)>=400)throw new Error('ManhwaWeb HTTP '+(r?.status||'error'));return typeof r.body==='string'&&r.body?JSON.parse(r.body):await r.json();}
 function card(x){const id=slug(x.real_id||x.id_rel||x.link),title=x.the_real_name||x.name_esp||x.name_manhwa||x.name;return id&&title?{id,title,href:base+'/manhwa/'+encodeURIComponent(id),image:url(x._imagen||x.imagen||x.img)}:null;}
 function cards(xs){return [...new Map((xs||[]).map(card).filter(Boolean).map(x=>[x.id,x])).values()];}
 async function searchResults(query,page=1){const q=typeof query==='object'?query.text||query.query||'':query||'';const d=await get('/manhwa/library?buscar='+encodeURIComponent(q)+'&page='+Math.max(0,Number(page)-1));return {items:cards(d.data),hasMore:!!d.next};}
 async function details(id){return get('/manhwa/see/'+encodeURIComponent(slug(id)));}
 async function extractDetails(id){const d=await details(id);return {...card(d),description:d._sinopsis||'',author:(d.autor||[]).map(x=>x.name).join(', '),artist:(d.artista||[]).map(x=>x.name).join(', '),genres:(d._categoris||[]).flatMap(x=>Object.values(x)),status:d._status||''};}
 async function extractChapters(id){const d=await details(id);return (d.chapters||[]).flatMap(c=>(c.versions||[]).filter(v=>v.create!=null&&v.link).map(v=>({id:slug(v.link),title:'Capítulo '+c.chapter,number:Number(c.chapter),language:'es'}))).sort((a,b)=>b.number-a.number);}
 async function extractImages(id){const d=await get('/chapters/see_new/'+encodeURIComponent(slug(id)));return (d.img||[]).map(url).filter(Boolean).map(url=>({url,headers:{Referer:base+'/'}}));}
 async function popular(page=1){if(page>1)return {items:[],hasMore:false};const d=await get('/manhwa/nuevos');return {items:cards(d.top?.manhwas_esp),hasMore:false};}
 async function latest(page=1){if(page>1)return {items:[],hasMore:false};const d=await get('/latest/new-manhwa');return {items:cards(d.manhwas?.manhwas_esp),hasMore:false};}
 async function discoveryHome(){const [p,l]=await Promise.all([popular(),latest()]);return {sections:[{id:'popular',title:'Populares',items:p.items},{id:'latest',title:'Novedades',items:l.items}]};}
 async function discoveryFeed(id,page=1){return id==='latest'?latest(page):popular(page);}
 const handlers={searchResults,extractDetails,extractChapters,extractImages,popular,latest,discoveryHome,discoveryFeed};globalThis.SynthetiqModule=handlers;Object.assign(globalThis,handlers);
})();
