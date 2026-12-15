(()=>{
const $=id=>document.getElementById(id);
const bank=[
["BILER","Hvilket land kommer Volvo opprinnelig fra?",["Sverige","Tyskland","Japan","Italia"],0],
["BILER","Hva betyr ABS i en bil?",["Antiblokkeringssystem","Automatisk bremsevæske","Adaptiv belysning","Airbag-beskyttelse"],0],
["BILER","Hvilken energikilde bruker en vanlig elbil?",["Bensin","Diesel","Elektrisitet","Hydrogen alltid"],2],
["BILER","Hva står SUV vanligvis for?",["Sport Utility Vehicle","Super Urban Van","Safe User Vehicle","Standard Utility Van"],0],
["BILER","Hvilket bilmerke har fire ringer i logoen?",["BMW","Audi","Toyota","Kia"],1],
["BILER","Hva måles motoreffekt ofte i?",["Liter","Hestekrefter","Kilometer","Volt per time"],1],
["BILER","Hva er hovedoppgaven til et bilbelte?",["Spare drivstoff","Beskytte ved kollisjon","Øke farten","Lade batteriet"],1],
["GEOGRAFI","Hva er hovedstaden i Sverige?",["Oslo","Stockholm","Göteborg","Helsinki"],1],
["GEOGRAFI","Hvilket land har form som en støvel?",["Spania","Italia","Hellas","Portugal"],1],
["GEOGRAFI","Hva heter verdens største hav?",["Atlanterhavet","Indiahavet","Stillehavet","Nordishavet"],2],
["GEOGRAFI","Hvilken norsk by ligger lengst nord av disse?",["Bergen","Trondheim","Tromsø","Kristiansand"],2],
["GEOGRAFI","På hvilket kontinent ligger Egypt?",["Afrika","Europa","Asia","Sør-Amerika"],0],
["GEOGRAFI","Hva er hovedstaden i Danmark?",["Aarhus","Odense","København","Aalborg"],2],
["GEOGRAFI","Hvilket land ligger både i Europa og Asia?",["Island","Tyrkia","Irland","Portugal"],1],
["GAMBLING","Hva betyr blackjack i vanlig blackjack?",["21 med de to første kortene","To like kort","Å tape runden","Å trekke fem kort"],0],
["GAMBLING","Hva er sannsynligheten for kron ved et rettferdig myntkast?",["1 av 4","1 av 2","1 av 6","1 av 10"],1],
["GAMBLING","Hvor mange sider har en vanlig terning?",["4","6","8","12"],1],
["GAMBLING","Hva betyr jackpot?",["En stor toppgevinst","En inngangsavgift","En type kort","Et tapsgebyr"],0],
["GAMBLING","Hvilken farge har null på et europeisk rulettbord?",["Blå","Grønn","Gul","Hvit"],1],
["GAMBLING","Hva betyr husets fordel?",["Spillerens bonus","Kasinots statistiske fordel","Premien","Innsatsen"],1],
["GAMBLING","Hva betyr det å doble innsatsen?",["Halvere den","Gange den med to","Ta den tilbake","Satse null"],1],
["ALKOHOL","Hvilken drikk lages vanligvis av humle, malt, vann og gjær?",["Vin","Øl","Cider","Likør"],1],
["ALKOHOL","Hva forteller alkoholprosenten på en drikk?",["Andel alkohol i volum","Mengde sukker","Temperaturen","Antall kalorier"],0],
["ALKOHOL","Hvilken råvare lages vin vanligvis av?",["Epler","Druer","Poteter","Bygg"],1],
["ALKOHOL","Hva heter alkoholen som finnes i øl og vin?",["Metanol","Etanol","Propanol","Aceton"],1],
["ALKOHOL","Hva er alkoholfri øl ment å inneholde?",["Svært lite eller ingen alkohol","Mer alkohol enn vanlig øl","Bare vann","Alltid 5 prosent"],0],
["ALKOHOL","Hva bør du gjøre hvis noen har drukket så mye at de er svært dårlige?",["La dem være alene","Hjelpe dem og kontakte helsehjelp ved behov","Gi dem mer alkohol","Få dem til å kjøre"],1],
["ALKOHOL","Hvilken av disse er vanligvis en brennevinstype?",["Vodka","Appelsinjuice","Kaffe","Mineralvann"],0]
].map(([c,q,a,r])=>({c,q,a,r}));
let dayKey="",questions=[],index=0,score=0,started=0,tick=null,done=false;
function today(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function seeded(seed){let x=0;for(const ch of seed)x=(x*31+ch.charCodeAt(0))>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296;};}
function shuffle(list,rng){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function load(){dayKey=today();const saved=JSON.parse(localStorage.getItem("agebiltur-"+dayKey)||"null");const rng=seeded(dayKey);questions=[];[["BILER",2],["GEOGRAFI",2],["GAMBLING",2],["ALKOHOL",1]].forEach(([cat,n])=>questions.push(...shuffle(bank.filter(q=>q.c===cat),rng).slice(0,n)));questions=shuffle(questions,rng);index=saved?.index||0;score=saved?.score||0;done=!!saved?.done; $("ageDay").textContent="DAGENS TUR · "+dayKey;render();}
function save(){localStorage.setItem("agebiltur-"+dayKey,JSON.stringify({index,score,done}));}
function render(){clearInterval(tick);$("ageScore").textContent=score;$("ageProgress").textContent=done?"Dagens tur fullført":"Spørsmål "+Math.min(index+1,7)+" av 7";const speed=50+Math.min(index,7)*10;$("ageSpeed").textContent=speed;const progress=Math.min(index,7)/7;$("ageWorld").style.transform="translateX(-"+(progress*54)+"%)";$("ageWorld").style.setProperty("--road-speed",(1.3-(speed-50)/70*.95).toFixed(2)+"s");$("ageCar").style.left="17%";if(done){$("ageQuestionCard").innerHTML='<div class="age-question-meta"><span>DAGENS TUR FULLFØRT</span><span>🏁</span></div><h2>Du kom i mål!</h2><p>Du fikk <strong>'+score+'</strong> poeng på dagens sju spørsmål. Kom tilbake i morgen for en ny tur.</p>';return;}const q=questions[index];$("ageCategory").textContent=q.c;$("ageQuestion").textContent=q.q;$("ageTimer").textContent="0,0 s";$("ageFeedback").textContent="Velg riktig svar for å kjøre videre.";$("ageFeedback").className="age-feedback";$("ageNext").hidden=true;$("ageAnswers").innerHTML=q.a.map((a,i)=>'<button class="age-answer" data-answer="'+i+'">'+a+'</button>').join("");started=performance.now();tick=setInterval(()=>$("ageTimer").textContent=((performance.now()-started)/1000).toFixed(1).replace(".",",")+" s",100);}
document.addEventListener("click",e=>{const b=e.target.closest("[data-answer]");if(!b||done)return;const q=questions[index],choice=Number(b.dataset.answer);if(choice!==q.r){b.classList.add("wrong");b.disabled=true;$("ageFeedback").textContent="Ikke helt! Prøv et annet svar.";$("ageFeedback").className="age-feedback bad";return;}clearInterval(tick);const elapsed=(performance.now()-started)/1000;const earned=Math.max(100,Math.round(1000-elapsed*35));score+=earned;$("ageScore").textContent=score;$("ageFeedback").textContent="Riktig! +"+earned+" poeng · Bilen kjører videre.";$("ageFeedback").className="age-feedback good";document.querySelectorAll(".age-answer").forEach(x=>{x.disabled=true;if(Number(x.dataset.answer)===q.r)x.classList.add("correct");});const speed=50+Math.min(index,7)*10;$("ageSpeed").textContent=speed;$("ageWorld").style.transform="translateX(-"+(Math.min(index,7)/7*54)+"%)";$("ageWorld").style.setProperty("--road-speed",(1.3-(speed-50)/70*.95).toFixed(2)+"s");$("ageCar").classList.add("age-driving");setTimeout(()=>$("ageCar").classList.remove("age-driving"),650);$("ageNext").hidden=false;$("ageNext").textContent=index===6?"Se resultat →":"Neste spørsmål →";index++;if(index>=7)done=true;save();});
$("ageNext").addEventListener("click",()=>{save();render();});
document.addEventListener("vicurko:pagechange",e=>{if(e.detail==="agebiltur"){if(today()!==dayKey)load();else if(!done)render();}});

load();
})();