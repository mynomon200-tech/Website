'use strict';
const $=id=>document.getElementById(id), KEY='gde.reset.accounts.v1';
let mode='login';
const FIRST = ["Elis", "Adrian", "Alex", "Alice", "Amara", "Amelia", "Andre", "Anna", "Anton", "Arthur", "Asha", "Benjamin", "Bruno", "Camille", "Carla", "Carmen", "Clara", "Daniel", "David", "Elena", "Elias", "Elise", "Ella", "Emil", "Emma", "Eric", "Eva", "Felix", "Finn", "Flora", "Gabriel", "Hana", "Hannah", "Helena", "Hugo", "Ida", "Ingrid", "Iris", "Isaac", "Ivan", "Jade", "James", "Jana", "Jonas", "Julia", "Kai", "Karl", "Kenji", "Lara", "Laura", "Lea", "Leo", "Leon", "Liam", "Lina", "Linus", "Louis", "Luca", "Lucia", "Lukas", "Luna", "Maia", "Mara", "Marco", "Maria", "Marie", "Maya", "Mila", "Mira", "Nadia", "Naomi", "Nathan", "Nina", "Noah", "Nora", "Oliver", "Oscar", "Paula", "Rafael", "Rami", "Rina", "Robin", "Rosa", "Samuel", "Sara", "Selma", "Sofia", "Stefan", "Theo", "Tobias", "Tom", "Valeria", "Vera", "Victor", "Vincent", "Yara", "Yasmin", "Zoe", "Nils", "Tessa"];
const LAST = ["Mandarine", "Adler", "Anders", "Anderson", "Bauer", "Beck", "Becker", "Bell", "Berger", "Bergmann", "Braun", "Brooks", "Carter", "Chen", "Clarke", "Cole", "Costa", "Cruz", "Dahl", "Davies", "Dubois", "Engel", "Eriksen", "Fischer", "Ford", "Foster", "Frank", "Garcia", "Grant", "Gray", "Green", "Hall", "Hansen", "Hart", "Hayes", "Hoffmann", "Holm", "Hughes", "Ivanov", "Jensen", "Keller", "Kim", "Klein", "Koch", "Kraus", "Larsen", "Laurent", "Lee", "Lewis", "Lind", "Lopez", "Martin", "Meyer", "Miller", "Moreau", "Morgan", "Müller", "Nakamura", "Neumann", "Novak", "Olsen", "Ortiz", "Park", "Patel", "Pereira", "Peters", "Quinn", "Ramos", "Reed", "Richter", "Rivera", "Rossi", "Roth", "Roy", "Sato", "Schmidt", "Schneider", "Schulz", "Silva", "Singh", "Sommer", "Stein", "Stone", "Suzuki", "Taylor", "Thomas", "Torres", "Turner", "Vogel", "Wagner", "Walker", "Weber", "Weiss", "Williams", "Wilson", "Wong", "Wright", "Young", "Zimmer", "Fischerberg"];
const CLASS_JOBS = Object.freeze({'Sec-D0':['Unassigned'],'Sec-D1':['Cleaning & Maintenance','IT, Software Engineering & Applications','Logistics & Supply'],'Sec-D2':['Security Department','Military Department','Expedition Teams','Medical & Nursing Staff'],'Sec-D3':['Biology','Physics']});
const TITLES=['','Dr.','Prof.','Prof. Dr.'];
function randomTitle(){const n=crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;return n<.00015?'Prof. Dr.':n<.00135?'Prof.':n<.00935?'Dr.':'';}
const displayName=a=>[a.profile?.title,a.profile?.rpName||a.name].filter(Boolean).join(' ');
function initializeProfile(account,list){
 if(account.profile && typeof account.profile.rpName==='string' && account.profile.rpName.trim())return false;
 const used=new Set(list.filter(a=>a!==account).map(a=>a.profile?.rpName));
 const available=[];for(const first of FIRST)for(const last of LAST){const name=first+' '+last;if(!used.has(name))available.push(name);}
 if(!available.length)throw Error('All personnel names are currently assigned.');
 const n=crypto.getRandomValues(new Uint32Array(1))[0];
 account.profile={rpName:available[Math.floor(n/4294967296*available.length)],balance:0,workingPoints:0,health:100,job:'Unassigned',class:'Sec-D0',rank:'',title:randomTitle()};
 return true;
}

function motion(elements){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(const el of elements){if(!el.animate)continue;el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(.22,.8,.25,1)'});}}

function message(text,ok=false){$('message').textContent=text;$('message').classList.toggle('ok',ok)}
function setMode(next){mode=next;const reg=mode==='register';document.querySelector('nav').style.setProperty('--tab',reg?'100%':'0%');$('loginTab').setAttribute('aria-pressed',String(!reg));$('registerTab').setAttribute('aria-pressed',String(reg));$('heading').textContent=reg?'Create an account.':'Welcome back.';$('intro').textContent=reg?'Register for GDE personnel access.':'Sign in to your GDE account.';$('confirmation').hidden=!reg;$('confirm').required=reg;$('password').autocomplete=reg?'new-password':'current-password';$('submit').replaceChildren(document.createTextNode(reg?'Register ':'Login '),Object.assign(document.createElement('span'),{textContent:'→'}));$('form').reset();$('password').type='password';$('show').textContent='Show';message('');motion([$('heading'),$('intro'),$('form')]);}
$('loginTab').onclick=()=>setMode('login');$('registerTab').onclick=()=>setMode('register');$('show').onclick=()=>{const p=$('password');p.type=p.type==='password'?'text':'password';$('show').textContent=p.type==='password'?'Show':'Hide'};
const retiredJobs=new Set(['Administration','Administrator','Adminstrator','Gateway Research & Development','Engineering & Gateway Maintenance','Dimensional Research']);
function accounts(){const list=JSON.parse(localStorage.getItem(KEY)||'[]');let changed=false;const ids=new Set(list.map(a=>a.personnelId).filter(Boolean));for(const a of list){if(!a.personnelId){let id;do{id="GDE-"+String(crypto.getRandomValues(new Uint32Array(1))[0]%100000000).padStart(8,"0");}while(ids.has(id));ids.add(id);a.personnelId=id;changed=true;}if(a.profile && (!Number.isFinite(a.profile.health)||a.profile.health<0||a.profile.health>100)){a.profile.health=100;changed=true;}if(retiredJobs.has(a.profile?.job)){Object.assign(a.profile,{job:'Unassigned',class:'Sec-D0',rank:''});changed=true;}}if(syncPayrollCredits(list))changed=true;if(changed)localStorage.setItem(KEY,JSON.stringify(list));return list;}
async function hash(password,salt){if(!globalThis.crypto?.subtle)throw Error('Please open this website through localhost (see README).');const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:600000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits),x=>x.toString(16).padStart(2,'0')).join('')}
function renderHealth(profile){const value=Number.isFinite(profile.health)?Math.max(0,Math.min(100,profile.health)):100;$('healthValue').textContent=value+'%';$('healthBar').value=value;}
function signedIn(account){active=account.name;isDirector=false;const profile=account.profile;$('form').reset();$('form').hidden=true;document.querySelector('nav').hidden=true;$('profile').hidden=false;document.body.classList.add('signed-in');$('heading').textContent='Personnel overview.';$('intro').textContent='Your official GDE personnel record.';$('rpName').textContent=displayName(account);$('handle').textContent='@'+account.name;$('balance').textContent=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(profile.balance);$('workingPoints').textContent=Number(profile.workingPoints).toLocaleString('en-GB');$('job').textContent=profile.job;$('classValue').textContent=profile.class;$('rank').textContent=profile.rank||'';renderHealth(profile);enterWorkspace(displayName(account),'@'+account.name);refreshTickets();}
function logout(){closeTaskGame();leavePresence();$('chatForm').reset();$('chatMessages').replaceChildren();$('chatNotice').textContent='';$('chatLength').textContent='0 / 1000';$('workspace').hidden=true;active=null;isDirector=false;$('director').hidden=true;$('applications').hidden=true;$('applicationForm').reset();$('ticketNotice').textContent='';document.body.classList.remove('signed-in');$('profile').hidden=true;$('form').hidden=false;document.querySelector('nav').hidden=false;setMode('login')}
let exitKind=null,exitStage=0,exitAccount=null;
const exitDialog=$('exitDialog');
function exitScreen(kind=null,stage=0){
 exitKind=kind;exitStage=stage;$('exitError').textContent='';$('exitOptions').hidden=!!kind;$('exitConfirm').hidden=!kind;$('exitCheck').checked=false;$('exitNext').disabled=true;
 $('exitDelete').hidden=isDirector;$('exitDirectorNote').hidden=!isDirector;
 const deleting=kind==='delete';exitDialog.classList.toggle('deleting',deleting);
 $('exitTitle').textContent=kind?(deleting?'Delete account':'Sign out'):'Leave the internal network';
 $('exitIntro').textContent=kind?'@'+exitAccount:'Choose how you want to end your session.';
 if(!kind)return;
 $('exitStep').textContent='STEP '+stage+' OF 2';
 $('exitWarning').textContent=deleting?(stage===1?'Your RP identity, balance, working points, class, job, rank, titles, login credentials all application tickets and chat messages will be permanently removed from this browser.':'This action cannot be undone. You will lose all progress and ticket correspondence. A new registration starts from zero.'):(stage===1?'Your account and progress will remain saved in this browser. You can sign in again with your registered credentials.':'Make sure you know your registered username (@'+exitAccount+') and password. Your RP name is not your login username.');
 $('exitCheckText').textContent=deleting?(stage===1?'I understand which account data will be deleted.':'I accept the permanent loss of my account and all progress.'):(stage===1?'I understand that my account and progress will remain saved.':'I confirm that I remember my username and password.');
 $('exitNext').textContent=stage===1?'Continue':deleting?'Delete account permanently':'Confirm sign out';
}
$('workspaceLogout').onclick=()=>{if(!active)return;exitAccount=active;exitScreen();exitDialog.showModal();};
$('exitClose').onclick=()=>exitDialog.close();
$('exitOnly').onclick=()=>exitScreen('logout',1);
$('exitDelete').onclick=()=>{if(!isDirector)exitScreen('delete',1);};
$('exitBack').onclick=()=>exitStage===2?exitScreen(exitKind,1):exitScreen();
$('exitCheck').onchange=()=>{$('exitNext').disabled=!$('exitCheck').checked;};
function deleteOwnAccount(name){
 if(isDirector||!active||active!==name)throw Error('This account cannot be deleted.');
 const list=accounts(),all=tickets();if(!list.some(a=>a.name===name))throw Error('Account not found.');
 // Preserve the original tickets if the account write fails.
 const previous=localStorage.getItem(TKEY);
 saveTickets(all.filter(t=>t.owner!==name));
 try{localStorage.setItem(KEY,JSON.stringify(list.filter(a=>a.name!==name)));}
 catch(e){if(previous===null)localStorage.removeItem(TKEY);else localStorage.setItem(TKEY,previous);throw e;}
 for(const m of chatRecords())if(m.owner===name)localStorage.removeItem(m.key);
}
$('exitNext').onclick=()=>{
 if(!$('exitCheck').checked||!exitKind||!active||active!==exitAccount)return;
 if(exitStage===1){exitScreen(exitKind,2);return;}
 if(exitStage!==2)return;
 try{const deleting=exitKind==='delete';if(deleting)deleteOwnAccount(exitAccount);exitDialog.close();logout();if(deleting){for(const id of ['rpName','handle','balance','workingPoints','job','classValue','rank','ticketList','directorList','employeeList','employeeEditor'])$(id).replaceChildren();message('Your account and progress have been deleted.',true);}}
 catch(e){$('exitError').textContent=e.message||'Unable to complete the request.';}
};
exitDialog.addEventListener('close',()=>{exitKind=null;exitStage=0;exitAccount=null;});
$('form').onsubmit=e=>{e.preventDefault();message('Online connection is not ready. Please reload.');};

