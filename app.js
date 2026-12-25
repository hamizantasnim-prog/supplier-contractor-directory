import config from './firebase-config.js';
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const {initializeApp}=await import(V+'app.js');
const A=await import(V+'auth.js'), F=await import(V+'firestore.js');
const app=initializeApp(config), auth=A.getAuth(app), db=F.getFirestore(app);
const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const toast=m=>{$('#toast').textContent=m;setTimeout(()=>$('#toast').textContent='',3500)};
const DOMAIN='@scd.local', userName=()=>auth.currentUser.email.replace(DOMAIN,'');
const STATUS=['Active','Inactive'];
const contact=[['contactPerson','Contact person'],['phone','Telefon'],['whatsapp','WhatsApp'],['email','Email','email'],['address','Alamat','area']];
const T={
 suppliers:{label:'Suppliers',fields:[['name','Nama supplier'],...contact,
  ['category','Kategori','select',['Hardware','Electrical','Plumbing','Paint','Building Materials','Food & Beverage','Cleaning Supplies','Office Supplies','Hotel Equipment','Furniture','Chemical','Spare Parts','Others']],
  ['status','Status','select',STATUS],['terms','Payment terms','select',['Credit Term','Cash Term']],
  ['creditDays','Hari kredit (Credit Term: 7, 14, 30, 45, 60 atau lain)','number'],['creditLimit','Had kredit RM (pilihan)','number'],
  ['method','Cara bayaran','select',['','Cash','Online Transfer','DuitNow','Cheque','Other']],['conditions','Syarat bayaran','area'],['description','Keterangan','area'],['notes','Nota','area']]},
 contractors:{label:'Contractors',fields:[['name','Nama syarikat'],...contact,
  ['category','Servis','select',['Electrical','Plumbing','Air Conditioning','Waterproofing','Civil & Structural','Painting','Carpentry','Pest Control','Fire Protection','General Maintenance','Lift Maintenance','CCTV & Security','Networking','Roofing','Others']],
  ['areas','Kawasan servis'],['status','Status','select',STATUS],['description','Keterangan','area'],['notes','Nota','area']]},
 products:{label:'Products',fields:[['name','Nama produk'],['categoryId','Kategori','ref','categories'],['brand','Brand'],['model','Model'],['spec','Spesifikasi'],['unit','Unit'],['usage','Lokasi penggunaan','multi','usageLocations'],['image','URL gambar'],['description','Keterangan','area'],['notes','Nota','area']]},
 categories:{label:'Categories',fields:[['name','Nama kategori']]},
 usageLocations:{label:'Lokasi',fields:[['name','Nama lokasi']]}
};
const data={}; let role='viewer', page='dashboard', filter='', subs=[];
const canEdit=()=>role!=='viewer', get=(c,id)=>(data[c]||[]).find(x=>x.id===id);
const nameOf=(c,id)=>get(c,id)?.name||'';
const links=(k,id)=>(data.productSuppliers||[]).filter(l=>l[k]===id);
const terms=s=>s.terms==='Credit Term'?`Credit ${s.creditDays||'?'} Days`:'Cash Term';
const badge=(t,c='')=>`<span class="tag ${c}">${esc(t)}</span>`;
function text(c,x){let t=Object.values(x).filter(v=>typeof v==='string').join(' ');
 if(c==='suppliers')t+=' '+terms(x)+links('supplierId',x.id).map(l=>nameOf('products',l.productId)).join(' ');
 if(c==='products')t+=' '+nameOf('categories',x.categoryId)+' '+(x.usage||[]).map(i=>nameOf('usageLocations',i)).join(' ')+' '+links('productId',x.id).map(l=>nameOf('suppliers',l.supplierId)).join(' ');
 return t.toLowerCase()}
