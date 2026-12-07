// calc.js — formule kalkulatora (šteta u bitci, oprema, cene, ...), premeštene iz index.html bez izmena.
// Učitava ga index.html običnim <script src="calc.js"> pre glavne skripte; deli globalni opseg sa njom.
// Pri učitavanju nema pristupa DOM-u i ništa se ne poziva; samo se deklariše, uz dva doslovna pristupa localStorage-u (jedan removeItem, jedan getItem) unutar try/catch.
const FALLBACK={updatedAt:null,me:{country:null,mu:null,hq:4,allies:[]},activeBattles:[],firmsTotal:0,firmsEngines:0,firmsWorkers:0,wagesPaid24h:0,firms:[],
  prices:{steak:4.07,ask_bread:1.98,ask_cookedFish:8.84,ask_lightAmmo:0.205,ask_ammo:0.84,ask_heavyAmmo:3.3,ask_cocain:41.9,case1:3.91,case2:24.8},
  week:{hits:1099,dmg:4640183,case1:145,case2:2,bounty:116.6,contract:100.2,bountyPer1k:0.0467},battles:[],
  equipment:{knife:{price:1.6},gun:{price:4.46},rifle:{price:19.69},sniper:{price:51.37},tank:{price:158.8},jet:{price:489.25},
    helmet1:{price:1.52},helmet2:{price:4.49},helmet3:{price:17.49},helmet4:{price:59.39},helmet5:{price:121.47},helmet6:{price:392.49},
    chest1:{price:1.5},chest2:{price:4.5},chest3:{price:15.6},chest4:{price:52.59},chest5:{price:127.85},chest6:{price:369.7},
    pants1:{price:1.51},pants2:{price:4.55},pants3:{price:19.8},pants4:{price:50.85},pants5:{price:128.9},pants6:{price:390},
    boots1:{price:1.5},boots2:{price:4.5},boots3:{price:18.14},boots4:{price:61.98},boots5:{price:182.45},boots6:{price:440},
    gloves1:{price:1.51},gloves2:{price:4.5},gloves3:{price:18.49},gloves4:{price:61.6},gloves5:{price:171.05},gloves6:{price:411.94}},
  craftMats:{scraps:{bid:0.248,ask:0.249},steel:{bid:1.828,ask:1.833}},freePts:1,spentPts:167,
  plan:{lvl:42,xp:65480,created:"2025-09-28T22:01:24Z",rankN:75,rankPct:23,lastReset:"2026-10-05T21:36:37Z"}};
let D={...FALLBACK,week:{hits:0,dmg:0,case1:0,case2:0,bounty:0,contract:0,bountyPer1k:0.05},battles:[],firms:[],firmsTotal:0};
// wooden case: roll 1x na sat, šansa 25% + Luck (skill lootChance); izvor: tooltip u igri + gameConfig, 13.10.2026 (znanje/proizvodnja-wooden-case-drop.md)
const WOOD={rollsPerDay:24,baseChance:25,fallbackPrice:6.85};
// beleška se piše samo kad se ulaz promeni: woodAuto se zove iz calc(), pa je pretraga skilova zvala fmt i DOM stotine hiljada puta
let _woodK="";
function woodAuto(){const pr=(D.prices&&D.prices.wooden)||WOOD.fallbackPrice,p=(WOOD.baseChance+BASE.loot)/100,n=WOOD.rollsPerDay*p;
  const wk=pr+"|"+BASE.loot+"|"+(D.prices&&D.prices.wooden?1:0),el=wk!==_woodK?document.getElementById("woodNote"):null;if(el)_woodK=wk;if(el)el.textContent=`Računa se: ${WOOD.rollsPerDay} rollova × ${fmt(p*100,0)}% (25% + Luck ${BASE.loot}) = ${fmt(n,1)} case-a dnevno × ${fmt(pr,2)}${D.prices&&D.prices.wooden?"":" (cena nije učitana, uzeta 6,85 od 13.10.)"}. Pretpostavka: skupljaš ih sa mape (max 5 neuzetih).`;
  return n*pr}
let BASE={attack:325,precision:80,cc:40,cd:240,armor:18,dodge:20,health:120,hunger:6,loot:15,rank:23};
const API="https://api2.warera.io/trpc/";let KEY="",CUR=null;
const RAR=["Siva","Zelena","Plava","Ljubičasta","Žuta","Crvena"];
const MKT=c=>`https://app.warera.io/market/equipments?item=${c}`;
const WCODE=["knife","gun","rifle","sniper","tank","jet"], WNAME=["Nož","Pištolj","Puška","Snajper","Tank","Avion"];
const WR=[[[21,40],[1,5]],[[51,60],[6,10]],[[71,90],[11,15]],[[101,130],[16,20]],[[141,170],[26,35]],[[221,300],[41,50]]];
const HR=[[1,15],[16,30],[31,50],[71,90],[91,110],[121,150]];
const AR=[[1,5],[6,10],[11,15],[21,30],[36,50],[56,70]];
const DR=[[1,5],[6,10],[11,15],[21,25],[31,40],[51,60]];
const PR_=DR;
const lerp=(r,q)=>r[0]+q*(r[1]-r[0]), qOf=(r,v)=>Math.max(0,Math.min(1,(v-r[0])/((r[1]-r[0])||1)));
const SLOTR={helmet:HR,chest:AR,pants:AR,boots:DR,gloves:PR_};
// stat i kvalitet za jedan komad: tvoj komad ako je iste boje i uključeno, inače klizač
function piece(slot,r,q,mine){const g=mine&&(D.myGear||{})[slot];
  if(slot==="weapon"){if(g&&g.r===r)return{atk:g.atk,cc:g.cc,q:qOf(WR[r][0],g.atk),mine:true};return{atk:lerp(WR[r][0],q),cc:lerp(WR[r][1],q),q}}
  if(g&&g.r===r)return{v:g.v,q:qOf(SLOTR[slot][r],g.v),mine:true};return{v:lerp(SLOTR[slot][r],q),q}}