// Local application workflow. All data is scoped to this browser origin.
const TKEY='gde.reset.applications.v1';let active=null,isDirector=false;
let tickets=()=>{const list=JSON.parse(localStorage.getItem(TKEY)||'[]');let changed=false;for(const t of list){if(t.status==='Pending'&&retiredJobs.has(t.job)){t.status='Declined';t.messages.push({by:'GDE System',text:'This position has been discontinued. Please apply for an available position.'});t.unread=(t.unread||0)+1;changed=true;}}if(changed)localStorage.setItem(TKEY,JSON.stringify(list));return list;};
const saveTickets=list=>localStorage.setItem(TKEY,JSON.stringify(list));
const classFor=job=>Object.keys(CLASS_JOBS).find(c=>CLASS_JOBS[c].includes(job));
for(const [cl,jobs] of Object.entries(CLASS_JOBS)){if(cl==='Sec-D0')continue;const group=document.createElement('optgroup');group.label=cl;for(const job of jobs){const o=document.createElement('option');o.value=job;o.textContent=job;group.append(o)}$('position').append(group)}
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function directorSignIn(){active='MrNexo';isDirector=true;$('form').reset();$('form').hidden=true;document.querySelector('nav').hidden=true;$('profile').hidden=true;$('director').hidden=false;document.body.classList.add('signed-in');$('heading').textContent='Directorate.';$('intro').textContent='Review personnel applications.';enterWorkspace('MrNexo','Director of the GDE');refreshTickets();}
function refreshProfile(){const a=accounts().find(a=>a.name===active);if(!a)return;$('rpName').textContent=displayName(a);$('balance').textContent=money(a.profile.balance);$('workingPoints').textContent=Number(a.profile.workingPoints).toLocaleString('en-GB');$('job').textContent=a.profile.job;$('classValue').textContent=a.profile.class;$('rank').textContent=a.profile.rank||'';renderHealth(a.profile);renderOverview(a);}
function refreshTickets(){if(!active)return;const all=tickets();if(isDirector){const pending=all.filter(t=>t.status==='Pending').length;$('pendingCount').textContent=pending+' pending';$('unread').textContent=pending;$('unread').hidden=!pending;renderList($('directorList'),all,true);return}const mine=all.filter(t=>t.owner===active);const count=mine.reduce((n,t)=>n+(t.unread||0),0);$('unread').textContent=count;$('unread').hidden=!count;refreshProfile();if(!$('applications').hidden)renderList($('ticketList'),mine,false);}
$('applicationForm').onsubmit=e=>{e.preventDefault();if(!active||isDirector)return;const job=$('position').value,msg=$('applicationMessage').value.trim(),cl=classFor(job);if(!cl||cl==='Sec-D0'||!msg)return;const all=tickets();if(all.some(t=>t.owner===active&&t.status==='Pending')){$('ticketNotice').textContent='You already have a pending application.';return}const a=accounts().find(a=>a.name===active);if(!a)return;all.push({id:crypto.getRandomValues(new Uint32Array(2)).join('-'),owner:active,rpName:displayName(a),job,cl,status:'Pending',created:new Date().toISOString(),messages:[{by:displayName(a),text:msg}],unread:0});saveTickets(all);$('applicationForm').reset();$('ticketNotice').textContent='Application submitted to the Directorate.';refreshTickets();};
function renderList(target,list,admin){target.replaceChildren();if(!list.length){target.append(node('p','No application tickets yet.','ticket-empty'));return}for(const t of [...list].reverse()){const card=node('article',undefined,'ticket-card');const title=node('div',undefined,'ticket-head');title.append(node('strong',t.job),node('span',t.status,'ticket-status '+t.status.toLowerCase()));card.append(title,node('p',t.cl+' · '+new Date(t.created).toLocaleDateString('en-GB'),'ticket-meta'));if(admin)card.append(node('p',t.rpName+' · @'+t.owner,'ticket-meta'));const details=node('details');const summary=node('summary','Open ticket'+(!admin&&t.unread?' ('+t.unread+' new)':''));details.append(summary);for(const m of t.messages){const entry=node('div',undefined,'ticket-message');entry.append(node('strong',m.by),node('p',m.text));details.append(entry)}if(!admin){details.addEventListener('toggle',()=>{if(!details.open||!t.unread)return;const all=tickets(),fresh=all.find(x=>x.id===t.id&&x.owner===active);if(fresh){fresh.unread=0;saveTickets(all);t.unread=0;summary.textContent='Open ticket';const count=all.filter(x=>x.owner===active).reduce((n,x)=>n+(x.unread||0),0);$('unread').textContent=count;$('unread').hidden=!count;}})}else{const controls=node('div',undefined,'ticket-controls');const reply=node('textarea');reply.placeholder='Write a reply or decision note…';reply.maxLength=4000;reply.rows=3;controls.append(reply);for(const action of (t.status==='Pending'?['Reply','Approve','Decline']:['Reply'])){const b=node('button',action,'ticket-action '+action.toLowerCase());b.type='button';b.onclick=()=>directorAction(t.id,action,reply.value.trim());controls.append(b)}details.append(controls)}card.append(details);target.append(card)}}
function directorAction(id,action,text){if(!isDirector)return;const all=tickets(),t=all.find(x=>x.id===id);if(!t)return;if(action==='Reply'&&!text)return;if(action!=='Reply'&&t.status!=='Pending')return;if(action==='Approve'){if(!classFor(t.job)||classFor(t.job)==='Sec-D0')return;const list=accounts(),a=list.find(x=>x.name===t.owner);if(!a){alert('Applicant account not found.');return}if(a.profile.job!==t.job)a.profile.rank='';a.profile.job=t.job;a.profile.class=t.cl;localStorage.setItem(KEY,JSON.stringify(list));t.status='Approved'}if(action==='Decline')t.status='Declined';t.messages.push({by:'Director · MrNexo',text:action==='Reply'?text:(action==='Approve'?'Application approved. Your job and security class have been updated.':'Application declined.')+(text?'\n'+text:'')});t.unread=(t.unread||0)+1;saveTickets(all);refreshTickets();}
window.addEventListener('storage',e=>{if(e.key===TKEY||e.key===KEY)refreshTickets()});

function enterWorkspace(name,role){runPayroll();publishPresence();$('workspace').hidden=false;showWorkspace('menu');}
const ARCHIVES={dimension:{level:1,code:'DIM',description:'Verified dimensional records, coordinates, environmental conditions and access restrictions.'},entity:{level:2,code:'ENT',description:'Documented organisms, their behaviour, anatomy and habitats.'},anomaly:{level:3,code:'ANM',description:'Recorded deviations from established physical laws.'},object:{level:2,code:'OBJ',description:'Recovered artefacts, materials and unfamiliar technologies.'},expedition:{level:2,code:'EXP',description:'Completed expeditions, participating personnel and mission findings.'},research:{level:3,code:'RES',description:'Completed scientific investigations and verified research findings.'}};
const extraServices={myWorkspace:'My Workspace',news:'Organisation News',information:'Information',organisation:'Organisation Overview',dimension:'Dimensional Database',entity:'Entity Database',anomaly:'Anomaly Archive',object:'Object Database',expedition:'Expedition Archive',research:'Research Archive'};
function archiveAllowed(view){if(!active)return false;if(isDirector)return true;const p=accounts().find(a=>a.name===active)?.profile;const match=/^Sec-D([0-3])$/.exec(p?.class||'');return Boolean(match&&Number(match[1])>=ARCHIVES[view].level);}
function renderArchive(view){const panel=$('archivePanel'),a=ARCHIVES[view];panel.replaceChildren();if(!archiveAllowed(view)){const body=node('div',undefined,'archive-body');body.append(node('h3','Access restricted'),node('p','Your current security clearance does not permit access to this archive.'),node('p','Minimum clearance: Sec-D'+a.level,'archive-clearance'));panel.append(body);}}
function refreshArchiveAccess(){for(const view of Object.keys(ARCHIVES)){const b=$(view+'Nav');const allowed=archiveAllowed(view);b.classList.toggle('archive-locked',!allowed);b.title=allowed?extraServices[view]:'Requires Sec-D'+ARCHIVES[view].level;const old=b.querySelector('.archive-lock');if(old)old.remove();if(!allowed){const lock=node('span','🔒','archive-lock');lock.setAttribute('aria-label','Restricted');b.append(lock);}}}

function showWorkspace(view){closeTaskGame();$('workTasksPanel').hidden=view!=='myWorkspace';$('workspace').classList.toggle('task-view',view==='myWorkspace');if(!isDirector&&view==='employees')view='menu';currentView=view;selectedEmployee=null;const employees=view==='employees',chat=view==='chat',extra=Object.hasOwn(extraServices,view);$('emptyServicePanel').hidden=!extra||view==='information'||view==='organisation'||view==='myWorkspace'||Object.hasOwn(ARCHIVES,view);$('archivePanel').hidden=!Object.hasOwn(ARCHIVES,view);if(Object.hasOwn(ARCHIVES,view))renderArchive(view);if(view==='menu')refreshArchiveAccess();$('organisationPanel').hidden=view!=='organisation';$('workspace').classList.toggle('organisation-view',view==='organisation');$('informationPanel').hidden=view!=='information';$('chatPanel').hidden=!chat;$('workspace').classList.toggle('chat-view',chat);$('workspace').classList.toggle('information-view',view==='information');$('employeesNav').hidden=!isDirector;$('employeesPanel').hidden=!employees;const inbox=view==='tickets',menu=view==='menu';$('workspace').classList.toggle('inbox-view',inbox);$('workspace').classList.toggle('menu-view',menu);$('workspaceMenu').hidden=!menu;$('workspacePanels').hidden=menu;$('backMenu').hidden=menu;document.querySelector('.workspace-heading').hidden=menu;$('workspaceLabel').textContent=isDirector?'DIRECTORATE OPERATIONS':'PERSONNEL OPERATIONS';$('workspaceTitle').textContent=extra?extraServices[view]:chat?'Global Chat Room':employees?'Employees':inbox?'Tickets':'Overview';$('workspaceIntro').textContent=view==='information'?'Personnel, career progression and dimensional classification standards.':extra?'':chat?'Communicate with personnel across all departments.':employees?'Manage GDE personnel records.':inbox?(isDirector?'Review applications, reply and issue decisions.':'Submit an employee application and track your correspondence.'):'Your official GDE personnel record.';$('profile').hidden=isDirector||employees||chat||extra;$('director').hidden=!isDirector||employees||chat||extra;$('applications').hidden=!inbox||isDirector;$('directorInbox').hidden=!inbox||!isDirector;refreshTickets();if(view==='overview'){refreshDirectorBalance();document.querySelectorAll('.overview-group').forEach(d=>d.open=false);}if(employees)renderEmployees();if(view==='myWorkspace')renderWorkTasks();if(view==='organisation')renderOrganisation();if(chat){renderChat(true);renderPresence();}motion([menu?$('workspaceMenu'):$('workspacePanels')]);window.scrollTo(0,0);}
$('overviewNav').onclick=()=>showWorkspace('overview');$('ticketsNav').onclick=()=>showWorkspace('tickets');$('backMenu').onclick=()=>{if(currentView==='employees'&&(selectedEmployee||!$('financialSettingsPanel').hidden||!$('tasksPanel').hidden)){selectedEmployee=null;renderEmployees();}else showWorkspace('menu');};