const row=(c,x)=>`<div class="row" tabindex="0" data-open="${c}:${x.id}"><div><b>${esc(x.name)}</b><br><small>${esc([x.category||nameOf('categories',x.categoryId),x.brand,x.phone].filter(Boolean).join(', '))}</small></div><div>${c==='suppliers'?badge(terms(x),x.terms==='Cash Term'?'gold':''):''}${x.status?badge(x.status,x.status==='Inactive'?'grey':''):''}</div></div>`;
const list=(c,a)=>a.length?a.map(x=>row(c,x)).join(''):'<p class="card">Tiada rekod. Tambah rekod baharu atau ubah carian.</p>';
function render(){
 const q=$('#q').value.trim().toLowerCase();
 $('#nav').innerHTML=['dashboard',...Object.keys(T)].map(k=>`<a href="#${k}" class="${k===page?'on':''}">${T[k]?.label||'Dashboard'}</a>`).join('');
 let h='';
 if(q){for(const c in T){const a=(data[c]||[]).filter(x=>text(c,x).includes(q));if(a.length)h+=`<h2>${T[c].label}</h2>${list(c,a)}`}h=h||'<p class="card">Tiada padanan.</p>'}
 else if(page==='dashboard'){const s=data.suppliers||[],n=c=>(data[c]||[]).length;
  h='<h2>Dashboard</h2><div class="stats">'+[['Suppliers',s.length],['Contractors',n('contractors')],['Kategori',n('categories')],['Produk',n('products')],['Active',s.filter(x=>x.status==='Active').length],['Inactive',s.filter(x=>x.status==='Inactive').length],['Credit Term',s.filter(x=>x.terms==='Credit Term').length],['Cash Term',s.filter(x=>x.terms==='Cash Term').length]].map(([l,v])=>`<div><span class="num">${v}</span>${l}</div>`).join('')+'</div>';
  if(canEdit())h+='<div class="bar">'+['suppliers','contractors','products','categories'].map(c=>`<button class="btn" data-add="${c}">Tambah ${T[c].label}</button>`).join('')+'</div>';
  for(const c of ['suppliers','contractors','products'])h+=`<h2>${T[c].label} terkini</h2>`+list(c,[...(data[c]||[])].sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0)).slice(0,3))}
 else{let a=[...(data[page]||[])].sort((x,y)=>x.name.localeCompare(y.name));
  const opts=page==='suppliers'?['Credit Term','Cash Term',...[7,14,30,45,60].map(d=>`Credit ${d} Days`),...STATUS]:page==='products'?(data.categories||[]).map(x=>x.name):[];
  if(filter)a=a.filter(x=>page==='products'?nameOf('categories',x.categoryId)===filter:[x.status,x.terms,terms(x)].includes(filter));
  h=`<h2>${T[page].label}</h2><div class="bar">${canEdit()?`<button class="btn" data-add="${page}">Tambah</button>`:''}${opts.length?`<select id="filter"><option value="">Semua</option>${opts.map(o=>`<option ${o===filter?'selected':''}>${esc(o)}</option>`).join('')}</select>`:''}<button class="btn ghost" data-csv="${page}">Export CSV</button>${role==='admin'?'<button class="btn ghost" data-backup>Backup JSON</button>':''}</div>${list(page,a)}`}
 $('#view').innerHTML=h}
const show=h=>{$('#modal').innerHTML=h+'<button class="btn ghost" data-close>Tutup</button>';if(!$('#modal').open)$('#modal').showModal()};
function form(c,id){const x=id?get(c,id):{};
 const input=([k,l,t='text',o])=>{const v=x[k]??'';let el;
  if(t==='area')el=`<textarea name="${k}">${esc(v)}</textarea>`;
  else if(t==='select')el=`<select name="${k}">${o.map(i=>`<option ${i===v?'selected':''}>${i}</option>`).join('')}</select>`;
  else if(t==='ref')el=`<select name="${k}"><option value="">Pilih</option>${(data[o]||[]).map(i=>`<option value="${i.id}" ${i.id===v?'selected':''}>${esc(i.name)}</option>`).join('')}</select>`;
  else if(t==='multi')el=`<select name="${k}" multiple>${(data[o]||[]).map(i=>`<option value="${i.id}" ${(x[k]||[]).includes(i.id)?'selected':''}>${esc(i.name)}</option>`).join('')}</select>`;
  else el=`<input name="${k}" type="${t}" value="${esc(v)}" ${k==='name'?'required':''}>`;
  return `<label>${l}${el}</label>`};
 show(`<h2>${id?'Edit':'Tambah'} ${T[c].label}</h2><form data-save="${c}:${id||''}">${T[c].fields.map(input).join('')}<button class="btn">Simpan</button></form>`)}
