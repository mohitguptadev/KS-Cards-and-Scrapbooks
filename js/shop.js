import {db} from './firebase-config.js'
import {collection,getDocs} from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js'
import {$,catalogue} from './catalog.js'
const grid=$('shopGrid'),show=catalogue(grid)
async function load(){
 try{const snap=await getDocs(collection(db,'products'));show(snap.docs.map(d=>({...d.data(),id:d.id})))}
 catch{grid.innerHTML='<div class="ksEmpty">Products could not load. <button type="button" class="pill">Retry</button></div>';grid.querySelector('button').onclick=load}
}
load()
