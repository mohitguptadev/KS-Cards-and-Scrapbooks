export const $=id=>document.getElementById(id)
export const price=p=>Number(p.price)>0?'₹'+Number(p.price).toLocaleString('en-IN'):'Price on enquiry'
export const url=p=>'/pages/product.html?id='+encodeURIComponent(p.id)
export function imageURL(raw){
 const s=String(raw||'').trim().replaceAll('\\','/').replace(/^(\.\.\/|\.\/|\/)+/,'')
 if(s.startsWith('images/')&&!s.includes('..'))return '/'+s
 try{const u=new URL(s);if(u.protocol==='https:')return u.href}catch{}
 return ''
}
export function picture(img,p){
 img.alt=p.name||'Handmade gift';img.onerror=()=>{img.onerror=null;img.src='/images/logo.jpg';img.alt='Photo unavailable'}
 img.src=imageURL(p.image)||'/images/logo.jpg'
}
export function resultCard(p,admin=false){
 const card=document.createElement('article')
 card.className=admin?'admin-product-card':'shop-card'
 const root=admin?card:document.createElement('a')
 if(!admin){root.href=url(p);card.append(root)}
 root.innerHTML='<div><img loading="lazy" alt=""></div><div><span class="available-tag"></span><h3></h3><small></small><p></p><div class="priceKS"></div></div>'
 const [photo,info]=root.children
 photo.className=admin?'admin-product-image':'shop-card-image'
 info.className=admin?'admin-product-info':'shop-card-content'
 picture(photo.firstChild,p)
 const [tag,title,meta,desc,cost]=info.children
 tag.textContent=p.available?'AVAILABLE':'COMING SOON'
 if(!p.available)tag.classList.add('soon')
 title.textContent=p.name
 meta.textContent=[p.category,p.subcategory].filter(Boolean).join(' · ')
 desc.textContent=p.description
 cost.textContent=price(p)
 if(admin){
 const buttons=document.createElement('div');buttons.className='admin-card-buttons'
 buttons.innerHTML='<a target="_blank" rel="noopener">View ↗</a><button class="edit-btn">Edit</button><button class="delete-btn">Delete</button>'
 buttons.firstChild.href=url(p);buttons.querySelectorAll('button').forEach(b=>b.dataset.id=p.id);info.append(buttons)
 }else cost.insertAdjacentHTML('beforeend','<span class="shop-link">Details →</span>')
 return card
}
export function selectProducts(items,search,category,status,sort){
 const terms=search.toLowerCase().trim().split(/\s+/)
 return items.filter(p=>{
 const data=[p.name,p.category,p.subcategory,p.description].join(' ').toLowerCase()
 return terms.every(t=>data.includes(t))&&(!category||p.category===category)&&(!status||!!p.available===(status==='yes'))
 }).sort((a,b)=>{
 if(sort==='az')return String(a.name).localeCompare(b.name)
 if(sort==='asc'||sort==='desc'){
 if(!+a.price||!+b.price)return Number(!+a.price)-Number(!+b.price)
 return (a.price-b.price)*(sort==='asc'?1:-1)
 }
 return Number(!!b.available)-Number(!!a.available)
 })
}
export function catalogue(grid,admin=false){
 let all=[]
 const fields=['ksSearch','ksCat','ksStock','ksSort'].map($)
 const refresh=()=>{
 const results=selectProducts(all,...fields.map(f=>f.value))
 grid.replaceChildren(...results.map(p=>resultCard(p,admin)))
 $('matches').textContent=results.length+' of '+all.length+' products'
 if(!results.length)grid.innerHTML='<div class="ksEmpty">'+(all.length?'No matching products. Try another search or reset your filters.':admin?'Add your first product above.':'Explore our <a href="/pages/resin-art.html">resin collection</a> or contact us for a custom design.')+'</div>'
 }
 fields.forEach(f=>f.oninput=refresh)
 $('ksClear').onclick=()=>{fields.forEach(f=>f.value='');refresh();fields[0].focus()}
 return list=>{
 all=list
 const cat=fields[1],value=cat.value
 const categories=[...new Set(all.map(p=>p.category).filter(Boolean))].sort()
 cat.replaceChildren(new Option('All categories',''),...categories.map(c=>new Option(c,c)))
 cat.value=categories.includes(value)?value:''
 refresh()
 }
}
