import {db} from './firebase-config.js'
import {doc,getDoc} from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js'
import {$,picture,price} from './catalog.js'
const id=new URLSearchParams(location.search).get('id')
const link=$('whatsappButton'),note=$('ksNote').querySelector('textarea')
function missing(text){
 $('productName').textContent=text;$('productDescription').textContent='Return to the shop to explore other gifts.'
}
async function load(){
 if(!id||id.includes('/'))return missing('Product not found')
 try{
 const snap=await getDoc(doc(db,'products',id))
 if(!snap.exists())return missing('Product not found')
 const p=snap.data()
 document.title=p.name+' | KS Cards & Scrapbooks'
 $('productName').textContent=p.name
 $('productCategory').textContent=[p.category,p.subcategory,p.available?'Available':'Coming soon'].filter(Boolean).join(' · ')
 $('productPrice').textContent=price(p)
 $('productDescription').textContent=p.description
 picture($('productImage'),p)
 function update(){
 const enquiry=p.available?'Could you share the customisation options and delivery time?':'When will this be available?'
 const message=['Hi KS Cards & Scrapbooks, I’m interested in '+p.name+'.',enquiry,note.value.trim(),location.origin+location.pathname+'?id='+encodeURIComponent(id)].filter(Boolean).join('\n')
 link.href='https://wa.me/919428839108?text='+encodeURIComponent(message)
 }
 note.oninput=update;update();link.hidden=false;$('ksNote').hidden=false
 if(!p.available)link.textContent='Ask about availability ↗'
 }catch{missing('Unable to load product')}
}
load()