let currentView='menu',selectedEmployee=null;
const money=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(n||0);
$('employeesNav').onclick=()=>showWorkspace('employees');
const employeeFilterIds=['employeeClassFilter','employeeJobFilter','employeeTitleFilter','employeeRankFilter'];
function filterOption(id,value,label){const o=node('option',label);o.value=value;$(id).append(o);}
for(const [cl,jobs] of Object.entries(CLASS_JOBS)){filterOption('employeeClassFilter',cl,cl);for(const job of jobs)filterOption('employeeJobFilter',job,job);}
for(const title of TITLES)filterOption('employeeTitleFilter',title||'none',title||'No title');
$('employeeSearch').oninput=()=>renderEmployees();
for(const id of employeeFilterIds)$(id).onchange=()=>renderEmployees();
$('clearEmployeeFilters').onclick=()=>{$('employeeSearch').value='';for(const id of employeeFilterIds)$(id).value='';renderEmployees();};
function matchesEmployee(a,q,cl,job,title,rank){const p=a.profile;const hay=(displayName(a)+' @'+a.name).toLowerCase();return q.split(/\s+/).every(word=>hay.includes(word))&&(!cl||p.class===cl)&&(!job||p.job===job)&&(!title||(p.title||'none')===title)&&(!rank||(rank==='assigned'?Boolean((p.rank||'').trim()):!((p.rank||'').trim())));}

function renderEmployees(){
 if(!isDirector)return;
 closeTaskGame();$('tasksPanel').hidden=true;$('financialSettingsPanel').hidden=true;$('employeeDirectory').hidden=false;$('employeeEditor').hidden=true;$('employeeNotice').textContent='';
 const list=accounts();let changed=false;const ids=new Set(list.map(a=>a.personnelId).filter(Boolean));for(const a of list){if(!a.personnelId){let id;do{id="GDE-"+String(crypto.getRandomValues(new Uint32Array(1))[0]%100000000).padStart(8,"0");}while(ids.has(id));ids.add(id);a.personnelId=id;changed=true;}if(initializeProfile(a,list))changed=true;}if(changed)localStorage.setItem(KEY,JSON.stringify(list));
 const q=$('employeeSearch').value.trim().toLowerCase(),target=$('employeeList');target.replaceChildren();
 const [cl,job,title,rank]=employeeFilterIds.map(id=>$(id).value);
 list.forEach((a,i)=>{if(!matchesEmployee(a,q,cl,job,title,rank))return;const b=node('button',undefined,'employee-row');b.type='button';const info=node('span',undefined,'employee-info');info.append(node('strong',displayName(a)),node('small','@'+a.name));b.append(node('span','#'+(i+1),'employee-number'),info,node('span','›','employee-arrow'));b.onclick=()=>openEmployee(a.name);target.append(b);});
 $('employeeResultCount').textContent='Showing '+target.children.length+' of '+list.length+' employees';
 if(!target.children.length)target.append(node('p',list.length?'No matching personnel.':'No registered employees yet.','ticket-empty'));
}
function changeEmployee(name,fn){if(!isDirector||selectedEmployee!==name)return;try{const list=accounts(),a=list.find(x=>x.name===name);if(!a)throw Error('Employee not found.');fn(a.profile);localStorage.setItem(KEY,JSON.stringify(list));openEmployee(name);$('employeeNotice').textContent='Personnel record updated.';}catch(e){$('employeeNotice').textContent=e.message;}}
function openEmployee(name){if(!isDirector)return;const a=accounts().find(x=>x.name===name);if(!a)return;selectedEmployee=name;$('employeeDirectory').hidden=true;const target=$('employeeEditor');target.hidden=false;target.replaceChildren();$('employeeNotice').textContent='';const p=a.profile;const identity=node('div',undefined,'identity');identity.append(node('h2',displayName(a)),node('p','@'+a.name));target.append(identity);
 const grid=node('div',undefined,'employee-grid');target.append(grid);
 function card(label,value){const c=node('section',undefined,'employee-card');c.append(node('h3',label),node('div',value,'employee-value'));grid.append(c);return c;}
 function button(label,fn){const b=node('button',label,'ticket-action');b.type='button';b.onclick=fn;return b;}
 function numeric(label,key,currency){const c=card(label,currency?money(p[key]):String(p[key]||0));const input=node('input');input.type='number';input.min='0';input.step=currency?'0.01':'1';input.placeholder='Amount';input.setAttribute('aria-label',label+' amount');c.append(input);const row=node('div',undefined,'employee-actions');for(const op of ['Add','Remove','Reset'])row.append(button(op,()=>{if(op==='Reset'&&!confirm('Reset '+label+' to zero?'))return;changeEmployee(name,x=>{const n=Number(input.value);if(op!=='Reset'&&(!input.value||!Number.isFinite(n)||n<=0||(!currency&&!Number.isInteger(n))||(currency&&Math.abs(n*100-Math.round(n*100))>1e-6)))throw Error('Enter a valid positive amount.');let result=op==='Reset'?0:(Number(x[key])||0)+(op==='Add'?n:-n);if(result<0||result>1e12)throw Error('Amount exceeds the permitted balance.');x[key]=currency?Math.round(result*100)/100:result;});}));c.append(row);}
 numeric('Balance','balance',true);numeric('Working Points','workingPoints',false);
 function selectCard(label,value,choices,apply,remove){const c=card(label,value||'None');const select=node('select');select.setAttribute('aria-label',label);for(const [v,l] of choices){const o=node('option',l);o.value=v;select.append(o);}select.value=value||'';c.append(select);const row=node('div',undefined,'employee-actions');row.append(button('Assign',()=>changeEmployee(name,x=>apply(x,select.value))),button('Remove',()=>changeEmployee(name,remove)));c.append(row);}
 selectCard('Class',p.class,Object.keys(CLASS_JOBS).map(c=>[c,c]),(x,v)=>{if(!CLASS_JOBS[v])throw Error('Select a class.');x.class=v;if(classFor(x.job)!==v){x.job='Unassigned';x.rank='';}},x=>{x.class='Sec-D0';x.job='Unassigned';x.rank='';});
 selectCard('Job',p.job,Object.values(CLASS_JOBS).flat().map(j=>[j,j]),(x,v)=>{if(!classFor(v))throw Error('Select a job.');if(x.job!==v)x.rank='';x.job=v;x.class=classFor(v);},x=>{x.job='Unassigned';x.class='Sec-D0';x.rank='';});
 const choices=[['','Select a rank'],...(JOB_RANKS[p.job]||[]).map(([name])=>[name,name])];if(p.rank&&!choices.some(([v])=>v===p.rank))choices.push([p.rank,p.rank+' (legacy rank)']);
 selectCard('Rank',p.rank,choices,(x,v)=>{if(!v||!(JOB_RANKS[x.job]||[]).some(([name])=>name===v))throw Error('Select a valid rank for this job.');x.rank=v;},x=>{x.rank='';});
 selectCard('Titles',p.title||'',TITLES.map(t=>[t,({'':'No title','Dr.':'Doctor (Dr.)','Prof.':'Professor (Prof.)','Prof. Dr.':'Professor & Doctor (Prof. Dr.)'})[t]]),(x,v)=>{if(!TITLES.includes(v))throw Error('Invalid title.');x.title=v;},x=>{x.title='';});
}

// Global chat: individual storage records avoid overwriting messages from other tabs.
const CHAT_PREFIX='gde.global.chat.v1.';
function chatRecords(){const out=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key||!key.startsWith(CHAT_PREFIX))continue;try{const m=JSON.parse(localStorage.getItem(key));if(m&&typeof m.text==='string'&&typeof m.owner==='string'&&Number.isFinite(m.time))out.push({...m,key});}catch{}}return out.sort((a,b)=>a.time-b.time||a.key.localeCompare(b.key));}
function renderChat(forceBottom=false){if(!active||currentView!=='chat')return;const log=$('chatMessages'),nearBottom=log.scrollHeight-log.scrollTop-log.clientHeight<80,oldTop=log.scrollTop;log.replaceChildren();const records=chatRecords();if(!records.length)log.append(node('p','No messages yet. Start the conversation.','chat-empty'));let previousDay='';for(const m of records){const date=new Date(m.time),day=date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});if(day!==previousDay){log.append(node('div',day,'chat-date'));previousDay=day;}const row=node('article',undefined,'chat-message'+(m.owner===active?' own':'')+(m.director?' director-message':''));const meta=node('div',undefined,'chat-meta');meta.append(node('strong',m.name),node('span','@'+m.owner,'chat-handle'),node('span',m.director?'Director':m.cl,'chat-class'));const time=node('time',date.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}));time.dateTime=date.toISOString();meta.append(time);row.append(meta,node('p',m.text,'chat-text'));log.append(row);}log.scrollTop=forceBottom||nearBottom?log.scrollHeight:oldTop;}
$('chatNav').onclick=()=>showWorkspace('chat');
$('chatInput').oninput=()=>{$('chatLength').textContent=$('chatInput').value.length+' / 1000';};
$('chatInput').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('chatForm').requestSubmit();}};
$('chatForm').onsubmit=e=>{e.preventDefault();if(!active||currentView!=='chat')return;const input=$('chatInput'),text=input.value.trim();if(!text||text.length>1000)return;try{const a=isDirector?null:accounts().find(a=>a.name===active);if(!isDirector&&!a)throw Error('Your account is no longer available.');const m={owner:active,name:isDirector?'Director of the GDE':displayName(a),cl:isDirector?'Director':a.profile.class,director:isDirector,text,time:Date.now()};const key=CHAT_PREFIX+crypto.getRandomValues(new Uint32Array(4)).join('-');localStorage.setItem(key,JSON.stringify(m));input.value='';$('chatLength').textContent='0 / 1000';$('chatNotice').textContent='';renderChat(true);input.focus();}catch(err){$('chatNotice').textContent=err.message||'Unable to send message.';}};
window.addEventListener('storage',e=>{if(e.key===null||e.key.startsWith(CHAT_PREFIX))renderChat();});