function detail(c,id){const x=get(c,id);if(!x)return $('#modal').close();
 let h=`<h2>${esc(x.name)}</h2><small>ID: ${x.id}</small>`;
 if(x.image?.startsWith('https://'))h+=`<img src="${esc(x.image)}" alt="" style="max-width:100%">`;
 h+='<dl>'+T[c].fields.map(([k,l,t,o])=>{const v=t==='ref'?nameOf(o,x[k]):t==='multi'?(x[k]||[]).map(i=>nameOf(o,i)).join(', '):x[k];return v?`<dt>${l}</dt><dd>${esc(v)}</dd>`:''}).join('')+'</dl><div class="bar">';
 const wa=String(x.whatsapp||'').replace(/\D/g,'').replace(/^0/,'60');
 if(wa)h+=`<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent('Assalamualaikum, saya dari bahagian Purchasing. Saya ingin membuat pertanyaan berkenaan produk atau perkhidmatan yang dibekalkan oleh pihak tuan.')}">Chat WhatsApp</a>`;
 if(x.phone)h+=`<a class="btn" href="tel:${esc(x.phone)}">Call</a><button class="btn ghost" data-copy="${esc(x.phone)}">Salin nombor</button>`;
 h+=`<button class="btn ghost" data-copy="${esc([x.name,x.contactPerson,x.phone,x.email,x.address].filter(Boolean).join('\n'))}">Salin butiran</button>`;
 if(canEdit())h+=`<button class="btn" data-edit="${c}:${id}">Edit</button>`;
 if(role==='admin')h+=`<button class="btn ghost" data-del="${c}:${id}">Padam</button>`;
 h+='</div>';
 if(c==='products'||c==='suppliers'){const P=c==='products',k=P?'productId':'supplierId',other=P?'suppliers':'products',ok=P?'supplierId':'productId';
  h+=`<h3>${P?'Supplier dan alternatif':'Produk dibekalkan'}</h3>`+links(k,id).sort((a,b)=>b.preferred-a.preferred).map(l=>{const o=get(other,l[ok]);return o?row(other,o)+`<div class="bar">${l.preferred?badge('Preferred Supplier','gold'):''}${canEdit()?`<button class="btn ghost" data-pref="${l.id}">${l.preferred?'Buang preferred':'Jadikan preferred'}</button><button class="btn ghost" data-unlink="${l.id}">Buang hubungan</button>`:''}</div>`:''}).join('');
  if(canEdit())h+=`<div class="bar"><select id="pick">${(data[other]||[]).map(o=>`<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select><button class="btn" data-link="${c}:${id}">Assign</button></div>`}
 if(c==='usageLocations'){h+='<h3>Produk di lokasi ini</h3>'+list('products',(data.products||[]).filter(p=>p.usage?.includes(id)))}
 const hc={suppliers:'supplierHistory',contractors:'contractorHistory'}[c];
 if(hc)h+='<h3>Sejarah</h3><dl>'+(data[hc]||[]).filter(e=>e.refId===id).sort((a,b)=>(b.timestamp?.seconds||0)-(a.timestamp?.seconds||0)).map(e=>`<dt>${e.timestamp?.toDate().toLocaleString('ms-MY')||''}, ${esc(e.updatedBy)}</dt><dd>${esc(e.activity)}: ${esc(e.previous)} → ${esc(e.next)}</dd>`).join('')+'</dl>';
 $('#modal').dataset.cur=c+':'+id;show(h)}
const log=(b,c,refId,activity,previous='',next='')=>{const h={suppliers:'supplierHistory',contractors:'contractorHistory'}[c];if(h)b.set(F.doc(F.collection(db,h)),{refId,activity,previous,next,updatedBy:userName(),timestamp:F.serverTimestamp()})};
async function write(fn){if(!navigator.onLine){toast('Offline: tidak disimpan.');return false}
 try{const b=F.writeBatch(db);fn(b);await b.commit();toast('Disimpan');return true}catch(e){toast('Gagal: '+e.code);return false}}
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;
 if(f.id==='loginForm'){try{await A.signInWithEmailAndPassword(auth,f.username.value.trim().toLowerCase()+DOMAIN,f.password.value)}catch{toast('Username atau kata laluan salah')}return}
 const [c,id]=f.dataset.save.split(':'),old=id?get(c,id):{},d={};
 for(const [k,,t] of T[c].fields)d[k]=t==='multi'?[...f.elements[k].selectedOptions].map(o=>o.value):f.elements[k].value.trim();
 if((data[c]||[]).some(x=>x.id!==id&&x.name.toLowerCase()===d.name.toLowerCase())&&!confirm('Nama ini sudah wujud. Simpan juga?'))return;
 const ref=id?F.doc(db,c,id):F.doc(F.collection(db,c)),me=userName();
 if(await write(b=>{b.set(ref,{...d,updatedAt:F.serverTimestamp(),updatedBy:me,...(id?{}:{createdAt:F.serverTimestamp(),createdBy:me})},{merge:true});
  if(!id)log(b,c,ref.id,'Rekod dicipta','',d.name);else for(const [k,l] of T[c].fields)if(String(old[k]??'')!==String(d[k]))log(b,c,id,l+' diubah',String(old[k]??''),String(d[k]))}))$('#modal').close()});
const download=(n,s,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type}));a.download=n;a.click()};
const reopen=()=>setTimeout(()=>detail(...$('#modal').dataset.cur.split(':')),100);
document.addEventListener('click',async e=>{const el=e.target.closest('[data-open],[data-add],[data-edit],[data-del],[data-close],[data-copy],[data-link],[data-unlink],[data-pref],[data-csv],[data-backup]');if(!el)return;const d=el.dataset;
 if('close'in d)$('#modal').close();
 else if(d.open)detail(...d.open.split(':'));
 else if(d.add)form(d.add);
 else if(d.edit)form(...d.edit.split(':'));
 else if('copy'in d){await navigator.clipboard.writeText(d.copy);toast('Disalin')}
 else if(d.del){const [c,id]=d.del.split(':');
  if(c==='categories'&&data.products.some(p=>p.categoryId===id))return toast('Kategori masih digunakan oleh produk');
  if(confirm('Padam rekod ini?')&&await write(b=>{b.delete(F.doc(db,c,id));[...links('productId',id),...links('supplierId',id)].forEach(l=>b.delete(F.doc(db,'productSuppliers',l.id)));
   if(c==='usageLocations')data.products.filter(p=>p.usage?.includes(id)).forEach(p=>b.update(F.doc(db,'products',p.id),{usage:F.arrayRemove(id)}));log(b,c,id,'Rekod dipadam')}))$('#modal').close()}
 else if(d.link){const [c,id]=d.link.split(':'),o=$('#pick').value;if(!o)return;const [p,s]=c==='products'?[id,o]:[o,id];
  if(links('productId',p).some(l=>l.supplierId===s))return toast('Sudah dihubungkan');
  if(await write(b=>{b.set(F.doc(db,'productSuppliers',p+'_'+s),{productId:p,supplierId:s,preferred:false});log(b,'suppliers',s,'Produk ditambah','',nameOf('products',p))}))reopen()}
 else if(d.unlink||d.pref){const l=get('productSuppliers',d.unlink||d.pref);
  if(await write(b=>{if(d.unlink){b.delete(F.doc(db,'productSuppliers',l.id));log(b,'suppliers',l.supplierId,'Produk dibuang',nameOf('products',l.productId))}
   else links('productId',l.productId).forEach(x=>b.update(F.doc(db,'productSuppliers',x.id),{preferred:x.id===l.id&&!l.preferred}))}))reopen()}
 else if(d.csv){const c=d.csv,keys=T[c].fields.map(f=>f[0]),cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`};
  download(c+'.csv','\ufeff'+[['id',...keys],...(data[c]||[]).map(x=>[x.id,...T[c].fields.map(([k,,t,o])=>t==='ref'?nameOf(o,x[k]):t==='multi'?(x[k]||[]).map(i=>nameOf(o,i)).join('; '):x[k])])].map(r=>r.map(cell).join(',')).join('\n'),'text/csv')}
 else if('backup'in d)download('backup.json',JSON.stringify(data,null,1),'application/json')});
