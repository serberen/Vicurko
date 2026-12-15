(()=>{
"use strict";
const $=id=>document.getElementById(id);
const TIERS=[50,100,250,350,400],NAMES=["Nytolker","Tolker","Tolkemester","Tolkekonge","Tolkegud"];
// Landenes omtrentlige midtpunkter brukes til å beregne reell reiseavstand.
const C=[
["Norge","🇳🇴",60.47,8.47,["Oslo","Bergen","Trondheim","Tromsø","Ålesund"],["brunost","fårikål","rakfisk","smalahove","mølje"],["Geirangerfjorden","Preikestolen","Nidarosdomen","Nordkapp","Urnes stavkirke"],["elg","rein","fjellrev","moskus","lundefugl"],["tog","ferge","trikk","hurtigrute","spark"],["17. mai","dugnad","påskefjellet","bunad","julebukk"]],
["Sverige","🇸🇪",60.13,18.64,["Stockholm","Göteborg","Malmö","Uppsala","Kiruna"],["kjøttboller","kanelbulle","surströmming","semlor","västerbottenost"],["Gamla stan","Vasa museet","Icehotel","Drottningholm","Turning Torso"],["elg","ulv","gaupe","brunbjørn","fjellrev"],["T-bana","spårvagn","pendeltåg","SJ-tog","skärgårdsbåt"],["midsommar","kräftskiva","lucia","fika","valborg"]],
["Danmark","🇩🇰",56.0,9.5,["København","Aarhus","Odense","Aalborg","Ribe"],["smørrebrød","frikadeller","rød pølse","flæskesteg","æbleskiver"],["Nyhavn","Den lille havfrue","Legoland","Kronborg","Rundetårn"],["svane","rådyr","rødspette","sel","pinnsvin"],["sykkel","metro","DSB-tog","ferge","elsparkesykkel"],["hygge","sankthans","fastelavn","julefrokost","fredagsøl"]],
["Finland","🇫🇮",64.0,26.0,["Helsinki","Tampere","Turku","Oulu","Rovaniemi"],["karjalanpiirakka","kalakukko","lohikeitto","mämmi","salmiakki"],["Suomenlinna","Santa Claus Village","Temppeliaukio","Olavinlinna","Sibeliusmonumentet"],["elg","bjørn","saimaa-sel","rein","jerpe"],["trikk","VR-tog","ferge","langrenn","snøscooter"],["badstue","juhannus","vappu","pikkujoulu","kaamos"]],
["Island","🇮🇸",64.96,-19.02,["Reykjavík","Akureyri","Keflavík","Selfoss","Húsavík"],["skyr","hákarl","kleinur","kjötsúpa","plokkfiskur"],["Blue Lagoon","Hallgrímskirkja","Gullfoss","Þingvellir","Jökulsárlón"],["lundefugl","islandshest","fjellrev","hval","sjøpapegøye"],["ringveien","4x4-bil","innenriksfly","ferge","snøscooter"],["Þorrablót","rettir","verslunarmannahelgi","jólabókaflóð","bunad"]],
["Tyskland","🇩🇪",51.16,10.45,["Berlin","München","Hamburg","Köln","Dresden"],["currywurst","pretzel","sauerbraten","spätzle","königsberger klopse"],["Brandenburger Tor","Neuschwanstein","Kölner Dom","Miniatur Wunderland","Sanssouci"],["villsvin","rødrev","stork","grevling","gaupe"],["U-Bahn","S-Bahn","ICE-tog","Autobahn","el-sparkesykkel"],["Oktoberfest","Weihnachtsmarkt","Karneval","Walpurgisnacht","Schultüte"]],
["Nederland","🇳🇱",52.13,5.29,["Amsterdam","Rotterdam","Utrecht","Delft","Maastricht"],["stroopwafel","bitterballen","poffertjes","haring","erwtensoep"],["kanalene i Amsterdam","Kinderdijk","Rijksmuseum","Keukenhof","Euromast"],["rødrev","grevling","sel","hegre","flamingo"],["sykkel","trikk","NS-tog","kanalbåt","ferge"],["King's Day","Sinterklaas","Tulipanfestivalen","Oliebollen","Koningsnacht"]],
["Belgia","🇧🇪",50.5,4.47,["Brussel","Brugge","Antwerpen","Gent","Liège"],["vaffel","pommes frites","moules-frites","waterzooi","speculoos"],["Atomium","Grand Place","Manneken Pis","Belfortet i Brugge","Gravensteen"],["villsvin","rødrev","grevling","stork","rådyr"],["trikk","SNCB-tog","sykkel","metro","kanalbåt"],["karneval i Binche","ølfestival","Sinterklaas","Ommegang","julemarked"]],
["Frankrike","🇫🇷",46.23,2.21,["Paris","Lyon","Marseille","Nice","Bordeaux"],["croissant","ratatouille","crêpe","bouillabaisse","cassoulet"],["Eiffeltårnet","Mont-Saint-Michel","Louvre","Pont du Gard","Carcassonne"],["flamingo","villsvin","alpebukk","ulv","muflon"],["TGV","metro","RER","scooter","elvebåt"],["Bastilledagen","Tour de France","Fête de la Musique","Beaujolais Nouveau","Chandeleur"]],
["Storbritannia","🇬🇧",55.37,-3.43,["London","Manchester","Edinburgh","Liverpool","Bristol"],["fish and chips","shepherd's pie","scones","black pudding","Cornish pasty"],["Big Ben","Stonehenge","Tower of London","Hadrians mur","Giant's Causeway"],["rødrev","grevling","pinnsvin","røyskatt","rød hjort"],["The Tube","dobbeldekkerbuss","black cab","National Rail","kanalbåt"],["Bonfire Night"," afternoon tea","Morris dancing","Trooping the Colour","Boxing Day"]],
["Italia","🇮🇹",41.87,12.57,["Roma","Milano","Venezia","Napoli","Bologna"],["pizza","risotto","gelato","arancini","ossobuco"],["Colosseum","Pisa-tårnet","Pompeii","Pantheon","Cinque Terre"],["ulv","villsvin","gemse","flamingo","munkesel"],["Vespa","Frecciarossa","vaporetto","funicular","Tram"],["Carnevale di Venezia","Ferragosto","Palio di Siena","Befana","Festa della Repubblica"]],
["Spania","🇪🇸",40.46,-3.75,["Madrid","Barcelona","Sevilla","Valencia","Granada"],["paella","tapas","gazpacho","churros","fabada"],["Sagrada Família","Alhambra","Prado","Mezquita","Guggenheim Bilbao"],["iberisk gaupe","flamingo","villsvin","gåsegribb","geit"],["AVE-tog","metro","cercanías","ferge","scooter"],["La Tomatina","San Fermín","Semana Santa","Las Fallas","Día de Reyes"]],
["Portugal","🇵🇹",39.4,-8.22,["Lisboa","Porto","Coimbra","Braga","Faro"],["pastel de nata","bacalhau","francesinha","caldo verde","sardinhas assadas"],["Belémtårnet","Pena-palasset","Douro-dalen","Jerónimosklosteret","Benagil-grotten"],["iberisk gaupe","stork","delfin","villsvin","munkesel"],["trikk 28","Alfa Pendular","ferge","funicular","surfebrett"],["Santo António","São João","Carnaval","Festa dos Tabuleiros","Dia de Portugal"]],
["Polen","🇵🇱",52.0,19.0,["Warszawa","Kraków","Gdańsk","Wrocław","Poznań"],["pierogi","żurek","bigos","gołąbki","oscypek"],["Wawel","Malbork slott","Wieliczka saltgruve","Auschwitz-Birkenau","Gdańsk gamleby"],["bison","stork","ulv","gaupe","europeisk bever"],["PKP-tog","trikk","metro","ferge","sykkel"],["Wianki","Andrzejki","Wigilia","Dożynki","Śmigus-dyngus"]],
["Hellas","🇬🇷",39.07,21.82,["Athen","Thessaloniki","Patras","Heraklion","Rhodos"],["moussaka","souvlaki","spanakopita","dolmades","loukoumades"],["Akropolis","Meteora","Santorini","Knossos","Delphi"],["havskilpadde","munkesel","sjakal","flamingo","villgeit"],["ferge","metro","trikk","scooter","fiskebåt"],["påske","Apokries","Ohi-dagen","Panigiri","navnedag"]],
["Tyrkia","🇹🇷",38.96,35.24,["Istanbul","Ankara","Izmir","Antalya","Bursa"],["kebab","baklava","menemen","mantı","künefe"],["Hagia Sofia","Kappadokia","Pamukkale","Topkapı-palasset","Efesos"],["ulv","flamingo","brunbjørn","skilpadde","anatolsk leopard"],["dolmuş","ferge","høyhastighetstog","trikk","varmluftsballong"],["Ramadan Bayramı","Kırkpınar","Nevruz","Republic Day","Hıdırellez"]],
["Japan","🇯🇵",36.2,138.25,["Tokyo","Kyoto","Osaka","Sapporo","Hiroshima"],["sushi","ramen","okonomiyaki","takoyaki","natto"],["Fuji-fjellet","Fushimi Inari","Himeji slott","Itsukushima","Shibuya-krysset"],["makak","tanuki","sikahjort","japansk kjempeflygeekorn","trane"],["shinkansen","Tokyo Metro","sykkel","ferge","monorail"],["hanami","matsuri","obon","setsubun","shōgatsu"]],
["Sør-Korea","🇰🇷",35.9,127.8,["Seoul","Busan","Incheon","Daegu","Jeju"],["kimchi","bibimbap","tteokbokki","bulgogi","samgyeopsal"],["Gyeongbokgung","Jeju","N Seoul Tower","Bukchon Hanok Village","Seoraksan"],["sibirsk tiger","sika","rødrev","krantrane","villsvin"],["KTX","Seoul Metro","ferge","sykkel","kabelbane"],["Chuseok","Seollal","Boryeong Mud Festival","Buddhas fødselsdag","Dano"]],
["Kina","🇨🇳",35.86,104.19,["Beijing","Shanghai","Xi'an","Chengdu","Guangzhou"],["dumplings","pekingsand","hot pot","xiaolongbao","mapo tofu"],["Den kinesiske mur","Terrakottahæren","Den forbudte by","Leshan-buddhaen","Zhangjiajie"],["kjempepanda","snøleopard","rød panda","kinesisk alligator","gyllen snuteape"],["høyhastighetstog","Shanghai Metro","sykkeldeling","ferge","maglev"],["kinesisk nyttår","lanternefestival","dragebåtfestival","midt-høstfestivalen","Qingming"]],
["Thailand","🇹🇭",15.87,100.99,["Bangkok","Chiang Mai","Phuket","Pattaya","Ayutthaya"],["pad thai","tom yum","som tam","massaman curry","mango sticky rice"],["Grand Palace","Wat Arun","Phi Phi-øyene","Ayutthaya","Doi Suthep"],["elefant","siamesisk krokodille","gibbon","tapir","muntjak"],["tuk-tuk","songthaew","longtailbåt","BTS Skytrain","nattog"],["Songkran","Loy Krathong","Yi Peng","Makha Bucha","Phi Ta Khon"]],
["India","🇮🇳",20.59,78.96,["New Delhi","Mumbai","Jaipur","Kolkata","Chennai"],["biryani","dosa","butter chicken","samosa","dhokla"],["Taj Mahal","Hawa Mahal","India Gate","Ajantahulene","Golden Temple"],["bengaltiger","asiatisk elefant","indisk neshorn","påfugl","snøleopard"],["rickshaw","metro","tuk-tuk","Rajdhani-tog","ferge"],["Diwali","Holi","Durga Puja","Onam","Eid"]],
["USA","🇺🇸",39.8,-98.58,["New York","Los Angeles","Chicago","Miami","Seattle"],["hamburger","mac and cheese","gumbo","clam chowder","corn dog"],["Frihetsgudinnen","Grand Canyon","Golden Gate Bridge","Mount Rushmore","Yellowstone"],["bison","vaskebjørn","prærieulv","alligator","skallet ørn"],["yellow cab","Amtrak","skolebuss","subway","pickup"],["Thanksgiving","Fourth of July","Halloween","Mardi Gras","Super Bowl Sunday"]],
["Canada","🇨🇦",56.13,-106.35,["Toronto","Vancouver","Montréal","Québec City","Ottawa"],["poutine","butter tart","tourtière","Nanaimo bar","peameal bacon"],["Niagara Falls","CN Tower","Banff","Old Québec","Lake Louise"],["elg","bever","isbjørn","kanadagås","gaupe"],["VIA Rail","snøscooter","streetcar","ferge","hundeslede"],["Canada Day","Winterlude","Calgary Stampede","National Indigenous Peoples Day","Boxing Day"]],
["Mexico","🇲🇽",23.63,-102.55,["Mexico City","Cancún","Oaxaca","Guadalajara","Puebla"],["taco","mole","tamale","pozole","chiles en nogada"],["Chichén Itzá","Teotihuacán","Palenque","Frida Kahlo-museet","Copper Canyon"],["axolotl","jaguar","monark sommerfugl","quetzal","prærieulv"],["metro","colectivo","ADO-buss","mototaxi","tren maya"],["Día de Muertos","Las Posadas","Guelaguetza","Cinco de Mayo","Día de la Candelaria"]],
["Brasil","🇧🇷",-10.8,-52.9,["São Paulo","Rio de Janeiro","Brasília","Salvador","Manaus"],["feijoada","pão de queijo","moqueca","brigadeiro","acarajé"],["Kristusstatuen","Iguaçu-fallene","Amazonas","Sugarloaf Mountain","Pantanal"],["jaguar","kapibara","tukan","dovendyr","rosa elvedelfin"],["metro","mototaxi","ferge","BRT-buss","sykkel"],["karneval","Festa Junina","Réveillon","Bumba Meu Boi","Oktoberfest de Blumenau"]],
["Australia","🇦🇺",-25.27,133.77,["Sydney","Melbourne","Brisbane","Perth","Adelaide"],["meat pie","lamington","vegemite","pavlova","damper"],["Operahuset i Sydney","Uluru","Great Barrier Reef","Twelve Apostles","Bondi Beach"],["kenguru","koala","wombat","nebbdyr","tasmansk djevel"],["tram","ferge","ute","The Ghan","scooter"],["Australia Day","ANZAC Day","Melbourne Cup","Vivid Sydney","NAIDOC Week"]],
["New Zealand","🇳🇿",-41.3,174.78,["Auckland","Wellington","Christchurch","Queenstown","Dunedin"],["hangi","meat pie","pavlova","hokey pokey","whitebait fritter"],["Milford Sound","Hobbiton","Tongariro","Sky Tower","Waitomo-grottene"],["kiwi","tuatara","kea","weta","guløyd pingvin"],["Interislander-ferge","kiwiRail","scooter","bobil","jet boat"],["Matariki","Waitangi Day","Pasifika Festival","ANZAC Day","Polyfest"]],
["Egypt","🇪🇬",26.82,30.8,["Kairo","Alexandria","Luxor","Aswan","Giza"],["koshari","ful medames","molokhia","ta'ameya","feteer"],["Giza-pyramidene","Sfinksen","Kongenes dal","Abu Simbel","Karnak"],["nilkrokodille","fennekrev","dromedar","ibis","ørkenrev"],["felucca","metro","mikrobuss","tog","kameltur"],["Sham El-Nessim","Ramadan","Eid","Abu Simbel Sun Festival","Moulid"]],
["Marokko","🇲🇦",31.79,-7.09,["Marrakech","Casablanca","Fes","Rabat","Chefchaouen"],["tagine","couscous","pastilla","harira","khobz"],["Jemaa el-Fnaa","Aït Benhaddou","Hassan II-moskeen","Chefchaouen","Todgha-kløften"],["berberape","fennekrev","dromedar","stork","ørkenrev"],["petit taxi","ONCF-tog","grand taxi","esel","ferge"],["Yennayer","Mawazine","Rose Festival","Eid","Gnaoua Festival"]]
];
const TEMPLATES=[
{key:4,label:"BYER",icon:"🏙️",q:"Nevn en by i {country}."},
{key:5,label:"MAT OG DRIKKE",icon:"🍜",q:"Nevn en matrett eller matvare som forbindes med {country}."},
{key:6,label:"SEVERDIGHETER",icon:"🏛️",q:"Nevn et kjent sted eller en severdighet i {country}."},
{key:7,label:"DYRELIV",icon:"🦊",q:"Nevn et dyr du kan finne i {country}."},
{key:8,label:"TRANSPORT",icon:"🚆",q:"Nevn en transportform du kan bruke i {country}."},
{key:9,label:"TRADISJONER",icon:"🎉",q:"Nevn en tradisjon eller feiring fra {country}."},
{key:8,label:"LOKAL TRANSPORT",icon:"🚉",q:"Nevn en transportform som er vanlig å bruke i {country}."}
];
const dateKey=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const today=dateKey(),storageKey="tolketur-v2-"+today,profileKey="tolketur-v2-profile";
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
let profile={totalKm:0,visits:[]};try{profile=Object.assign(profile,JSON.parse(localStorage.getItem(profileKey)||"{}"))}catch{}
let saved=null;try{saved=JSON.parse(localStorage.getItem(storageKey)||"null")}catch{}
const game=saved&&Array.isArray(saved.results)?saved:{results:Array(7).fill(null),index:0,country:0,started:false,finished:false,hintUsed:false,route:[{country:0,km:0,points:0}],pending:null};
let timer=null,seconds=25,locked=true,usedAnswers=new Set();
const normalize=s=>String(s||"").toLocaleLowerCase("nb-NO").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9æøå]+/g,"").trim();
function save(){localStorage.setItem(storageKey,JSON.stringify(game));localStorage.setItem(profileKey,JSON.stringify(profile))}
function random(seed,max){return (hash(seed)%max)}
function dailyTemplates(){const a=TEMPLATES.slice(),out=[];let seed=hash(today+"tolketur");while(a.length&&out.length<7){seed=(Math.imul(seed,1664525)+1013904223)>>>0;out.push(a.splice(seed%a.length,1)[0])}return out}
const prompts=dailyTemplates();
function distance(a,b){const rad=x=>x*Math.PI/180;const [lat1,lon1]=[a[2],a[3]].map(rad),[lat2,lon2]=[b[2],b[3]].map(rad);const dlat=lat2-lat1,dlon=lon2-lon1;const h=Math.sin(dlat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dlon/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h))}
function country(){return C[game.country]||C[0]}
function total(){return game.results.reduce((s,r)=>s+(r?.points||0),0)}
let map=null,routeLayer=null,markerLayer=null;
function drawMap(){
 const c=country();
 const mapElement=$("tt-map");
 // Kartet er et tillegg: spillet skal fungere selv om Leaflet/CDN eller kartflisene ikke lastes.
 if(!mapElement)return;
 if(typeof window.L==="undefined"){
  mapElement.innerHTML='<div class="tt-map-fallback">Kartet kunne ikke lastes akkurat nå.<br>Du kan fortsatt spille Tolketur.</div>';
  $("tt-km").textContent=Math.round(game.route.reduce((s,r)=>s+(r.km||0),0)).toLocaleString("nb-NO")+" km";
  $("tt-distance").textContent=Math.round(distance(C[0],c)).toLocaleString("nb-NO")+" km fra Norge";
  $("tt-travel-bar").style.width=Math.min(100,game.route.reduce((s,r)=>s+(r.km||0),0)/30000*100)+"%";
  $("tt-next-stop").textContent="Siste stopp: "+c[0];
  $("tt-country").textContent=c[0];$("tt-country-note").textContent="Du befinner deg nå i "+c[0]+"."; $("tt-flag").textContent=c[1];
  return;
 }
 if(!map){
  try{
   map=window.L.map("tt-map",{zoomControl:true,scrollWheelZoom:false,worldCopyJump:true}).setView([25,5],2);
   window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:8,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
   routeLayer=window.L.layerGroup().addTo(map);markerLayer=window.L.layerGroup().addTo(map);
  }catch(error){
   map=null;
   mapElement.innerHTML='<div class="tt-map-fallback">Kartet kunne ikke lastes akkurat nå.<br>Du kan fortsatt spille Tolketur.</div>';
   console.warn("Tolketur: kartet kunne ikke initialiseres",error);
   return;
  }
 }
 routeLayer.clearLayers();markerLayer.clearLayers();
 const visits=game.route||[],latlngs=visits.map(v=>[C[v.country][2],C[v.country][3]]);
 if(latlngs.length>1)L.polyline(latlngs,{color:"#d49b43",weight:3,opacity:.9,dashArray:"7 8"}).addTo(routeLayer);
 visits.forEach((v,i)=>L.circleMarker([C[v.country][2],C[v.country][3]],{radius:i===visits.length-1?9:5,color:"#fff4d6",weight:2,fillColor:i===visits.length-1?"#d49b43":"#648c88",fillOpacity:1}).bindTooltip(C[v.country][0]).addTo(markerLayer));
 const here=[c[2],c[3]];
 $("tt-km").textContent=Math.round(game.route.reduce((s,r)=>s+(r.km||0),0)).toLocaleString("nb-NO")+" km";
 $("tt-distance").textContent=Math.round(distance(C[0],c)).toLocaleString("nb-NO")+" km fra Norge";
 $("tt-travel-bar").style.width=Math.min(100,game.route.reduce((s,r)=>s+(r.km||0),0)/30000*100)+"%";
 $("tt-next-stop").textContent="Siste stopp: "+c[0];
 $("tt-country").textContent=c[0];$("tt-country-note").textContent="Du befinner deg nå i "+c[0]+"."; $("tt-flag").textContent=c[1];
 map.setView(here,Math.max(map.getZoom(),3),{animate:true});
 setTimeout(()=>map.invalidateSize(),80);
}
function renderLog(){
 $("tt-log").innerHTML=game.route.map((v,i)=>'<div class="tt-log-item"><span>'+(i===0?"⚑":"✈")+'</span><div><b>'+C[v.country][0]+'</b><small>'+(i===0?"STARTPUNKT":"+"+v.points+" poeng · "+Math.round(v.km)+" km")+'</small></div></div>').join("");
}
function setProgress(){
 const done=game.results.filter(Boolean).length;$("tt-progress").textContent=done+" AV 7 SVAR";$("tt-question-number").textContent="RUNDE "+Math.min(7,game.index+1)+" / 7";
 $("tt-steps").innerHTML=Array.from({length:7},(_,i)=>'<i class="'+(game.results[i]?"done":i===game.index?"current":"")+'"></i>').join("");
 $("tt-total").innerHTML=total()+' <small>POENG</small>';
}
function updatePrompt(){
 const q=prompts[game.index],c=country();$("tt-category").textContent=q.label;$("tt-art").textContent=q.icon;$("tt-prompt-country").textContent=c[0].toLocaleUpperCase("no");$("tt-question").textContent=q.q.replace("{country}",c[0]);$("tt-question-hint").textContent="Skriv ett svar som passer. Et mer uventet svar gir en lengre reise."; $("tt-answer").value="";$("tt-answer").disabled=true;$("tt-form").style.display="flex";$("tt-feedback").textContent="";$("tt-feedback").className="tt-feedback";$("tt-hint").disabled=game.hintUsed;$("tt-hint").textContent=game.hintUsed?"DAGENS HINT BRUKT":"VIS ET HINT";
}
function beginClock(){
 clearInterval(timer);seconds=25;locked=true;$("tt-answer").disabled=true;$("tt-time").textContent="25";$("tt-clock-bar").style.width="100%";
 let intro=2;$("tt-feedback").textContent="Gjør deg klar …";const start=()=>{locked=false;$("tt-answer").disabled=false;$("tt-answer").focus();$("tt-feedback").textContent="";timer=setInterval(()=>{seconds--;$("tt-time").textContent=seconds;$("tt-clock-bar").style.width=(seconds/25*100)+"%";if(seconds<=5)$("tt-clock-bar").classList.add("urgent");if(seconds<=0){clearInterval(timer);timeout()}},1000)};
 const introTimer=setInterval(()=>{intro--;$("tt-time").textContent=intro;if(intro<=0){clearInterval(introTimer);$("tt-time").textContent="25";start()}},650);
}
function beginQuestion(){updatePrompt();beginClock()}
function answerTier(text){
 const list=country()[prompts[game.index].key]||[];
 const val=normalize(text);const idx=list.findIndex(x=>normalize(x)===val);
 return idx<0?-1:Math.min(4,idx);
}
function finishAnswer(value,timedOut=false){
 if(game.results[game.index])return;const q=prompts[game.index],c=country();const tier=timedOut?-1:answerTier(value);
 // Feil gjetning bruker ikke opp spørsmålet: spilleren kan prøve igjen mens klokken går.
 if(!timedOut&&tier<0){$("tt-feedback").className="tt-feedback miss";$("tt-feedback").textContent="Ikke riktig – prøv igjen! Du har fortsatt tid.";$("tt-answer").value="";$("tt-answer").focus();return;}
 clearInterval(timer);$("tt-clock-bar").classList.remove("urgent");
 const pts=tier<0?0:TIERS[tier],result={answer:value||"—",points:pts,tier,rank:tier<0?"Ingen poeng":NAMES[tier],country:game.country,question:q.q.replace("{country}",c[0]),countryName:c[0],km:0};
 if(pts>0){
  // Poeng omsettes til reell rekkevidde. Et lavt resultat holder reisen regional; toppresultat kan krysse kontinenter.
  const maxKm=pts*25;const candidates=C.map((land,i)=>({i,km:distance(c,land)})).filter(x=>x.i!==game.country&&x.km>150&&x.km<=maxKm);
  if(candidates.length){
   const choice=candidates[hash(today+"-"+game.index+"-"+c[0]+"-"+value)%candidates.length];
   result.km=choice.km;result.to=choice.i;game.pending={...result};
  } 
 }
 game.results[game.index]=result;usedAnswers.add(normalize(value));save();setProgress();renderLog();
 $("tt-form").style.display="none";$("tt-hint").disabled=true;
 $("tt-feedback").className=tier<0?"tt-feedback miss":"tt-feedback good";
 if(tier<0){$("tt-feedback").textContent="Tiden gikk ut – 0 poeng på dette spørsmålet."}
 else{$("tt-feedback").textContent=NAMES[tier]+" · "+pts+" POENG"}
 if(result.to!==undefined){
  $("tt-play-area").hidden=true;$("tt-landing").hidden=false;
  $("tt-landing-icon").textContent=C[result.to][1];$("tt-landing-title").textContent="Velkommen til "+C[result.to][0]+"!";
  $("tt-landing-copy").textContent="Du fikk "+pts+" poeng og reiste "+Math.round(result.km).toLocaleString("nb-NO")+" kilometer fra "+c[0]+". Neste spørsmål handler om "+C[result.to][0]+".";
  $("tt-landing-distance").textContent="✈  "+Math.round(result.km).toLocaleString("nb-NO")+" KM · "+NAMES[tier];
 }else{$("tt-play-area").hidden=true;$("tt-landing").hidden=false;$("tt-landing").classList.add("tt-no-travel");$("tt-landing-icon").textContent="⏱";$("tt-landing-title").textContent="Du blir i "+c[0];$("tt-landing-copy").textContent=tier<0?"Du fikk ingen poeng, så du blir værende her.":"Ingen land ligger innenfor reisegrensen på "+Math.round(pts*25).toLocaleString("nb-NO")+" km. Neste spørsmål kommer fra samme land.";$("tt-landing-distance").textContent="0 KM · "+pts+" POENG"}
}
function timeout(){finishAnswer("",true)}
function hint(){
 if(game.hintUsed)return;game.hintUsed=true;save();const list=country()[prompts[game.index].key];$("tt-feedback").textContent="Hint: "+list[0]+" · "+list[2]+" · "+list[4];$("tt-hint").disabled=true;$("tt-hint").textContent="HINT VIST";
}
function finishGame(){
 game.finished=true;save();$("tt-play-area").hidden=true;$("tt-landing").hidden=true;$("tt-summary").hidden=false;
 const sum=total(),rank=sum>=1800?"Tolkegud":sum>=1400?"Tolkekonge":sum>=900?"Tolkemester":sum>=400?"Tolker":"Nytolker";
 $("tt-summary").innerHTML='<div class="tt-summary-inner"><div class="tt-summary-emblem">✦</div><span>EKSPEDISJON FULLFØRT</span><h2>'+rank+'</h2><strong>'+sum+' <small>POENG</small></strong><p>Du reiste totalt '+Math.round(game.route.reduce((s,r)=>s+(r.km||0),0)).toLocaleString("nb-NO")+' kilometer og besøkte '+game.route.length+' land.</p><div class="tt-result-grid">'+game.results.map((r,i)=>'<div><small>0'+(i+1)+' · '+r.countryName+'</small><b>'+(r.points||0)+' p</b><span>'+r.answer+'</span></div>').join("")+'</div></div>';
}
function next(){
 $("tt-landing").hidden=true;$("tt-landing").classList.remove("tt-no-travel");$("tt-play-area").hidden=false;
 if(game.pending){game.country=game.pending.to;profile.totalKm=(profile.totalKm||0)+game.pending.km;profile.visits=(profile.visits||[]).concat([C[game.country][0]]);game.route.push({country:game.country,km:game.pending.km,points:game.pending.points});game.pending=null}
 game.index++;if(game.index>=7){finishGame();return}
 save();drawMap();renderLog();setProgress();beginQuestion();
}
document.addEventListener("vicurko:pagechange",e=>{if(e.detail==="tolketur"){setTimeout(()=>{drawMap();if(map)map.invalidateSize();},100);}});
$("tt-form").addEventListener("submit",e=>{e.preventDefault();if(locked||!$("tt-answer").value.trim())return;finishAnswer($("tt-answer").value.trim())});
$("tt-next").addEventListener("click",next);$("tt-hint").addEventListener("click",hint);
$("tt-date").textContent=new Date().toLocaleDateString("nb-NO",{weekday:"long",day:"numeric",month:"long"});
if(game.finished){finishGame()}else{
 if(game.pending){$("tt-play-area").hidden=true;$("tt-landing").hidden=false;const p=game.pending;$("tt-landing-icon").textContent=C[p.to][1];$("tt-landing-title").textContent="Velkommen til "+C[p.to][0]+"!";$("tt-landing-copy").textContent="Du fikk "+p.points+" poeng og reiste "+Math.round(p.km)+" kilometer."; $("tt-landing-distance").textContent="✈ "+Math.round(p.km)+" KM";}else if(game.results[game.index]){game.index++;save()}
 drawMap();renderLog();setProgress();if(game.index<7&&!game.results[game.index])beginQuestion();
}
})();