const CRAFT=[6,18,54,162,486,1458], STEEL=[1,2,4,8,16,32];
const SLOTS=["helmet","chest","pants","boots","gloves"];
const SLN={helmet:"Šlem",chest:"Grudi",pants:"Pantalone",boots:"Čizme",gloves:"Rukavice"};
const FOODHP={bread:10,steak:15,fish:20};
const AMMOM={none:0,light:10,ammo:20,heavy:40};
// nož ne troši municiju, a svako drugo oružje ne može da puca bez nje
const okA=(w,m)=>(+w===0)===(m==="none");
const REC={weap:"4",armor:"3",ammo:"light",food:"steak",pill:"yes",s2:"no",weap2:"1",armor2:"1",ammo2:"light",bonus:70};
const Dn=x=>x/(x+40);
// imena iz igre (MU, savez, firma, igrač) idu u HTML samo kroz esc()
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
// medijana sortiranog niza: srednji element, a za paran broj prosek dva srednja
const median=v=>{const m=v.length>>1;return v.length%2?v[m]:(v[m-1]+v[m])/2};
// armor skida health u stepenicama: viškom ispod sledeće stepenice ništa ne dobijaš
const armStep=x=>Math.round(100*(1-Dn(x)));
function armTip(x){const v=armStep(x);let lo=Math.floor(x);while(lo>0&&armStep(lo-1)===v)lo--;let nx=Math.floor(x)+1;while(armStep(nx)===v&&nx<1000)nx++;
  const extra=+(x-lo).toFixed(1);return`armor ${fmt(x)} je na stepenici ${fmt(v/10,1)} health po udarcu (počinje od ${lo})`+(extra>0?`, ${fmt(extra,1)} viška ne donosi ništa`:"")+`, sledeća stepenica kreće od ${nx}`}

let _PC=null;
function prices(){if(_PC)return _PC;const p=D.prices;return{
  food:{bread:p.ask_bread,steak:p.steak,fish:p.ask_cookedFish},
  ammo:{none:0,light:p.ask_lightAmmo,ammo:p.ask_ammo,heavy:p.ask_heavyAmmo},
  pill:p.ask_cocain,c1:Math.max(p.case1,caseOpen()),c2:Math.max(p.case2,eliteOpen())}}
// izrada tačno izabranog komada traži duplo steel-a u odnosu na nasumičnu izradu
function craftCost(r){const m=D.craftMats||FALLBACK.craftMats;return CRAFT[r]*m.scraps.bid+2*STEEL[r]*m.steel.ask}
const CW={weapon:0.3,armour:0.14};
// prosečna vrednost jedne nasumične izrade: alb-mafia ako je ima u podacima, inače iz medijana marketa
// nasumična izrada daje nasumičan kvalitet, pa joj je prava vrednost očekivanje preko kvaliteta (a + b×0,5, prosek kvaliteta 0–1),
// a ne medijana prodatih komada; bez a/b (malo prodaja) ostaje medijana, a ručno upisana cena ima prednost
function expectVal(code){if(ASK[code]>0)return ASK[code];const e=(D.equipment||{})[code]||FALLBACK.equipment[code];if(!e)return Infinity;return e.a!=null&&e.b!=null?e.a+e.b*0.5:e.price}
function ownCraft(r){const sl=[{code:WCODE[r],w:CW.weapon},...SLOTS.map(x=>({code:x+(r+1),w:CW.armour}))];
  return{value:sl.reduce((t,x)=>t+x.w*expectVal(x.code),0),slots:sl.map(x=>({code:x.code,value:expectVal(x.code)}))}}
function craftTiers(){const al={};((D.craft||{}).tiers||[]).forEach(t=>al[t.tier]=t);
  return[3,4,5].map(r=>{const a=al[r+1],o=ownCraft(r);return{r,scraps:a?a.scraps:CRAFT[r],steel:a?a.steel:STEEL[r],alb:a?a.value:null,own:o.value,
    value:a?a.value:o.value,slots:(a?a.slots:o.slots).slice().sort((x,y)=>y.value-x.value)}})}
function codeName(c){const w=WCODE.indexOf(c),t=w>=0?WNAME[w].toLowerCase():SLN[c.replace(/\d/g,"")].toLowerCase();return`<span class="q${rOf(c)}">${t}</span>`}
// ručni izbor kupi/napravi je uklonjen, kalkulator uvek bira jeftinije; stari sačuvani izbori se brišu
let OVR={};try{localStorage.removeItem("vk-ovr")}catch(e){}
function bestWay(code,r,q){return buy(code,q)<=craftCost(r)?"buy":"craft"}
function way(code,r,q){const o=OVR[code];return o==="buy"||o==="craft"?o:bestWay(code,r,q)}
// cena prati kvalitet kad imamo prodaje sa statovima (linearno: a + b*q), inače medijana
// ručno upisane cene ponude sa marketa (igra ih ne daje preko API-ja); važe za svaki kvalitet tog komada
let ASK={};try{ASK=JSON.parse(localStorage.getItem("vk-ask"))||{}}catch(e){}
function market(code,q){if(ASK[code]>0)return ASK[code];const e=(D.equipment||{})[code]||FALLBACK.equipment[code];if(!e)return Infinity;
  if(q==null||e.a==null)return e.price;return Math.max(e.price*0.3,e.a+e.b*q)}