const PRESENCE_PREFIX='gde.presence.v1.';
const presenceKey=PRESENCE_PREFIX+crypto.getRandomValues(new Uint32Array(4)).join('-');
function publishPresence(){if(!active)return;try{localStorage.setItem(presenceKey,JSON.stringify({owner:active,time:Date.now()}));renderPresence();}catch{}}
function leavePresence(){try{localStorage.removeItem(presenceKey);}catch{}}
function onlinePersonnel(){const now=Date.now(),owners=new Set(),expired=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key||!key.startsWith(PRESENCE_PREFIX))continue;try{const p=JSON.parse(localStorage.getItem(key));if(p&&typeof p.owner==='string'&&Number.isFinite(p.time)&&now-p.time<90000&&p.time<=now+5000)owners.add(p.owner);else expired.push(key);}catch{expired.push(key);}}for(const key of expired){try{localStorage.removeItem(key);}catch{}}const result=accounts().filter(a=>owners.has(a.name)).map(a=>({owner:a.name,name:displayName(a),cl:a.profile?.class||'Sec-D0',director:false}));if(owners.has('MrNexo'))result.push({owner:'MrNexo',name:'Director of the GDE',cl:'Director',director:true});return result.sort((a,b)=>Number(b.director)-Number(a.director)||a.name.localeCompare(b.name));}
function renderPresence(){if(!active||currentView!=='chat')return;const members=onlinePersonnel(),list=$('onlineMembers');$('onlineCount').textContent=members.length;list.replaceChildren();if(!members.length)list.append(node('p','No active sessions.','roster-empty'));for(const m of members){const row=node('div',undefined,'roster-person'+(m.director?' roster-director':''));const dot=node('span',undefined,'online-dot');dot.setAttribute('aria-label','Online');const info=node('div',undefined,'roster-info');const name=node('strong',m.name);name.title=m.name;info.append(name,node('small','@'+m.owner+(m.owner===active?' · You':'')));row.append(dot,info,node('span',m.cl,'roster-class'));list.append(row);}}
setInterval(()=>{if(active)publishPresence();},15000);
window.addEventListener('pagehide',leavePresence);
window.addEventListener('pageshow',publishPresence);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)publishPresence();});
window.addEventListener('storage',e=>{if(e.key===null||e.key===KEY||e.key.startsWith(PRESENCE_PREFIX))renderPresence();});

for(const view of Object.keys(extraServices))$(view+'Nav').onclick=()=>showWorkspace(view);

