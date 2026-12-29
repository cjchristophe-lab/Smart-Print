/* Validation commune : aucun prix sans date, magasin précis et source HTTPS. */
(function(g){
 const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const https=s=>{try{const u=new URL(String(s));return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 const number=v=>v==null||String(v).trim()===''?NaN:Number(String(v).replace(',','.'));
 const txt=(v,n=180)=>String(v??'').trim().slice(0,n);
 function validate(r){
 if(!r||typeof r!=='object')return null;
 const code=txt(r.ean??r.code??r.gtin), name=txt(r.nom??r.name),store=txt(r.magasin??r.store),retailer=txt(r.enseigne??r.retailer),storeId=txt(r.magasin_id??r.store_id??r.storeId,100),lat=number(r.latitude??r.lat),lon=number(r.longitude??r.lon),price=number(r.prix??r.price),date=txt(r.date),url=https(r.url??r.source_url),currency=txt(r.devise??r.currency??'EUR').toUpperCase(),channel=txt(r.canal??r.channel).toLowerCase(),per=txt(r.unite_prix??r.price_per??r.per??'UNIT').toUpperCase();
 if(!/^\d{8,14}$/.test(code)||!name||!store||!retailer||!storeId||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!Number.isFinite(price)||price<0||price>10000||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date>new Date().toISOString().slice(0,10)||!url||currency!=='EUR'||!['drive','magasin'].includes(channel)||!['UNIT','KILOGRAM','LITER','LITRE'].includes(per))return null;
 if(r.promotion===true||String(r.promotion).toLowerCase()==='true'||String(r.promotion)==='1'||r.stock===false||['false','0','out_of_stock','indisponible'].includes(String(r.stock).toLowerCase()))return null;
 return {code,name,store,retailer,storeId,lat,lon,price,date,url,channel,per,brand:txt(r.marque??r.brand),format:txt(r.format??r.quantity),city:txt(r.ville??r.city),image:https(r.image??r.image_url)};
 }
 function distance(a,b,c,d){let r=Math.PI/180;return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2)))}
 function nearby(rows,lat,lon,radius,dateMin){return rows.filter(r=>r.date>=dateMin&&distance(lat,lon,r.lat,r.lon)<=radius)}
 function matches(r,q){return /^\d{8,14}$/.test(q)?r.code.replace(/^0+/,'')===q.replace(/^0+/,''):norm(q).split(' ').filter(Boolean).every(w=>norm([r.name,r.brand,r.format].join(' ')).includes(w))}
 function toPrice(r,source){return {id:[source,r.retailer,r.storeId,r.channel,r.code,r.per,r.date].join('|'),product_code:r.code,product:{code:r.code,product_name:r.name,quantity:r.format},price:r.price,currency:'EUR',date:r.date,price_per:r.per,price_is_discounted:false,source_label:source,source_url:r.url,location:{smart_id:[r.retailer,r.storeId,r.channel].join('|'),osm_name:r.retailer+' · '+r.store+' · '+(r.channel==='drive'?'Drive':'Magasin'),osm_address_city:r.city,osm_lat:r.lat,osm_lon:r.lon}}}
 g.SmartPrice={validate,nearby,matches,toPrice,norm,number};
})(globalThis);