// kupovina ide po ceni po kojima se komadi prodaju (javni API ne daje ponude), osim ako je cena upisana ručno
const ASKM=1;
function buy(code,q){return ASK[code]>0?ASK[code]:market(code,q)*ASKM}
function itemCost(code,r,q){return way(code,r,q)==="buy"?buy(code,q):craftCost(r)}
// trošak na 1k štete, kao u Intel builder-u: minus znači da build zarađuje
function perK(r){const v=r.dmg>0?(r.O-r.I)/r.dmg*1000:0;return(v<=-0.0005?"−":"")+Math.abs(v).toFixed(3)}
// šta pada iz običnog case-a, % (warerastats.io/cases, preko warera-empress.app)
const CASEDROP={knife:18.63,gun:9,pants1:8.69,gloves1:8.68,chest1:8.68,helmet1:8.66,boots1:8.66,gloves2:4.21,chest2:4.2,helmet2:4.2,boots2:4.2,pants2:4.2,rifle:2.13,boots3:1,helmet3:.99,chest3:.99,gloves3:.99,pants3:.99,sniper:.26,boots4:.12,pants4:.12,chest4:.12,helmet4:.12,gloves4:.12,tank:.013,helmet5:.006085,pants5:.005865,boots5:.005631,chest5:.005563,gloves5:.005343,jet:.003434,pants6:.001717,boots6:.001442,chest6:.001401,helmet6:.001401,gloves6:.001332};
const rOf=c=>{const w=WCODE.indexOf(c);return w>=0?w:+c.slice(-1)-1};
// vrednost predmeta dobijenog iz loota bitke: tržišna cena za njegov kvalitet, ali najmanje koliko vrede scraps-i kad se rastavi
function lootVal(it){if(!it||!it.code)return 0;const c=it.code,r=rOf(c);if(!(r>=0&&r<6))return 0;
  const w=WCODE.indexOf(c)>=0,sl=w?null:c.replace(/\d/g,""),rg=w?WR[r][0]:(SLOTR[sl]||[])[r],st=w?"attack":({helmet:"criticalDamages",chest:"armor",pants:"armor",boots:"dodge",gloves:"precision"})[sl];
  const v=it.skills&&it.skills[st],q=rg&&v!=null?qOf(rg,v):undefined,m=market(c,q),d=dismantle(c);const x=Math.max(isFinite(m)?m:0,d);return isFinite(x)?x:0}
// novi komad rastavljen daje pune scraps-e izrade (Empress, 100% izdržljivosti)
function dismantle(c){const m=D.craftMats||FALLBACK.craftMats;return CRAFT[rOf(c)]*m.scraps.bid}
// Elite case: šanse po retkosti sa tooltipa u igri (Drop chances, screenshot Drpala 13.10.2026): uncommon 50, rare 32, epic 15, legendary 2.5, mythic 0.5.
// Unutar retkosti pretpostavka kao kod običnog case-a i izrade: oružje 30%, svaki od 5 delova oklopa 14% (nije potvrđeno za Elite).
const ELITERAR={2:50,3:32,4:15,5:2.5,6:.5};
function eliteTier(t){return .30*Math.max(market(WCODE[t-1]),dismantle(WCODE[t-1]))+SLOTS.reduce((a,sl)=>a+.14*Math.max(market(sl+t),dismantle(sl+t)),0)}
function eliteOpen(){return Object.entries(ELITERAR).reduce((a,[t,pc])=>a+pc/100*eliteTier(+t),0)}
function caseOpen(){return Object.entries(CASEDROP).reduce((t,[c,p])=>t+p/100*Math.max(market(c),dismantle(c)),0)/Object.values(CASEDROP).reduce((a,b)=>a+b,0)*100}
function scrapBack(r){const m=D.craftMats||FALLBACK.craftMats;return Math.floor(CRAFT[r]/3)*m.scraps.bid}

function stats(w,a,q,mine){
  // q je jedan kvalitet za sve komade ili objekat sa kvalitetom po komadu
  const Q=sl=>typeof q==="object"&&q?(q[sl]??0.5):q;
  const M=sl=>typeof mine==="object"&&mine?mine[sl]!==false:!!mine;
  const P={weapon:piece("weapon",w,Q("weapon"),M("weapon"))};SLOTS.forEach(sl=>P[sl]=piece(sl,typeof a==="object"?a[sl]:a,Q(sl),M(sl)));
  let prec=BASE.precision+P.gloves.v, cc=BASE.cc+P.weapon.cc, atk=BASE.attack+P.weapon.atk, cd=BASE.cd+P.helmet.v;
  if(prec>100){atk+=(prec-100)*4;prec=100}
  if(cc>100){cd+=(cc-100)*4;cc=100}
  return{prec,cc,atk,cd,armor:BASE.armor+P.chest.v+P.pants.v,dodge:BASE.dodge+P.boots.v,P};
}