// Personnel handbook: classifications are taken directly from the application system.
const HANDBOOK = {
 "Unassigned":["Newly registered personnel awaiting an approved employment application.", "Review internal conduct and access rules.", "Apply for a position through Tickets when ready."],
 "Cleaning & Maintenance":["Maintains a clean, safe and functional research facility.", "Clean laboratories, offices and shared facilities according to their access restrictions.", "Carry out routine facility inspections and minor maintenance.", "Report damaged equipment, contamination concerns and hazards to the responsible department."],
 "IT, Software Engineering & Applications":["Maintains the organisation’s digital infrastructure and internal software.", "Maintain internal networks, servers and personnel applications.", "Investigate software faults and respond to technical support requests.", "Develop and test improvements to internal software.", "Maintain data backups and support recovery after system failures.", "Coordinate access permissions and report suspected information security incidents.", "Document system changes and technical incidents."],
 "Logistics & Supply":["Coordinates the movement and availability of supplies across departments.", "Track inventory, incoming deliveries and departmental supply requests.", "Prepare equipment and consumables for authorised expeditions.", "Coordinate storage, distribution and transport between facilities.", "Monitor shortages and maintain accurate supply records."],
 "Security Department":["Protects personnel, facilities and restricted research areas.", "Monitor access to restricted facilities and verify personnel authorisation.", "Conduct routine patrols and facility safety inspections.", "Investigate and document reported security incidents.", "Coordinate protective measures during gateway emergencies.", "Assist with evacuation and access restrictions during incidents.", "Liaise with the Directorate and other operational departments."],
 "Military Department":["Provides authorised operational support during high-risk GDE missions.", "Maintain operational readiness for authorised high-risk missions.", "Provide protective support to expedition teams when requested.", "Coordinate emergency extraction and personnel recovery with expedition and medical teams.", "Participate in joint readiness exercises and mission briefings.", "Maintain equipment records and submit operational reports."],
 "Expedition Teams":["Explore authorised dimensions and document discoveries beyond the gateway.", "Review dimensional records, mission objectives and environmental assessments before departure.", "Verify personnel readiness and expedition equipment.", "Explore authorised areas beyond the gateway.", "Document terrain, atmospheric conditions and unusual phenomena.", "Collect approved samples and record their origin for research teams.", "Maintain communication with the facility and report unexpected developments.", "Coordinate safe return, personnel accountability and sample handover.", "Submit detailed expedition reports and recommendations for future missions."],
 "Medical & Nursing Staff":["Provides healthcare and medical support for GDE personnel.", "Conduct personnel health assessments and maintain confidential medical records.", "Provide routine clinical care and coordinate emergency medical response.", "Assess expedition personnel before departure and after return.", "Monitor potential exposure-related health concerns and coordinate with Biology.", "Support recovery, rehabilitation and follow-up appointments.", "Maintain medical supplies and readiness of treatment facilities.", "Provide health and safety guidance to operational departments."],
 "Biology":["Studies organisms and biological samples recovered from other dimensions.", "Catalogue organisms and biological samples recovered from other dimensions.", "Investigate unfamiliar anatomy, physiology and ecological relationships.", "Compare observations with known terrestrial biology.", "Assess potential biological hazards and advise on safe sample handling.", "Collaborate with Medical & Nursing Staff on exposure-related investigations.", "Maintain sample records and publish internal research findings.", "Recommend follow-up studies and additional expedition sampling objectives."],
 "Physics":["Investigates physical phenomena associated with dimensional travel.", "Analyse gateway measurements and unusual physical readings.", "Investigate dimensional phenomena and deviations from established physical models.", "Develop theoretical models and evaluate them against experimental observations.", "Design authorised experiments in cooperation with Biology and Expedition Teams where appropriate.", "Document measurement uncertainties and report significant anomalies.", "Advise operational departments on relevant physical risks."],
};
const JOB_RANKS = {
  "Cleaning & Maintenance": [
    [
      "Maintenance Assistant",
      "Complete supervised cleaning and inspection assignments.",
      "Access assigned maintenance checklists."
    ],
    [
      "Maintenance Technician",
      "Handle routine repairs and document facility defects independently.",
      "Close routine maintenance tickets."
    ],
    [
      "Maintenance Supervisor",
      "Allocate shifts, inspect completed work and escalate hazards.",
      "Assign maintenance tasks and review departmental records."
    ]
  ],
  "IT, Software Engineering & Applications": [
    [
      "Junior IT Technician",
      "Resolve basic support requests under supervision.",
      "Access assigned support tickets and test systems."
    ],
    [
      "IT Specialist",
      "Maintain internal applications and diagnose service faults.",
      "Update approved configurations and close technical tickets."
    ],
    [
      "Senior Systems Engineer",
      "Review code, coordinate recovery and mentor technicians.",
      "Review changes and approve routine deployments."
    ],
    [
      "IT Lead",
      "Plan infrastructure improvements and coordinate incident response.",
      "Assign technical work and approve departmental change requests."
    ],
    [
      "Head of IT",
      "Oversee digital infrastructure and departmental standards.",
      "Approve technical projects and request access changes within authorised scope."
    ]
  ],
  "Logistics & Supply": [
    [
      "Logistics Assistant",
      "Record deliveries and prepare requested supplies.",
      "Access assigned inventory records."
    ],
    [
      "Supply Coordinator",
      "Manage stock movements and expedition supply requests.",
      "Approve routine stock releases within limits."
    ],
    [
      "Logistics Supervisor",
      "Coordinate transport and resolve shortages across departments.",
      "Assign supply requests and review inventory adjustments."
    ],
    [
      "Head of Logistics",
      "Plan resource allocation and oversee supply operations.",
      "Approve major supply requests and departmental procurement proposals."
    ]
  ],
  "Security Department": [
    [
      "Security Trainee",
      "Assist with supervised access checks and incident documentation.",
      "Access assigned training and patrol records."
    ],
    [
      "Security Officer",
      "Conduct authorised access checks and document incidents.",
      "Submit incident reports and request temporary access restrictions."
    ],
    [
      "Senior Security Officer",
      "Review incidents and mentor junior officers.",
      "Review routine security reports and coordinate assigned patrols."
    ],
    [
      "Security Supervisor",
      "Coordinate shifts and emergency response with other departments.",
      "Assign security duties and approve routine incident escalations."
    ],
    [
      "Chief of Security",
      "Oversee facility security policy and departmental readiness.",
      "Approve security plans and request exceptional restrictions from the Director."
    ]
  ],
  "Military Department": [
    [
      "Recruit",
      "Complete training and readiness assessments.",
      "Access training assignments."
    ],
    [
      "Private",
      "Perform assigned support duties during authorised missions.",
      "Access assigned mission briefings."
    ],
    [
      "Corporal",
      "Coordinate a small assigned team and report readiness.",
      "Allocate team duties within an approved mission."
    ],
    [
      "Sergeant",
      "Supervise personnel readiness and team coordination.",
      "Review team reports and training completion."
    ],
    [
      "Lieutenant",
      "Coordinate authorised operational assignments and interdepartmental support.",
      "Assign unit duties and review operational reports."
    ],
    [
      "Captain",
      "Oversee unit readiness and mission planning.",
      "Approve unit training and submit mission plans for authorisation."
    ],
    [
      "Commander",
      "Oversee departmental operations and coordinate with the Directorate.",
      "Approve departmental readiness plans and recommend mission authorisation."
    ]
  ],
  "Expedition Teams": [
    [
      "Expedition Trainee",
      "Complete orientation and assist with supervised preparations.",
      "Access training and assigned preparation records."
    ],
    [
      "Expedition Member",
      "Document observations and collect approved samples during missions.",
      "Submit expedition observations and sample records."
    ],
    [
      "Senior Explorer",
      "Coordinate field documentation and mentor team members.",
      "Review field records and propose follow-up investigations."
    ],
    [
      "Expedition Leader",
      "Coordinate assigned expedition personnel and mission reporting.",
      "Assign team roles and submit final expedition reports."
    ],
    [
      "Chief of Expeditions",
      "Oversee expedition planning and interdepartmental coordination.",
      "Review mission proposals and request final authorisation."
    ]
  ],
  "Medical & Nursing Staff": [
    [
      "Clinical Assistant",
      "Support supervised patient care and maintain supplies.",
      "Access assigned non-sensitive care tasks."
    ],
    [
      "Clinical Practitioner",
      "Provide care within verified professional qualifications.",
      "Record authorised patient assessments and care activities."
    ],
    [
      "Senior Clinical Practitioner",
      "Coordinate complex care and mentor clinical staff within professional scope.",
      "Review assigned clinical records and coordinate referrals."
    ],
    [
      "Clinical Supervisor",
      "Coordinate staffing, readiness and clinical quality reviews.",
      "Assign care duties and review departmental care procedures."
    ],
    [
      "Head of Medical Services",
      "Oversee clinical governance and medical readiness.",
      "Approve departmental protocols and coordinate medical clearance procedures."
    ]
  ],
  "Biology": [
    [
      "Research Assistant",
      "Prepare samples and document supervised observations.",
      "Access assigned sample records."
    ],
    [
      "Biologist",
      "Conduct approved biological investigations and document findings.",
      "Submit research reports and request approved samples."
    ],
    [
      "Senior Biologist",
      "Review findings and coordinate biological risk assessments.",
      "Review biological reports and propose research protocols."
    ],
    [
      "Head of Biology",
      "Oversee biological research and interdisciplinary collaboration.",
      "Approve departmental research proposals within clearance."
    ]
  ],
  "Physics": [
    [
      "Physics Research Assistant",
      "Process measurement data and assist supervised experiments.",
      "Access assigned datasets."
    ],
    [
      "Physicist",
      "Analyse dimensional phenomena and conduct approved experiments.",
      "Submit experimental reports and request research resources."
    ],
    [
      "Senior Physicist",
      "Review models, uncertainties and experimental results.",
      "Review physics reports and propose experimental protocols."
    ],
    [
      "Head of Physics",
      "Oversee research priorities and coordinate physical risk assessments.",
      "Approve departmental research proposals within clearance."
    ]
  ]
};
const HANDBOOK_CLASSES={
 'Sec-D0':['Unassigned Personnel','Entry classification for members awaiting employment.'],
 'Sec-D1':['General & Technical Personnel','Facility support, logistics and technical services.'],
 'Sec-D2':['Operational & Specialized Personnel','Operational, medical and protective services.'],
 'Sec-D3':['Scientific & Advanced Research Personnel','Scientific investigation and advanced dimensional research.']
};
function renderHandbook(){
 const panel=$('informationPanel');panel.replaceChildren();
 const intro=node('div',undefined,'handbook-intro');intro.append(node('span','GDE / PERSONNEL HANDBOOK','handbook-kicker'),node('h2','Security classifications'),node('p','This handbook is intended for personnel joining the GDE or transferring between departments. Security classification is determined by the assigned occupation; professional rank describes the responsibilities held within that occupation. A promotion does not automatically grant access to another department. New members enter at Sec-D0.'));panel.append(intro);
 for(const [cl,jobs] of Object.entries(CLASS_JOBS)){
  const group=node('section',undefined,'handbook-group '+cl.toLowerCase());const head=node('div',undefined,'handbook-head');const label=node('span',cl,'handbook-class');const text=node('div');text.append(node('h2',HANDBOOK_CLASSES[cl][0]),node('p',HANDBOOK_CLASSES[cl][1]));head.append(label,text);group.append(head);
  for(const job of jobs){const [desc,...tasks]=HANDBOOK[job];const d=node('details',undefined,'handbook-job');const sum=node('summary');sum.append(node('strong',job==='Unassigned'?'Unassigned Personnel':job),node('span','+','handbook-expand'));d.append(sum);const body=node('div',undefined,'handbook-body');body.append(node('p',desc),node('h3','Responsibilities'));const ul=node('ul');for(const task of tasks)ul.append(node('li',task));body.append(ul);body.append(node('h3','Career progression'));const ranks=JOB_RANKS[job]||[];if(!ranks.length){body.append(node('p','No professional ranks are available until an employment application is approved.'));}else{const ladder=node('ol',undefined,'rank-ladder');ranks.forEach(([name,duty,permission],i)=>{const item=node('li',undefined,'rank-step');item.append(node('span',String(i+1).padStart(2,'0'),'rank-index'));const detail=node('section');detail.append(node('strong',name),node('p',duty),node('p','Potential permissions: '+permission,'rank-permission'));item.append(detail);ladder.append(item);});body.append(ladder);}d.append(body);group.append(d);}panel.append(group);
 }
}
const DIMENSION_CLASSIFICATIONS = [["Dimensional Threat Classification", "T", "Overall threat to personnel, the organisation and reality itself.", [["T-1", "Minimal", "Generally safe dimensions with stable conditions and no known significant hazards. Standard expedition.", "green"], ["T-2", "Moderate", "Limited hazards from flora, fauna or environmental conditions. Controlled expedition.", "lime"], ["T-3", "Substantial", "Considerable danger to human life. Restricted expedition with specialised personnel and equipment.", "yellow"], ["T-4", "Severe", "Extreme environmental hazards, aggressive organisms or severe anomalies. High-risk expedition.", "orange"], ["T-5", "Critical", "Exceptional, difficult-to-control hazards. Human entry requires special authorisation.", "red"], ["T-6", "Catastrophic", "Potential threat to humanity or the stability of our reality. Access prohibited.", "purple"], ["T-?", "Unclassified", "Insufficient data for assessment. Technical investigation precedes human entry.", "grey"]]], ["Atmospheric Classification", "AT", "Atmospheric composition, breathability and physiological compatibility.", [["AT-1", "Habitable", "Atmosphere assessed as compatible with human respiration.", "green"], ["AT-2", "Limited", "Atmospheric conditions impose restrictions on human exposure.", "lime"], ["AT-3", "Oxygen Deficient", "Insufficient oxygen availability for unprotected human entry.", "yellow"], ["AT-4", "Toxic", "Harmful atmospheric substances are present.", "orange"], ["AT-5", "Non-Breathable", "Atmosphere unsuitable for human respiration.", "red"], ["AT-6", "Anomalous", "Atmosphere exhibits unexplained or anomalous properties.", "purple"], ["AT-?", "Unclassified", "Atmospheric assessment incomplete.", "grey"], ["O₂-A", "Normal", "Oxygen availability comparable to Earth; other atmospheric hazards must still be assessed.", "green"], ["O₂-B", "Reduced", "Oxygen availability below the approved range.", "yellow"], ["O₂-C", "Elevated", "Oxygen enrichment requiring separate fire and exposure assessment.", "orange"], ["O₂-D", "Severely Deficient", "Very low oxygen availability.", "red"], ["O₂-E", "Absent", "No detectable oxygen.", "red"], ["O₂-U", "Unknown", "Oxygen concentration or partial pressure not established.", "grey"]]], ["Entity Classification", "E", "Observed behaviour of known lifeforms. Individual entities may receive separate assessments.", [["E-0", "Absent", "No lifeforms detected.", "grey"], ["E-1", "Passive", "No aggressive behaviour observed.", "green"], ["E-2", "Neutral", "Primarily reacts to perceived threats.", "lime"], ["E-3", "Territorial", "Aggressively defends specific areas.", "yellow"], ["E-4", "Hostile", "Actively attacks humans or foreign organisms.", "orange"], ["E-5", "Highly Hostile", "Exceptionally dangerous and aggressive entities.", "red"], ["E-6", "Incomprehensible", "Behaviour or capabilities exceed current scientific understanding.", "purple"], ["E-?", "Unknown", "Behaviour has not been established.", "grey"]]], ["Anomaly Classification", "AN", "Anomaly types are not severity levels. Multiple codes may apply simultaneously.", [["AN-0", "None", "No anomalies detected.", "grey"], ["AN-P", "Physical", "Deviations from known physical laws.", "blue"], ["AN-T", "Temporal", "Time distortions or abnormal temporal processes.", "blue"], ["AN-S", "Spatial", "Altered space, distance or geometry.", "blue"], ["AN-B", "Biological", "Anomalous biological processes.", "green"], ["AN-C", "Cognitive", "Effects on perception, consciousness or memory.", "yellow"], ["AN-G", "Gravitational", "Unusual gravitational conditions.", "blue"], ["AN-R", "Reality", "Alterations to reality itself.", "purple"], ["AN-U", "Unidentified", "Anomaly type cannot yet be established.", "grey"]]], ["Object Classification", "OB", "Classification of recovered objects, artefacts and unknown materials.", [["OB-0", "Ordinary", "No anomalous properties detected.", "grey"], ["OB-1", "Inert", "Unusual but inactive object.", "green"], ["OB-2", "Reactive", "Responds to external stimuli.", "lime"], ["OB-3", "Active", "Exhibits independently active properties.", "yellow"], ["OB-4", "Hazardous", "Poses a significant hazard.", "orange"], ["OB-5", "Unstable", "Properties are variable or difficult to control.", "red"], ["OB-?", "Unidentified", "Function and properties remain unknown.", "grey"]]], ["Protective Equipment Classification", "PE", "Minimum fictional equipment designation; actual suitability depends on each assessed hazard.", [["PE-0", "Standard Uniform", "Ordinary GDE uniform for approved low-risk conditions.", "green"], ["PE-1", "Expedition Suit", "Light protection for routine expeditions.", "lime"], ["PE-2", "Environmental Suit", "Protection selected for challenging environmental conditions.", "yellow"], ["PE-3", "Hazard Protection Suit", "Specialised protection against identified chemical or biological hazards.", "orange"], ["PE-4", "Full Isolation Suit", "Sealed suit with independent breathing supply.", "red"], ["PE-5", "Advanced Dimensional Suit", "Experimental protection against specific assessed anomalous effects.", "purple"], ["PE-X", "Entry Prohibited", "No available equipment provides sufficient protection.", "red"]]], ["Environmental Classification", "ENV", "Baseline environmental conditions, independent of atmospheric and entity classifications.", [["ENV-1", "Earth-Like", "Conditions broadly comparable to Earth.", "green"], ["ENV-2", "Altered Environment", "Significant differences in climate, terrain or gravity.", "lime"], ["ENV-3", "Hostile Environment", "Environmental conditions pose significant hazards.", "yellow"], ["ENV-4", "Extreme Environment", "Severe environmental extremes.", "orange"], ["ENV-5", "Lethal Environment", "Conditions pose an immediate threat to unprotected personnel.", "red"], ["ENV-6", "Unstable Reality", "Environmental or physical conditions may change unpredictably.", "purple"]]], ["Radiation Classification", "RAD", "Radiation hazard assessment, separate from individual personnel exposure records.", [["RAD-0", "Background Radiation", "Radiation comparable to assessed background conditions.", "green"], ["RAD-1", "Elevated", "Radiation above background conditions.", "lime"], ["RAD-2", "Hazardous", "Significant radiation hazard requiring restrictions.", "yellow"], ["RAD-3", "Severe", "Severe radiation hazard requiring specialist assessment.", "orange"], ["RAD-4", "Extreme", "Extreme radiation hazard; entry may be prohibited.", "red"], ["RAD-X", "Anomalous Radiation", "Radiation exhibits unexplained or anomalous properties.", "purple"]]]];
function renderDimensionalClassifications(){
 const panel=$('informationPanel');
 const section=node('section',undefined,'handbook-group dimensional-handbook');
 const head=node('div',undefined,'handbook-intro classification-intro');
 head.append(node('span','GDE / EXPEDITION STANDARDS','handbook-kicker'),node('h2','Dimensional Classifications'),node('p','Independent classification systems for dimensional threats, atmospheric conditions, entities, anomalies, objects, protective equipment, environments and radiation. Classifications may change as new evidence becomes available. A dimensional record is normally assembled from several reports, not a single visit. Where measurements are missing, the uncertainty should remain visible in the record. A favourable result in one category does not cancel a hazard in another.'));
 section.append(head);
 for(const [name,code,description,entries] of DIMENSION_CLASSIFICATIONS){
  const d=node('details',undefined,'handbook-job classification-group');
  const summary=node('summary'); const title=node('span',undefined,'classification-title');
  title.append(node('span',code,'classification-code'),node('strong',name));
  summary.append(title,node('span','+','handbook-expand'));d.append(summary);
  const body=node('div',undefined,'handbook-body classification-body');body.append(node('p',description));
  for(const [id,label,desc,tone] of entries){
   if(id==='O₂-A'){body.append(node('h3','Oxygen Categories (O₂)'),node('p','Record measured oxygen concentration and partial pressure separately. Oxygen alone does not establish breathability or safe entry.'));}
   const row=node('div',undefined,'classification-row tone-'+tone);
   const detail=node('div');detail.append(node('strong',label),node('p',desc));
   row.append(node('span',id,'classification-id'),detail);body.append(row);
  }
  d.append(body);section.append(d);
 }
 const note=node('p','Entry authorisation requires an independent assessment of all hazards. Unknown conditions must not be assumed safe. These are fictional GDE reference classifications, not real-world safety standards.','classification-note');section.append(note);panel.append(section);
}
renderHandbook();
renderDimensionalClassifications();

