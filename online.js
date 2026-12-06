import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getDatabase, ref, get, set, push, onValue, onDisconnect, remove, serverTimestamp, query, limitToLast} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';
const config={"apiKey": "AIzaSyBVrek7QSFiFZILJ2FeumZPaCuprZrVDUA", "authDomain": "chatr-6d513.firebaseapp.com", "databaseURL": "https://chatr-6d513-default-rtdb.europe-west1.firebasedatabase.app", "projectId": "chatr-6d513", "storageBucket": "chatr-6d513.firebasestorage.app", "messagingSenderId": "961820142442", "appId": "1:961820142442:web:8957e81acc258e1fa59313"};
const directorUID='COkCDeSWpjOBSJvLXnaGBGVvLJ53';
const app=initializeApp(config), auth=getAuth(app), db=getDatabase(app);
let directory={}, chat={}, presence={}, subscriptions=[], presenceRef=null, connected=false, busy=false;
const baseLogout=logout, baseShow=showWorkspace;
const notice=document.createElement('p'); notice.className='online-beta-notice'; notice.textContent='ONLINE BETA — Accounts and global chat available. Economy, tasks and applications are temporarily disabled.';
$('workspace').prepend(notice);
const status=document.createElement('p'); status.className='online-beta-notice'; status.setAttribute('role','status'); $('workspace').prepend(status);
function report(e){status.textContent='Online service: '+(e?.message||String(e));}
function watch(path,cb){subscriptions.push(onValue(path,s=>cb(s.val()||{}),report));}
function clearSession(){subscriptions.forEach(f=>f());subscriptions=[];directory={};chat={};presence={};connected=false;presenceRef=null;}
accounts=()=>Object.entries(directory).filter(([id])=>id!==directorUID).map(([id,p])=>({name:p.username,personnelId:'GDE-'+id.slice(0,8),joinedAt:new Date(p.created).toISOString(),profile:{rpName:p.rpName,title:'',job:'Unassigned',class:'Sec-D0',rank:'',balance:0,workingPoints:0,health:100}}));
tickets=()=>[];
runPayroll=async()=>{};
organisationState=()=>({ledger:[],personnelFunding:0,directorCents:0,personnelPercent:0,systems:{facility:100,power:100,medical:100,gateway:100},payroll:{lastDay:Math.floor(Date.now()/86400000),work:[],payments:[]}});
renderPayroll=()=>{for(const id of ['ovSalary','ovPayday','ovUnpaidWP','ovOutstanding','ovLifetime','payRate','payWP','payExpected','payRank'])if($(id))$(id).textContent='—';if($('payNotice'))$('payNotice').textContent='Payroll is not enabled in the online beta.';};
recordCompletedQuest=async()=>{throw Error('Rewards are disabled in the online beta.');};
const unavailable=new Set(['organisation','tickets','employees','myWorkspace']);
showWorkspace=view=>{if(unavailable.has(view)){status.textContent='This section is not available in the online beta.';return;}status.textContent='';baseShow(view);};
for(const v of unavailable){const b=$(v+'Nav');if(b){b.onclick=()=>showWorkspace(v);b.title='Not available in the online beta';}}
chatRecords=()=>Object.entries(chat).map(([key,m])=>{const p=directory[m.uid],d=m.uid===directorUID;return {key,owner:d?'MrNexo':p?.username||'Unknown',name:d?'Director of the GDE':p?.rpName||'Unknown personnel',cl:d?'Director':'Sec-D0',director:d,text:m.text,time:m.time};}).filter(m=>typeof m.text==='string'&&Number.isFinite(m.time)).sort((a,b)=>a.time-b.time);
onlinePersonnel=()=>Object.entries(presence).filter(([,sessions])=>Object.keys(sessions||{}).length).map(([id])=>{const p=directory[id],d=id===directorUID;return {owner:d?'MrNexo':p?.username||'Unknown',name:d?'Director of the GDE':p?.rpName||'Unknown personnel',cl:d?'Director':'Sec-D0',director:d};});
publishPresence=()=>{};leavePresence=()=>{};
logout=async()=>{try{if(presenceRef)await remove(presenceRef);await signOut(auth);clearSession();baseLogout();}catch(e){report(e);}};
$('workspaceLogout').onclick=()=>{if(confirm('Sign out? Your account will remain saved online.'))logout();};
$('chatForm').onsubmit=async e=>{e.preventDefault();const input=$('chatInput'),text=input.value.trim();if(!auth.currentUser||!active||!text||text.length>1000||!connected)return;try{await push(ref(db,'gdeBeta/chat'),{uid:auth.currentUser.uid,text,time:serverTimestamp()});input.value='';$('chatLength').textContent='0 / 1000';$('chatNotice').textContent='';renderChat(true);}catch(e){$('chatNotice').textContent=e.message;}};
async function start(user){
 clearSession(); const id=user.uid, d=id===directorUID;
 directory=(await get(ref(db,'gdeBeta/profiles'))).val()||{};
 if(!d&&!directory[id]){const email=user.email||'';if(!email.endsWith('@gde.example'))throw Error('This account is not a GDE player account.');const username=email.split('@')[0];const a={name:username};initializeProfile(a,accounts());const profile={username,rpName:a.profile.rpName,created:serverTimestamp()};await set(ref(db,'gdeBeta/profiles/'+id),profile);directory[id]=(await get(ref(db,'gdeBeta/profiles/'+id))).val();}
 if(d)directorSignIn();else signedIn(accounts().find(a=>a.name===directory[id].username));
 watch(ref(db,'gdeBeta/profiles'),v=>{directory=v;renderChat();renderPresence();});
 watch(query(ref(db,'gdeBeta/chat'),limitToLast(200)),v=>{chat=v;renderChat();});
 watch(ref(db,'gdeBeta/presence'),v=>{presence=v;renderPresence();});
 watch(ref(db,'.info/connected'),async v=>{connected=v===true;if(!connected||auth.currentUser?.uid!==id)return;try{presenceRef=push(ref(db,'gdeBeta/presence/'+id));await onDisconnect(presenceRef).remove();await set(presenceRef,true);}catch(e){report(e);}});
}
$('form').onsubmit=async e=>{e.preventDefault();if(busy)return;const username=$('username').value.trim().toLowerCase(),password=$('password').value,reg=mode==='register';if(!/^[a-z0-9_]{3,24}$/.test(username))return message('Use 3–24 letters, numbers or underscores.');if(reg&&(password.length<8||password!==$('confirm').value))return message('Use at least 8 characters and matching passwords.');if(reg&&username==='mrnexo')return message('Reserved username.');let email=username+'@gde.example';if(username==='mrnexo'){email=prompt('Director: enter your existing Firebase account email address.');if(!email)return;}
 busy=true;$('submit').disabled=true;try{await setPersistence(auth,browserSessionPersistence);const result=reg?await createUserWithEmailAndPassword(auth,email,password):await signInWithEmailAndPassword(auth,email,password);if(username==='mrnexo'&&result.user.uid!==directorUID)throw Error('Director account not authorised.');await start(result.user);}catch(e){clearSession();await signOut(auth).catch(()=>{});message(e.message||'Sign-in failed.');}finally{busy=false;$('submit').disabled=false;}};
message('Online beta ready. Sign in or create an account.',true);
