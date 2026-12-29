const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
function el(){return {value:'',textContent:'',hidden:false,style:{},checked:false,children:[],classList:{toggle(){}},setAttribute(){},addEventListener(){},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},querySelectorAll(){return []},scrollIntoView(){}}}
const els=new Map(),document={getElementById(id){if(!els.has(id))els.set(id,el());return els.get(id)},createElement:el,querySelectorAll(){return []}};
const sandbox={document,localStorage:{getItem(){return null},setItem(){}},window:{addEventListener(){}},navigator:{},location:{protocol:'http:'},URL,URLSearchParams,Intl,Date,Math,console,setTimeout,clearTimeout,fetch:async()=>{throw Error('offline')}};
vm.createContext(sandbox);for(const file of ['price-data.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),sandbox,{filename:file});
vm.runInContext(`
const testDate=new Date().toISOString().slice(0,10);
const csv='nom;ean;enseigne;magasin;magasin_id;latitude;longitude;prix;date;url;canal\\nProduit test;1234567890123;Enseigne test;A;A;43.55;6.94;2.50;'+testDate+';https://example.com/a;drive\\nProduit test;1234567890123;Enseigne test;B;B;43.55;6.94;3.50;'+testDate+';https://example.com/b;drive\\nProduit test;1234567890123;Enseigne test;C;C;43.55;6.94;;'+testDate+';https://example.com/c;drive';
state.catalog=parseCatalog(csv);pos={lat:43.55,lon:6.94};add('Produit test',2,'unit',state.catalog[0]);
`,sandbox);
(async()=>{const result=await vm.runInContext('catalogPrices(pos,10,dateCut())',sandbox);assert.equal(result.all.length,2);sandbox.testPrices=result.all;const groups=vm.runInContext('compute(todo(),testPrices,mergeShops(testPrices.map(p=>fromLocation(p.location,pos))),[],pos)',sandbox);assert.deepEqual(Array.from(groups,g=>g.total).sort((a,b)=>a-b),[5,7]);assert(groups.every(g=>g.complete));assert.equal(groups[0].offers.values().next().value.source_label,'Catalogue importé');console.log('Tests interface logique OK : import CSV, EAN, multiplication des quantités, tri des prix, exclusion du prix absent. DOM simulé, pas de test visuel.')})().catch(e=>{console.error(e);process.exit(1)});