function organiseInformation(){
 const panel=$('informationPanel');panel.replaceChildren();
 const rail=node('aside',undefined,'wiki-rail');rail.setAttribute('aria-label','Reference library');
 const title=node('div','Reference library','wiki-rail-title');rail.append(title);
 const input=node('input');input.type='search';input.id='infoSearch';input.placeholder='Search the handbook';input.setAttribute('aria-label','Search the handbook');rail.append(input);
 const nav=node('nav',undefined,'wiki-nav');rail.append(nav);
 const main=node('article',undefined,'wiki-article');panel.append(rail,main);
 const pages=[];let selected=0;
 function page(name,group,build){pages.push({name,group,build});}
 function p(parent,text){parent.append(node('p',text));}
 function heading(parent,level,text,id){const h=node(level,text);if(id)h.id=id;parent.append(h);return h;}
 const wikiClassNotes={"Sec-D0": "Registration does not constitute employment. Until an application has been accepted, personnel should use the handbook to familiarise themselves with the available departments. An unassigned member must not undertake laboratory work or join an expedition on their own initiative.", "Sec-D1": "Much of the work at the facility takes place before a research team arrives. Supplies have to be accounted for, rooms prepared and internal systems kept available. A Sec-D1 assignment does not, by itself, permit entry to a restricted laboratory; access depends on the work actually assigned.", "Sec-D2": "Personnel in this class work directly with the operational side of the organisation. Their duties may take them into restricted areas or involve personnel returning from an expedition. The relevant department must agree on the scope of an assignment before work begins.", "Sec-D3": "Scientific staff are responsible for the quality of the evidence on which expedition decisions depend. A report should distinguish observations from interpretations, particularly when an unusual result has not been reproduced. Scientific clearance does not replace operational authorisation."};
 const wikiJobNotes={"Unassigned": "The usual first step is to read the department descriptions and submit an application through Tickets. There is no expectation that a newly registered member already knows which field to enter.", "Cleaning & Maintenance": "A typical shift may begin with a list of rooms released for cleaning. If an instrument is damaged or an unfamiliar substance is found, the room is left to the responsible specialists rather than treated as an ordinary maintenance job.", "IT, Software Engineering & Applications": "A failed terminal can hold up an entire expedition briefing. The team records the fault, checks whether other terminals are affected and informs the department using the system. Changes to shared software should be documented so that another technician can understand what was done.", "Logistics & Supply": "Before a team departs, Logistics checks the requested equipment against the stock actually available. Missing or substituted items are reported to the expedition lead. Returned equipment and samples are recorded separately so that the receiving department can trace their origin.", "Security Department": "Security staff are often the first point of contact when a restricted room has been opened unexpectedly. Their record should establish what was observed, who was notified and whether access remains restricted. A report is not a finding of misconduct until the circumstances have been reviewed.", "Military Department": "Military support is arranged around an approved mission rather than routine laboratory work. Expedition personnel retain responsibility for scientific objectives; the military department coordinates its protective duties with the mission lead and medical staff.", "Expedition Teams": "Field notes are particularly valuable when a team returns with little physical evidence. Record the location and circumstances of a discovery, including observations that appear to contradict the briefing. An incomplete report should say what could not be established rather than supply a convenient estimate.", "Medical & Nursing Staff": "The medical record follows the employee, not the expedition. A member who feels well on return may still require follow-up if an exposure was recorded. Relevant findings can be shared with research staff without circulating the employee’s entire medical history.", "Biology": "A specimen is of limited scientific value if its origin is lost. Field notes and sample identifiers should accompany the material throughout its examination. When a result is unusual, the report should distinguish a confirmed property from a possible explanation.", "Physics": "An unexpected instrument reading is not automatically evidence of an anomaly. Calibration records and independent measurements matter, especially when an observation could affect a gateway assessment. Disagreement between instruments should remain visible in the report."};
 const wikiClassificationNotes={"T": "A threat rating is a summary of the available evidence, not an entry permit. A quiet landing area may conceal a serious hazard elsewhere. Record the scope of the assessment and revise the rating when later reports justify it.", "AT": "Atmospheric samples from one location do not establish conditions throughout a dimension. Reports should identify where and when measurements were taken and distinguish oxygen availability from other atmospheric hazards.", "E": "The absence of an attack during a short visit is not proof of passive behaviour. Record the circumstances of encounters and keep individual species assessments separate where their behaviour differs.", "AN": "These codes describe the kind of observation, not its seriousness. A single event may have both spatial and temporal properties. Use more than one code where the evidence supports it.", "OB": "An object record should retain its recovery location and observed behaviour. An apparently inert artefact may require reclassification if later examinations establish a reaction.", "PE": "The designation is a minimum requirement in the GDE setting, not a guarantee of protection. The expedition record must identify the particular hazards for which equipment has been approved.", "ENV": "Conditions may vary considerably between the gateway area and the intended destination. Record local observations rather than assuming that a single environmental label describes the entire dimension.", "RAD": "A dimensional radiation rating and an employee exposure record serve different purposes. Record the circumstances of measurements and refer personnel exposure concerns to the medical department."};
 page('Personnel Handbook','Personnel', (a)=>{
  p(a,'This handbook is intended for personnel joining the GDE or transferring between departments. Security classification is determined by the assigned occupation; professional rank describes the responsibilities held within that occupation. A promotion does not automatically grant access to another department. New members enter at Sec-D0.');
  p(a,'Departmental supervisors should consult the relevant occupation entry when allocating work. The permissions described here are intended role capabilities; not all are implemented in the internal network.');
  for(const [cl,jobs] of Object.entries(CLASS_JOBS)){
   heading(a,'h2',cl+' — '+HANDBOOK_CLASSES[cl][0],cl);p(a,HANDBOOK_CLASSES[cl][1]);p(a,wikiClassNotes[cl]);const ul=node('ul');for(const job of jobs){const li=node('li');const link=node('button',job==='Unassigned'?'Unassigned Personnel':job,'wiki-inline');link.type='button';link.onclick=()=>open(pages.findIndex(x=>x.job===job));li.append(link);ul.append(li);}a.append(ul);
  }
 });
 for(const [cl,jobs] of Object.entries(CLASS_JOBS))for(const job of jobs){
  page(job==='Unassigned'?'Unassigned Personnel':job,cl,a=>{
   const line=node('p','Security classification: '+cl,'wiki-meta');a.append(line);const [desc,...tasks]=HANDBOOK[job];p(a,desc);p(a,wikiJobNotes[job]);heading(a,'h2','Responsibilities','responsibilities');const ul=node('ul');tasks.forEach(t=>ul.append(node('li',t)));a.append(ul);heading(a,'h2','Career progression','career-progression');const ranks=JOB_RANKS[job]||[];
   if(!ranks.length)p(a,'No professional ranks are available until an employment application is approved.');
   ranks.forEach(([name,duty,permission],i)=>{heading(a,'h3',name,'rank-'+i);p(a,duty);const para=node('p');para.append(node('strong','Potential permissions: '),document.createTextNode(permission));a.append(para);});
  });pages.at(-1).job=job;
 }
 page('Dimensional Classifications','Expedition standards',a=>{
  p(a,'Independent classification systems for dimensional threats, atmospheric conditions, entities, anomalies, objects, protective equipment, environments and radiation. Classifications may change as new evidence becomes available. A dimensional record is normally assembled from several reports, not a single visit. Where measurements are missing, the uncertainty should remain visible in the record. A favourable result in one category does not cancel a hazard in another.');
  for(const [name,code,description,entries] of DIMENSION_CLASSIFICATIONS){heading(a,'h2',name,'system-'+code);p(a,description);const link=node('button','Read classification guide »','wiki-inline');link.type='button';link.onclick=()=>open(pages.findIndex(x=>x.code===code));a.append(link);}
 });
 for(const [name,code,description,entries] of DIMENSION_CLASSIFICATIONS){page(name,'Classification guides',a=>{
  p(a,description);p(a,wikiClassificationNotes[code]);for(const [id,label,desc] of entries){if(id==='O₂-A'){heading(a,'h2','Oxygen Categories (O₂)','oxygen');p(a,'Record measured oxygen concentration and partial pressure separately. Oxygen alone does not establish breathability or safe entry.');}heading(a,'h3',id+' — '+label,'code-'+id);p(a,desc);}
  const note=node('p','Entry authorisation requires an independent assessment of all hazards. Unknown conditions must not be assumed safe. These are fictional GDE reference classifications, not real-world safety standards.','wiki-note');a.append(note);
 });pages.at(-1).code=code;}
 let lastGroup='';const links=pages.map((item,i)=>{if(item.group!==lastGroup){nav.append(node('h3',item.group));lastGroup=item.group;}const b=node('button',item.name,'wiki-nav-link');b.type='button';b.onclick=()=>open(i);nav.append(b);return b;});
 function open(i){if(i<0)return;selected=i;input.value='';main.replaceChildren();const item=pages[i];main.append(node('div','Information » '+item.group,'wiki-crumb'));heading(main,'h1',item.name);const article=node('div',undefined,'wiki-prose');item.build(article);const heads=[...article.querySelectorAll('h2[id],h3[id]')];if(heads.length){const toc=node('div',undefined,'wiki-toc');toc.append(node('strong','Table of Contents'));const ul=node('ul');for(const h of heads){const li=node('li');const b=node('button',h.textContent,'wiki-inline');b.type='button';b.onclick=()=>h.scrollIntoView({block:'start'});li.append(b);if(h.tagName==='H3')li.className='wiki-toc-sub';ul.append(li);}toc.append(ul);main.append(toc);}main.append(article,node('footer','Global Dimensional Expedition · Internal reference material','wiki-footer'));links.forEach((b,j)=>b.setAttribute('aria-current',j===i?'page':'false'));if(!panel.hidden)window.scrollTo(0,0);}
 input.addEventListener('input',()=>{const q=input.value.trim().toLowerCase();if(!q){open(selected);return;}main.replaceChildren();heading(main,'h1','Search results');let count=0;pages.forEach((item,i)=>{const probe=node('div');item.build(probe);if(q.split(/\s+/).every(w=>(item.name+' '+probe.textContent).toLowerCase().includes(w))){const b=node('button',item.name,'wiki-inline');b.type='button';b.onclick=()=>open(i);const result=node('div',undefined,'wiki-result');result.append(b,node('p',item.group));main.append(result);count++;}});if(!count)p(main,'No matching articles.');});
 open(0);
}

organiseInformation();


function renderOverview(a){
 const p=a.profile, set=(k,v)=>{$('ov'+k).textContent=v;};
 set('Id',a.personnelId||'—'); set('Employment',p.job==='Unassigned'?'Unassigned':'Active');
 const joined=Date.parse(a.joinedAt);set('Joined',Number.isFinite(joined)?new Date(joined).toLocaleDateString('en-GB'):'Not recorded');set('Duration',Number.isFinite(joined)?Math.max(0,Math.floor((Date.now()-joined)/86400000))+' days':'Not recorded');
 renderPayroll(a);set('Completed',String(organisationState().payroll.work.filter(w=>w.personnelId===a.personnelId).length));set('Duty','Not assigned');set('Contract',p.job==='Unassigned'?'Not employed':'Not issued');set('Auth','None recorded');set('Medical',p.health===100?'Healthy':'Assessment required');
 const ranks=JOB_RANKS[p.job]||[], index=ranks.findIndex(r=>r[0]===p.rank);set('Progress',!ranks.length?'Not employed':index===ranks.length-1?'Highest rank':(index>=0?p.rank+' → ':'Next rank: ')+ranks[index+1][0]);
}

