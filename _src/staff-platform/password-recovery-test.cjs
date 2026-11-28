const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function harness(hash='#type=recovery&access_token=fixture'){
 const els=new Map(),storage=new Map(),calls=[],timers=[];let authCallback;
 const get=id=>{if(!els.has(id))els.set(id,{value:'',hidden:false,required:true,type:'password',listeners:{},addEventListener(n,f){this.listeners[n]=f},setAttribute(){},classList:{toggle(){},remove(){}},focus(){},scrollIntoView(){}});return els.get(id)};
 const client={auth:{onAuthStateChange(f){authCallback=f},getSession:()=>new Promise(()=>{}),async updateUser(data){calls.push(data);if(client.failure)return{error:{message:'Network error'}};return{data:{user:{id:'original-admin'}}}},async signOut(){return{}}}};
 const ctx={window:{createRestaurantClient:()=>client,adminUiStart:s=>calls.push({boot:s?.user.id})},document:{body:{classList:{remove(){}}},getElementById:get,querySelector:()=>({setAttribute(){}}),querySelectorAll:()=>[...els.values()]},sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},localStorage:{getItem(){return null},setItem(){},removeItem(){}},history:{replaceState(){}},location:{hash,pathname:'/app/',search:''},URLSearchParams,setTimeout:f=>timers.push(f),console};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/login.js','utf8'),ctx);
 return{ctx,get,calls,client,storage,timers,event:()=>authCallback('PASSWORD_RECOVERY',{user:{id:'original-admin'}}),submit:()=>get('auth').listeners.submit({preventDefault(){},target:{reportValidity:()=>true}})};
}
(async()=>{
 const h=harness();vm.runInContext("authenticated({user:{id:'original-admin'}})",h.ctx);
 assert.equal(h.get('heading').textContent,'Новый пароль','recovery renders before normal account boot');
 assert.equal(h.get('email').required,false);assert.equal(h.get('password-confirm').hidden,false);
 assert.equal(h.timers.length,0,'recovery session must not start the working cabinet');
 h.event();h.get('password').value='fictional-password';h.get('password-confirm').value='different';await h.submit();
 assert.equal(h.calls.length,0,'mismatch never updates credentials');
 h.get('password-confirm').value='fictional-password';h.client.failure=true;await h.submit();
 assert.match(h.get('message').textContent,/связ|сервер/i);assert.equal(h.get('password').value,'fictional-password');
 h.client.failure=false;await h.submit();assert.equal(h.calls.length,2);assert.equal(h.get('password').value,'');assert.equal(h.get('password-confirm').value,'');assert.equal(h.storage.get('rp-password-recovery'),undefined);
 h.timers.forEach(f=>f());assert.equal(h.calls.at(-1).boot,'original-admin','same authenticated account continues after saving');
 const ordinary=harness('');vm.runInContext('authenticated(null)',ordinary.ctx);assert.equal(ordinary.get('heading').textContent,'Вход в приложение');
 console.log('PASS recovery boot isolation, confirmation, retry and original account preservation');
})().catch(e=>{console.error(e);process.exitCode=1});