// najčešća boja među delovima (za naslove); pri izjednačenju uzima nižu
const armMode=o=>{const n={};SLOTS.forEach(k=>n[o[k]]=(n[o[k]]||0)+1);return+Object.entries(n).sort((x,y)=>y[1]-x[1]||x[0]-y[0])[0][0]};
function sess(s,w,a,ammo,pmult,health,meals,q){
  const P=prices(), st=stats(w,a,q,s.mine==="no"?false:(s.own||true)), A=st.prec/100, U=st.cc/100, m=st.cd/100;
  const at=st.atk*(1+s.bonus/100)*(1+AMMOM[ammo]/100)*pmult*(1+BASE.rank/100);
  const Y=(1-A)*at*.5+A*(1-U)*at+A*U*at*(1+m);
  // igra health po udarcu zaokružuje na 0,1, pa armor radi u stepenicama (47 → 4,6, 48–49 → 4,5 …)
  const aE=1-Math.round(100*(1-Dn(st.armor)))/100, dE=Dn(st.dodge), hpHit=Math.round(100*(1-Dn(st.armor)))/10*(1-dE);
  const h=(health+meals*BASE.health*FOODHP[s.food]/100)/hpHit, undodged=h*(1-dE);
  // a je jedna boja za ceo set ili objekat sa bojom svakog dela
  const ar=Object.fromEntries(SLOTS.map(sl=>[sl,typeof a==="object"?a[sl]:a])), aMain=armMode(ar);
  const wCost=itemCost(WCODE[w],w,st.P.weapon.q), setCost=SLOTS.reduce((t,sl)=>t+itemCost(sl+(ar[sl]+1),ar[sl],st.P[sl].q),0);
  return{w,a:aMain,ar,q,wUse:h/100,aUse:undodged/100,h,Y,st,aE,dE,hpHit,wCost,setCost,meals,dmg:h*Y,landed:h*A,
    weapon:h*wCost/100,armor:undodged*setCost/100,ammo:ammo==="none"?0:h*P.ammo[ammo],
    scrap:(h*scrapBack(w)+undodged*SLOTS.reduce((t,sl)=>t+scrapBack(ar[sl]),0))/100};
}
// boja svakog dela: s.arm ako postoji (stari deljeni izbori ga nemaju, pa važi jedna boja s.armor za ceo set)
const armOf=s=>s.arm&&SLOTS.every(k=>s.arm[k]!=null)?Object.fromEntries(SLOTS.map(k=>[k,+s.arm[k]])):+s.armor;
function calc(s){
  const P=prices(),pill=s.burst||s.pill==="yes";
  const m1=BASE.hunger+Math.floor(BASE.hunger*.1*8);
  // burst: samo zaliha, pun health (bez regenerisanja) i puna traka gladi (hunger obroka), uvek pod pill-om
  const a=s.burst?sess(s,+s.weap,armOf(s),s.ammo,1.6,BASE.health,BASE.hunger,s.qs1||(s.q1??50)/100):sess(s,+s.weap,armOf(s),s.ammo,pill?1.6:1,BASE.health*1.8,m1,s.qs1||(s.q1??50)/100);
  const b=null; // druga sesija ne postoji; ostatak health-a objašnjava odeljak Pill debuff / preliv
  const S=[a,b].filter(Boolean), sum=k=>S.reduce((t,x)=>t+x[k],0);
  const h=sum("h"),dmg=sum("dmg"),meals=sum("meals");
  const num=(el,d)=>{const v=parseFloat(String(el.value).replace(",","."));return isFinite(v)&&v>=0?v:d};
  // u burstu nema dnevnih prihoda (firme, rad, wooden case), samo ono što donese sam naleti
  const inc={firms:s.burst?0:firmMan.value===""?D.firmsTotal:num(firmMan,D.firmsTotal),rad:s.burst?0:radInc(),cases:sum("landed")*(BASE.loot/100*P.c1+BASE.loot/1e4*P.c2),wooden:s.burst?0:woodIn.value!==""?num(woodIn,0):woodAuto(),pool:poolIn.value!==""?num(poolIn,0):poolAuto(dmg),scrap:sum("scrap"),bounty:incBC(dmg,s)};
  const out={weapon:sum("weapon"),armor:sum("armor"),food:meals*P.food[s.food],ammo:sum("ammo"),pill:pill?P.pill:0};
  const I=Object.values(inc).reduce((x,y)=>x+y,0),O=Object.values(out).reduce((x,y)=>x+y,0);
  return{h,meals,dmg,Y:a.Y,st:a.st,aE:a.aE,dE:a.dE,hpHit:a.hpHit,wCost:a.wCost,setCost:a.setCost,s1:a,s2:b,inc,out,I,O,net:I-O};
}

function incBC(dmg,s){const k=s.ct??0,cap=k>0?Math.min(dmg,s.cap??Infinity):0;return cap/1000*k+(dmg-cap)/1000*(s.bp??0)}
// skilovi: vrednost po nivou (gameConfig), nivo n košta n poena
const SKD={attack:["attack",100,25,"Attack"],precision:["precision",50,5,"Precision"],cc:["criticalChance",10,5,"Crit. chance"],cd:["criticalDamages",100,20,"Crit. damages"],
  armor:["armor",0,6,"Armor"],dodge:["dodge",0,4,"Dodge"],health:["health",100,10,"Health"],hunger:["hunger",4,1,"Hunger"],loot:["lootChance",5,2,"Loot chance"]};