// Organisation economy: monetary amounts in this ledger are integer cents.
const ORG_KEY='gde.organisation.v1';
const ORG_SYSTEMS={'facility':'Facility Integrity','power':'Power Supply','medical':'Medical Supplies','gateway':'Gateway Stability'};
function organisationState(){const raw=localStorage.getItem(ORG_KEY);const state=raw?JSON.parse(raw):{ledger:[{cents:20100000,reason:'Opening treasury balance',time:Date.now()}],systems:{facility:100,power:100,medical:100,gateway:100},personnelFunding:5000000,directorCents:0};if(!Number.isSafeInteger(state.personnelFunding))state.personnelFunding=0;if(!Number.isSafeInteger(state.directorCents))state.directorCents=0;if(!Number.isFinite(state.personnelPercent))state.personnelPercent=treasury(state)>0?100*state.personnelFunding/treasury(state):0;
 if(!state.payroll)state.payroll={lastDay:Math.floor(Date.now()/86400000),work:[],payments:[]};
 if(!raw)localStorage.setItem(ORG_KEY,JSON.stringify(state));return state;}
function treasury(s){return s.ledger.reduce((sum,e)=>sum+e.cents,0);}
function availableTreasury(s){return treasury(s)-s.personnelFunding;}
function personnelTarget(s,percent){
 if(!Number.isFinite(percent)||percent<0||percent>100)throw Error('Enter a percentage between 0 and 100.');
 const total=treasury(s);if(!Number.isSafeInteger(total)||total<0)throw Error('Invalid treasury balance.');
 return Math.round(total*percent/100);
}
function setPersonnelPercentage(s,percent){
 if(!isDirector||active!=='MrNexo')throw Error('Director access required.');
 const target=personnelTarget(s,percent),previous=s.personnelFunding;
 s.personnelFunding=target;s.personnelPercent=percent;
 if(target!==previous)s.ledger.push({cents:0,reason:'Personnel funding set to '+percent+'% ('+money(target/100)+')',time:Date.now()});
 return target;
}
function questRewardSplit(cents){if(!Number.isSafeInteger(cents)||cents<0)throw Error('Invalid reward.');return {personal:0,organisation:cents};}
// Future quest engine must validate completion and credit the full reward server-side.
function saveOrganisation(s){localStorage.setItem(ORG_KEY,JSON.stringify(s));refreshDirectorBalance();}
function refreshDirectorBalance(){if(isDirector&&$('directorBalance'))$('directorBalance').textContent=money(organisationState().directorCents/100);}
function orgIcon(key){
 const paths={wallet:'M3 6h16a2 2 0 0 1 2 2v12H3a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h14M21 10h-6a3 3 0 0 0 0 6h6M16 13h.01',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 3a4 4 0 0 1 0 8',briefcase:'M3 7h18v14H3zM8 7V3h8v4M3 13h18M10 13v3h4v-3',online:'M3 12h4l3-7 4 14 3-7h4',activity:'M3 12h4l3-7 4 14 3-7h4',facility:'M3 21V5h12v16M15 10h6v11M1 21h22M7 9h4M7 13h4M7 17h4',power:'M13 2 3 14h8l-1 8 11-12h-8z',medical:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',gateway:'M5 21V8a7 7 0 0 1 14 0v13M9 21V8a3 3 0 0 1 6 0v13M3 21h18',budget:'M12 2v10h10A10 10 0 1 1 12 2M16 2v6h6a8 8 0 0 0-6-6',history:'M3 12a9 9 0 1 0 3-7M3 3v6h6M12 7v5l4 2',incoming:'M17 7 7 17M7 7v10h10',outgoing:'M7 17 17 7M7 7h10v10'};
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','org-icon');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]||paths.activity);svg.append(path);return svg;
}
function orgHeading(icon,title,description){const head=node('div',undefined,'org-heading');const text=node('div');text.append(node('h2',title),node('p',description));head.append(orgIcon(icon),text);return head;}
function renderOrganisation(){
 if(!active||currentView!=='organisation')return;
 const panel=$('organisationPanel'),state=organisationState(),members=accounts();
 const employed=members.filter(a=>a.profile?.job&&a.profile.job!=='Unassigned').length;
 panel.replaceChildren();
 const hero=node('div',undefined,'org-hero');const heroIcon=orgIcon('wallet');heroIcon.classList.add('org-hero-icon');hero.append(heroIcon);hero.append(node('span','ORGANISATION TREASURY','org-kicker'),node('strong',money(treasury(state)/100),'org-amount'),node('p','Shared funds for research, operations and facility development.'));
 const totals=node('div',undefined,'org-totals');for(const [label,value] of [['Total registered personnel',members.length],['Employed personnel',employed],['Online personnel',onlinePersonnel().filter(m=>!m.director).length]]){const el=node('div');el.append(orgIcon(label==='Online personnel'?'online':label==='Employed personnel'?'briefcase':'users'));const number=node('strong',String(value));if(label==='Online personnel')number.id='orgOnlineCount';el.append(node('span',label),number);totals.append(el);}hero.append(totals);panel.append(hero);
 const status=node('section',undefined,'org-section org-status');status.append(orgHeading('activity','Organisation Status','Operational condition of the GDE.'));const systems=node('div',undefined,'org-systems');status.append(systems);
 for(const [key,label] of Object.entries(ORG_SYSTEMS)){const value=state.systems[key],row=node('div',undefined,'org-meter');const line=node('div',undefined,'org-meter-label');const name=node('span',undefined,'org-system-name');name.append(orgIcon(key),node('span',label));line.append(name,node('strong',value+'%'));row.dataset.condition=value<35?'critical':value<70?'warning':'healthy';const bar=node('progress');bar.max=100;bar.value=value;bar.setAttribute('aria-label',label);bar.className=value<35?'critical':value<70?'warning':'healthy';row.append(line,bar);systems.append(row);}panel.append(status);
 const economy=node('section',undefined,'org-section org-budget');economy.append(orgHeading('budget','Budget allocation','Personnel funding is reserved within the treasury. All quest revenue belongs to the organisation.'));const budget=node('div',undefined,'org-totals');for(const [label,cents] of [['Personnel Funding',state.personnelFunding],['Available Treasury',availableTreasury(state)]]){const el=node('div');el.append(node('span',label),node('strong',money(cents/100)));budget.append(el);}economy.append(budget);const meter=node('progress');meter.max=Math.max(1,treasury(state));meter.value=state.personnelFunding;meter.setAttribute('aria-label','Reserved personnel funding');economy.append(meter);
 const share=treasury(state)>0?state.personnelFunding/treasury(state)*100:0;
 economy.append(node('p',share.toFixed(2)+'% currently reserved · '+state.personnelPercent.toFixed(2)+'% of future quest revenue allocated to personnel.'));
 if(isDirector){
  const allocation=node('form',undefined,'org-form org-percentage');
  const field=node('label','Personnel Funding (%)');const percent=node('input');percent.type='number';percent.min='0';percent.max='100';percent.step='0.01';percent.required=true;percent.value=state.personnelPercent.toFixed(2);field.append(percent);
  const preview=node('div',undefined,'org-percentage-preview');const submit=node('button','Apply budget allocation');submit.type='submit';const notice=node('p');notice.setAttribute('role','status');
  const update=()=>{try{if(!percent.value.trim()||!percent.checkValidity())throw Error('Enter a percentage from 0 to 100.');const fresh=organisationState(),target=personnelTarget(fresh,Number(percent.value));preview.textContent='Personnel Funding: '+money(target/100)+' · Available Treasury: '+money((treasury(fresh)-target)/100);submit.disabled=false;}catch(err){preview.textContent=err.message;submit.disabled=true;}};
  percent.addEventListener('input',update);allocation.append(field,preview,submit,notice);update();
  allocation.onsubmit=e=>{e.preventDefault();if(!isDirector||active!=='MrNexo'||currentView!=='organisation'||!allocation.reportValidity())return;try{const fresh=organisationState(),value=Number(percent.value),target=personnelTarget(fresh,value);if(!confirm('Set personnel funding to '+value+'% of the current treasury ('+money(target/100)+')?'))return;setPersonnelPercentage(fresh,value);saveOrganisation(fresh);renderOrganisation();}catch(err){notice.textContent=err.message;}};
  economy.append(allocation,node('p','The saved percentage also applies to future quest revenue. Salaries are paid from the reserved budget.','org-allocation-note'));
 }
 panel.append(economy);
 const history=node('section',undefined,'org-section org-history');history.append(orgHeading('history','Treasury activity','Most recent financial movements.'));if(!state.ledger.length)history.append(node('p','No transactions recorded.'));for(const e of state.ledger.slice(-10).reverse()){const row=node('div',undefined,'org-transaction');const reason=node('span',undefined,'org-transaction-reason');reason.append(orgIcon(e.cents>0?'incoming':e.cents<0?'outgoing':'budget'),node('span',e.reason));const amount=node('strong',(e.cents>0?'+':'')+money(e.cents/100));amount.className=e.cents>0?'positive':e.cents<0?'negative':'neutral';row.append(reason,node('small',new Date(e.time).toLocaleString('en-GB')),amount);history.append(row);}panel.append(history);


}
function refreshOrganisationPresence(){if(active&&currentView==='organisation'&&$('orgOnlineCount'))$('orgOnlineCount').textContent=onlinePersonnel().filter(m=>!m.director).length;}
setInterval(refreshOrganisationPresence,15000);
window.addEventListener('storage',e=>{if(!active||currentView!=='organisation')return;if(e.key===ORG_KEY||e.key===KEY||e.key===null)renderOrganisation();else if(e.key.startsWith(PRESENCE_PREFIX))refreshOrganisationPresence();});

