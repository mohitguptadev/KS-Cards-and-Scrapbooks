import {app,db} from './firebase-config.js'
import {getAuth,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js'
import {collection,doc,getDocs,addDoc,updateDoc,deleteDoc} from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js'
import {$,catalogue,imageURL} from './catalog.js'
const auth=getAuth(app),products=collection(db,'products'),list=$('adminProductList'),show=catalogue(list,true)
const form=$('productForm'),panel=$('productFormCard'),image=$('productImage'),preview=$('ksPreview')
const keys=['name','category','subcategory','image','page','price','description','available']
const input=k=>$('product'+k[0].toUpperCase()+k.slice(1))
let items=[],busy=false
onAuthStateChanged(auth,user=>{
 if(!user){location.replace('admin.html');return}
 $('authStatus').hidden=true;document.querySelector('.admin-dashboard').hidden=false;load()
})
$('logoutBtn').onclick=()=>signOut(auth).catch(()=>alert('Unable to sign out. Please retry.'))
async function load(){
 try{
 const snap=await getDocs(products)
 items=snap.docs.map(d=>({...d.data(),id:d.id}))
 const n=items.filter(p=>p.available).length
 $('totalProducts').textContent=items.length;$('availableProducts').textContent=n;$('comingSoonProducts').textContent=items.length-n
 $('productCount').textContent=items.length+' products'
 show(items)
 }catch{list.innerHTML='<p>Could not load products. Check your access or refresh the page.</p>'}
}
function previewImage(){
 const src=imageURL(image.value)
 preview.hidden=!src;image.setCustomValidity('')
 if(src)preview.src=src
}
image.oninput=previewImage
preview.onerror=()=>{preview.hidden=true;$('formMessage').textContent='Image not found. Check the link or select a listed image.'}
preview.onload=()=>{$('formMessage').textContent=''}
function openForm(p){
 if(busy)return
 form.reset();$('formMessage').textContent='';$('editProductId').value=p?.id||''
 $('formTitle').textContent=p?'Edit product':'Add product'
 if(p)for(const k of keys)input(k).value=p[k]??''
 previewImage();panel.classList.add('active');panel.scrollIntoView({block:'start'});$('productName').focus({preventScroll:true})
}
function closeForm(){form.reset();panel.classList.remove('active');$('editProductId').value='';$('formMessage').textContent=''}
$('showAddProduct').onclick=()=>openForm()
$('cancelProduct').onclick=()=>{if(!busy)closeForm()}
list.onclick=async e=>{
 const b=e.target.closest('button[data-id]')
 if(!b||busy)return
 const p=items.find(a=>a.id===b.dataset.id)
 if(!p)return
 if(b.classList.contains('edit-btn'))return openForm(p)
 if(!confirm('Delete “'+p.name+'” from the shop? This cannot be undone.'))return
 busy=true;b.disabled=true
 try{await deleteDoc(doc(products,p.id));if($('editProductId').value===p.id)closeForm();await load()}
 catch{alert('Unable to delete this product.')}
 finally{busy=false;b.disabled=false}
}
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return
 const data=Object.fromEntries(keys.map(k=>[k,input(k).value.trim()]))
 if(!data.name||!data.category||!data.subcategory||!data.description||!imageURL(data.image)){
 $('formMessage').textContent='Fill the required details and use an images/ path or HTTPS image URL.';return}
 data.price=Number(data.price);data.available=data.available==='true'
 const id=$('editProductId').value
 busy=true;form.inert=true;$('formMessage').textContent='Saving…'
 try{
 if(id)await updateDoc(doc(products,id),data);else await addDoc(products,data)
 closeForm();await load();$('ksClear').click();$('matches').textContent='Saved '+data.name+' · '+items.length+' products'
 }catch{$('formMessage').textContent='Save failed. Check your connection and permissions.'}
 finally{busy=false;form.inert=false}
}
