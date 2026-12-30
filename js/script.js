const menu = document.querySelector('#menuToggle'), links = document.querySelector('#navLinks');
if(menu && links){
 const toggle=open=>{links.classList.toggle('active',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Close menu':'Open menu');menu.textContent=open?'×':'☰'}
 menu.onclick=()=>toggle(!links.classList.contains('active'));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('active')){toggle(false);menu.focus()}});
 for(const a of links.querySelectorAll('a'))if(a.pathname===location.pathname.replace('/index.html','/'))a.setAttribute('aria-current','page')
}
for(const image of document.querySelectorAll('.gallery-item img')){
 const b=document.createElement('button');image.replaceWith(b);b.append(image);b.setAttribute('aria-label','Enlarge '+image.alt)
 b.onclick=()=>{const d=document.createElement('dialog');d.className='lightKS';d.innerHTML='<button aria-label="Close image">×</button>';d.append(image.cloneNode());document.body.append(d);d.onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()}
}