// redosled prikaza kao u igri (Fight skills, pa Economic skills); računanje i dalje ide po SKK/ECK
const SKV=["attack","precision","cc","cd","armor","dodge","health","loot","hunger"],EKV=["energy","production","companies","management"];
// nivo skila iz API-ja (SKL) kad ga imamo; prestiž dodaje vrednost bez poena, pa ga čuvamo kao pomak (SKOFF)
let SKL=null,SKOFF={};
// Mastery nivoi po skilu (dodatni nivoi preko običnih; Drpalo, igra, 6. 12. 2026: Mastery poen dodaje jedan nivo i može iznad 10)
let MAST={};
const SKK=Object.keys(SKD),skLv=k=>SKL&&SKL[k]!=null?SKL[k]:Math.round((BASE[k]-SKD[k][1])/SKD[k][2]),skVal=(k,l)=>SKD[k][1]+(l+(MAST[k]||0))*SKD[k][2]+(SKOFF[k]||0),skCost=l=>l*(l+1)/2;
// ---- Plan: isplati li se pomeriti eko skil za nivo gore ili dole ----
// po nivou (API gameConfig.skills, 25-26.11.2026): companies +1 firma (2+n), energy 100+10n, production 30+3n (PP po radu), management 1+n (stat; +2% učinka radnika po poenu stata). Entrepreneurship više ne postoji.
const ECOD={companies:["Companies limit",1],production:["Production",3],management:["Management",1]};
const ecoVal=(k,l0)=>{const l=l0+(MAST[k]||0);return({companies:2+l,production:30+3*l,management:1+l,energy:100+10*l})[k]};
// ---- Ekonomija: najisplativiji proizvod i država po firmi ----
// lični rad: energija se puni po satu, svaki rad troši 10 i daje PP koliko je production skil;
// radiš u svojoj firmi koja najviše plaća po PP, sa proizvodom i bonusom koje sad ima
let SELFM=1;
// posao kod drugog: energija se troši 10 po radu, rad daje PP kao production skil, plata je najbolja ponuda za koju ispunjavaš uslove
// JOBM: koliko se menja posao kod drugog kad menjaš energiju ili eko proizvodnju (samo tokom traženja skilova)
let JOBM=1;
function jobInc(){const E=D.econ,SK=E&&E.sk;if(!SK)return 0;return JOBM*(SK.enR||0)*24/10*(SK.prod||0)*(E.jobW||0)}
function radInc(){return selfInc()+jobInc()}
function selfInc(){const E=D.econ,SK=E&&E.sk;if(!SK||!D.firms||!D.firms.length)return 0;
  const best=Math.max(0,...D.firms.map(f=>(1+(f.bonus||0)/100)*ecVpp(E,f.item)));return SELFM*(SK.entR||0)*24/10*(SK.prod||0)*best}
