(()=>{
"use strict";
const $=id=>document.getElementById(id);
const POINTS=[50,100,250,350,400];
const RANKS=["Nytolker","Tolker","Tolkemester","Tolkekonge","Tolkegud"];
const LANDS=[
 {name:"Norge",note:"Her starter alle store tolkeeventyr.",min:0,emoji:"🇳🇴"},
 {name:"Sverige",note:"Du har krysset grensen – reisen er i gang.",min:150,emoji:"🇸🇪"},
 {name:"Danmark",note:"Du begynner å finne de uvanlige svarene.",min:400,emoji:"🇩🇰"},
 {name:"Tyskland",note:"Nå er du en erfaren reisende.",min:750,emoji:"🇩🇪"},
 {name:"Italia",note:"Du har vist skikkelig tolketalent.",min:1100,emoji:"🇮🇹"},
 {name:"Frankrike",note:"Bare de skarpeste kommer så langt.",min:1450,emoji:"🇫🇷"},
 {name:"Island",note:"Du nærmer deg de mest sjeldne svarene.",min:1800,emoji:"🇮🇸"},
 {name:"Japan",note:"Et imponerende nivå av kreativ tolking.",min:2200,emoji:"🇯🇵"},
 {name:"Tolkeparadis",note:"Du har nådd reisens legendariske mål!",min:2600,emoji:"✨"}
];
/* Hvert svar har en poengklasse fra vanlig til svært sært. Alias gjør naturlige skrivemåter gyldige. */
const BANK=[
["Nevn noe folk ofte har med seg når de går ut.","HVERDAG","🎒",[[["mobil","mobiltelefon","telefon"],50],[["nøkler","husnøkler","bilnøkler"],100],[["lommebok","kortmappe"],250],[["paraply","sammenleggbar paraply"],350],[["skohorn"],400]]],
["Nevn noe du kan finne i en norsk bod.","HJEM","🧰",[[["sykkel","gressklipper"],50],[["verktøy","hammer","skrutrekker"],100],[["ved","vedsekk"],250],[["takboks","skistativ"],350],[["potetkvern"],400]]],
["Nevn noe mange nordmenn gjør når det regner.","NORSK HVERDAG","🌧️",[[["holder seg inne","er inne"],50],[["tar på regnjakke","bruker regnjakke"],100],[["går tur","går tur med hund"],250],[["vasker bilen"],350],[["går ut for å sjekke takrennene"],400]]],
["Nevn noe du kan ha på brødskiva.","MAT","🥪",[[["ost","gulost"],50],[["skinke","salami"],100],[["makrell i tomat"],250],[["brunost","geitost"],350],[["sursild"],400]]],
["Nevn noe som ofte står på et norsk kjøkken.","HJEM","🍽️",[[["kjøleskap"],50],[["kaffetrakter","kaffemaskin"],100],[["brødrister"],250],[["vaffeljern"],350],[["lutefiskpresse"],400]]],
["Nevn noe folk bruker for å komme seg til jobb.","TRANSPORT","🚗",[[["bil"],50],[["buss"],100],[["sykkel"],250],[["ferge","ferja"],350],[["sparkesykkel"],400]]],
["Nevn noe du kan kjøpe på en bensinstasjon.","HANDEL","⛽",[[["drivstoff","bensin","diesel"],50],[["kaffe"],100],[["pølse"],250],[["spylervæske"],350],[["kartong med vindusviskerblader"],400]]],
["Nevn noe som kan ligge i en norsk fryser.","MAT","🧊",[[["is","iskrem"],50],[["pizza"],100],[["fisk"],250],[["multer","molter"],350],[["raspeballer","komler"],400]]],
["Nevn noe folk tar med på hyttetur.","FRITID","🏕️",[[["klær"],50],[["mat"],100],[["ved"],250],[["primus"],350],[["utedoavis"],400]]],
["Nevn noe du kan se langs en norsk vei.","NATUR","🛣️",[[["trær","skog"],50],[["skilt","veiskilt"],100],[["elg"],250],[["brøytestikker"],350],[["sauegrind"],400]]],
["Nevn noe nordmenn gjerne spiser på 17. mai.","TRADISJON","🇳🇴",[[["is","iskrem"],50],[["pølser","grillpølser"],100],[["kake","bløtkake"],250],[["rømmegrøt"],350],[["spekemat med flatbrød"],400]]],
["Nevn noe du kan finne i en garasje.","HJEM","🔧",[[["bil"],50],[["sykkel"],100],[["verktøykasse"],250],[["kompressor"],350],[["snøfreserbelte"],400]]],
["Nevn noe folk gjør før de legger seg.","HVERDAG","🌙",[[["pusser tennene"],50],[["går på do"],100],[["stiller alarmen"],250],[["låser ytterdøra"],350],[["sjekker at kaffetrakteren er av"],400]]],
["Nevn noe du kan få på en norsk kafé.","MAT","☕",[[["kaffe"],50],[["bolle"],100],[["vaffel"],250],[["skillingsbolle"],350],[["svele med brunost"],400]]],
["Nevn noe som kan skremme en person på tur i skogen.","NATUR","🌲",[[["lyd i buskene"],50],[["slange"],100],[["elg"],250],[["tiur som flyr opp"],350],[["ku med kalv på stien"],400]]],
["Nevn noe som ofte blir glemt når man skal på ferie.","REISE","🧳",[[["tannbørste"],50],[["lader"],100],[["pass"],250],[["badetøy"],350],[["reiseforsikringskort"],400]]],
["Nevn noe du kan bruke til å holde varmen ute.","KLÆR","🧣",[[["jakke"],50],[["lue"],100],[["ullundertøy"],250],[["brodder"],350],[["varmeputer til sko"],400]]],
["Nevn noe som kan stå på et norsk middagsbord.","MAT","🍲",[[["poteter"],50],[["saus"],100],[["gulrøtter"],250],[["tyttebærsyltetøy"],350],[["flatbrød med kefir"],400]]],
["Nevn noe folk kan gjøre på en søndag.","FRITID","☀️",[[["slappe av"],50],[["gå tur"],100],[["besøke familie"],250],[["vaske bilen"],350],[["spikke vedkubber"],400]]],
["Nevn noe du kan finne på et loft.","HJEM","📦",[[["esker"],50],[["gamle klær"],100],[["julepynt"],250],[["platespiller"],350],[["konfirmasjonsbunad fra 70-tallet"],400]]],
["Nevn noe som lager lyd i et norsk hjem.","HJEM","🔔",[[["TV"],50],[["støvsuger"],100],[["vaskemaskin"],250],[["røykvarsler"],350],[["varmepumpe som avrimer"],400]]],
["Nevn noe som kan være glatt om vinteren.","VINTER","❄️",[[["vei"],50],[["fortau"],100],[["trapp"],250],[["brygge"],350],[["risten utenfor inngangsdøra"],400]]],
["Nevn noe du kan finne på en norsk gård.","LANDLIV","🚜",[[["traktor"],50],[["høner"],100],[["sau"],250],[["gjødselspreder"],350],[["kalveboks"],400]]],
["Nevn noe folk bruker når de skal grille.","MAT","🔥",[[["grill"],50],[["kull"],100],[["grillklype"],250],[["steketermometer"],350],[["røykplanke av einer"],400]]],
["Nevn noe du kan finne i en verktøykasse.","HÅNDVERK","🛠️",[[["hammer"],50],[["skrutrekker"],100],[["målebånd"],250],[["vater"],350],[["gjengebakke"],400]]],
["Nevn noe som kan vokse i en norsk hage.","NATUR","🌱",[[["gress"],50],[["tulipan"],100],[["rips"],250],[["rabarbra"],350],[["svartsurbær"],400]]],
["Nevn noe folk kan gjøre for å spare strøm hjemme.","HJEM","💡",[[["slå av lys"],50],[["senke varmen"],100],[["dusje kortere"],250],[["tørke klær ute"],350],[["etterisolere kaldloftet"],400]]],
["Nevn noe som ofte finnes i en norsk matpakke.","MAT","🥗",[[["brødskive"],50],[["frukt"],100],[["yoghurt"],250],[["knekkebrød"],350],[["polarbrød med prim"],400]]],
["Nevn noe som kan være med i en fiskebåt.","KYST","⚓",[[["fiskestang"],50],[["garn"],100],[["redningsvest"],250],[["ekkolodd"],350],[["teinehaler"],400]]],
["Nevn noe du kan finne på et norsk bad.","HJEM","🛁",[[["håndkle"],50],[["såpe"],100],[["dusj"],250],[["baderomsvifte"],350],[["slukrenser"],400]]],
["Nevn noe som kan gjøre en biltur mer behagelig.","TRANSPORT","🚙",[[["musikk"],50],[["aircondition"],100],[["snacks"],250],[["nakkestøttepute"],350],[["termos med kakao"],400]]],
["Nevn noe folk kan gjøre når de får besøk.","SOSIALT","🏡",[[["lage kaffe"],50],[["servere mat"],100],[["sette på TV"],250],[["fyre i peisen"],350],[["ta fram gjestetøflene"],400]]],
["Nevn noe som kan finnes i en norsk sjø.","KYST","🌊",[[["torsk"],50],[["krabbe"],100],[["tare"],250],[["breiflabb"],350],[["sjøpølse"],400]]],
["Nevn noe du kan bruke til å måke snø.","VINTER","❄️",[[["snøskuffe"],50],[["snøspade"],100],[["snøfreser"],250],[["kost"],350],[["takrasstang"],400]]],
["Nevn noe som kan lukte sterkt i et norsk fjøs.","LANDLIV","🐄",[[["gjødsel"],50],[["silo"],100],[["våt ull"],250],[["surfôr"],350],[["ensileringsvæske"],400]]],
["Nevn noe du kan finne i en norsk tursekk.","FRITID","🎒",[[["vannflaske"],50],[["matpakke"],100],[["førstehjelpsskrin"],250],[["kart og kompass"],350],[["sitteunderlag med reinsdyrmotiv"],400]]],
["Nevn noe som ofte blir gjort på dugnad.","NÆRMILJØ","🧹",[[["rydde"],50],[["male"],100],[["klippe gress"],250],[["vaske klubbhuset"],350],[["sette opp slalåmporter"],400]]],
["Nevn noe som kan stå på en norsk veranda.","HJEM","🪴",[[["stol"],50],[["blomsterpotte"],100],[["grill"],250],[["parasoll"],350],[["potetbøtte"],400]]],
["Nevn noe som kan være på et julebord.","TRADISJON","🎄",[[["ribbe"],50],[["pinnekjøtt"],100],[["medisterkaker"],250],[["riskrem"],350],[["sursild"],400]]],
["Nevn noe du kan bruke for å finne fram på fjellet.","FRITID","🗺️",[[["mobil"],50],[["kart"],100],[["kompass"],250],[["GPS"],350],[["papirkart i plastmappe"],400]]],
["Nevn noe som kan bli ødelagt av frost.","HVERDAG","🥶",[[["vannrør"],50],[["blomster"],100],[["bilbatteri"],250],[["vannslange"],350],[["utvendig stoppekran"],400]]]
];
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const key="tolketur-v1-"+today();
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
function dailyQuestions(){let seed=hash(today()),pool=BANK.slice(),picked=[];for(let i=0;i<7;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const index=seed%pool.length;picked.push(pool.splice(index,1)[0])}return picked}
let saved;try{saved=JSON.parse(localStorage.getItem(key)||"null")}catch{saved=null}
const game=saved&&Array.isArray(saved.results)?saved:{results:Array(7).fill(null),index:0,attempts:0,finished:false};
const questions=dailyQuestions();
const norm=s=>String(s||"").toLocaleLowerCase("nb-NO").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9æøå]+/g,"").trim();
function save(){localStorage.setItem(key,JSON.stringify(game))}
function score(){return game.results.reduce((sum,r)=>sum+(r?.points||0),0)}
function currentLand(){let land=LANDS[0];for(const item of LANDS)if(score()>=item.min)land=item;return land}
function renderRoute(){const total=score(),land=currentLand();$("tt-country").textContent=land.emoji+" "+land.name;$("tt-country-note").textContent=land.note;$("tt-total").textContent=total.toLocaleString("nb-NO");$("tt-route").innerHTML=LANDS.map((l,i)=>{const reached=total>=l.min,active=l===land;return '<div class="tt-stop '+(reached?"passed ":"")+(active?"active":"")+'"><span class="tt-stop-dot">'+(reached?"✓":l.emoji)+'</span><span class="tt-stop-label">'+l.name+'</span>'+(i<LANDS.length-1?'<span class="tt-stop-line"></span>':"")+'</div>'}).join("")}
function render(){
 const completed=game.results.filter(Boolean).length;
 $("tt-date").textContent=new Date().toLocaleDateString("nb-NO",{weekday:"long",day:"numeric",month:"long"});
 $("tt-progress").textContent=completed+" / 7 fullført";$("tt-progress-bar").style.width=(completed/7*100)+"%";renderRoute();
 if(game.finished||completed===7){showSummary();return}
 game.index=Math.min(game.index,6);
 const q=questions[game.index];$("tt-question-number").textContent="SPØRSMÅL "+(game.index+1)+" AV 7";$("tt-category").textContent=q[1];$("tt-art").textContent=q[2];$("tt-question").textContent=q[0];$("tt-question-hint").textContent="Skriv ett svar. Jo mer uvanlig svaret er, desto flere poeng får du."; $("tt-answer").disabled=false;$("tt-answer").value="";$("tt-answer").focus();$("tt-feedback").textContent="";$("tt-feedback").className="tt-feedback";$("tt-next").hidden=true;$("tt-attempts").textContent="Du har "+(3-game.attempts)+" forsøk igjen";$("tt-form").style.display="flex";$("tt-summary").hidden=true;
}
function showSummary(){const total=score(),rank=total>=1800?"Tolkegud":total>=1400?"Tolkekonge":total>=900?"Tolkemester":total>=400?"Tolker":"Nytolker";$("tt-form").style.display="none";$("tt-question").textContent="Dagens ekspedisjon er fullført!";$("tt-question-hint").textContent="Du har svart på alle de sju spørsmålene. Kom tilbake i morgen for en ny tur."; $("tt-feedback").textContent="";$("tt-next").hidden=true;$("tt-attempts").textContent="";$("tt-summary").hidden=false;$("tt-summary").innerHTML='<div class="tt-kicker">DAGENS RESULTAT</div><h2>'+rank+'</h2><strong>'+total.toLocaleString("nb-NO")+' poeng</strong><p>Du reiste til '+currentLand().name+'. Neste ekspedisjon åpner i morgen.</p>'}
function acceptGuess(value){
 const q=questions[game.index],answer=norm(value);let found=null;
 for(let tier=0;tier<q[3].length;tier++){const answers=q[3][tier][0];if(answers.some(a=>norm(a)===answer)){found={tier,canonical:answers[0]};break}}
 return found;
}
$("tt-form").addEventListener("submit",e=>{
 e.preventDefault();if(game.results[game.index])return;
 const field=$("tt-answer"),value=field.value.trim();if(!value)return;
 const found=acceptGuess(value),feedback=$("tt-feedback");
 if(found){
  const points=POINTS[found.tier];game.results[game.index]={points,answer:value,rank:RANKS[found.tier]};save();feedback.className="tt-feedback good";feedback.textContent="Riktig tolket! "+RANKS[found.tier]+" · +"+points+" poeng";field.disabled=true;$("tt-next").hidden=false;$("tt-attempts").textContent="Du fant svaret!";renderRoute();$("tt-progress").textContent=game.results.filter(Boolean).length+" / 7 fullført";$("tt-progress-bar").style.width=(game.results.filter(Boolean).length/7*100)+"%";
 }else{
  game.attempts++;save();feedback.className="tt-feedback bad";
  if(game.attempts>=3){game.results[game.index]={points:0,answer:"",rank:"Ingen poeng"};const reveal=q[3].map(t=>t[0][0]).join(", ");feedback.textContent="Ingen poeng denne gangen. Eksempler på svar: "+reveal;field.disabled=true;$("tt-next").hidden=false;$("tt-attempts").textContent="Prøv neste spørsmål";save();}
  else{feedback.textContent="Ikke helt! Prøv et annet svar. ("+(3-game.attempts)+" forsøk igjen)";$("tt-attempts").textContent="Du har "+(3-game.attempts)+" forsøk igjen";}
 }
});
$("tt-next").addEventListener("click",()=>{game.attempts=0;game.index++;if(game.results.filter(Boolean).length===7)game.finished=true;save();render()});
if($("tt-route"))render();
})();