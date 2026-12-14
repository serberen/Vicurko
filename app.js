const state={direction:"no-vc",words:[],favorites:new Set(JSON.parse(localStorage.getItem("vicurko-favorites")||"[]"))};
const pageNames={home:"Oversikt",dictionary:"Ordbok",translator:"Oversetter",learn:"Språklæring",favorites:"Favoritter"};
const $=id=>document.getElementById(id);
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));$("currentSection").textContent=pageNames[name]||"Oversikt";$("sidebar").classList.remove("open");if(name==="favorites")renderFavorites();window.scrollTo({top:0,behavior:"smooth"});}
document.addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(b){e.preventDefault();showPage(b.dataset.page);}});
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
function renderWords(){const q=$("dictionarySearch").value.trim().toLocaleLowerCase("no");const pos=$("partFilter").value;const words=state.words.filter(w=>(!pos||w.pos===pos)&&(!q||(w.no.toLocaleLowerCase("no").includes(q)||w.vc.toLocaleLowerCase("no").includes(q))));$("dictionaryRows").innerHTML=words.map(w=>'<div class="word-row"><strong>'+escapeHtml(w.no)+'</strong><span class="vicurko-word">'+escapeHtml(w.vc)+'</span><span><em class="pos-tag">'+escapeHtml(w.pos||"Ukjent")+'</em></span><button class="favorite-toggle '+(state.favorites.has(w.id)?"saved":"")+'" data-fav="'+w.id+'" aria-label="Lagre favoritt">'+(state.favorites.has(w.id)?"♥":"♡")+'</button></div>').join("");$("dictionaryEmpty").style.display=words.length?"none":"block";$("homeWordCount").textContent=state.words.length;$("quizProgress").textContent=state.words.length+" ord tilgjengelig";renderQuiz();}
function cleanWord(s){return String(s??"").replace(/\s*\|\s*\([^)]*\)\s*$/,"").trim();}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("dictionarySearch").addEventListener("input",renderWords);$("partFilter").addEventListener("change",renderWords);
document.addEventListener("click",e=>{const f=e.target.closest("[data-fav]");if(!f)return;const id=f.dataset.fav;if(state.favorites.has(id))state.favorites.delete(id);else state.favorites.add(id);localStorage.setItem("vicurko-favorites",JSON.stringify([...state.favorites]));renderWords();renderFavorites();});
function renderFavorites(){const words=state.words.filter(w=>state.favorites.has(w.id));$("favoriteRows").innerHTML=words.map(w=>'<div class="favorite-row"><div><strong>'+escapeHtml(w.no)+' / '+escapeHtml(w.vc)+'</strong><span>'+escapeHtml(w.pos||"Ord")+'</span></div><button class="favorite-toggle saved" data-fav="'+w.id+'">♥</button></div>').join("");$("favoritesEmpty").style.display=words.length?"none":"block";}
const specialVerbPairs=[
  ["å ha","att ha"],["har","ha"],["hadde","hant"],["har hatt","vaft ha"],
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
    if(partIs(w.pos,"substantiv")){
      const nounForms=[["in","in"],["ir","ir"],["ini","ini"]];
      for(const [suffix] of nounForms){
        if(value===from.toLocaleLowerCase("no")+suffix)return {value:to+suffix,kind:"Bøyd substantiv"};
      }
    }
    if(partIs(w.pos,"adjektiv")){
      if(value===from.toLocaleLowerCase("no")+"at")return {value:to+"at",kind:"Komparativ"};
      if(value===from.toLocaleLowerCase("no")+"ast")return {value:to+"ast",kind:"Superlativ"};
      if(from.toLocaleLowerCase("no")==="kul"&&value==="kulare")return {value:"kulare",kind:"Komparativ"};
      if(from.toLocaleLowerCase("no")==="kul"&&value==="kulast")return {value:"kulast",kind:"Superlativ"};
    }
  }
  return null;
}
function updateTranslation(){
  const text=$("sourceText").value.trim();$("sourceCount").textContent=$("sourceText").value.length+" / 500";
  const reverse=state.direction==="vc-no";$("sourceLabel").textContent=reverse?"Vicurko":"Norsk";$("targetLabel").textContent=reverse?"Norsk":"Vicurko";$("sourceText").placeholder=reverse?"Skriv et Vicurko-ord …":"Skriv et norsk ord …";
  if(!text){$("translationResult").textContent="Oversettelsen vises her";$("translationResult").classList.add("placeholder");$("matchStatus").textContent="Ingen tekst ennå";$("translationHint").textContent="Ordbokssøk";return;}
  const found=state.words.filter(w=>(reverse?w.vc:w.no).toLocaleLowerCase("no")===text.toLocaleLowerCase("no"));
  if(found.length){$("translationResult").textContent=found.map(w=>reverse?w.no:w.vc).join(", ");$("translationResult").classList.remove("placeholder");$("matchStatus").textContent=found.length+" treff";$("translationHint").textContent="Funnet i ordboken";return;}
  const inflected=inflectedLookup(text,reverse);
  if(inflected){$("translationResult").textContent=inflected.value;$("translationResult").classList.remove("placeholder");$("matchStatus").textContent="1 treff";$("translationHint").textContent=inflected.kind;return;}
  $("translationResult").textContent="Ingen godkjent oversettelse funnet ennå.";$("translationResult").classList.add("placeholder");$("matchStatus").textContent="Ingen treff";$("translationHint").textContent="Prøv et annet ord";
}
$("sourceText").addEventListener("input",updateTranslation);$("swapDirection").addEventListener("click",()=>{state.direction=state.direction==="no-vc"?"vc-no":"no-vc";updateTranslation();});$("clearText").addEventListener("click",()=>{$("sourceText").value="";updateTranslation();$("sourceText").focus();});$("speakResult").addEventListener("click",()=>{const t=$("translationResult").textContent;if(!("speechSynthesis"in window)||$("translationResult").classList.contains("placeholder"))return;const u=new SpeechSynthesisUtterance(t);u.lang=state.direction==="vc-no"?"nb-NO":"nb-NO";speechSynthesis.speak(u);});
let quizIndex=0;function renderQuiz(){if(!state.words.length){$("quizContent").innerHTML='<div class="quiz-icon">✳</div><h2>Bygg ordforrådet ditt</h2><p>Så snart ordboken inneholder godkjente ord, kan du starte en quiz her.</p><button class="button button-primary" data-page="dictionary">Se ordboken</button>';return;}const w=state.words[quizIndex%state.words.length];$("quizContent").innerHTML='<div class="quiz-icon">✳</div><h2>Hva betyr «'+escapeHtml(w.no)+'» på Vicurko?</h2><p>Dette er en enkel ordøvelse. Flere spill kommer senere.</p><div class="quiz-answer">'+escapeHtml(w.vc)+'</div><button class="button button-primary" id="nextQuestion">Neste ord →</button>';$("nextQuestion").addEventListener("click",()=>{quizIndex++;renderQuiz();});}
async function loadDictionary(){
  const config=window.VICURKO_CONFIG||{};
  if(!config.supabaseUrl||!config.supabaseAnonKey){
    console.info("Vicurko: Supabase er ikke konfigurert ennå.");
    return;
  }
  try{
    const url=config.supabaseUrl.replace(/\/$/,"")+"/rest/v1/words?select=id,norwegian,vicurko,part_of_speech&active=eq.true&order=norwegian.asc";
    const response=await fetch(url,{headers:{apikey:config.supabaseAnonKey}});
    if(!response.ok){const detail=await response.text();throw new Error("Databaseforespørsel feilet: "+response.status+" – "+detail);}
    const rows=await response.json();
    state.words=rows.map(row=>({id:String(row.id),no:cleanWord(row.norwegian),vc:cleanWord(row.vicurko),pos:row.part_of_speech||"Ukjent"}));
    renderWords();
    updateTranslation();
    const status=document.querySelector(".sync-status");
    if(status)status.innerHTML='<span class="status-dot"></span><span><strong>Synkronisert ordliste</strong><small>Henter godkjente ord fra Vicurko-databasen</small></span>';
    const lookup=document.querySelector(".lookup-status");
    if(lookup)lookup.innerHTML='<span class="status-dot"></span> Søker i den oppdaterte ordlisten';
  }catch(error){
    console.error(error);
    const status=document.querySelector(".sync-status");
    if(status)status.innerHTML='<span class="status-dot"></span><span><strong>Kunne ikke hente ordlisten</strong><small>Kontroller databaseinnstillingene</small></span>';
  }
}
renderWords();updateTranslation();loadDictionary();