// iste cene kao „Firme uživo“: proizvod po najboljoj kupovnoj ponudi, sirovina po najjeftinijoj prodajnoj (kad imamo knjigu naloga)
const ecSell=(E,i)=>{const b=(E.book||{})[i];return b&&b.bid!=null?b.bid:(E.prices[i]||0)},ecBuy=(E,i)=>{const b=(E.book||{})[i];return b&&b.ask!=null?b.ask:(E.prices[i]||0)};
function ecVpp(E,it){const x=E.items[it];if(!x)return 0;return(ecSell(E,it)-Object.entries(x.needs).reduce((t,[i,q])=>t+ecBuy(E,i)*q,0))/x.pp}
// dnevni račun firme, izdvojen iz loadUser; izrazi su isti kao tamo, bez izmena
function firmDay(lvl,h,v){
  const wPP=h&&h.production!=null?24*h.production:null,wage=h&&h.wageCost!=null?24*((h.wageCost||0)+(h.managerCost||0)):null;
  const mot=24*lvl,motorDay=mot*v,workGross=wPP!=null?wPP*v:0,net=motorDay+workGross-(wage||0);
  return {mot,wPP,wage,motorDay,workGross,net};
}
// kvalitet komada kad ga ne bira preporuka (ona bira po komadu): sredina raspona stata u istoj boji
const QDEF=50;
// druga sesija (ostatak dana pod debuffom) više ne postoji; polja ostaju samo da stari deljeni kodovi i sačuvana stanja ostanu čitljivi
const NO2={s2:"no",weap2:"1",armor2:"1",ammo2:"light",q2:50};
// tekstualno polje da iPhone tastatura sa zarezom radi; zarez i tačka su isto
function getBP(){const v=parseFloat(String(bp.value).trim().replace(",","."));return isFinite(v)&&v>=0?v:0}
function numF(el){const v=parseFloat(String(el.value).trim().replace(",","."));return isFinite(v)&&v>=0?v:0}
function getCT(){return numF(ct)}
// ugovor pokriva prvih ctCap hiljada štete (prazno = svu), ostatak štete plaća bounty
function getCap(){return String(ctCap.value).trim()===""?Infinity:numF(ctCap)*1000}
let RECB=null,RECK="";
// najmanji dnevni plus koji build mora da ostavi (traženje skilova ga diže, npr. na 20)
let NETMIN=0;
// režim preporuke: "farm" (najveći saldo dana), "sustain" (najveća šteta uz saldo >= NETMIN, današnje ponašanje), "push" (najveća šteta uz saldo >= −PUSHMIN)
let MODE="sustain";
// Push sme da ode u minus najviše do PUSHMIN coina dnevno (7. 12. 2026: bez limita Push preporučuje avion i saldo oko −12.870 dnevno, neupotrebljivo)
let PUSHMIN=400;
const netMin=()=>MODE==="push"?-PUSHMIN:NETMIN;
const hasFit=()=>Object.values(D.equipment||{}).some(e=>e&&e.a!=null);
// tokom traženja cene su iste, pa ih računamo jednom (inače je ovo najsporiji deo)
function bestBuild(bonus,bpo){const own=!_PC;if(own)_PC=prices();try{return bestBuild0(bonus,bpo)}finally{if(own)_PC=null}}
function bestBuild0(bonus,bpo){
  // bez cena po kvalitetu jača oprema izgleda besplatno, pa tad preporuka ne bira kvalitet nego koristi klizače
  const QS=hasFit()?[0,50,100]:[QDEF];
  const bpv=bpo??getBP(),key=JSON.stringify(BASE)+"|"+bonus+"|"+bpv+"|"+getCT()+"|"+getCap()+"|"+mine.checked+"|"+JSON.stringify(OVR)+"|"+(D.updatedAt||"")+"|"+firmKey()+"|"+NETMIN+"|"+MODE+"|"+PUSHMIN;if(key===RECK)return RECB;
  // pill menja glavnu sesiju (+60%), pa se svaka varijanta traži posebno
  let best=null;const cands=[];for(const pill of["yes","no"]){const base={...REC,...NO2,bonus,bp:bpv,ct:getCT(),cap:getCap(),pill,mine:mine.checked?"yes":"no"};
  const M=[];for(let w=0;w<6;w++)for(let a=0;a<6;a++)for(const ammo in AMMOM)for(const food in FOODHP)for(const q of QS){if(!okA(w,ammo))continue;
    const st={...base,weap:String(w),armor:String(a),ammo,food,q1:q},r=calc(st);M.push({st,dmg:r.dmg,net:r.net})}
  // preporuka stoji na granici „u plusu“, pa bi sitna promena cene, bonusa ili bounty-ja prebacivala između skoro istih buildova (pun ljubičasti, pa tank i plavi…).
  // zato: nađi najveću štetu, pa među svim buildovima koji su joj blizu (manje od 1,5% razlike) uzmi onaj sa najviše plusa, što je stabilniji izbor
  const nm=netMin();
  if(MODE==="farm"){let c=null;
    // Farm: najveći saldo, pri izjednačenju veća šteta (bez pravila 1,5%)
    for(const x of M)if(!c||x.net>c.n+1e-9||(Math.abs(x.net-c.n)<=1e-9&&x.dmg>c.d))c={d:x.dmg,n:x.net,bd:x.dmg,st:x.st};
    if(c)cands.push(c)}
  else{
  let bd=0;for(const x of M){if(x.net>=nm&&x.dmg>bd)bd=x.dmg}
  if(bd>0){let bn=-Infinity,c=null;
    for(const x of M){if(x.net<nm)continue;const d=x.dmg;
      if(d>=bd*0.985&&(x.net>bn+1e-9||(Math.abs(x.net-bn)<=1e-9&&c&&d>c.d))){bn=x.net;c={d,n:x.net,bd,st:x.st}}}
    cands.push(c)}}}
  if(cands.length&&MODE==="farm")best=cands.reduce((a,c)=>c.n>a.n+1e-9||(Math.abs(c.n-a.n)<=1e-9&&c.d>a.d)?c:a);
  else if(cands.length){const BD=Math.max(...cands.map(c=>c.bd)),ok=cands.filter(c=>c.d>=BD*0.985);best=ok.reduce((a,c)=>c.n>a.n?c:a)}
  if(best&&hasFit())best.st=tuneQ(best.st);
  const res=best?{s:best.st,r:calc(best.st)}:null;
  RECK=key;RECB=res;return res;
}
// Dan = Burst (puna zaliha: 150 health-a + puna traka gladi) pa ostatak 8h zalihe (regen health-a i ostatak hrane), sve pod jednim pill-om.
// Burst i ostatak mogu imati različit build. Biraju se zajedno: najveća ukupna šteta uz saldo dana >= NETMIN.
let DAYK="",DAYB=null;
function bestDay(bonus){const own=!_PC;if(own)_PC=prices();try{
  const QS=hasFit()?[0,50,100]:[QDEF],bpv=getBP(),key=[JSON.stringify(BASE),bonus,bpv,getCT(),getCap(),mine.checked,JSON.stringify(OVR),D.updatedAt||"",firmKey(),NETMIN,MODE,PUSHMIN].join("|");
  if(key===DAYK)return DAYB;
  const P=prices(),base={...REC,...NO2,bonus,bp:bpv,ct:getCT(),cap:getCap(),pill:"yes",mine:mine.checked?"yes":"no"};
  // 8h zaliha je 1,8× health i hunger obroka + 8h regena gladi; burst uzima pun health i punu traku gladi, ostatak ide drugom delu
  const m1=BASE.hunger+Math.floor(BASE.hunger*.1*8),PART={b:[BASE.health,BASE.hunger],o:[BASE.health*.8,m1-BASE.hunger]};
  const caseV=BASE.loot/100*P.c1+BASE.loot/1e4*P.c2,dI=calc(base).inc,daily=dI.firms+dI.rad+dI.wooden;
  const pv=parseFloat(String(poolIn.value).replace(",",".")),poolM=poolIn.value!==""&&isFinite(pv)&&pv>=0?pv:null;
  // jedan deo dana: šteta i sve što zavisi samo od njega (case-ovi, scrap, habanje, municija, hrana)
  const part=(k,st,q)=>{const x=sess(st,+st.weap,armOf(st),st.ammo,1.6,PART[k][0],PART[k][1],q??(st.q1??50)/100),food=x.meals*P.food[st.food];
    return{st,x,dmg:x.dmg,food,v:x.landed*caseV+x.scrap-x.weapon-x.armor-x.ammo-food}};
  // pool i ugovor/bounty rastu sa ukupnom štetom, pa build kome neki drugi daje i više štete i više plusa nikad ne pobedi: ostaju samo ostali
  const front=k=>{const L=[];for(let w=0;w<6;w++)for(let a=0;a<6;a++)for(const ammo in AMMOM)for(const food in FOODHP)for(const q of QS){if(!okA(w,ammo))continue;
      L.push(part(k,{...base,weap:String(w),armor:String(a),ammo,food,q1:q}))}
    L.sort((p,q)=>q.dmg-p.dmg||q.v-p.v);const F=[];let bv=-Infinity;for(const c of L)if(c.v>bv+1e-9){F.push(c);bv=c.v}return F};
  const tot=(B,O)=>{const dmg=B.dmg+O.dmg,pool=poolM??poolAuto(dmg),bounty=incBC(dmg,base);return{dmg,pool,bounty,net:B.v+O.v+daily+pool+bounty-P.pill}};
  const FB=front("b"),FO=front("o"),all=[];let top=null,best=null;
  for(const B of FB)for(const O of FO){const c={B,O,t:tot(B,O)};all.push(c);if(!top||c.t.net>top.t.net)top=c}
  // redosled (2026-10-18): prvo najjači burst koji dan još može da pokrije, pa za njega ostatak sa najviše štete uz saldo dana u plusu.
  // sitne razlike (do 1,5%) se ne jure, da se izbor ne preskače zbog sitnih promena cena: tada pobeđuje više ukupne štete, pa više plusa
  const nm=netMin(),ok=all.filter(c=>c.t.net>=nm);let bb=0;for(const c of ok)if(c.B.dmg>bb)bb=c.B.dmg;
  if(bb>0){const nb=ok.filter(c=>c.B.dmg>=bb*.985);let bd=0;for(const c of nb)if(c.t.dmg>bd)bd=c.t.dmg;
    for(const c of nb)if(c.t.dmg>=bd*.985&&(!best||c.t.net>best.t.net))best=c}
  // Farm: najveći saldo dana, pa se minimum ne primenjuje
  if(MODE==="farm"){for(const c of all)if(c.t.net>top.t.net+1e-9||(Math.abs(c.t.net-top.t.net)<=1e-9&&c.t.dmg>top.t.dmg))top=c;best=top}
  const fits=MODE==="farm"||!!best;if(!best)best=top;
  if(!best){DAYK=key;DAYB=null;return null}
  let B=best.B,O=best.O;
  // kvalitet po komadu, istim redom: prvo burst (najviše štete naleta), pa ostatak (najviše ukupne štete), dok dan ostaje u plusu
  if(fits&&hasFit()){let qb=Object.fromEntries(QSL.map(k=>[k,(B.st.q1??50)/100])),qo=Object.fromEntries(QSL.map(k=>[k,(O.st.q1??50)/100]));
    B=part("b",B.st,qb);O=part("o",O.st,qo);let cur=tot(B,O);
    for(const k of["b","o"])for(let pass=0;pass<2;pass++)for(const sl of QSL)for(const q of QSTEP){
      const qs={...(k==="b"?qb:qo),[sl]:q},nB=k==="b"?part("b",B.st,qs):B,nO=k==="o"?part("o",O.st,qs):O,t=tot(nB,nO);
      const a=k==="b"?nB.dmg:t.dmg,c=k==="b"?B.dmg:cur.dmg;
      const bolji=MODE==="farm"?(t.net>cur.net+1e-9):(t.net>=nm&&(a>c+1||(Math.abs(a-c)<=1&&t.net>cur.net)));
      if(bolji){B=nB;O=nO;cur=t;if(k==="b")qb=qs;else qo=qs}}
    B={...B,st:{...B.st,qs1:qb}};O={...O,st:{...O.st,qs1:qo}}}
  const t=tot(B,O),sm=k=>B.x[k]+O.x[k];
  const inc={firms:dI.firms,rad:dI.rad,cases:sm("landed")*caseV,wooden:dI.wooden,pool:t.pool,scrap:sm("scrap"),bounty:t.bounty};
  const out={weapon:sm("weapon"),armor:sm("armor"),food:B.food+O.food,ammo:sm("ammo"),pill:P.pill};
  const I=Object.values(inc).reduce((x,y)=>x+y,0),Os=Object.values(out).reduce((x,y)=>x+y,0);
  DAYK=key;DAYB={sB:B.st,sR:O.st,xB:B.x,xR:O.x,fits,base,r:{dmg:t.dmg,h:B.x.h+O.x.h,inc,out,I,O:Os,net:I-Os}};return DAYB}finally{if(own)_PC=null}}
