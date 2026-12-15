const state={direction:"no-vc",words:[],favorites:new Set(JSON.parse(localStorage.getItem("vicurko-favorites")||"[]"))};
const pageNames={home:"Oversikt",dictionary:"Ordbok",translator:"Oversetter",learn:"Språklæring",favorites:"Favoritter",agebiltur:"Åge Biltur"};
const $=id=>document.getElementById(id);
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));$("currentSection").textContent=pageNames[name]||"Oversikt";$("sidebar").classList.remove("open");if(name==="favorites")renderFavorites();window.scrollTo({top:0,behavior:"smooth"});document.dispatchEvent(new CustomEvent("vicurko:pagechange",{detail:name}));}
document.addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(b){e.preventDefault();showPage(b.dataset.page);}});
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
const norwegianCollator=new Intl.Collator("nb-NO",{usage:"sort",sensitivity:"base"});
function renderWords(){const q=$("dictionarySearch").value.trim().toLocaleLowerCase("no");const pos=$("partFilter").value;const words=state.words.filter(w=>(!pos||w.pos===pos)&&(!q||(w.no.toLocaleLowerCase("no").includes(q)||w.vc.toLocaleLowerCase("no").includes(q)))).sort((a,b)=>{const aSpecial=/[()0-9]/.test(a.no+" "+a.vc);const bSpecial=/[()0-9]/.test(b.no+" "+b.vc);return Number(aSpecial)-Number(bSpecial)||norwegianCollator.compare(a.no,b.no);});$("dictionaryRows").innerHTML=words.map(w=>'<div class="word-row"><strong>'+escapeHtml(w.no)+'</strong><span class="vicurko-word">'+escapeHtml(w.vc)+'</span><span><em class="pos-tag">'+escapeHtml(w.pos||"Ukjent")+'</em></span><button class="speak-word" data-speak-vc="'+escapeHtml(w.vc)+'" aria-label="Les Vicurko-ordet">🔊</button><button class="favorite-toggle '+(state.favorites.has(w.id)?"saved":"")+'" data-fav="'+w.id+'" aria-label="Lagre favoritt">'+(state.favorites.has(w.id)?"♥":"♡")+'</button></div>').join("");$("dictionaryEmpty").style.display=words.length?"none":"block";$("homeWordCount").textContent=state.words.length;$("quizProgress").textContent=state.words.length+" ord tilgjengelig";renderQuiz();}
function cleanWord(s){return String(s??"").replace(/\s*\|\s*\([^)]*\)\s*$/,"").replace(/\s*\|\s*AD\s*$/i,"").replace(/[\s"|]+$/g,"").trim();}
function cleanNorwegianWord(s){
  const word=cleanWord(s);
  const wrapped=word.match(/^å\\s*\\((.+)\\)$/i);
  if(wrapped)return wrapped[1].charAt(0).toLocaleUpperCase("no")+wrapped[1].slice(1);
  return word.replace(/^å\s+/i,"");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("dictionarySearch").addEventListener("input",renderWords);$("partFilter").addEventListener("change",renderWords);
document.addEventListener("click",e=>{const f=e.target.closest("[data-fav]");if(!f)return;const id=f.dataset.fav;if(state.favorites.has(id))state.favorites.delete(id);else state.favorites.add(id);localStorage.setItem("vicurko-favorites",JSON.stringify([...state.favorites]));renderWords();renderFavorites();});
function renderFavorites(){const words=state.words.filter(w=>state.favorites.has(w.id)).sort((a,b)=>norwegianCollator.compare(a.no,b.no));$("favoriteRows").innerHTML=words.map(w=>'<div class="favorite-row"><div><strong>'+escapeHtml(w.no)+' / '+escapeHtml(w.vc)+'</strong><span>'+escapeHtml(w.pos||"Ord")+'</span></div><button class="favorite-toggle saved" data-fav="'+w.id+'">♥</button></div>').join("");$("favoritesEmpty").style.display=words.length?"none":"block";}
const specialVerbPairs=[
  ["å ha","att ha"],["har","hef"],["hadde","hefo"],["har hatt","vaft ha"],
  ["ha!","ha!"],["haende","hanti"],["has","has"],
  ["må","mav"],["måtte","mawo"],["skal","vol"],["skulle","vollo"],
  ["bør","laf"],["burde","laffo"],["kan","can"],["kunne","canno"],
  ["vil","fal"],["ville","fallo"],["tør","ros"],["torde","rosso"]
];
function partIs(pos,name){return String(pos||"").toLocaleLowerCase("no").includes(name);}
function inflectedLookup(input,reverse){
  const value=input.toLocaleLowerCase("no");
  const pairs=specialVerbPairs.map(([no,vc])=>reverse?[vc,no]:[no,vc]);
  const exact=pairs.find(([from])=>from.toLocaleLowerCase("no")===value);
  if(exact)return {value:exact[1],kind:"Bøyd verbform"};
  for(const w of state.words){
    const from=reverse?w.vc:w.no,to=reverse?w.no:w.vc;
    // Verb -> adjektiv: norsk -ende blir Vicurko -anti (-a -> -anti).
    // Eksempel: puste / pjava -> pustende / pjavanti.
    const norwegianVerb=reverse?to:from;
    const vicurkoVerb=reverse?from:to;
    if(/e$/i.test(norwegianVerb) && /a$/i.test(vicurkoVerb)){
      if(!reverse && value===norwegianVerb.slice(0,-1).toLocaleLowerCase("no")+"ende"){
        return {value:vicurkoVerb.slice(0,-1)+"anti",kind:"Avledet adjektiv fra verb"};
      }
      if(reverse && value===vicurkoVerb.slice(0,-1).toLocaleLowerCase("no")+"anti"){
        return {value:norwegianVerb.slice(0,-1)+"ende",kind:"Avledet adjektiv fra verb"};
      }
    }
    if(partIs(w.pos,"substantiv")){
      // Substantiv brukt som verb: norsk legger til -e, Hundeidviksk bruker -a
      // og erstatter substantivets slutt-i med -a (Qeseppi -> Qeseppa).
      if(!reverse && value===from.toLocaleLowerCase("no")+"e"){
        const verbForm=to.endsWith("i")?to.slice(0,-1)+"a":to+"a";
        return {value:verbForm,kind:"Avledet verb fra substantiv"};
      }
      if(reverse){
        const verbForm=to.endsWith("i")?to.slice(0,-1)+"a":to+"a";
        if(value===verbForm.toLocaleLowerCase("no"))return {value:from+"e",kind:"Avledet verb fra substantiv"};
      }
      // Substantivbøying styres av siste bokstav i Vicurko-grunnordet.
      // Vokal: -n / -ni. Konsonant: -in / -ini. Genitiv legger bare til -s.
      const vcStem=reverse?from:to;
      const vcEndsInVowel=/[aeiouyæøå]$/i.test(vcStem);
      const singularEnding=vcEndsInVowel?"n":"in";
      const pluralEnding=vcEndsInVowel?"ni":"ini";
      const indefinitePluralEnding=vcEndsInVowel?"r":"ir";
      const baseNo=(reverse?to:from).toLocaleLowerCase("no");
      // Bestemt entall og flertall følger Vicurko-grunnordets siste bokstav:
      // konsonant: -in / -ini, vokal: -n / -ni.
      // Norsk grunnord bøyes separat: Kvern -> Kvernen/Kvernene,
      // Lavvo -> Lavvoen/Lavvoene, Hus -> Huset/Husene.
      const norwegianStem=baseNo.replace(/e$/,"");
      const norwegianSingularEnding=String(w.gender||"").toLowerCase()==="neuter"?"et":"en";
      const norwegianDefiniteSingular=baseNo+norwegianSingularEnding;
      const norwegianDefinitePlural=norwegianStem+"ene";
      if(!reverse){
        const singularForms=[norwegianDefiniteSingular];
        // Tillat også vanlig a-form for feminine substantiv.
        if(String(w.gender||"").toLowerCase()==="feminine")singularForms.push(baseNo+"a");
        // Ikke gjett på genitiv ved å fjerne eller tolke en avsluttende s.
        // Ordlistene inneholder grunnformer; slutt-s er en del av selve ordet.
        if(singularForms.includes(value))return {value:to+singularEnding,kind:"Bøyd substantiv"};
        if(value===norwegianDefinitePlural)return {value:to+pluralEnding,kind:"Bøyd substantiv"};
        if(value===norwegianStem+"er")return {value:to+indefinitePluralEnding,kind:"Bøyd substantiv"};
      }else{
        const vcBase=from.toLocaleLowerCase("no");
        if(value===vcBase+singularEnding)return {value:norwegianDefiniteSingular,kind:"Bøyd substantiv"};
        if(value===vcBase+pluralEnding)return {value:norwegianDefinitePlural,kind:"Bøyd substantiv"};
        // Ingen automatisk genitivtolking: avsluttende s skal aldri fjernes.
        if(value===vcBase+indefinitePluralEnding)return {value:norwegianStem+"er",kind:"Bøyd substantiv"};
      }
    }
    if(partIs(w.pos,"adjektiv")){
      const baseFrom=from.toLocaleLowerCase("no");
      const baseTo=to;
      // Negasjon av adjektiv: legg til u- foran adjektivet på begge språk.
      // Eksempel: bra -> bul, ubra -> ubul og ubul -> ubra.
      if(!reverse && value==="u"+baseFrom)return {value:"u"+baseTo,kind:"Negert adjektiv"};
      if(reverse && value==="u"+baseFrom)return {value:"u"+baseTo,kind:"Negert adjektiv"};
      const vcEndsInVowel=/[aeiouyæøå]$/i.test(reverse?from:to);
      const comparativeVc=(reverse?from:baseTo)+(vcEndsInVowel?"t":"at");
      const superlativeVc=(reverse?from:baseTo)+(vcEndsInVowel?"st":"ast");
      if(!reverse){
        // Kjønns- og tallbøying av adjektiv skal ikke endre Vicurko-formen.
        // Stor, stort og store blir alle Brog.
        if(value===baseFrom+"t"||value===baseFrom+"e")return {value:baseTo,kind:"Bøyd adjektiv"};
        if(value===baseFrom+"ere"||value===baseFrom+"are")return {value:comparativeVc,kind:"Komparativ"};
        if(value===baseFrom+"est"||value===baseFrom+"ast")return {value:superlativeVc,kind:"Superlativ"};
      }else{
        if(value===baseTo.toLocaleLowerCase("no"))return {value:to,kind:"Adjektiv"};
        if(value===comparativeVc.toLocaleLowerCase("no"))return {value:to+"ere",kind:"Komparativ"};
        if(value===superlativeVc.toLocaleLowerCase("no"))return {value:to+"est",kind:"Superlativ"};
      }
    }
  }
  return null;
}
function preserveCase(source,target){
  if(source===source.toLocaleUpperCase("no"))return target.toLocaleUpperCase("no");
  if(source[0]===source[0].toLocaleUpperCase("no"))return target.charAt(0).toLocaleUpperCase("no")+target.slice(1).toLocaleLowerCase("no");
  return target.toLocaleLowerCase("no");
}
const taVerbForms=[
  ["ta","troma"],["tar","troma"],["tok","tromant"],["tatt","troma"],
  ["taende","tromanti"],["tas","tromas"]
];
// Tallord: oversett bare tall skrevet med bokstaver. Siffer (1, 2, 3 osv.) endres ikke.
const numberUnits=["","in","zo","er","af","se","ge","tu","ba","gi"];
const numberTeens=["on","in","zo","er","af","se","ge","tu","ba","gi","io","int","zot","ert","aft","set","get","tut","bat","git"];
const numberTens={20:["tjue","zoti"],30:["tretti","erti"],40:["førti","afti"],50:["femti","seti"],60:["seksti","geti"],70:["sytti","tuti"],80:["åtti","bati"],90:["nitti","giti"]};
const numberWordMap=new Map();
numberTeens.forEach((vc,n)=>{
  const no=["null","en","to","tre","fire","fem","seks","sju","åtte","ni","ti","elleve","tolv","tretten","fjorten","femten","seksten","sytten","atten","nitten"][n];
  numberWordMap.set(no,vc);
});
for(const [n,[no,vc]] of Object.entries(numberTens)){
  numberWordMap.set(no,vc);
  for(let unit=1;unit<=9;unit++){
    const unitNo=["","en","to","tre","fire","fem","seks","sju","åtte","ni"][unit];
    numberWordMap.set(no+unitNo,vc+"'"+numberUnits[unit]);
  }
}
function translateNumberWord(token){
  return numberWordMap.get(token.toLocaleLowerCase("no"))||null;
}
function translateSingleWord(token,reverse){
  // Slutt-s er en del av ordet: «oss» skal bare treffe «Oss», aldri «o».
  // Ingen automatisk fjerning av s eller delvis treff ved direkte oppslag.
  const lower=token.toLocaleLowerCase("no");
  // «O» er ikke «Oss» og skal aldri arve oversettelsen Vjug.
  if(!reverse && lower==="o")return token;
  const direct=state.words.find(w=>reverse?String(w.vc).split(",").some(form=>form.trim().toLocaleLowerCase("no")===lower):w.no.toLocaleLowerCase("no")===lower);
  if(reverse && (lower==="yce"||lower==="ce"))return preserveCase(token,"ikke");
  if(direct)return preserveCase(token,reverse?direct.no:direct.vc);
  const inflected=inflectedLookup(token,reverse);
  if(inflected)return preserveCase(token,inflected.value);
  return token;
}
function isSentenceStart(tokens,index){
  for(let i=index-1;i>=0;i--){
    if(/^\s+$/.test(tokens[i]))continue;
    return /[.!?…]$/.test(tokens[i]);
  }
  return true;
}
function isMidSentenceCapitalized(token,tokens,index){
  return token.length>1 && token[0]===token[0].toLocaleUpperCase("no") &&
    token[0]!==token[0].toLocaleLowerCase("no") && !isSentenceStart(tokens,index);
}
function translateText(input,reverse){
  // Fjern komma og annen tegnsetting fra ord som slås opp; behold tegnsettingen separat.
  const tokens=input.match(/\s+|[\p{L}]+(?:[-'][\p{L}]+)*|,+|[^\p{L}\s]+/gu)||[];
  const informalVicurko=[
    {from:"Put",to:"Eg er"},
    {from:"Pu",to:"Eg"},
    {from:"Qe",to:"Det"}
  ];
  const taForms=taVerbForms.map(([no,vc])=>({from:reverse?vc:no,to:reverse?no:vc}));
  const entries=[
    ...(reverse?informalVicurko:[]),
    ...taForms,
    ...specialVerbPairs.map(([no,vc])=>({from:reverse?vc:no,to:reverse?no:vc})),
    ...state.words.filter(w=>!["ei","ein","eit","en","o"].includes(String(w.no).toLocaleLowerCase("no"))).map(w=>({from:reverse?w.vc:w.no,to:reverse?w.no:w.vc}))
  ].filter(x=>x.from&&x.to).sort((a,b)=>b.from.length-a.from.length);
  const output=[];
  for(let i=0;i<tokens.length;){
    if(/^\s+$/.test(tokens[i])){output.push(tokens[i++]);continue;}
    if(/^,+$/.test(tokens[i])){output.push(tokens[i++]);continue;}
    if(/^[^\p{L}]+$/u.test(tokens[i])){output.push(tokens[i++]);continue;}
    if(reverse){
      if(tokens[i].toLocaleLowerCase("no")==="n'"){
        output.push(preserveCase(tokens[i],"en"));
        i++;
        continue;
      }
      const compact=tokens[i].match(/^n'([\p{L}]+)$/iu);
      if(compact){
        const noun=compact[1];
        const translated=translateSingleWord(noun,true);
        output.push(preserveCase("En",isSentenceStart(tokens,i)?"En":"en")+" "+translated.toLocaleLowerCase("no"));
        i++;
        continue;
      }
    }else{
      const article=tokens[i].toLocaleLowerCase("no");
      if(["ein","en","eit","et","ei"].includes(article)){
        const atStart=isSentenceStart(tokens,i);
        const nextIndex=i+1;
        if(nextIndex<tokens.length && /^[\p{L}]+(?:[-'][\p{L}]+)*$/u.test(tokens[nextIndex])){
          const noun=translateSingleWord(tokens[nextIndex],false);
          const nounCaps=noun.charAt(0).toLocaleUpperCase("no")+noun.slice(1).toLocaleLowerCase("no");
          output.push((atStart?"N'":"n'")+nounCaps);
          i=nextIndex+1;
          continue;
        }
        output.push(atStart?"N'":"n'");
        i++;
        continue;
      }
    }
    let match=null,matchEnd=i;
    for(const entry of entries){
      const parts=entry.from.trim().split(/\s+/);
      let cursor=i,ok=true;
      for(let p=0;p<parts.length;p++){
        if(cursor>=tokens.length||! /^[\p{L}]+(?:[-'][\p{L}]+)*$/u.test(tokens[cursor])||tokens[cursor].toLocaleLowerCase("no")!==parts[p].toLocaleLowerCase("no")){ok=false;break;}
        cursor++;
        if(p<parts.length-1){if(cursor>=tokens.length||! /^\s+$/.test(tokens[cursor])){ok=false;break;}cursor++;}
      }
      if(ok){match=entry;matchEnd=cursor;break;}
    }
    if(match){
      const source=tokens.slice(i,matchEnd).join("");
      output.push(preserveCase(source,match.to));
      i=matchEnd;
      continue;
    }
    const fallback=translateSingleWord(tokens[i],reverse);
    // Ukjente ord beholdes uendret. Ikke marker dem med *** eller gjett på delvise ordtreff.
    output.push(fallback);
    i++;
  }
  return output.join("");
}
function getAlternativeTranslation(input,primary,reverse){
  if(reverse)return "";
  const normalized=input.trim().toLocaleLowerCase("no").replace(/[.!?]+$/,"");
  if(normalized==="eg er god")return "Put gov";
  return "";
}
function updateTranslation(){
  const text=$("sourceText").value;$("sourceCount").textContent=text.length+" / 500";
  const trimmed=text.trim(),reverse=state.direction==="vc-no";
  $("sourceLabel").textContent=reverse?"Vicurko":"Norsk";$("targetLabel").textContent=reverse?"Norsk":"Vicurko";$("sourceText").placeholder=reverse?"Skriv en Vicurko-tekst …":"Skriv en norsk tekst …";
  if(!trimmed){$("translationResult").textContent="Oversettelsen vises her";$("translationResult").classList.add("placeholder");$("matchStatus").textContent="Ingen tekst ennå";$("translationHint").textContent="Ord- og setningsoversettelse";return;}
  const translated=translateText(text,reverse);
  const alternative=getAlternativeTranslation(text,translated,reverse);
  const changed=translated!==text;
  $("translationResult").textContent=translated;
  $("translationResult").classList.toggle("placeholder",!changed);
  const alt=$("translationAlternative");
  if(alt){alt.textContent=alternative;alt.style.display=alternative?"block":"none";}
  const words=text.match(/[\p{L}]+/gu)||[];
  const mapped=(translated.match(/[\p{L}]+/gu)||[]).filter((w,i)=>w.toLocaleLowerCase("no")!==(words[i]||"").toLocaleLowerCase("no")).length;
  $("matchStatus").textContent=mapped+" ord oversatt";
  $("translationHint").textContent=changed?"Oversatt ord for ord – samme setningsstruktur":"Ingen ord ble funnet i ordlisten";
}
function detectSpeechLanguage(text){const t=" "+String(text||"").toLocaleLowerCase("en")+" ";const englishWords=[" the "," and "," you "," is "," are "," this "," that "," what "," where "," hello "," please "," thank "," with "," have "," for "," not "," do "," can "," good "," morning "];return englishWords.some(word=>t.includes(word))?"en":"nb";}
function chooseSpeechVoice(lang){const voices=window.speechSynthesis.getVoices();const prefix=lang==="en"?"en-GB":"nb-NO";return voices.find(v=>v.lang.toLowerCase()===prefix.toLowerCase()&&/microsoft|google/i.test(v.name))||voices.find(v=>v.lang.toLowerCase()===prefix.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(lang==="en"?"en":"nb"))||null;}
function toVicurkoPronunciation(text){
  return String(text)
    // Uttalehint for Vicurko i norsk taleopplesing.
    // «au» skal ha æu-lyd, som «sæu» i brukerens eksempel «sau».
    // En enkel konsonant mellom vokaler får lang vokal foran seg,
    // slik at TTS ikke dobler/strammer konsonanten (Elu, ikke Ellu).
    .replace(/au/gi,"æu")
    .replace(/([aeiouæøå])([bcdfghjklmnpqrstvwxyz])([aeiouæøå])/gi,"$1$1$2$3")
    // O skal ha o-lyden fra «sol», ikke å-lyd.
    .replace(/o/gi,"oo")
    // Unngå at norsk taleopplesing tolker Vicurko «de» som pronomenet «de» (di).
    .replace(/\bde\b/gi,"dè")
    .replace(/cc/gi,"kkj")
    .replace(/zz/gi,"ssj")
    // Skill SK skal uttales hardt, også foran e og i; bindestreken hindrer
    // norsk TTS i å bruke den vanlige sj-uttalen av «sk» foran disse vokalene.
    .replace(/sk/gi,"s-k")
    // Z representerer sj-lyden (som skj i «sju»), ikke bokstavnavnet eller «rs».
    .replace(/z/gi,"skj")
    .replace(/ky/gi,"ky")
    .replace(/c/gi,"kj")
    .replace(/q/gi,"dj")
    .replace(/x/gi,"th")
    .replace(/w/gi,"v")
    .replace(/m(?=\\b)/gi,"m");
}
function speakText(text,kind="auto"){if(!("speechSynthesis"in window)||!String(text||"").trim())return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(kind==="vc"?toVicurkoPronunciation(text):text);const lang=kind==="vc"?"nb":kind==="en"?"en":kind==="nb"?"nb":detectSpeechLanguage(text);utterance.lang=lang==="en"?"en-GB":"nb-NO";const voice=chooseSpeechVoice(lang);if(voice)utterance.voice=voice;utterance.rate=0.92;utterance.pitch=1;window.speechSynthesis.speak(utterance);}
$("sourceText").addEventListener("input",updateTranslation);$("swapDirection").addEventListener("click",()=>{const previousSource=$("sourceText").value;const previousResult=$("translationResult").textContent;const hasTranslation=previousSource.trim()&&!$("translationResult").classList.contains("placeholder");$("sourceText").value=hasTranslation?previousResult:previousSource;state.direction=state.direction==="no-vc"?"vc-no":"no-vc";updateTranslation();});$("clearText").addEventListener("click",()=>{$("sourceText").value="";updateTranslation();$("sourceText").focus();});$("speakSource").addEventListener("click",()=>speakText($("sourceText").value,state.direction==="vc-no"?"vc":"auto"));$("speakResult").addEventListener("click",()=>{if($("translationResult").classList.contains("placeholder"))return;speakText($("translationResult").textContent,state.direction==="no-vc"?"vc":"nb");});
document.addEventListener("click",e=>{const b=e.target.closest("[data-speak-vc]");if(b)speakText(b.dataset.speakVc,"vc");});
if("speechSynthesis"in window)window.speechSynthesis.onvoiceschanged=()=>{};
let quizIndex=0;function renderQuiz(){if(!state.words.length){$("quizContent").innerHTML='<div class="quiz-icon">✳</div><h2>Bygg ordforrådet ditt</h2><p>Så snart ordboken inneholder godkjente ord, kan du starte en quiz her.</p><button class="button button-primary" data-page="dictionary">Se ordboken</button>';return;}const w=state.words[quizIndex%state.words.length];$("quizContent").innerHTML='<div class="quiz-icon">✳</div><h2>Hva betyr «'+escapeHtml(w.no)+'» på Vicurko?</h2><p>Dette er en enkel ordøvelse. Flere spill kommer senere.</p><div class="quiz-answer">'+escapeHtml(w.vc)+'</div><button class="button button-primary" id="nextQuestion">Neste ord →</button>';$("nextQuestion").addEventListener("click",()=>{quizIndex++;renderQuiz();});}
async function loadDictionary(){
  const config=window.VICURKO_CONFIG||{};
  if(!config.supabaseUrl||!config.supabaseAnonKey){
    console.info("Vicurko: Supabase er ikke konfigurert ennå.");
    return;
  }
  try{
    const bulkResponse=await fetch("bulk-words.json");
    const bulkRows=bulkResponse.ok?await bulkResponse.json():[];
    const bulkWords=bulkRows.map((row,index)=>({id:"bulk-"+index,no:cleanNorwegianWord(row.no),vc:cleanWord(row.vc),pos:row.pos||"Ukjent",gender:row.gender||""}))
      .filter(w=>w.no&&w.vc&&!/^[-–—]/.test(w.no.trim())&&!/^[-–—]/.test(w.vc.trim()));
    state.words=bulkWords;
    renderWords();
    updateTranslation();
    const url=config.supabaseUrl.replace(/\/$/,"")+"/rest/v1/words?select=id,norwegian,vicurko,part_of_speech&active=eq.true&order=norwegian.asc";
    const response=await fetch(url,{headers:{apikey:config.supabaseAnonKey}});
    if(!response.ok){const detail=await response.text();throw new Error("Databaseforespørsel feilet: "+response.status+" – "+detail);}
    const rows=await response.json();
    const databaseWords=rows
      .map(row=>({id:String(row.id),no:cleanNorwegianWord(row.norwegian),vc:cleanWord(row.vicurko),pos:row.part_of_speech||"Ukjent"}))
      .filter(w=>!/^[-–—]/.test(w.no.trim())&&!/^[-–—]/.test(w.vc.trim()));
    const knownNorwegian=new Set(bulkWords.map(w=>w.no.toLocaleLowerCase("no")));
    state.words=[...bulkWords,...databaseWords.filter(w=>!knownNorwegian.has(w.no.toLocaleLowerCase("no")))];
    renderWords();
    updateTranslation();
    const status=document.querySelector(".sync-status");
    if(status)status.innerHTML='<span class="status-dot"></span><span><strong>Synkronisert ordliste</strong><small>Henter godkjente ord fra Vicurko-databasen og dokumentimporten</small></span>';
    const lookup=document.querySelector(".lookup-status");
    if(lookup)lookup.innerHTML='<span class="status-dot"></span> Søker i den oppdaterte ordlisten';
  }catch(error){
    console.error(error);
    const status=document.querySelector(".sync-status");
    if(status)status.innerHTML='<span class="status-dot"></span><span><strong>Kunne ikke hente ordlisten</strong><small>Kontroller databaseinnstillingene</small></span>';
  }
}
renderWords();updateTranslation();loadDictionary();