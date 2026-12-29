import '../price-data.js';
const {validate,nearby,matches}=globalThis.SmartPrice;
const MAX=2*1024*1024;
async function load(env){
 if(!env.CATALOG_URL)return [];
 const u=new URL(env.CATALOG_URL);
 if(u.protocol!=='https:'||u.username||u.password)throw Error('URL invalide');
 const headers={Accept:'application/json'};
 if(env.CATALOG_TOKEN)headers.Authorization='Bearer '+env.CATALOG_TOKEN;
 const res=await fetch(u,{headers,redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw Error('Source indisponible');
 if(Number(res.headers.get('content-length'))>MAX)throw Error('Flux trop volumineux');
 const reader=res.body.getReader(), chunks=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>MAX){await reader.cancel();throw Error('Flux trop volumineux')}chunks.push(value)}
 const buf=new Uint8Array(size);let offset=0;for(const c of chunks){buf.set(c,offset);offset+=c.length}
 const data=JSON.parse(new TextDecoder().decode(buf)),rows=Array.isArray(data)?data:data.products;
 if(!Array.isArray(rows)||rows.length>10000)throw Error('Format non accepté');
 return rows.map(validate).filter(Boolean);
}
export default {async fetch(req,env){
 const origin=req.headers.get('Origin'), allowed=env.ALLOWED_ORIGIN||'';
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin'};
 if(origin&&origin===allowed)headers['Access-Control-Allow-Origin']=origin;
 const send=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(origin&&origin!==allowed)return send({error:'Origine non autorisée'},403);
 if(req.method!=='GET')return send({error:'GET uniquement'},405);
 const u=new URL(req.url);
 if(u.pathname==='/health')return send({version:5,configured:!!env.CATALOG_URL});
 if(!['/catalog','/prices'].includes(u.pathname))return send({error:'Route inconnue'},404);
 if(!env.CATALOG_URL)return send({configured:false,rows:[],message:'Aucun flux de catalogue autorisé configuré'});
 try{
 let rows=await load(env),q=u.searchParams.get('q')||'';
 if(u.pathname==='/catalog'){
 if(q.length<3||q.length>100)return send({error:'Recherche invalide'},400);
 rows=rows.filter(r=>matches(r,q));return send({configured:true,rows:rows.slice(0,30),truncated:rows.length>30});
 }
 const lat=Number(u.searchParams.get('lat')),lon=Number(u.searchParams.get('lon')),radius=Number(u.searchParams.get('radius')),date=u.searchParams.get('date')||'';
 if(!['lat','lon','radius'].every(k=>u.searchParams.has(k))||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!(radius>=1&&radius<=50)||!/^\d{4}-\d{2}-\d{2}$/.test(date))return send({error:'Zone invalide'},400);
 const codes=(u.searchParams.get('codes')||'').split(',').filter(Boolean);if(codes.length>60||codes.some(c=>!/^\d{8,14}$/.test(c)))return send({error:'Codes invalides'},400);
 rows=nearby(rows,lat,lon,radius,date);if(codes.length)rows=rows.filter(r=>codes.some(c=>matches(r,c)));
 return send({configured:true,rows:rows.slice(0,1000),truncated:rows.length>1000});
 }catch{return send({error:'Flux autorisé inaccessible ou mal formaté'},502)}
}};