// kvalitet po komadu: za svaki komad probaj 0-100% i zadrži onaj koji daje najviše štete uz saldo u plusu
const QSTEP=[0,.25,.5,.75,1],QSL=["weapon",...SLOTS];
function tuneQ(st,extra=0){let s={...st,qs1:Object.fromEntries(QSL.map(k=>[k,(st.q1??50)/100])),qs2:Object.fromEntries(QSL.map(k=>[k,(st.q2??50)/100]))};
  let cur=calc(s);
  for(let pass=0;pass<2;pass++)for(const qk of["qs1"])for(const sl of QSL)for(const q of QSTEP){
    const t={...s,[qk]:{...s[qk],[sl]:q}},r=calc(t);
    const bolji=MODE==="farm"?(r.net>cur.net+1e-9):(r.net+extra>=netMin()&&(r.dmg>cur.dmg+1||(Math.abs(r.dmg-cur.dmg)<=1&&r.net>cur.net)));
    if(bolji){s=t;cur=r}}
  return s}
function firmKey(){const f=document.getElementById("firmMan"),w=document.getElementById("woodIn"),p=document.getElementById("poolIn");return[f,w,p].map(e=>e?e.value:"").join(",")}
// dnevni snimci iz fajla data/wealth.json (GitHub zadatak snima članove MU), spojeni sa onim što pamti ovaj pregledač
let WSRV=null,DSRV=null,POOLD=null,_pk="",_pr=null;
// pool loot: posle svake runde igra deli predmete po rangu štete u toj rundi. Iz uzorka poslednjih rundi (data/pool.json) računamo
// koji predmet bi dobio sa tvojom štetom po rundi, pa to puta broj rundi koje igraš na dan
function poolRounds(){const key=(D.equipAt||"")+"|"+JSON.stringify(ASK)+"|"+(POOLD&&POOLD.updated);if(_pr&&key===_pk)return _pr;_pk=key;
  _pr=((POOLD&&POOLD.rounds)||[]).map(r=>r.w.map(x=>({d:x[0],v:lootVal({code:x[1],skills:x[2]})})).sort((a,b)=>b.d-a.d));return _pr}