// Payroll: local prototype. Only validated quest results should call recordCompletedQuest.
const PAY_DAY_MS=86400000;
function defaultPayrollRate(job,index){const ranks=JOB_RANKS[job]||[];if(!ranks.length)return 0;return ranks.length===4?[500,800,1200,1800][index]:Math.round(500+1300*index/Math.max(1,ranks.length-1));}
function configuredRate(s,job,index){const rank=JOB_RANKS[job]?.[index]?.[0];if(!rank)return 0;const rate=s.payroll.rates?.[job]?.[rank];return Number.isSafeInteger(rate)&&rate>=0&&rate<=1000000?rate:defaultPayrollRate(job,index);}
function payrollEligible(profile){return Boolean(JOB_RANKS[profile.job]?.length&&profile.class===classFor(profile.job));}
function payrollRate(profile,s=organisationState()){if(!payrollEligible(profile))return 0;const index=Math.max(0,JOB_RANKS[profile.job].findIndex(r=>r[0]===profile.rank));return configuredRate(s,profile.job,index);}
function syncPayrollCredits(list){
 const raw=localStorage.getItem('gde.organisation.v1');if(!raw)return false;
 const payroll=JSON.parse(raw).payroll;if(!payroll)return false;
 let changed=false;
 for(const a of list){if(!a.profile)continue;const credits=[...payroll.work.filter(w=>w.personnelId===a.personnelId).map(w=>({id:'work:'+w.id,wp:w.wp})),...payroll.payments.filter(w=>w.personnelId===a.personnelId).map(w=>({id:'pay:'+w.id,cents:w.cents}))];
 const applied=new Set(a.profile.payrollCredits||[]);for(const c of credits){if(applied.has(c.id))continue;if(c.wp)a.profile.workingPoints=(Number(a.profile.workingPoints)||0)+c.wp;if(c.cents)a.profile.balance=(Math.round((Number(a.profile.balance)||0)*100)+c.cents)/100;applied.add(c.id);changed=true;}if(credits.length)a.profile.payrollCredits=[...applied];}
 return changed;
}
function payrollSummary(s,id){const day=s.payroll.lastDay;const work=s.payroll.work.filter(w=>w.personnelId===id);const payments=s.payroll.payments.filter(w=>w.personnelId===id);const lifetime=payments.reduce((n,w)=>n+w.cents,0);const current=work.filter(w=>w.day>=day);const outstanding=Math.max(0,work.filter(w=>w.day<day).reduce((n,w)=>n+w.cents,0)-lifetime);return {wp:current.reduce((n,w)=>n+w.wp,0),expected:current.reduce((n,w)=>n+w.cents,0),outstanding,lifetime,payments};}
function settlePayroll(s,members,now=Date.now()){
 const day=Math.floor(now/PAY_DAY_MS);if(day<=s.payroll.lastDay)return false;
 s.payroll.lastDay=day;
 const claims=members.map(a=>({id:a.personnelId,cents:payrollSummary(s,a.personnelId).outstanding})).filter(a=>a.cents>0);
 const total=claims.reduce((n,a)=>n+a.cents,0),budget=Math.min(total,s.personnelFunding,treasury(s));
 let remaining=budget;const amounts=claims.map(a=>Math.floor(a.cents*budget/total));remaining-=amounts.reduce((a,b)=>a+b,0);
 for(let i=0;i<claims.length&&remaining>0;i++){if(amounts[i]<claims[i].cents){amounts[i]++;remaining--;}}
 for(let i=0;i<claims.length;i++){const a=claims[i],cents=amounts[i];if(cents>0)s.payroll.payments.push({id:day+':'+a.id,personnelId:a.id,cents,time:now});}
 const paid=budget-remaining;if(paid>0){s.personnelFunding-=paid;s.ledger.push({cents:-paid,reason:'Daily personnel payroll',time:now});}return true;
}
async function withPayrollLock(fn){if(navigator.locks)return navigator.locks.request('gde-payroll',fn);return fn();}
async function runPayroll(){if(!active)return;await withPayrollLock(()=>{const s=organisationState(),members=accounts();if(settlePayroll(s,members)){saveOrganisation(s);accounts();}if(!isDirector)refreshProfile();else refreshDirectorBalance();if(currentView==='organisation')renderOrganisation();});}
// Integration point for a future quest engine; not a player-facing action.
async function recordCompletedQuest(personnelId,questId,wp,rewardCents,taskMeta=null){return withPayrollLock(()=>{
 if(typeof questId!=='string'||!questId.trim()||!Number.isSafeInteger(wp)||wp<=0||wp>10000||!Number.isSafeInteger(rewardCents)||rewardCents<0)throw Error('Invalid quest result.');
 const members=accounts(),a=members.find(a=>a.personnelId===personnelId);if(!a||!payrollEligible(a.profile))throw Error('Active employment required.');
 if(taskMeta && (a.profile.job!==taskMeta.job || !taskStillValid(taskMeta)))throw Error('Assignment is no longer available.');
 const s=organisationState();if(s.payroll.work.some(w=>w.id===questId))return false;
 settlePayroll(s,members);const now=Date.now();s.payroll.work.push({id:questId,personnelId,wp,cents:wp*payrollRate(a.profile,s),day:Math.floor(now/PAY_DAY_MS),taskTitle:taskMeta?.title,taskId:taskMeta?.id});
 s.ledger.push({cents:rewardCents,reason:'Completed assignment '+(taskMeta?.title||questId),time:now});s.personnelFunding+=Math.round(rewardCents*s.personnelPercent/100);saveOrganisation(s);accounts();if(active&&!isDirector)refreshProfile();return true;
 });}
function renderPayroll(a){const s=organisationState(),p=payrollSummary(s,a.personnelId),rate=payrollRate(a.profile,s);const set=(id,v)=>$(id).textContent=v;
 set('ovSalary',money(p.expected/100));set('ovPayday',new Date((Math.max(s.payroll.lastDay,Math.floor(Date.now()/PAY_DAY_MS))+1)*PAY_DAY_MS).toISOString().slice(0,10)+' · 00:00 UTC');
 set('ovUnpaidWP',p.wp.toLocaleString('en-GB'));set('ovOutstanding',money(p.outstanding/100));set('ovLifetime',money(p.lifetime/100));set('payRate',money(rate/100)+' / WP');set('payWP',p.wp.toLocaleString('en-GB')+' WP');set('payExpected',money(p.expected/100));set('payRank',a.profile.rank|| (payrollEligible(a.profile)?'Entry rate':'Unassigned'));set('payNotice',p.wp?'Based on validated work at the rate earned.': 'No completed work recorded for this pay period.');
 const list=$('payHistory');list.replaceChildren();if(!p.payments.length)list.append(node('p','No salary payments recorded.'));for(const payment of p.payments.slice(-8).reverse()){const row=node('div',undefined,'pay-history-row');row.append(node('span',new Date(payment.time).toLocaleDateString('en-GB')),node('strong',money(payment.cents/100)));list.append(row);}}
setInterval(()=>{if(active)runPayroll();},60000);
window.addEventListener('storage',e=>{if(active&&!isDirector&&e.key===ORG_KEY)refreshProfile();});

// Director-only compensation configuration. Rates are integer cents per validated WP.
function canEditFinance(){return isDirector&&active==='MrNexo'&&currentView==='employees'&&!$('financialSettingsPanel').hidden;}
$('financialSettingsOpen').onclick=()=>{if(!isDirector||active!=='MrNexo')return;selectedEmployee=null;$('employeeDirectory').hidden=true;$('employeeEditor').hidden=true;$('financialSettingsPanel').hidden=false;renderFinancialSettings();};
function renderFinancialSettings(){
 if(!canEditFinance())return;
 const panel=$('financialSettingsPanel');panel.replaceChildren();const state=organisationState();
 const header=node('div',undefined,'finance-header');const back=node('button','‹ Employees','finance-back');back.type='button';back.onclick=renderEmployees;header.append(back,node('h2','Financial Settings'),node('p','Set compensation per validated Working Point. Changes apply to future completed assignments only.'));panel.append(header);
 const job=node('select');for(const j of Object.keys(JOB_RANKS)){const o=node('option',j);o.value=j;job.append(o);}const jobLabel=node('label','Department');jobLabel.append(job);panel.append(jobLabel);
 const grid=node('div',undefined,'finance-grid'),editor=node('section',undefined,'finance-card'),preview=node('section',undefined,'finance-card');grid.append(editor,preview);panel.append(grid);
 const monitor=node('section',undefined,'finance-card finance-monitor');panel.append(monitor);
 function renderMonitor(){const s=organisationState(),members=accounts();const totals=members.map(a=>({a,p:payrollSummary(s,a.personnelId)}));const due=totals.reduce((n,x)=>n+x.p.expected+x.p.outstanding,0);monitor.replaceChildren(node('h3','Payroll monitoring'));const stats=node('div',undefined,'finance-stats');for(const [label,value] of [['Personnel Funding',money(s.personnelFunding/100)],['Expected + outstanding',money(due/100)],['Funding shortfall',money(Math.max(0,due-s.personnelFunding)/100)]]){const card=node('div');card.append(node('small',label),node('strong',value));stats.append(card);}monitor.append(stats,node('p',due>s.personnelFunding?'Insufficient funding for recorded claims.':'Current recorded claims are covered.'));const table=node('table');const head=node('tr');for(const label of ['Employee','Job / rank','Unpaid WP','Expected','Outstanding'])head.append(node('th',label));const thead=node('thead');thead.append(head);table.append(thead);const body=node('tbody');for(const {a,p} of totals){const tr=node('tr');for(const v of [displayName(a),a.profile.job+' / '+(a.profile.rank||'—'),String(p.wp),money(p.expected/100),money(p.outstanding/100)])tr.append(node('td',v));body.append(tr);}table.append(body);const wrap=node('div',undefined,'finance-table');wrap.append(table);monitor.append(wrap);if(!totals.length)monitor.append(node('p','No registered personnel.'));}
 function renderJob(){const j=job.value,ranks=JOB_RANKS[j],fresh=organisationState();editor.replaceChildren(node('h3','Compensation rates'));preview.replaceChildren(node('h3','Payroll Statement'),node('small','DAILY SALARY CALCULATION · PREVIEW ONLY'));const form=node('form',undefined,'finance-rate-form'),inputs=[];const rank=node('select');ranks.forEach(([name],i)=>{const label=node('label',name),input=node('input');input.type='number';input.min='0';input.max='10000';input.step='0.01';input.required=true;input.value=(configuredRate(fresh,j,i)/100).toFixed(2);label.append(input);form.append(label);inputs.push(input);const opt=node('option',name);opt.value=String(i);rank.append(opt);});const all=node('input');all.type='number';all.min='0';all.max='10000';all.step='0.01';all.placeholder='EUR / WP';const apply=node('button','Set all ranks');apply.type='button';const bulk=node('div',undefined,'finance-bulk');bulk.append(all,apply);form.prepend(bulk);const save=node('button','Save compensation rates');save.type='submit';const notice=node('p');notice.setAttribute('role','status');form.append(save,notice);editor.append(form);
 const wp=node('input');wp.type='range';wp.min='0';wp.max='500';wp.step='1';wp.value='5';const wpValue=node('strong');const wpRow=node('div',undefined,'finance-slider');wpRow.append(wp,wpValue);const wpLabel=node('label','Working Points earned');wpLabel.append(wpRow);const rankLabel=node('label','Professional Rank');rankLabel.append(rank);const rateText=node('strong'),result=node('strong',undefined,'finance-result');preview.append(wpLabel,rankLabel,node('p','Payment per Working Point'),rateText,node('hr'),node('small','EXPECTED SALARY'),result,node('p','Paid from Personnel Funding · simulation only'));
 function update(){const input=inputs[Number(rank.value)];wpValue.textContent=wp.value+' WP';const valid=input.value!==''&&input.checkValidity();rateText.textContent=valid?money(Number(input.value)):'Invalid rate';result.textContent=valid?money(Math.round(Number(input.value)*100)*Number(wp.value)/100):'—';}
 form.oninput=update;rank.onchange=update;wp.oninput=update;apply.onclick=()=>{if(all.value!==''&&all.checkValidity()){inputs.forEach(x=>x.value=Number(all.value).toFixed(2));update();}};form.onsubmit=async e=>{e.preventDefault();if(!canEditFinance()||!form.reportValidity())return;const rates=Object.fromEntries(ranks.map(([name],i)=>[name,Math.round(Number(inputs[i].value)*100)]));await withPayrollLock(()=>{if(!canEditFinance())return;const s=organisationState();s.payroll.rates??={};s.payroll.rates[j]=rates;saveOrganisation(s);notice.textContent='Rates saved. Previously earned salary is unchanged.';renderMonitor();});};update();}
 job.onchange=renderJob;renderJob();renderMonitor();
}
