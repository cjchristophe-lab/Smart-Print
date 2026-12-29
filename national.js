/* Estimations nationales : médiane des derniers prix par magasin et EAN.
   Aucun prix national ne devient un tarif local. */
(function(g){
 const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const code=s=>String(s??'').trim().replace(/^0+/,'');
 const itemCode=i=>/^\d{8,14}$/.test(String(i.code||i.name||'').trim())?code(i.code||i.name):'';
 function retailer(name,brand=''){
  const n=norm(name)+' '+norm(brand);
  if(/\bcarrefour\b/.test(n)){if(/\b(city|express|contact|montagne)\b/.test(n))return 'Carrefour proximité';if(/\bmarket\b/.test(n))return 'Carrefour Market';return 'Carrefour'}
  if(/\bleclerc\b/.test(n)){if(/\bexpress\b/.test(n))return 'E.Leclerc Express';return 'E.Leclerc'}
  if(/\bauchan\b/.test(n)){if(/\b(supermarche|supermarket|city|my auchan|a2pas)\b/.test(n))return 'Auchan Supermarché';return 'Auchan'}
  if(/\bintermarche\b/.test(n)){if(/\b(express|contact)\b/.test(n))return 'Intermarché proximité';return 'Intermarché'}
  if(/\b(hyper u)\b/.test(n))return 'Hyper U';if(/\b(super u|courses u)\b/.test(n))return 'Super U';if(/\b(u express|utile|marche u)\b/.test(n))return 'U proximité';
  for(const [key,label] of [['lidl','Lidl'],['aldi','Aldi'],['monoprix','Monoprix'],['franprix','Franprix'],['casino','Casino'],['netto','Netto'],['g20','G20'],['match','Match'],['proxi','Proxi'],['vival','Vival'],['diagonal','Diagonal'],['spar','Spar'],['picard','Picard']])if(new RegExp('\\b'+key+'\\b').test(n))return label;
  return '';
 }
 function pack(p){const q=Number(p?.product_quantity),u=String(p?.product_quantity_unit||'').toLowerCase(),f={mg:1e-6,g:.001,kg:1,ml:.001,cl:.01,dl:.1,l:1};if(q>0&&f[u])return {size:q*f[u],unit:['mg','g','kg'].includes(u)?'kg':'l'};const m=String(p?.quantity||'').trim().match(/^(\d+(?:[.,]\d+)?)\s*(mg|kg|g|ml|cl|dl|l)$/i);if(!m)return null;return {size:Number(m[1].replace(',','.'))*f[m[2].toLowerCase()],unit:['mg','g','kg'].includes(m[2].toLowerCase())?'kg':'l'}}
 function cost(i,p){const price=Number(p.price),q=Number(i.amount),per=String(p.price_per||'UNIT').toUpperCase();if(p.price==null||p.price===''||!Number.isFinite(price)||price<0||!Number.isFinite(q)||q<=0)return null;let count;if(per==='UNIT'&&i.unit==='unit')count=Math.ceil(q);else if((per==='KILOGRAM'&&i.unit==='kg')||(['LITER','LITRE'].includes(per)&&i.unit==='l'))count=q;else if(per==='UNIT'){const z=pack(p.product);if(!z||z.unit!==i.unit||!z.size)return null;count=Math.ceil(q/z.size-1e-8)}else return null;return Math.round(price*count*100)/100}
 const med=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2};
 function estimate(items,records,dateMin,dateMax=new Date().toISOString().slice(0,10)){
  const byCode=new Map();for(const p of records){const c=code(p.product_code||p.product?.code),loc=p.location||{},brand=retailer(loc.osm_name,loc.osm_brand),id=loc.osm_id?String(loc.osm_type||'').toLowerCase()+':'+loc.osm_id:loc.id??p.location_id;if(!c||!brand||!id||String(loc.osm_address_country_code||'').toUpperCase()!=='FR'||p.currency!=='EUR'||p.price_is_discounted||p.duplicate_of||!/^\d{4}-\d{2}-\d{2}$/.test(p.date||'')||p.date<dateMin||p.date>dateMax||p.price==null||p.price===''||!Number.isFinite(Number(p.price))||Number(p.price)<0)continue;
   if(!byCode.has(c))byCode.set(c,[]);byCode.get(c).push({p,brand,id:String(id)});
  }
  const groups=new Map();
  for(const i of items){const c=itemCode(i);if(!c)continue;const latest=new Map();for(const x of byCode.get(c)||[]){const total=cost(i,x.p);if(total==null)continue;const k=x.brand+'|'+x.id,old=latest.get(k);if(!old||x.p.date>old.p.date||(x.p.date===old.p.date&&Number(x.p.id)>Number(old.p.id)))latest.set(k,{...x,total})}
   const brands=new Map();for(const x of latest.values()){if(!brands.has(x.brand))brands.set(x.brand,[]);brands.get(x.brand).push(x)}
   for(const [brand,samples] of brands){if(!groups.has(brand))groups.set(brand,{brand,offers:new Map()});const values=samples.map(x=>x.total),dates=samples.map(x=>x.p.date).sort();groups.get(brand).offers.set(i.id,{total:Math.round(med(values)*100)/100,min:Math.min(...values),max:Math.max(...values),count:samples.length,oldest:dates[0],newest:dates.at(-1),samples:samples.sort((a,b)=>b.p.date.localeCompare(a.p.date)).map(x=>({id:x.p.id,store:x.p.location.osm_name||brand,city:x.p.location.osm_address_city||'',date:x.p.date,total:x.total}))})}
  }
  return [...groups.values()].map(g=>({...g,total:Math.round([...g.offers.values()].reduce((s,p)=>s+p.total,0)*100)/100,coverage:g.offers.size,complete:g.offers.size===items.length&&items.length>0})).sort((a,b)=>Number(b.complete)-Number(a.complete)||(a.complete&&b.complete?a.total-b.total:b.coverage-a.coverage)||a.brand.localeCompare(b.brand));
 }
 g.NationalPrice={retailer,itemCode,estimate};
})(globalThis);