function poolAt(d){const R=poolRounds();if(!R.length)return null;let t=0;
  for(const w of R){for(let i=0;i<w.length;i++){if(w[i].d<=d){t+=w[i].v;break}}}return t/R.length}
function poolAuto(dmg){const W=D.week||{},R=W.itemsPerDay>0?W.itemsPerDay:3,v=poolAt(dmg/R);
  return v==null?(W.poolPerDay>0?W.poolPerDay:76):v*R}
// ---- Mastery (zamenjuje prestiž od 6. 12. 2026. oko 16:00 UTC) ----
// nivo 51 traži 10.000 XP, svaki sledeći 20% više, max nivo 70, 1 mastery poen po nivou (zvaničan članak v0.28.6-beta)
// formula „osnovni XP + 1,5 × bonus XP” i raspon niskog/visokog kraja: zajednica (warera.unikhorne.dev/mastery), reprodukuje primere iz članka, nije nezavisno proverena
const MAST_BASE=10000,MAST_RAST=1.2,MAST_MAX=70,LV50_XP=86600,PRESTIGE_XP=65000,PRESTIGE_START=21600;
const masteryXp=n=>Math.round(MAST_BASE*Math.pow(MAST_RAST,n-1));
const masteryTotal=n=>{let t=0;for(let i=1;i<=n;i++)t+=masteryXp(i);return t};
// xpOver50: XP iznad 50. nivoa; prest: broj prestiža (mastery poeni nikad ispod toga)
function masteryLevel(xpOver50,prest=0){const x=Math.max(0,xpOver50);let n=0;
  while(n<MAST_MAX-50&&x>=masteryTotal(n+1))n++;
  const level=50+n,next=level<MAST_MAX?{level:level+1,xpRemaining:Math.round(masteryTotal(n+1)-x)}:null;
  return{level,points:Math.max(n,prest||0),xpOver50:Math.round(x),xpInLevel:Math.round(x-masteryTotal(n)),next}}
// prebacivanje: XP iznad 50 = osnovni XP + 1,5 × bonus XP (bonus koji si zadržao plus još pola)
const masteryFromParts=(base,bonus,prest=0)=>masteryLevel(base+1.5*bonus,prest);
// bonus XP-a prestiža: 50% + 10% za svaki sledeći prestiž
const prestigeBonus=n=>0.5+0.1*(n-1);
// raspon iz ukupnog XP-a profila: profil ne pokazuje koliko je XP bilo sačuvano na nivou 50 pre svakog prestiža
// nisko: svaki XP od prvog 50. nivoa se računa jednom, bez bonusa; visoko: prestiž je uzet na 50. nivou svaki put
function masteryRange(totalXp,prest=0){const base0=Math.max(0,totalXp-LV50_XP),low=masteryFromParts(base0,0,prest);
  if(!(prest>0))return{low,high:low};
  let base=0,bonus=0;const add=(g,b)=>{base+=g/(1+b);bonus+=g*b/(1+b)};
  for(let j=1;j<prest;j++)add(PRESTIGE_XP,prestigeBonus(j));
  const g=Math.max(0,totalXp-PRESTIGE_XP*prest-PRESTIGE_START),withBonus=Math.min(g,PRESTIGE_XP);
  add(withBonus,prestigeBonus(prest));base+=g-withBonus;
  return{low,high:masteryFromParts(base,bonus,prest)}}
// početak nivoa iznad 50. u XP-u profila (leveling.xp u API-ju je prag dostignutog nivoa: nivo 51 = 96.600, potvrđeno 6. 12. 2026)
const masteryStartXp=n=>LV50_XP+masteryTotal(n);
// nivo iz profila je istina; procena iz ukupnog XP-a važi samo dok profil nije dostupan
function masteryFromApi(level,xpApi,prest=0){if(!(level>50))return null;
  const n=Math.min(level,MAST_MAX)-50;
  return{level:50+n,points:Math.max(n,prest||0),startXp:masteryStartXp(n),nextXp:50+n<MAST_MAX?masteryStartXp(n+1):null,matches:xpApi==null||xpApi===masteryStartXp(n)}}

// ---- Mastery poeni u skilovima (od 6. 12. 2026.) ----
// bonus nivo n košta 2^(n-1) poena: 1, 2, 4, 8 (članak v0.28.6-beta navodi samo 1/2/4/8, iznad toga je pretpostavka, neprovereno)
const masteryBonusCost=n=>n<1?0:Math.pow(2,n-1),masteryBonusTotal=n=>n<1?0:Math.pow(2,n)-1;
function masteryBonusMax(pts){let n=0;while(masteryBonusTotal(n+1)<=pts)n++;return n}
// do 50. nivoa 4 skill poena po nivou; nivoi 51-70 daju po 1 mastery poen i nijedan skill poen
const planPts=(now,T)=>4*Math.max(0,Math.min(T,50)-Math.min(now,50));
const planMast=(now,T)=>Math.max(0,Math.min(T,MAST_MAX)-Math.max(now,50));