document.addEventListener('change',e=>{if(e.target.id==='filter'){filter=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.open)e.target.click()});
$('#q').oninput=render;
onhashchange=()=>{page=T[location.hash.slice(1)]?location.hash.slice(1):'dashboard';filter='';$('#q').value='';render()};
const setTheme=t=>{document.documentElement.dataset.theme=t;try{localStorage.theme=t}catch{}};
setTheme(localStorage.theme||'light');
$('#theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
$('#logout').onclick=()=>A.signOut(auth);
$('#forgot').onclick=()=>toast('Sila hubungi Admin untuk reset kata laluan');
const net=()=>$('#offline').hidden=navigator.onLine;ononline=onoffline=net;net();
A.onAuthStateChanged(auth,async u=>{subs.forEach(s=>s());subs=[];for(const k in data)delete data[k];$('#login').hidden=!!u;$('#shell').hidden=!u;if(!u){$('#modal').close();return}
 try{role=(await F.getDoc(F.doc(db,'users',u.uid))).data()?.role||'viewer'}catch{role='viewer'}
 for(const c of [...Object.keys(T),'productSuppliers','supplierHistory','contractorHistory'])subs.push(F.onSnapshot(F.collection(db,c),s=>{data[c]=s.docs.map(d=>({...d.data(),id:d.id}));render()},e=>toast(c+': '+e.code)));
 onhashchange()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');
