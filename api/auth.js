const {initializeApp,cert,getApps}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
const {getDatabase}=require('firebase-admin/database');
const {randomBytes,randomInt,scrypt,timingSafeEqual,createHash}=require('node:crypto');
const {promisify}=require('node:util');
const derive=promisify(scrypt);
const {FIRST,LAST}={"FIRST": ["Elis", "Adrian", "Alex", "Alice", "Amara", "Amelia", "Andre", "Anna", "Anton", "Arthur", "Asha", "Benjamin", "Bruno", "Camille", "Carla", "Carmen", "Clara", "Daniel", "David", "Elena", "Elias", "Elise", "Ella", "Emil", "Emma", "Eric", "Eva", "Felix", "Finn", "Flora", "Gabriel", "Hana", "Hannah", "Helena", "Hugo", "Ida", "Ingrid", "Iris", "Isaac", "Ivan", "Jade", "James", "Jana", "Jonas", "Julia", "Kai", "Karl", "Kenji", "Lara", "Laura", "Lea", "Leo", "Leon", "Liam", "Lina", "Linus", "Louis", "Luca", "Lucia", "Lukas", "Luna", "Maia", "Mara", "Marco", "Maria", "Marie", "Maya", "Mila", "Mira", "Nadia", "Naomi", "Nathan", "Nina", "Noah", "Nora", "Oliver", "Oscar", "Paula", "Rafael", "Rami", "Rina", "Robin", "Rosa", "Samuel", "Sara", "Selma", "Sofia", "Stefan", "Theo", "Tobias", "Tom", "Valeria", "Vera", "Victor", "Vincent", "Yara", "Yasmin", "Zoe", "Nils", "Tessa"], "LAST": ["Mandarine", "Adler", "Anders", "Anderson", "Bauer", "Beck", "Becker", "Bell", "Berger", "Bergmann", "Braun", "Brooks", "Carter", "Chen", "Clarke", "Cole", "Costa", "Cruz", "Dahl", "Davies", "Dubois", "Engel", "Eriksen", "Fischer", "Ford", "Foster", "Frank", "Garcia", "Grant", "Gray", "Green", "Hall", "Hansen", "Hart", "Hayes", "Hoffmann", "Holm", "Hughes", "Ivanov", "Jensen", "Keller", "Kim", "Klein", "Koch", "Kraus", "Larsen", "Laurent", "Lee", "Lewis", "Lind", "Lopez", "Martin", "Meyer", "Miller", "Moreau", "Morgan", "Müller", "Nakamura", "Neumann", "Novak", "Olsen", "Ortiz", "Park", "Patel", "Pereira", "Peters", "Quinn", "Ramos", "Reed", "Richter", "Rivera", "Rossi", "Roth", "Roy", "Sato", "Schmidt", "Schneider", "Schulz", "Silva", "Singh", "Sommer", "Stein", "Stone", "Suzuki", "Taylor", "Thomas", "Torres", "Turner", "Vogel", "Wagner", "Walker", "Weber", "Weiss", "Williams", "Wilson", "Wong", "Wright", "Young", "Zimmer", "Fischerberg"]};
const DIRECTOR='gde-director-v2';
const options={N:32768,r:8,p:3,maxmem:64*1024*1024};
async function hash(password,salt=randomBytes(16).toString('hex')){return {salt,hash:(await derive(password,salt,64,options)).toString('hex')};}
async function verify(password,record){const candidate=await hash(password,record.salt);const a=Buffer.from(candidate.hash,'hex'),b=Buffer.from(record.hash,'hex');return a.length===b.length&&timingSafeEqual(a,b);}
function services(){if(!getApps().length){const key=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON||'null');if(!key||key.project_id!=='chatr-6d513')throw Error('Missing or incorrect service account');initializeApp({credential:cert(key),databaseURL:'https://chatr-6d513-default-rtdb.europe-west1.firebasedatabase.app'});}return {db:getDatabase(),auth:getAuth()};}
async function limit(db,key,max){const now=Date.now();const result=await db.ref('gdePrivate/limits/'+key).transaction(v=>{if(!v||now-v.start>=600000)return {start:now,count:1};if(v.count>=max)return;return {start:v.start,count:v.count+1};});return result.committed;}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed.'});
 try{
 const {username,password,action}=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
 if(typeof username!=='string'||!/^[a-z0-9_]{3,24}$/.test(username)||typeof password!=='string'||password.length<8||password.length>128||!['login','register'].includes(action))return res.status(400).json({error:'Invalid username or password (8–128 characters).'});
 if(username==='mrnexo'&&action==='register')return res.status(403).json({error:'Reserved username.'});
 const {db,auth}=services();const ip=String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();const ipKey=createHash('sha256').update(ip).digest('hex');
 if(!await limit(db,'ip_'+ipKey,40)||!await limit(db,'user_'+username,10))return res.status(429).json({error:'Too many attempts. Try again in 10 minutes.'});
 const account=db.ref('gdePrivate/accounts/'+username);let record=(await account.get()).val();
 if(username==='mrnexo'&&!record){const secret=process.env.GDE_DIRECTOR_PASSWORD;if(!secret||secret.length<12)return res.status(503).json({error:'Director setup is not configured.'});const expected=await hash(secret);if(!await verify(password,expected))return res.status(401).json({error:'Invalid username or password.'});const result=await account.transaction(v=>v||{uid:DIRECTOR,...expected});record=result.snapshot.val();}
 else if(action==='register'){if(record)return res.status(409).json({error:'Username unavailable.'});const entry={uid:'gde-'+randomBytes(20).toString('hex'),...await hash(password),rpName:FIRST[randomInt(FIRST.length)]+' '+LAST[randomInt(LAST.length)],created:Date.now()};const result=await account.transaction(v=>v?undefined:entry);if(!result.committed)return res.status(409).json({error:'Username unavailable.'});record=result.snapshot.val();}
 if(!record){await hash(password,'00000000000000000000000000000000');return res.status(401).json({error:'Invalid username or password.'});}
 if(!await verify(password,record))return res.status(401).json({error:'Invalid username or password.'});
 if(username!=='mrnexo'){await db.ref('gdeOnline/profiles/'+record.uid).transaction(v=>v||{username,rpName:record.rpName,created:record.created});}
 try{await auth.getUser(record.uid);}catch(e){if(e.code!=='auth/user-not-found')throw e;try{await auth.createUser({uid:record.uid});}catch(err){if(err.code!=='auth/uid-already-exists')throw err;}}
 await auth.setCustomUserClaims(record.uid,{gdeAuth:true});
 const token=await auth.createCustomToken(record.uid,{gdeAuth:true});return res.status(200).json({token});
 }catch(e){console.error('GDE authentication failure',e.code||e.name);return res.status(500).json({error:'Online authentication unavailable. Please contact the Director.'});}
};
