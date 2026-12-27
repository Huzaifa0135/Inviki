// @ts-nocheck
/**
 * Inviki coding engine — faithful port of the locked MVP engine
 * (inviki-repo/index.html). Prompt analysis, spelling correction,
 * Roman Urdu vocabulary, relevance gate (relevance >= 3 + core hit,
 * unrelated categories hard-excluded), scene script and clip matching
 * are unchanged. Only clip paths changed: assets/clips -> /clips.
 * The 68-prompt regression set (INViki_TESTS / invikiSelfTest) is kept.
 * No AI video model: code generates the video.
 */
var CLIPS = [
  {id:"sneaker",    title:"Tying sneakers outdoors",      tags:["shoe","shoes","sneaker","sneakers","shop","store","sale","promo","fashion","sport"]},
  {id:"shoestore",  title:"Leaving a shoe store",         tags:["shoe","shoes","shop","store","sale","shopping","promo","fashion","customer","woman","person"]},
  {id:"shoeshop2",  title:"Inside a shoe store",          tags:["shoe","shoes","shop","store","sale","shopping","promo","sneakers"]},
  {id:"boots",      title:"Boots on display",             tags:["shoe","shoes","boots","shop","store","fashion","sale"]},
  {id:"storephone", title:"Customer in a store",          tags:["shop","store","shopping","customer","sale","business","promo"]},
  {id:"grocery",    title:"Shopping for fresh produce",   tags:["grocery","food","market","shopping","vegetables","fruit","cooking","kitchen"]},
  {id:"student",    title:"Student studying with laptop", tags:["lesson","science","school","student","study","studying","education","class","learn","teacher","person","thinking","reading","library","books"]},
  {id:"books",      title:"Turning book pages",           tags:["lesson","book","books","library","study","studying","education","school","learn","reading","science","history"]},
  {id:"laptop",     title:"Typing on a laptop",           tags:["technology","computer","coding","software","business","online","work","explainer","how"]},
  {id:"office",     title:"Colleagues discussing work",   tags:["business","office","team","teamwork","meeting","colleagues","company","work","working","explainer","man","woman","person","people","thinking","discussion"]},
  {id:"villa",      title:"Villas by the sea (aerial)",   tags:["house","home","villa","property","real estate","listing","sale","beach","luxury","makan","apartment"]},
  {id:"home",       title:"Inside a modern home",         tags:["house","home","property","real estate","listing","living","apartment","room","makan","interior"]},
  {id:"countryside",title:"Countryside landscape",        tags:["house","land","plot","nature","village","property","listing","travel","field","countryside","calm","outdoor"]},
  {id:"chef",       title:"Chef cooking in a restaurant", tags:["food","restaurant","cooking","cook","kitchen","chef","recipe","cafe","bakery","person","people"]},
  {id:"city",       title:"Busy city highway",            tags:["city","traffic","travel","business","facts","world","street","future","people","walking","car","road","journey","evening","office","night","shehar"]},
  {id:"skyline",    title:"City skyline",                 tags:["city","facts","world","travel","building","night","amazing","future","dream","hope","horizon"]},
  {id:"ocean",      title:"Ocean waves",                  tags:["ocean","sea","water","facts","nature","amazing","beach","science","calm","peaceful","thinking","horizon","sunset","evening","waves"]},
  {id:"mountain",   title:"Mountain tops",                tags:["mountain","nature","facts","travel","amazing","earth","science","calm","future","hope","horizon","outdoor"]},
  {id:"jogging",    title:"Woman jogging in the city",    tags:["fitness","health","running","walking","sport","sports","exercise","gym","morning","woman","girl","person","people","city","street","shoes","sneakers"]},
  /* everyday / story clips: people, walking, garden, thinking, future */
  {id:"manpark",    title:"Man walking in a green park",  tags:["man","person","people","walking","walk","garden","park","nature","trees","green","calm","alone","outdoor","story"]},
  {id:"manparkback",title:"Man walking away through a park",tags:["man","person","people","walking","walk","garden","park","nature","trees","green","alone","outdoor","story"]},
  {id:"gardenpath", title:"Garden path under the trees",  tags:["garden","park","path","nature","trees","green","walking","calm","peaceful","outdoor","story"]},
  {id:"floweralley",title:"Flower alley in a garden",     tags:["garden","park","flowers","nature","green","path","walking","calm","peaceful","beautiful","outdoor","story"]},
  {id:"beautifulpark",title:"Beautiful green park and pond",tags:["garden","park","nature","trees","green","flowers","water","pond","calm","peaceful","people","outdoor","story"]},
  {id:"gardenfountain",title:"Fountain in a green park",  tags:["garden","park","fountain","nature","trees","green","leaves","water","calm","peaceful","outdoor","story"]},
  {id:"manlake",    title:"Man thinking by the water",    tags:["man","person","people","thinking","thought","future","hope","calm","alone","nature","trees","lake","water","sunset","evening","beach","sea","story"]},
  {id:"thinkingmountain",title:"Man thinking on a mountain top",tags:["man","person","people","thinking","thought","future","hope","dream","calm","alone","nature","mountain","sunrise","horizon","story"]},
  {id:"womanpark",  title:"Woman walking in a garden",    tags:["woman","girl","person","people","walking","walk","garden","park","nature","trees","green","calm","alone","outdoor","story"]},
  {id:"womanbench", title:"Woman thinking on a park bench",tags:["woman","girl","person","people","sitting","thinking","thought","future","dream","garden","park","nature","calm","alone","story"]},
  {id:"manrunning", title:"Man running on a country path",tags:["man","person","people","running","fitness","sport","morning","nature","field","path","future","hope","outdoor","story"]},
  /* everyday categories: animals, rain, family, cooking, travel, beach, sport, kids */
  {id:"catplay",    title:"Kitten playing indoors",       tags:["cat","kitten","animal","pet","playing","play","home","indoor","happy","cute","story"]},
  {id:"dogplay",    title:"Dog playing in a park",        tags:["dog","animal","pet","playing","play","park","garden","grass","green","happy","outdoor","story"]},
  {id:"raincity",   title:"Rain on a city street at night",tags:["rain","raining","rainy","wet","city","street","night","road","traffic","lights","calm","story"]},
  {id:"rainstreet", title:"Heavy rain in the city",       tags:["rain","raining","rainy","wet","city","street","night","road","car","umbrella","storm","story"]},
  {id:"familykitchen",title:"Family cooking together at home",tags:["family","cooking","cook","kitchen","food","home","house","man","woman","child","children","people","person","happy","together","story"]},
  {id:"trainwindow",title:"Man travelling by train",      tags:["train","travel","travelling","journey","window","man","person","people","thinking","sitting","countryside","alone","calm","story"]},
  {id:"beachwalk",  title:"Man walking on the beach",     tags:["beach","sea","ocean","water","sand","sunset","evening","man","person","people","walking","walk","calm","peaceful","summer","outdoor","story"]},
  {id:"football",   title:"People playing football",      tags:["football","soccer","sport","sports","playing","play","field","stadium","match","goal","people","person","team","game","cricket","outdoor","story"]},
  {id:"catplay2",   title:"Cat playing with a toy at home",tags:["cat","kitten","animal","pet","playing","play","home","indoor","happy","cute","story"]},
  {id:"dogplay2",   title:"Dog playing fetch in a park",  tags:["dog","animal","pet","playing","play","park","garden","grass","running","happy","outdoor","story"]},
  {id:"kidspark",   title:"Children playing in a park",   tags:["children","child","kids","family","playing","play","park","garden","grass","green","happy","people","person","friends","outdoor","story"]},
  {id:"weddingcouple", title:"Happy newlyweds in a garden", tags:["wedding","bride","groom","couple","marriage","shadi","people","person","man","woman","happy","together","garden","celebration","romantic","story"]},
  {id:"bridegroom", title:"Bride and groom holding hands", tags:["wedding","bride","groom","couple","marriage","shadi","people","person","man","woman","happy","garden","celebration","romantic","story"]},
  {id:"bridering", title:"Bride with ring and bouquet", tags:["wedding","bride","groom","ring","bouquet","marriage","shadi","woman","person","flowers","celebration","romantic","story"]},
  {id:"couplesunset", title:"Couple at sunset", tags:["couple","sunset","evening","romantic","love","together","people","person","man","woman","beach","calm","happy","story"]},
  {id:"familysunset", title:"Family walking at sunset", tags:["family","walking","walk","sunset","evening","people","person","children","kids","together","happy","outdoor","story"]},
  {id:"familypark", title:"Family walking in a park", tags:["family","walking","walk","park","garden","people","person","children","kids","together","happy","green","outdoor","story"]},
  {id:"babyplay", title:"Mother playing with her baby", tags:["baby","mother","family","child","playing","play","home","indoor","people","person","woman","happy","together","story"]},
  {id:"motherdaughter", title:"Mother and daughter walking", tags:["mother","daughter","family","child","girl","walking","walk","street","people","person","woman","happy","together","story"]},
  {id:"birthdayfriends", title:"Friends celebrating a birthday", tags:["birthday","party","friends","celebrating","celebration","cake","happy","people","person","together","salgirah","story"]},
  {id:"oldmanbench", title:"Old man sitting on a park bench", tags:["old","man","elderly","grandfather","sitting","bench","park","garden","person","people","thinking","calm","alone","buzurg","story"]},
  {id:"oldmanfield", title:"Old man walking through green fields", tags:["old","man","elderly","grandfather","walking","walk","field","village","farm","nature","green","person","people","calm","buzurg","story"]},
  {id:"oldwomanpark", title:"Elderly woman in a park", tags:["old","woman","elderly","grandmother","park","garden","sitting","person","people","calm","nature","buzurg","story"]},
  {id:"kidsrunning", title:"Boy and girl running through grass", tags:["children","kids","child","boy","girl","running","playing","play","grass","park","garden","people","person","happy","outdoor","story"]},
  {id:"littlegirl", title:"Little girl playing at home", tags:["girl","child","children","kids","playing","play","home","indoor","person","people","happy","story"]},
  {id:"girlfield", title:"Girl walking in a field at dusk", tags:["girl","woman","walking","walk","field","village","nature","sunset","evening","person","people","calm","alone","story"]},
  {id:"friendssunset", title:"Friends enjoying sunset by the sea", tags:["friends","people","person","sunset","evening","beach","sea","ocean","happy","together","calm","story"]},
  {id:"flowergarden", title:"Exploring flowery gardens", tags:["garden","park","flowers","nature","green","walking","walk","calm","peaceful","beautiful","outdoor","story"]},
  {id:"forest", title:"Sunny tranquil forest", tags:["forest","nature","trees","green","jungle","calm","peaceful","walking","outdoor","story"]},
  {id:"riverrocks", title:"River flowing over rocks", tags:["river","water","nature","rocks","forest","calm","peaceful","outdoor","nadi","story"]},
  {id:"beachaerial", title:"Turquoise waves on a sandy beach", tags:["beach","sea","ocean","water","sand","waves","summer","aerial","beautiful","outdoor","sahil","story"]},
  {id:"rainforest", title:"Forest under tropical rain", tags:["rain","raining","rainy","forest","nature","trees","green","wet","barish","story"]},
  {id:"snowforest", title:"Snow falling in a pine forest", tags:["snow","snowing","winter","forest","trees","nature","cold","calm","story"]},
  {id:"villagetown", title:"Small farmer town in the countryside", tags:["village","town","countryside","farmer","farm","field","houses","gaon","outdoor","story"]},
  {id:"villagehills", title:"Village in green hills", tags:["village","countryside","hills","nature","green","houses","gaon","outdoor","story"]},
  {id:"tractor", title:"Tractor passing over a field", tags:["farm","farmer","tractor","field","village","agriculture","khet","outdoor","story"]},
  {id:"cows", title:"Cows grazing on a farm", tags:["cow","cows","animal","animals","farm","field","village","grass","nature","khet","story"]},
  {id:"wheatharvest", title:"Harvesting a wheat crop", tags:["farm","farmer","wheat","harvest","field","village","agriculture","khet","outdoor","story"]},
  {id:"catowner", title:"Person playing with a cute cat", tags:["cat","kitten","animal","pet","playing","play","person","people","home","happy","cute","billi","story"]},
  {id:"corgi", title:"Dog chasing a ball in a park", tags:["dog","puppy","animal","pet","playing","play","running","park","garden","grass","happy","kutta","story"]},
  {id:"womandog", title:"Woman petting her dog", tags:["dog","animal","pet","woman","girl","person","people","park","garden","grass","happy","kutta","story"]},
  {id:"seagulls", title:"Seagulls flying in the sky", tags:["bird","birds","seagull","flying","sky","sea","ocean","animal","nature","parinda","story"]},
  {id:"hummingbirds", title:"Hummingbirds by a railing", tags:["bird","birds","hummingbird","flying","nature","animal","garden","parinda","story"]},
  {id:"horsesrunning", title:"Horses running across a landscape", tags:["horse","horses","animal","animals","running","field","mountain","nature","ghora","story"]},
  {id:"vegpan", title:"Vegetables cooking in a pan", tags:["cooking","cook","kitchen","food","vegetables","pan","chef","restaurant","khana","story"]},
  {id:"womanslicing", title:"Woman slicing vegetables", tags:["woman","girl","cooking","cook","kitchen","food","vegetables","person","people","home","khana","story"]},
  {id:"bakerydisplay", title:"Baked goods in a bakery display", tags:["bakery","baker","food","cake","bread","pastry","shop","store","cafe","sweet","story"]},
  {id:"restaurantempty", title:"Restaurant interior with warm light", tags:["restaurant","cafe","food","interior","table","business","shop","story"]},
  {id:"supermarketwoman", title:"Woman shopping at a supermarket", tags:["woman","girl","shopping","shop","store","supermarket","market","grocery","customer","person","people","bazaar","story"]},
  {id:"shoppingbags", title:"Women walking with shopping bags", tags:["woman","women","shopping","shop","store","bags","clothes","fashion","walking","street","people","person","customer","bazaar","story"]},
  {id:"modernhouses", title:"Modern houses at the edge of town", tags:["house","home","houses","property","real","estate","listing","town","street","makan","story"]},
  {id:"livingroom", title:"Modern living room", tags:["house","home","living","room","interior","property","listing","apartment","makan","story"]},
  {id:"kitcheninterior", title:"Spacious modern kitchen", tags:["house","home","kitchen","interior","property","listing","apartment","makan","story"]},
  {id:"classroomhands", title:"Children raising hands in a classroom", tags:["classroom","school","children","kids","students","teacher","education","lesson","class","learning","story"]},
  {id:"teacherboard", title:"Teacher teaching at a board", tags:["teacher","teaching","classroom","school","education","lesson","class","students","ustad","story"]},
  {id:"studentreading", title:"Student reading a book carefully", tags:["student","studying","study","reading","book","books","education","school","library","person","people","parhai","story"]},
  {id:"librarycorridor", title:"Walking down a library corridor", tags:["library","books","study","studying","reading","education","school","walking","indoor","story"]},
  {id:"presentation", title:"Man presenting a business report", tags:["man","person","people","office","business","presentation","meeting","work","working","company","daftar","story"]},
  {id:"brainstorm", title:"Team brainstorming around a table", tags:["office","business","team","meeting","colleagues","work","working","people","person","discussion","daftar","story"]},
  {id:"coding", title:"Programming and coding on screens", tags:["coding","programming","technology","computer","software","developer","screen","work","office","story"]},
  {id:"phonehands", title:"Hands typing on a phone", tags:["phone","smartphone","mobile","hands","typing","technology","person","people","story"]},
  {id:"scientists", title:"Scientists analysing samples", tags:["science","scientists","laboratory","research","technology","people","person","education","story"]},
  {id:"microscope", title:"Scientist looking through a microscope", tags:["science","scientist","microscope","laboratory","research","woman","person","education","story"]},
  {id:"footballdribble", title:"Football player dribbling in a match", tags:["football","soccer","sport","sports","player","playing","play","match","field","stadium","game","story"]},
  {id:"cricketstadium", title:"Cricket stadium", tags:["cricket","sport","sports","stadium","field","match","game","story"]},
  {id:"gymwoman", title:"Woman exercising at the gym", tags:["gym","fitness","exercise","woman","girl","sport","sports","health","workout","person","people","story"]},
  {id:"yogasunset", title:"Woman doing yoga at sunset", tags:["yoga","woman","girl","sunset","evening","exercise","fitness","health","calm","meditation","person","people","story"]},
  {id:"runnerpark", title:"Runner training in a park", tags:["running","runner","fitness","sport","sports","park","garden","man","person","people","morning","exercise","story"]},
  {id:"tennis", title:"Tennis players on an outdoor court", tags:["tennis","sport","sports","playing","play","court","people","person","game","outdoor","story"]},
  {id:"swimmer", title:"Swimmer practicing in a pool", tags:["swimming","swimmer","pool","water","sport","sports","person","people","exercise","story"]},
  {id:"trainmoving", title:"Train moving through the tracks", tags:["train","travel","journey","tracks","railway","transport","safar","story"]},
  {id:"carroad", title:"Car travelling on a curvy road at dawn", tags:["car","driving","road","travel","journey","morning","sunrise","vehicle","safar","story"]},
  {id:"planetakeoff", title:"Plane taking off at dusk", tags:["plane","airplane","airport","flying","travel","journey","sunset","evening","sky","safar","story"]},
  {id:"buswindowgirl", title:"Girl watching through a bus window", tags:["girl","woman","bus","travel","journey","window","thinking","person","people","safar","story"]},
  {id:"fishingman", title:"Man catching a fish in the evening", tags:["fishing","fisherman","man","person","people","fish","river","lake","evening","water","story"]},
  {id:"citynight", title:"Big city buildings at night", tags:["city","night","buildings","lights","street","urban","shehar","story"]},
  {id:"moon", title:"Full moon in a hazy sky", tags:["moon","night","sky","stars","space","calm","nature","chand","story"]},
  {id:"streetdance", title:"Young people dancing in the street", tags:["dancing","dance","music","people","person","friends","happy","street","celebration","story"]},
  {id:"guitarist", title:"Guitarist playing a guitar", tags:["music","guitar","guitarist","playing","man","person","people","song","story"]},
  {id:"birthdaycake", title:"Birthday cake with candles", tags:["birthday","cake","party","celebration","candles","friends","happy","salgirah","story"]},
  {id:"horsesmeadow", title:"Horses grazing in a meadow", tags:["horse","horses","animal","animals","grazing","meadow","field","grass","nature","ghora","story"]},
  {id:"couplewalk", title:"Couple walking together", tags:["couple","walking","walk","people","person","man","woman","together","romantic","love","street","story"]},
  {id:"yogadeck", title:"Woman doing yoga on a deck", tags:["yoga","woman","girl","exercise","fitness","health","calm","meditation","deck","morning","person","people","story"]},
  {id:"footballstadium", title:"Football stadium aerial view", tags:["football","soccer","sport","sports","stadium","field","match","game","aerial","story"]},
  {id:"drivingforest", title:"Driving through a forest road", tags:["car","driving","road","forest","trees","travel","journey","vehicle","safar","story"]}
];
function clipById(id){ for(var i=0;i<CLIPS.length;i++) if(CLIPS[i].id===id) return CLIPS[i]; return CLIPS[0]; }
function clipSrc(id){ return "/clips/"+id+".mp4"; }
function clipPoster(id){ return "/clips/"+id+".jpg"; }

/* ================= Helpers ================= */
function cap(s){ s=(s||"").trim(); return s ? s.charAt(0).toUpperCase()+s.slice(1) : s; }
function hashCode(str){ var h=0; for(var i=0;i<str.length;i++){ h=((h<<5)-h+str.charCodeAt(i))|0; } return Math.abs(h); }
function fmtTime(sec){ sec=Math.max(0,Math.round(sec)); return Math.floor(sec/60)+":"+(sec%60<10?"0":"")+(sec%60); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }

/* ================= Prompt processing (code, no AI model) ================= */
function parsePrompt(raw){
  raw = correctSpelling(raw);
  var p = " "+raw.toLowerCase()+" ";
  var discount = (raw.match(/(\d{1,3})\s*%/)||[])[1] || null;
  var bedrooms = (raw.match(/(\d+)\s*(bed|bedroom)/i)||[])[1] || null;
  var subject = raw
    .replace(/^\s*(please\s+)?(make|create|generate|produce|build|promote|advertise)\s+(me\s+)?(a|an|the)?\s*/i,"")
    .replace(/\b\d+\s*[- ]?(second|sec|minute|min)s?\b/gi,"")
    .replace(/\b(vertical|horizontal|shorts?|reels?|video|promo|advertisement|ad)\b/gi," ")
    .replace(/\s+/g," ").replace(/^[\s,.\-—:;]+|[\s,.\-—:;]+$/g,"").trim();
  subject = subject.replace(/\d{1,3}\s*%\s*(sale|off|discount)?/gi," ").replace(/\s+/g," ").trim();
  var forBiz = subject.match(/\bfor\s+(my|our|a|an|the)\s+([^,.\-—:;]+)/i);
  var about = subject.match(/\babout\s+(.+)$/i);
  var topic;
  if(forBiz && !/class|grade|student|beginner|kid/i.test(forBiz[2]))
    topic = (forBiz[1].toLowerCase()==="my"||forBiz[1].toLowerCase()==="our" ? forBiz[1].toLowerCase()+" " : "") + forBiz[2].trim();
  else topic = about ? about[1].trim() : subject.replace(/^for\s+/i,"");
  topic = topic.replace(/\s+for\s+(class|grade)\s*\d+.*$/i,"").replace(/\s+for\s+(students?|beginners?|kids?|children).*$/i,"")
               .replace(/\s+that\s+(will|would|can|could)\b.*$/i,"").trim();
  topic = topic.replace(/^(science\s+)?(lesson|explainer|facts?|promo|listing)\s*:\s*/i,"")
               .replace(/\s*[,;]\s*(book|visit|call|contact|order)\b.*$/i,"").trim();
  /* "House for sale — 4 bedroom family home…" → topic is the part before the dash */
  var dashParts = topic.split(/\s+[—–-]\s+/);
  if(dashParts.length>1 && dashParts[0].trim().length>=8) topic = dashParts[0].trim();
  topic = topic.replace(/,?\s*reserve a visit/gi,"").replace(/[\s,;:]+$/,"").trim();
  if(topic.length>64) topic = topic.slice(0,64).trim();
  if(!topic) topic = "your idea";
  var info = { raw:raw, lower:p, discount:discount, bedrooms:bedrooms, subject:subject||topic, topic:topic };
  info.intent = extractIntent(info);
  return info;
}

/* ================= Prompt intent: who / doing what / where / feeling =================
   Everyday prompts ("a man is walking in the garden and think about his
   future") are understood from their own words — man, walking, garden,
   thinking, future — not forced into a promo/lesson template. */
var INTENT_GROUPS = [
  {name:"man",      keys:["man","guy","boy","father","grandfather","aadmi","admi","ladka","bhai"], tags:["man","person"]},
  {name:"woman",    keys:["woman","lady","girl","mother","grandmother","aurat","ladki","behen"], tags:["woman","person"]},
  {name:"person",   keys:["person","people","someone","student","teacher","farmer","child","children","friend","family"], tags:["person","people"]},
  {name:"walking",  keys:["walk","walking","walks","stroll","strolling","wander","wandering","chal","chalta","chalna","chal raha","chal rahi"], tags:["walking","walk","path"]},
  {name:"running",  keys:["run","running","jogging","jog"], tags:["running","fitness","sport"]},
  {name:"sitting",  keys:["sit","sitting","seated","bench"], tags:["sitting","calm","thinking"]},
  {name:"garden",   keys:["garden","park","bagh","bagicha"], tags:["garden","park","nature","green"]},
  {name:"nature",   keys:["nature","tree","trees","forest","flower","flowers","green","grass","leaf","leaves","jungle"], tags:["nature","trees","green","flowers","forest","garden"]},
  {name:"thinking", keys:["think","thinking","thought","thoughts","wonder","wondering","remember","remembering","memory","memories","soch","sochta","soch raha","soch rahi","sochna"], tags:["thinking","thought","calm","alone"]},
  {name:"future",   keys:["future","tomorrow","ahead","mustaqbil","kal"], tags:["future","hope","horizon"]},
  {name:"dream",    keys:["dream","dreaming","hope","hoping","goal","wish","success","khwab"], tags:["dream","hope","future"]},
  {name:"calm",     keys:["calm","peaceful","peace","quiet","alone","lonely","relax","relaxing","sukoon"], tags:["calm","peaceful","alone"]},
  {name:"city",     keys:["city","street","traffic","town","shehar"], tags:["city","street","future"]},
  {name:"beach",    keys:["beach","sea","ocean","samandar","samandar kinara","sahil"], tags:["beach","ocean","sea","water","calm"]},
  {name:"mountain", keys:["mountain","mountains","hill","hills","peak","pahar","pahad"], tags:["mountain","nature","horizon"]},
  {name:"village",  keys:["village","countryside","field","fields","farm","gaon","dehat"], tags:["village","countryside","field","farm","farmer","nature","houses"]},
  {name:"morning",  keys:["morning","sunrise","dawn","subah"], tags:["morning","sunrise","hope"]},
  {name:"evening",  keys:["evening","sunset","dusk","night","shaam","sham","ghuroob"], tags:["sunset","evening","night","calm"]},
  {name:"home",     keys:["home","house","room","apartment","flat","bungalow","ghar","makan"], tags:["home","house","apartment","living","property","makan"]},
  {name:"school",   keys:["school","college","university","classroom","teacher","ustad"], tags:["school","student","students","classroom","teacher","university","education"]},
  {name:"work",     keys:["work","working","office","job","desk","meeting","team","colleagues","daftar","kaam","mulazmat"], tags:["work","working","office","business","meeting","team"]},
  {name:"studying", keys:["study","studying","reading","books","book","learn","learning","library","parhai","parh","parhna","parh raha","parh rahi","kitab"], tags:["studying","study","books","student","library","reading"]},
  {name:"cat",      keys:["cat","kitten","billi"], tags:["cat","kitten","animal","pet","playing"]},
  {name:"dog",      keys:["dog","puppy","kutta"], tags:["dog","animal","pet","playing"]},
  {name:"animal",   keys:["animal","animals","bird","birds","horse","horses","fish","rabbit","duck","cow","cows","goat","lion","tiger","elephant","penguin","dolphin","monkey","deer","bear","parinda","ghora"], tags:["animal","animals","bird","horse","cow","nature"]},
  {name:"rain",     keys:["rain","raining","rainy","barish","monsoon","storm","umbrella"], tags:["rain","raining","rainy","wet","street","city","night"]},
  {name:"cooking",  keys:["cook","cooking","kitchen","recipe","baking","bake","restaurant","cafe","bakery","food","biryani","omelet","vegetables","khana","pakana","paka","paka raha","paka rahi","bawarchi"], tags:["cooking","cook","kitchen","food","chef","restaurant","cafe","bakery","vegetables","family"]},
  {name:"playing",  keys:["play","playing","game","games","khel","khelna","khel raha","khel rahi"], tags:["playing","play","happy","park"]},
  {name:"family",   keys:["family","kids","children","child","baby","parents","mother","father","khandan","ghar wale","bachay","bache","bachon","picnic"], tags:["family","children","kids","baby","mother","father","parents","people","happy","together"]},
  {name:"sport",    keys:["cricket","football","soccer","tennis","basketball","sport","sports","gym","exercise","fitness","match","yoga","swimming","race"], tags:["sport","sports","football","cricket","playing","field","stadium","fitness","running","gym","yoga","swimming"]},
  {name:"travel",   keys:["travel","travelling","traveling","journey","trip","car","driving","train","bus","plane","airport","safar"], tags:["travel","train","car","bus","plane","journey","window","countryside","city","road","driving"]},
  {name:"music",    keys:["music","song","singing","sing","guitar","guitarist","piano","dance","dancing","gana"], tags:["music","guitar","guitarist","piano","singing","dancing","happy","people"]},
  {name:"wedding",  keys:["wedding","marriage","shadi","shaadi","bride","groom","dulhan","dulha","nikah","baraat","walima"], tags:["wedding","bride","groom","couple","celebration","romantic","family","people","happy","dancing"]},
  {name:"space",    keys:["astronaut","moon","planet","rocket","space","stars","spaceship"], tags:["space","sky","night","stars","moon"]},
  {name:"happy",    keys:["happy","happiness","joy","joyful","fun","smile","smiling","khushi","khush"], tags:["happy","playing","people"]},
  {name:"sad",      keys:["sad","sadness","cry","crying","tears","udasi","udaas","gham"], tags:["calm","alone","thinking","rain"]},
  {name:"romantic", keys:["romantic","romance","love","couple","mohabbat","pyar"], tags:["sunset","calm","beach","together","happy"]},
  {name:"motivational",keys:["motivation","motivational","inspiring","inspiration","never give up","mehnat","kamiyabi","kamyabi"], tags:["future","hope","running","morning","horizon"]},
  {name:"shopping", keys:["shopping","shop","store","market","bazaar","dukaan","dukan","kharidari"], tags:["shop","store","shopping","market"]},
  {name:"shoes",    keys:["shoe","shoes","sneaker","sneakers","boots","footwear","joota","jootay","joote"], tags:["shoe","shoes","sneakers","shop","store"]},
  {name:"elderly",  keys:["old man","old woman","elderly","grandfather","grandmother","grandpa","grandma","buzurg","dada","dadi","nana","nani"], tags:["old","elderly","grandfather","grandmother","calm","thinking"]},
  {name:"baby",     keys:["baby","infant","newborn","bacha","bachi"], tags:["baby","mother","family","child","happy"]},
  {name:"couple",   keys:["couple","husband and wife","lovers","dulha dulhan"], tags:["couple","romantic","together","wedding","happy"]},
  {name:"birthday", keys:["birthday","salgirah","cake"], tags:["birthday","party","celebration","cake","friends","happy"]},
  {name:"party",    keys:["party","celebration","celebrating","celebrate"], tags:["party","celebration","friends","happy","dancing"]},
  {name:"bird",     keys:["bird","birds","seagull","parrot","parinda","chirya"], tags:["bird","birds","flying","sky","animal"]},
  {name:"horse",    keys:["horse","horses","ghora","ghoray"], tags:["horse","horses","animal","field","running"]},
  {name:"river",    keys:["river","waterfall","stream","nadi","darya"], tags:["river","water","nature","waterfall","calm"]},
  {name:"snow",     keys:["snow","snowing","winter","barf"], tags:["snow","snowing","winter","forest","cold"]},
  {name:"night",    keys:["night","moon","stars","midnight","raat","chand"], tags:["night","moon","stars","city","lights","calm"]},
  {name:"technology",keys:["technology","computer","coding","programming","software","developer","laptop","internet","website","app"], tags:["technology","computer","coding","software","laptop","phone"]},
  {name:"phone",    keys:["phone","smartphone","mobile","whatsapp"], tags:["phone","smartphone","mobile","technology"]},
  {name:"car",      keys:["car","driving","drive","gaari","gari"], tags:["car","driving","road","travel","journey"]},
  {name:"train",    keys:["train","railway","rail"], tags:["train","travel","journey","railway"]},
  {name:"plane",    keys:["plane","airplane","flight","airport"], tags:["plane","airplane","airport","flying","travel"]},
  {name:"bus",      keys:["bus"], tags:["bus","travel","journey","window"]},
  {name:"cricket",  keys:["cricket"], tags:["cricket","stadium","sport","field","match"]},
  {name:"yoga",     keys:["yoga","meditation","meditating"], tags:["yoga","exercise","fitness","calm","morning","sunset"]},
  {name:"dance",    keys:["dance","dancing","nach","nachna"], tags:["dancing","dance","music","happy","celebration"]},
  {name:"swimming", keys:["swim","swimming","pool","tairna"], tags:["swimming","swimmer","pool","water","sport"]},
  {name:"farmer",   keys:["farmer","farm","farming","tractor","wheat","kisan","khet"], tags:["farmer","farm","field","village","agriculture","tractor","wheat"]},
  {name:"fishing",  keys:["fishing","fisherman","fish"], tags:["fishing","fisherman","fish","river","lake","water"]},
  {name:"teacher",  keys:["teacher","teaching","professor","ustad"], tags:["teacher","teaching","classroom","school","education"]},
  {name:"classroom",keys:["classroom","university","college","students","class"], tags:["classroom","university","college","students","student","education","school"]},
  {name:"art",      keys:["painting","paint","artist","drawing","art"], tags:["painting","art","artist","creative"]},
  {name:"clothes",  keys:["clothes","clothing","fashion","dress","dresses","shirt","suit","kapray","kapre","kapra","kapron","kapro"], tags:["clothes","fashion","shopping","shop","store","bags"]},
  {name:"coffee",   keys:["coffee","chai","tea"], tags:["coffee","cafe","restaurant","drink"]},
  {name:"bakery",   keys:["bakery","baker","cake","bread","pastry","sweets"], tags:["bakery","baker","food","cake","bread","shop","cafe"]},
  {name:"scientist",keys:["scientist","scientists","laboratory","lab","microscope","research"], tags:["scientist","scientists","microscope","laboratory","science","research"]},
  {name:"doctor",   keys:["doctor","hospital","patient","nurse","clinic"], tags:["doctor","hospital","patient","health"]},
  {name:"bicycle",  keys:["bicycle","bike","cycling","cyclist"], tags:["bicycle","bike","cycling"]},
  {name:"astronaut",keys:["astronaut","rocket","spaceship"], tags:["astronaut","space","moon","sky","stars"]},
  {name:"wildlife", keys:["lion","tiger","elephant","penguin","dolphin","monkey","deer","bear","wolf","snake","giraffe","zebra","kangaroo","panda","whale","shark","butterfly"], tags:["animal","animals","nature","forest"]}
];
var ACTION_FORMS = {
  walking:{base:"walk",ing:"walking",s:"walks"}, running:{base:"run",ing:"running",s:"runs"},
  sitting:{base:"sit",ing:"sitting",s:"sits"}, standing:{base:"stand",ing:"standing",s:"stands"},
  looking:{base:"look",ing:"looking",s:"looks"}, working:{base:"work",ing:"working",s:"works"},
  studying:{base:"study",ing:"studying",s:"studies"}, reading:{base:"read",ing:"reading",s:"reads"},
  playing:{base:"play",ing:"playing",s:"plays"}, cooking:{base:"cook",ing:"cooking",s:"cooks"},
  travelling:{base:"travel",ing:"travelling",s:"travels"}, driving:{base:"drive",ing:"driving",s:"drives"},
  writing:{base:"write",ing:"writing",s:"writes"}, singing:{base:"sing",ing:"singing",s:"sings"},
  dancing:{base:"dance",ing:"dancing",s:"dances"}, thinking:{base:"think",ing:"thinking",s:"thinks"},
  eating:{base:"eat",ing:"eating",s:"eats"}, sleeping:{base:"sleep",ing:"sleeping",s:"sleeps"},
  swimming:{base:"swim",ing:"swimming",s:"swims"}, shopping:{base:"shop",ing:"shopping",s:"shops"},
  teaching:{base:"teach",ing:"teaching",s:"teaches"}, farming:{base:"farm",ing:"farming",s:"farms"},
  fishing:{base:"fish",ing:"fishing",s:"fishes"}, celebrating:{base:"celebrate",ing:"celebrating",s:"celebrates"},
  laughing:{base:"laugh",ing:"laughing",s:"laughs"}, smiling:{base:"smile",ing:"smiling",s:"smiles"},
  flying:{base:"fly",ing:"flying",s:"flies"}, riding:{base:"ride",ing:"riding",s:"rides"},
  painting:{base:"paint",ing:"painting",s:"paints"}, exercising:{base:"exercise",ing:"exercising",s:"exercises"},
  yoga:{base:"do yoga",ing:"doing yoga",s:"does yoga"},
  proposing:{base:"propose",ing:"proposing",s:"proposes"}, harvesting:{base:"harvest",ing:"harvesting",s:"harvests"},
  graduating:{base:"graduate",ing:"graduating",s:"graduates"}, building:{base:"build",ing:"building",s:"builds"},
  catching:{base:"catch",ing:"catching",s:"catches"}, jumping:{base:"jump",ing:"jumping",s:"jumps"},
  hunting:{base:"hunt",ing:"hunting",s:"hunts"}, falling:{base:"fall",ing:"falling",s:"falls"},
  treating:{base:"treat",ing:"treating",s:"treats"}, helping:{base:"help",ing:"helping",s:"helps"},
  cycling:{base:"cycle",ing:"cycling",s:"cycles"}, takingoff:{base:"take off",ing:"taking off",s:"takes off"}
};
var SUBJECT_WORDS=[
  ["baby elephant","elephant"],["police officer","police officer"],["firefighter","firefighter"],
  ["astronaut","astronaut"],["lion","lion"],["tiger","tiger"],["elephant","elephant"],["penguin","penguin"],
  ["dolphin","dolphin"],["robot","robot"],["doctor","doctor"],["nurse","nurse"],["officer","police officer"],
  ["guitarist","guitarist"],["baker","baker"],["workers","workers"],["worker","worker"],["cyclist","cyclist"],
  ["horses","horses"],["birds","birds"],["old lady","old woman"],
  ["elderly man","old man"],["elderly woman","old woman"],["old man","old man"],["young man","young man"],["old woman","old woman"],["young woman","young woman"],
  ["little girl","girl"],["little boy","boy"],["bride","bride"],["groom","groom"],["dulhan","bride"],["dulha","groom"],
  ["couple","couple"],["baby","baby"],["bacha","baby"],["bachi","baby"],["farmer","farmer"],["kisan","farmer"],
  ["fisherman","fisherman"],["scientist","scientist"],["player","player"],["artist","artist"],["singer","singer"],
  ["dancer","dancer"],["swimmer","swimmer"],["runner","runner"],["athlete","athlete"],["students","students"],
  ["dada","grandfather"],["dadi","grandmother"],["buzurg","old man"],
  ["aadmi","man"],["admi","man"],["ladka","boy"],["ladki","girl"],["aurat","woman"],
  ["man","man"],["woman","woman"],["lady","woman"],["boy","boy"],["girl","girl"],["boys","boys"],["girls","girls"],
  ["men","men"],["women","women"],["person","person"],["people","people"],["student","student"],["teacher","teacher"],
  ["farmer","farmer"],["chef","chef"],["child","child"],["children","children"],["kids","kids"],["bachay","children"],
  ["bache","children"],["family","family"],["khandan","family"],["friends","friends"],["dost","friends"],
  ["mother","mother"],["father","father"],["grandfather","grandfather"],["grandmother","grandmother"],
  ["cat","cat"],["kitten","kitten"],["billi","cat"],["dog","dog"],["puppy","puppy"],["kutta","dog"],
  ["bird","bird"],["parinda","bird"],["horse","horse"],["ghora","horse"],["fish","fish"],["rabbit","rabbit"],["cow","cow"],["team","team"],["friends","friends"]
];
var PLACE_WORDS=[
  ["traffic","street"],["hospital","hospital"],["laboratory","laboratory"],["jungle","jungle"],["meadow","meadow"],
  ["mall","mall"],["moon","moon"],["sea","sea"],["ocean","ocean"],["ice","ice"],
  ["stadium","stadium"],["classroom","classroom"],["university","university"],["college","college"],
  ["gym","gym"],["pool","pool"],["river","river"],["nadi","river"],["waterfall","waterfall"],["forest","forest"],
  ["farm","farm"],["khet","farm"],["market","market"],["bazaar","market"],["supermarket","supermarket"],
  ["bakery","bakery"],["cafe","cafe"],["restaurant","restaurant"],["airport","airport"],["station","station"],
  ["kitchen","kitchen"],["library","library"],["playground","playground"],
  ["garden","garden"],["bagh","garden"],["bagicha","garden"],["park","park"],["beach","beach"],["sahil","beach"],
  ["forest","forest"],["mountain","mountain"],["pahar","mountain"],["village","village"],["gaon","village"],
  ["city","city"],["shehar","city"],["street","street"],["road","road"],["home","home"],["ghar","home"],
  ["house","house"],["school","school"],["college","college"],["office","office"],["daftar","office"],
  ["market","market"],["bazaar","market"],["restaurant","restaurant"],["cafe","cafe"],["shop","shop"],
  ["dukaan","shop"],["dukan","shop"],["store","store"],["gym","gym"],["station","station"],["airport","airport"],
  ["lake","lake"],["field","field"],["makan","house"],["hall","hall"]
];
var ACTION_WORDS=[
  ["chala raha","driving"],["chala rahi","driving"],["nach rahe","dancing"],["nach rahi","dancing"],["khel rahe","playing"],["parh rahe","studying"],
  ["chal rahe","walking"],["soch rahe","thinking"],["taking off","takingoff"],
  ["proposing","proposing"],["propose","proposing"],["harvesting","harvesting"],["harvest","harvesting"],
  ["graduating","graduating"],["graduate","graduating"],["building","building"],["catching","catching"],
  ["jumping","jumping"],["jump","jumping"],["hunting","hunting"],["falling","falling"],
  ["treating","treating"],["helping","helping"],["cycling","cycling"],["riding","riding"],
  ["chal raha","walking"],["chal rahi","walking"],["chalna","walking"],["chalta","walking"],["chal","walking"],
  ["soch raha","thinking"],["soch rahi","thinking"],["sochna","thinking"],["sochta","thinking"],["soch","thinking"],
  ["parh raha","studying"],["parh rahi","studying"],["parhna","studying"],["parhai","studying"],
  ["khel raha","playing"],["khel rahi","playing"],["khelna","playing"],["khel","playing"],
  ["paka raha","cooking"],["paka rahi","cooking"],["pakana","cooking"],
  ["walking","walking"],["walk","walking"],["running","running"],["run","running"],["jogging","running"],
  ["sitting","sitting"],["sit","sitting"],["standing","standing"],["looking","looking"],["working","working"],
  ["studying","studying"],["study","studying"],["reading","reading"],["playing","playing"],["play","playing"],
  ["cooking","cooking"],["cook","cooking"],["travelling","travelling"],["traveling","travelling"],["travel","travelling"],
  ["driving","driving"],["writing","writing"],["singing","singing"],["dancing","dancing"],["thinking","thinking"],
  ["think","thinking"],["eating","eating"],["sleeping","sleeping"],["swimming","swimming"],["shopping","shopping"],
  ["teaching","teaching"],["farming","farming"],["fishing","fishing"],["celebrating","celebrating"],
  ["laughing","laughing"],["smiling","smiling"],["meeting","working"],
  ["flying","flying"],["fly","flying"],["dancing","dancing"],["dance","dancing"],["nach raha","dancing"],["nach rahi","dancing"],
  ["celebrating","celebrating"],["celebrate","celebrating"],["fishing","fishing"],["swimming","swimming"],["swim","swimming"],
  ["riding","riding"],["singing","singing"],["painting","painting"],["paint","painting"],
  ["exercising","exercising"],["exercise","exercising"],["yoga","yoga"],["driving","driving"],["drive","driving"]
];
var ROMAN_URDU_WORDS=["aadmi","admi","ladka","ladki","aurat","bagh","bagicha","chal","chalta","soch","sochta",
  "mustaqbil","barish","shehar","ghar","dukaan","dukan","jootay","joote","joota","billi","kutta","parhai","khel",
  "samandar","sahil","pahar","gaon","subah","shaam","sham","khushi","khush","dost","bachay","bache","khana",
  "pakana","daftar","bazaar","khandan","makan","bikau","farokht","kiraya","mein","hai","raha","rahi","aur","apne",
  "ke","ka","ki","par","bhi","mera","meri","hamara","ek","yeh","woh","kya","nahi","bohat","acha","shadi","dulhan","dulha","salgirah","buzurg","gaon","khet","nadi","parinda","ghora","barf","raat","ustad","kisan","bacha","bachi","dada","dadi",
  "rahe","hain","bheeg","chala","chalay","karein","karen","kapron","kapray","sarak","pahari","nach","khel","parh","soch","paka","ghar","bagh","barish","mustaqbil","samandar","kinara","zindagi","mehnat","kamiyabi","kamyabi","khwab","sukoon","udaas","gham","mohabbat","pyar","khushi","dost","bachon","ghar","wale","bikau","farokht","kiraya","daftar","bazaar","dukaan","jootay","billi","kutta","parhai","khana","pakana","shehar","subah","shaam","ghuroob","dehat","bagicha","ladka","ladki","aurat","aadmi","admi","bhai","behen","khandan","makan","gaari","gari","tractor","football","cricket"];
function firstMatch(lower,pairs){
  var best=null,bestPos=1e9;
  pairs.forEach(function(pr){
    var m=new RegExp("\\b"+pr[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b").exec(lower);
    if(m&&m.index<bestPos){ bestPos=m.index; best=pr[1]; }
  });
  return best;
}
/* ================= Spelling correction (analysis only) =================
   Random prompts arrive with typos ("a womna walkng in teh gardn").
   Correct each unknown word to the closest known vocabulary word
   (edit distance 1, incl. swapped letters) BEFORE analysis, so a typo
   can never turn into an unrelated video. Roman Urdu words are in the
   vocabulary, so they are never "corrected" away. */
var SPELL_FIX={teh:"the",womna:"woman",walkng:"walking",gardn:"garden",runing:"running",
  mornig:"morning",evenng:"evening",beatiful:"beautiful",beutiful:"beautiful",freind:"friend",
  freinds:"friends",childern:"children",chidren:"children",resturant:"restaurant",restraunt:"restaurant",
  shoping:"shopping",coocking:"cooking",studing:"studying",playng:"playing",dancng:"dancing",
  singng:"singing",thinkng:"thinking",futur:"future",writting:"writing",swiming:"swimming",
  crickt:"cricket",footbal:"football",weddng:"wedding",birtday:"birthday",famly:"family",
  libary:"library",scool:"school",techer:"teacher",studnet:"student",hospitl:"hospital",
  docter:"doctor",animl:"animal",natur:"nature",vilage:"village",mountian:"mountain",
  rivr:"river",forrest:"forest",kichen:"kitchen",gardem:"garden",parke:"park",beech:"beach"};
function editDist1(a,b){
  if(a===b) return 0;
  var la=a.length,lb=b.length;
  if(Math.abs(la-lb)>1) return 9;
  var i=0,j=0,diff=0;
  while(i<la&&j<lb){
    if(a[i]===b[j]){ i++; j++; continue; }
    diff++; if(diff>1) return 9;
    if(la===lb){
      if(a[i+1]===b[j]&&a[i]===b[j+1]){ i+=2; j+=2; } /* swapped letters */
      else { i++; j++; }
    } else if(la>lb) i++; else j++;
  }
  if(i<la||j<lb) diff++;
  return diff;
}
var _vocab=null;
function promptVocab(){
  if(_vocab) return _vocab;
  var set={};
  var add=function(w){ if(w&&w.indexOf(" ")===-1&&w.length>=3) set[w]=1; };
  INTENT_GROUPS.forEach(function(g){ g.keys.forEach(add); add(g.name); });
  SUBJECT_WORDS.forEach(function(pr){ add(pr[0]); add(pr[1]); });
  PLACE_WORDS.forEach(function(pr){ add(pr[0]); add(pr[1]); });
  ACTION_WORDS.forEach(function(pr){ add(pr[0]); add(pr[1]); });
  ROMAN_URDU_WORDS.forEach(add);
  ["the","and","with","about","future","beautiful","happy","alone","together","morning","evening",
   "night","sunset","sunrise","water","people","person","children","friends","family","school",
   "hospital","doctor","bicycle","kite","robot","lion","elephant","penguin","dolphin","astronaut",
   "fireworks","graduation","proposing","harvesting","building","workers","market","vegetables",
   "clothes","shopping","restaurant","wedding","birthday","cricket","football","swimming","dancing",
   "singing","cooking","studying","reading","walking","running","thinking","playing","fishing",
   "travelling","driving","celebrating","garden","forest","mountain","village","kitchen","library",
   "classroom","stadium","beach","river","ocean","nature","animal","music","guitar","bakery",
   "scientist","laboratory","microscope","teacher","student","farmer","tractor","wheat","horse",
   "bird","cat","dog","baby","mother","father","woman","girl","lady","boy","man","old","young",
   "little","big","small","new","good","best","fresh","sale","offer","order","visit","home","house",
   "room","city","street","road","field","park","tree","flower","rain","snow","winter","summer",
   "sunny","calm","peaceful","sad","romantic","motivational","success","dream","hope","life",
   "lesson","science","facts","amazing","website","coding","computer","phone","train","plane",
   "airport","journey","yoga","gym","exercise","health","food","cake","bread","pizza","biryani",
   "shop","store","business","office","work","meeting","team","company","price","discount"].forEach(add);
  _vocab=Object.keys(set);
  return _vocab;
}
var COMMON_ENGLISH={story:1,video:1,make:1,create:1,about:1,their:1,there:1,where:1,when:1,
  what:1,this:1,that:1,with:1,from:1,into:1,over:1,under:1,after:1,before:1,every:1,never:1,
  gives:1,give:1,stage:1,dinner:1,daughter:1,invitation:1,grazing:1,buying:1,learning:1,
  researching:1,sleeping:1,eating:1,laughing:1,smiling:1,helping:1,building:1,catching:1,
  jumping:1,hunting:1,falling:1,treating:1,cycling:1,proposing:1,harvesting:1,graduating:1,
  riding:1,flying:1,exercising:1,celebrating:1,wedding:1,birthday:1,storm:1,thunder:1,
  lightning:1,rainbow:1,sunset:1,sunrise:1,dawn:1,dusk:1,midnight:1,today:1,tomorrow:1,
  yesterday:1,future:1,past:1,dream:1,hope:1,success:1,motivational:1,inspiration:1,
  inspiring:1,journey:1,travel:1,trip:1,holiday:1,vacation:1,picnic:1,adventure:1,nature:1,
  animal:1,animals:1,flower:1,flowers:1,tree:1,trees:1,grass:1,leaf:1,leaves:1,green:1,
  blue:1,red:1,white:1,black:1,golden:1,silver:1,bright:1,dark:1,light:1,warm:1,cold:1,
  hot:1,cool:1,soft:1,hard:1,strong:1,weak:1,fast:1,slow:1,high:1,low:1,long:1,short:1,
  tall:1,wide:1,deep:1,clean:1,dirty:1,safe:1,quiet:1,loud:1,calm:1,peaceful:1,busy:1,
  empty:1,full:1,open:1,closed:1,free:1,people:1,person:1,family:1,friends:1,children:1,
  woman:1,man:1,girl:1,boy:1,home:1,house:1,school:1,work:1,life:1,love:1,happy:1,sad:1,
  good:1,best:1,new:1,old:1,young:1,little:1,big:1,small:1,beautiful:1,amazing:1,fresh:1,
  special:1,perfect:1,complete:1,simple:1,easy:1,going:1,coming:1,looking:1,making:1,
  taking:1,getting:1,putting:1,setting:1,sitting:1,standing:1,walking:1,running:1,playing:1,
  cooking:1,studying:1,reading:1,writing:1,singing:1,dancing:1,thinking:1,working:1,
  travelling:1,traveling:1,driving:1,swimming:1,shopping:1,teaching:1,fishing:1,music:1,
  song:1,dance:1,party:1,cake:1,food:1,water:1,river:1,ocean:1,sea:1,beach:1,garden:1,
  park:1,forest:1,mountain:1,village:1,city:1,street:1,road:1,field:1,farm:1,market:1,
  shop:1,store:1,restaurant:1,cafe:1,bakery:1,kitchen:1,library:1,classroom:1,university:1,
  college:1,office:1,hospital:1,doctor:1,teacher:1,student:1,farmer:1,chef:1,scientist:1,
  artist:1,singer:1,dancer:1,player:1,runner:1,swimmer:1,cyclist:1,baker:1,guitarist:1,
  astronaut:1,lion:1,elephant:1,penguin:1,dolphin:1,robot:1,bicycle:1,kite:1,fireworks:1,
  graduation:1,police:1,firefighter:1,workers:1,mother:1,father:1,baby:1,couple:1,bride:1,
  groom:1,cat:1,dog:1,bird:1,horse:1,fish:1,cow:1,rain:1,snow:1,winter:1,summer:1,
  spring:1,autumn:1,sunny:1,cloudy:1,windy:1,son:1,daughter:1,brother:1,sister:1,friend:1,
  team:1,group:1,crowd:1,world:1,earth:1,planet:1,space:1,moon:1,star:1,stars:1,sun:1,
  sky:1,cloud:1,clouds:1,wind:1,fire:1,ice:1,land:1,island:1,lake:1,pond:1,waterfall:1,
  bridge:1,building:1,room:1,door:1,window:1,table:1,chair:1,book:1,books:1,phone:1,
  computer:1,laptop:1,car:1,train:1,bus:1,plane:1,boat:1,ship:1,bike:1,ball:1,game:1,
  match:1,goal:1,race:1,win:1,winner:1,winning:1,play:1,plays:1,played:1,walk:1,walks:1,
  run:1,runs:1,sit:1,sits:1,stand:1,stands:1,look:1,looks:1,work:1,works:1,study:1,
  studies:1,read:1,reads:1,cook:1,cooks:1,travel:1,travels:1,drive:1,drives:1,write:1,
  writes:1,sing:1,sings:1,dance:1,dances:1,think:1,thinks:1,eat:1,eats:1,sleep:1,sleeps:1,
  swim:1,swims:1,shop:1,shops:1,teach:1,teaches:1,fish:1,celebrate:1,laugh:1,smile:1,
  fly:1,flies:1,ride:1,rides:1,paint:1,exercise:1,help:1,build:1,catch:1,jump:1,hunt:1,
  fall:1,treat:1,cycle:1,propose:1,harvest:1,graduate:1,graze:1,buy:1,learn:1,research:1,
  invite:1,stage:1,dinner:1,lunch:1,breakfast:1,coffee:1,tea:1,chai:1,bread:1,pizza:1,
  biryani:1,vegetables:1,fruit:1,clothes:1,dress:1,shirt:1,shoes:1,sneakers:1,boots:1};
function correctSpelling(raw){
  var vocab=promptVocab(), vocabSet={};
  vocab.forEach(function(w){ vocabSet[w]=1; });
  var fixed=String(raw).replace(/[A-Za-z]+/g,function(word){
    var w=word.toLowerCase();
    if(SPELL_FIX[w]) return SPELL_FIX[w];
    if(w.length<4||COMMON_ENGLISH[w]||vocabSet[w]||vocabSet[w.replace(/s$/,"")]||vocabSet[w.replace(/es$/,"")]) return word;
    var best=null,bestScore=9;
    for(var i=0;i<vocab.length;i++){
      var v=vocab[i];
      if(Math.abs(v.length-w.length)>1) continue;
      if(v[0]!==w[0]) continue; /* ball must never become mall */
      var d=editDist1(w,v);
      if(d<=1){
        var score=d*10-Math.min(w.length,v.length);
        if(w[0]===v[0]) score-=2;
        if(score<bestScore){ bestScore=score; best=v; }
      }
    }
    return best||word;
  });
  /* "book a visit" is reserving, not reading a book */
  fixed=fixed.replace(/\bbook\s+(a|the|your|now)\b/gi,"reserve $1");
  return fixed;
}

/* ================= Core nouns: the exact thing the prompt is about =================
   If the prompt's core subject/object has NO clip in the library, that is
   recorded honestly (missingCore). The relevance gate then shows only
   neutral/context clips with a clear note — never an unrelated video
   presented as the result. */
var CORE_NOUNS=[
  {name:"bicycle",label:"bicycle",keys:["bicycle","bike","cycling"],tags:["bicycle","bike","cycling"]},
  {name:"lion",label:"lion",keys:["lion"],tags:["lion"]},
  {name:"tiger",label:"tiger",keys:["tiger"],tags:["tiger"]},
  {name:"elephant",label:"elephant",keys:["elephant"],tags:["elephant"]},
  {name:"penguin",label:"penguin",keys:["penguin"],tags:["penguin"]},
  {name:"dolphin",label:"dolphin",keys:["dolphin"],tags:["dolphin"]},
  {name:"robot",label:"robot",keys:["robot"],tags:["robot"]},
  {name:"astronaut",label:"astronaut",keys:["astronaut","spaceship","rocket"],tags:["astronaut"]},
  {name:"doctor",label:"doctor / hospital",keys:["doctor","hospital","nurse","patient","clinic"],tags:["doctor","hospital"]},
  {name:"firefighter",label:"firefighter",keys:["firefighter","fireman"],tags:["firefighter"]},
  {name:"police",label:"police officer",keys:["police","officer"],tags:["police"]},
  {name:"kite",label:"kite",keys:["kite"],tags:["kite"]},
  {name:"fireworks",label:"fireworks",keys:["fireworks","firework"],tags:["fireworks"]},
  {name:"graduation",label:"graduation",keys:["graduation","graduating","graduate"],tags:["graduation"]},
  {name:"monkey",label:"monkey",keys:["monkey"],tags:["monkey"]},
  {name:"deer",label:"deer",keys:["deer"],tags:["deer"]},
  {name:"bear",label:"bear",keys:["bear"],tags:["bear"]},
  {name:"butterfly",label:"butterfly",keys:["butterfly"],tags:["butterfly"]},
  {name:"whale",label:"whale",keys:["whale","shark"],tags:["whale","shark"]},
  {name:"piano",label:"piano",keys:["piano"],tags:["piano"]},
  {name:"basketball",label:"basketball",keys:["basketball"],tags:["basketball"]},
  {name:"construction",label:"workers building / construction",keys:["construction","workers building","building a house"],tags:["construction","workers"]}
];
function extractIntent(info){
  var lower=info.lower, groups=[], keywords=[], tagSet={};
  INTENT_GROUPS.forEach(function(g){
    if(g.keys.some(function(k){ return hasKey(lower,k); })){
      groups.push(g.name); keywords.push(g.name);
      g.tags.forEach(function(t){ tagSet[t]=1; });
    }
  });
  /* Earliest subject / action / place in the prompt wins — the prompt's own
     order, in English or Roman Urdu, not a fixed template order. */
  var subj=firstMatch(lower,SUBJECT_WORDS);
  /* secondary subject: "a girl and her dog", "bride and groom", "mother and baby" */
  var subjects=[];
  SUBJECT_WORDS.forEach(function(pr){
    var m=new RegExp("\\b"+pr[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b").exec(lower);
    if(m) subjects.push({name:pr[1],pos:m.index});
  });
  subjects.sort(function(a,b){ return a.pos-b.pos; });
  var subjectList=[];
  subjects.forEach(function(x){ if(subjectList.indexOf(x.name)===-1) subjectList.push(x.name); });
  var subj2=subjectList.filter(function(n){
    if(n===subj) return false;
    if(!subj) return true;
    /* whole-word containment only: "woman" must not hide behind "man" */
    var words=function(x){ return x.split(" "); };
    return words(subj).indexOf(n)===-1 && words(n).indexOf(subj)===-1;
  })[0]||null;
  if(subj2) tagSet[subj2]=1;
  var action=firstMatch(lower,ACTION_WORDS);
  var actions=[];
  ACTION_WORDS.forEach(function(pr){
    if(hasKey(lower,pr[0])&&actions.indexOf(pr[1])===-1) actions.push(pr[1]);
  });
  var place=firstMatch(lower,PLACE_WORDS);
  var theme=null;
  if(hasKey(lower,"future")||hasKey(lower,"mustaqbil")) theme="future";
  else if(hasKey(lower,"dream")||hasKey(lower,"khwab")) theme="dream";
  else if(hasKey(lower,"hope")) theme="hope";
  else if(hasKey(lower,"memory")||hasKey(lower,"memories")||hasKey(lower,"past")) theme="memory";
  else if(hasKey(lower,"life")||hasKey(lower,"zindagi")) theme="life";
  var mood=null;
  if(groups.indexOf("sad")>-1) mood="sad";
  else if(groups.indexOf("romantic")>-1) mood="romantic";
  else if(groups.indexOf("motivational")>-1||theme==="future"||theme==="dream") mood="hopeful";
  else if(groups.indexOf("wedding")>-1||groups.indexOf("birthday")>-1||groups.indexOf("party")>-1) mood="celebration";
  else if(groups.indexOf("happy")>-1||groups.indexOf("playing")>-1||groups.indexOf("family")>-1) mood="happy";
  else if(groups.indexOf("calm")>-1||groups.indexOf("thinking")>-1||groups.indexOf("evening")>-1||groups.indexOf("rain")>-1) mood="calm";
  else if(groups.indexOf("yoga")>-1) mood="calm";
  else if(groups.indexOf("sport")>-1) mood="energetic";
  var romanHits=ROMAN_URDU_WORDS.filter(function(w){ return hasKey(lower,w); }).length;
  var language=romanHits>=2?"Roman Urdu":"English";
  /* "gaari ... chal rahi hai" is a car driving, not a person walking */
  if(action==="walking"&&(groups.indexOf("car")>-1||hasKey(lower,"tractor"))) action="driving";
  if(action==="walking"&&groups.indexOf("train")>-1) action="travelling";
  /* a vehicle / weather / sport can be the subject itself */
  if(!subj){
    if(groups.indexOf("car")>-1) subj="car";
    else if(groups.indexOf("train")>-1) subj="train";
    else if(groups.indexOf("plane")>-1) subj="plane";
    else if(groups.indexOf("bus")>-1) subj="bus";
    else if(groups.indexOf("rain")>-1) subj="rain";
    else if(groups.indexOf("snow")>-1) subj="snow";
    else if(groups.indexOf("cricket")>-1) subj="cricket";
  }
  if(subj&&subjectList.indexOf(subj)===-1) subjectList.unshift(subj);
  /* core nouns + honest missing-core detection */
  var coreNouns=[], missingCore=[];
  CORE_NOUNS.forEach(function(cn){
    if(cn.keys.some(function(k){ return hasKey(lower,k); })){
      var available=CLIPS.some(function(clip){
        return cn.tags.some(function(t){ return clip.tags.indexOf(t)>-1; });
      });
      coreNouns.push(cn.name);
      if(!available) missingCore.push(cn);
    }
  });
  if(subj&&/^(lion|tiger|elephant|penguin|dolphin|monkey|deer|bear|cat|dog|horse|bird)$/.test(subj)&&subj2==="baby"){
    subj2=null;
    groups=groups.filter(function(g){ return g!=="baby"&&g!=="family"; });
    keywords=keywords.filter(function(g){ return g!=="baby"&&g!=="family"; });
  }
  var isAnimal = !!subj && /^(cat|kitten|dog|puppy|bird|birds|horse|horses|fish|rabbit|cow|lion|tiger|elephant|penguin|dolphin|monkey|deer|bear)$/.test(subj);
  var pronoun = !subj ? "they"
    : isAnimal||/^(car|train|plane|bus|rain|snow|cricket|robot)$/.test(subj) ? "it"
    : /^(woman|girl|mother|grandmother|old woman|young woman|bride)$/.test(subj) ? "she"
    : /person|people|student|teacher|farmer|chef|child|children|kids|family|friends|boys|girls|men|women|team|couple|baby|scientist|player|artist|singer|dancer|swimmer|runner|athlete|fisherman|doctor|nurse|officer|firefighter|astronaut|guitarist|baker|worker|cyclist|car|train|plane|bus|rain|snow|cricket|robot/.test(subj) ? "they" : "he";
  return { groups:groups, keywords:keywords, tags:Object.keys(tagSet),
           coreNouns:coreNouns, missingCore:missingCore,
           subject:subj, subject2:subj2, subjects:subjectList, action:action, actions:actions, place:place, theme:theme, mood:mood,
           language:language, pronoun:pronoun, animal:isAnimal,
           possessive: pronoun==="he"?"his":pronoun==="she"?"her":pronoun==="it"?"its":"their",
           object: pronoun==="he"?"him":pronoun==="she"?"her":pronoun==="it"?"it":"them" };
}
function intentHas(info,name){ return info.intent && info.intent.groups.indexOf(name)>-1; }

var FACT_BANKS = [
  {keys:["ocean","sea"], facts:[
    ["The ocean covers over 70% of Earth","More than seventy percent of our planet is covered by ocean — most of it still unexplored."],
    ["Deeper than Everest is tall","The Mariana Trench is deeper than Mount Everest is tall."],
    ["Most of the ocean is unmapped","Scientists have mapped only a small part of the ocean floor in detail."],
    ["The ocean makes much of our oxygen","Tiny ocean plants produce a huge share of the oxygen we breathe."],
    ["Waves carry real energy","Ocean waves can travel thousands of kilometres before reaching a shore."]]},
  {keys:["space","planet","earth","sun","moon","star"], facts:[
    ["Sunlight takes about 8 minutes","Light from the Sun takes about eight minutes to reach Earth."],
    ["The Sun holds 99.86% of the mass","Almost all the mass of our solar system is in the Sun."],
    ["A day on Venus is very long","Venus rotates so slowly that one day there lasts longer than its year."],
    ["Footprints on the Moon last ages","With no wind or rain, footprints on the Moon can stay for millions of years."],
    ["Space is completely silent","There is no air in space, so sound cannot travel there."]]},
  {keys:["human","body","brain"], facts:[
    ["Your brain runs on about 20 watts","Your brain works on roughly the power of a dim light bulb."],
    ["You have about 206 bones","An adult human body has about two hundred and six bones."],
    ["Your heart beats 100,000 times a day","Every day, your heart beats around one hundred thousand times."],
    ["Bones are stronger than they look","Bone is several times stronger than concrete of the same weight."],
    ["You blink about 20,000 times a day","Blinking keeps your eyes clean and moist — about twenty thousand times daily."]]},
  {keys:["animal","animals","cat","dog","bird","horse"], facts:[
    ["A cat sleeps most of its life","Cats sleep for around seventy percent of their lives."],
    ["A dog's nose is super powerful","A dog can smell tens of thousands of times better than a human."],
    ["Birds see more colours than us","Many birds can see ultraviolet light that humans cannot see."],
    ["Horses can sleep standing up","Horses can rest and even sleep while standing on their feet."],
    ["Octopuses have three hearts","An octopus has three hearts and blue blood."]]},
  {keys:["earth","planet","world","mountain"], facts:[
    ["Earth is the only known life planet","Earth is the only planet known to support life."],
    ["Mount Everest keeps growing","Mount Everest grows a few millimetres taller every year."],
    ["Most of Earth is water","About seventy-one percent of Earth's surface is covered by water."],
    ["Earth spins very fast","At the equator, Earth spins at about 1,670 kilometres per hour."],
    ["The hottest place is a desert","One of the hottest places on Earth is Death Valley in the USA."]]}
];
var LESSON_BANKS = [
  {keys:["water cycle"], steps:[
    ["Step 1: Evaporation","The Sun heats water in seas, rivers and lakes, and it rises as vapour."],
    ["Step 2: Condensation","High up, the vapour cools and forms tiny droplets — that is a cloud."],
    ["Step 3: Precipitation","When droplets grow heavy, water falls back as rain or snow."],
    ["Step 4: Collection","Water collects in rivers, lakes and the ground — and the cycle starts again."]]},
  {keys:["photosynthesis"], steps:[
    ["Plants catch sunlight","Leaves absorb sunlight using a green pigment called chlorophyll."],
    ["Water + carbon dioxide in","Roots take in water, and leaves take in carbon dioxide from the air."],
    ["Food is made, oxygen is released","The plant makes its food and releases oxygen for us to breathe."],
    ["Why it matters","Almost all life on Earth depends on photosynthesis."]]},
  {keys:["gravity"], steps:[
    ["Gravity pulls things down","Gravity is the force that pulls objects towards the Earth."],
    ["Bigger mass, stronger pull","The more mass an object has, the stronger its gravity."],
    ["The Moon has weaker gravity","On the Moon you would weigh about six times less than on Earth."],
    ["Gravity keeps us on Earth","Without gravity, everything would float away into space."]]},
  {keys:["solar system","planet","sun"], steps:[
    ["The Sun is at the centre","Our solar system has the Sun at its centre, with eight planets around it."],
    ["Planets orbit the Sun","Each planet travels around the Sun in its own path, called an orbit."],
    ["Earth is the third planet","Earth is the third planet from the Sun — just right for life."],
    ["Jupiter is the biggest","Jupiter is so big that all other planets could fit inside it."]]},
  {keys:["computer","internet","coding","programming"], steps:[
    ["Input: you give instructions","A computer first takes input — typing, clicking, or touching the screen."],
    ["Processing: the brain works","The processor follows instructions and does millions of calculations."],
    ["Storage: it remembers","Files and programs are saved in storage, ready for next time."],
    ["Output: you see the result","Finally, output shows on the screen or plays through speakers."]]}
];

function buildScript(info, type, count){
  var t = info.topic, T = cap(t), lines = [];
  function add(label,on,voice){ lines.push({label:label,on:on,voice:voice}); }
  if(type==="promo"){
    add("Hook", T+" — don't miss this!", /^(my|our)\b/i.test(t)
      ? "Welcome to "+t+"! This is the moment you have been waiting for."
      : "Looking for "+t+"? This is the moment you have been waiting for.");
    if(info.discount) add("Offer", info.discount+"% OFF — limited time", "Right now, get "+info.discount+" percent off. But hurry — this offer will not last long.");
    else add("Offer","Special offer — today only","We have a special offer for you, available for a limited time only.");
    add("Why us","Quality you can feel","Premium quality, honest prices, and service that puts you first.");
    if(intentHas(info,"cooking")||intentHas(info,"bakery")||intentHas(info,"coffee"))
      add("Variety","Fresh taste, every day","Fresh, delicious and made with care — taste the difference today.");
    else if(intentHas(info,"shoes")||intentHas(info,"clothes")||intentHas(info,"shopping"))
      add("Variety","New styles for everyone","Fresh new arrivals for everyone — come and find your perfect match.");
    else if(intentHas(info,"school")||intentHas(info,"classroom"))
      add("Variety","Learn step by step","Clear lessons, caring teachers, and results you can see.");
    else if(intentHas(info,"home"))
      add("Variety","Homes for every family","Comfortable homes in great locations — find the one that fits your family.");
    else
      add("Variety","Made for you","Everything is made to fit your needs — come and see for yourself.");
    add("Trust","Loved by happy customers","Join hundreds of happy customers who already trust us.");
    add("Details","Visit us today","Visit us today, or message us now to book yours before stock runs out.");
    add("Reminder","Stock is limited","Remember, stock is limited. When it is gone, it is gone.");
    add("Call to action","Order now — don't wait!","Order now. Your perfect pick is waiting for you.");
  } else if(type==="lesson"){
    add("Intro","Today: "+T,"Today we will learn about "+t+", step by step, in simple words.");
    var bank=null,i;
    for(i=0;i<LESSON_BANKS.length;i++){ if(LESSON_BANKS[i].keys.some(function(k){return info.lower.indexOf(k)>-1;})) bank=LESSON_BANKS[i]; }
    if(bank){ bank.steps.forEach(function(s,idx){ add("Step "+(idx+1),s[0],s[1]); }); }
    else{
      add("Key idea","The key idea","First, the key idea behind "+t+" — understand this, and everything else becomes easy.");
      add("How it works","How it works","Now watch how it works, one step at a time.");
      add("Example","A simple example","Here is a simple real-life example that makes it clear.");
      add("Remember","Remember this","Remember this one point — it is the most important part of the lesson.");
    }
    add("Quick check","Quick check: can you explain it?","Quick check — can you explain "+t+" in your own words?");
    add("Recap","Recap","So today we learned about "+t+". Great work — see you in the next lesson.");
  } else if(type==="listing"){
    add("Hook", T+" — now available","Welcome to "+t+". A place you will love to call home.");
    if(info.bedrooms) add("Space", info.bedrooms+" spacious bedrooms","It offers "+info.bedrooms+" spacious bedrooms, perfect for the whole family.");
    else add("Space","Spacious & comfortable","Spacious rooms and a comfortable layout for the whole family.");
    add("Light","Bright, airy living areas","Bright and airy living areas with plenty of natural light.");
    add("Location","Great location","A great location, close to schools, markets and main roads.");
    add("Outside","Beautiful surroundings","Beautiful, peaceful surroundings to relax and unwind.");
    add("Value","Priced to sell","Priced to sell — opportunities like this do not stay long.");
    add("Visit","Book your visit today","Book your visit today and see it with your own eyes.");
    add("Call to action","Call now — don't miss it","Call now. Your new home is waiting for you.");
  } else if(type==="facts"){
    add("Hook","Amazing facts: "+T,"Get ready — here are amazing facts about "+t+" that will surprise you.");
    var fb=null;
    for(i=0;i<FACT_BANKS.length;i++){ if(FACT_BANKS[i].keys.some(function(k){return info.lower.indexOf(k)>-1;})) fb=FACT_BANKS[i]; }
    if(fb){ fb.facts.forEach(function(f,idx){ add("Fact "+(idx+1),f[0],f[1]); }); }
    else{
      add("Fact 1","Fact 1: full of surprises","Fact one — "+t+" is full of surprises most people never notice.");
      add("Fact 2","Fact 2: bigger than you think","Fact two — it is far bigger and more important than most people think.");
      add("Fact 3","Fact 3: experts are still learning","Fact three — even experts are still discovering new things about it.");
      add("Fact 4","Fact 4: it affects your daily life","Fact four — it quietly affects your daily life, every single day.");
    }
    add("Bonus","Bonus fact","And one bonus fact — share this video and test your friends.");
    add("Outro","Follow for more facts","Follow for more amazing facts, every day.");
  } else if(type==="story"){
    /* Scene words are built from the prompt's own meaning:
       who + doing what + where + feeling/theme. A cat, rain, family,
       cooking or sport prompt gets its own words — never garden-man words. */
    var it=info.intent||{};
    var article=/^(old|office|airport|astronaut|elephant)/.test(it.subject||"")?"an ":/^(children|kids|friends|people|boys|girls|men|women|students|horses|birds|workers|rain|snow|cricket)$/.test(it.subject||"")?"":"a ";
    var subj=it.subject?(article+it.subject):null;
    var Subj=subj?cap(subj):null, pron=it.pronoun||"they", poss=it.possessive||"their", obj=it.object||"them";
    var act=it.action, forms=act?ACTION_FORMS[act]:null, place=it.place;
    var plural=!it.subject||/^(children|kids|friends|people|boys|girls|men|women|students|horses|birds|workers)$/.test(it.subject);
    var verb=forms?(plural?forms.base:forms.s):null;
    var isAre=plural?"are":"is";
    var rain=intentHas(info,"rain"), cooking=intentHas(info,"cooking"),
        family=intentHas(info,"family"), sport=intentHas(info,"sport"),
        travel=intentHas(info,"travel"), playing=intentHas(info,"playing"),
        wedding=intentHas(info,"wedding"), birthday=intentHas(info,"birthday"),
        elderly=intentHas(info,"elderly"), farmer=intentHas(info,"farmer");
    var prep = !place ? ""
      : place==="moon"||place==="ice" ? "on the "
      : place==="beach" ? "on the "
      : place==="home" ? "at "
      : /street|road|field|playground/.test(place) ? "on the "
      : /lake|river|waterfall/.test(place) ? "by the "
      : (act==="walking"||act==="running"||act==="travelling")&&/garden|park|forest|city|village/.test(place) ? "through the "
      : "in the ";
    var firstClause=cap(info.raw.replace(/\s+and\s+.*$/i,"").replace(/[\s.]+$/,"").trim());
    if(subj && forms && place)
      add("Opening", Subj+" "+verb+" "+prep+place,
          Subj+" "+isAre+" "+forms.ing+" "+prep+place+(act==="walking"?", taking slow, quiet steps.":"."));
    else if(subj && forms)
      add("Opening", Subj+" "+isAre+" "+forms.ing,
          Subj+" "+isAre+" "+forms.ing+(it.animal?", happy and full of energy.":", lost in the moment."));
    else if(wedding)
      add("Opening","A beautiful wedding day","Today is a beautiful wedding day — two hearts, one celebration.");
    else if(birthday)
      add("Opening","Happy birthday!","It is a birthday celebration, full of smiles, cake and good friends.");
    else if(rain && (place==="city"||place==="street"||intentHas(info,"city")))
      add("Opening","Rain over the city","Rain falls over the city, and the streets shine with light.");
    else if(rain)
      add("Opening","A rainy day","Rain is falling, soft and steady, over everything.");
    else
      add("Opening", firstClause.length>52?firstClause.slice(0,52).trim()+"…":firstClause,
          cap(info.raw.replace(/[\s.]+$/,"").trim())+".");
    if(wedding)
      add("Place","A day of love and celebration","Surrounded by family and friends, this is a day of love and celebration.");
    else if(birthday)
      add("Place","Cake, candles and smiles","Cake, candles and smiles — everything a birthday needs.");
    else if(farmer||place==="farm"||place==="village")
      add("Place","Life close to the land","Here, life moves with the seasons, close to the land.");
    else if(place==="river"||intentHas(info,"river"))
      add("Place","By the flowing river","By the flowing river, everything feels fresh and alive.");
    else if(intentHas(info,"snow"))
      add("Place","A quiet white world","Snow covers everything, and the world turns quiet and white.");
    else if(intentHas(info,"night"))
      add("Place","Under the night sky","Under the night sky, the lights tell their own story.");
    else if(rain)
      add("Place","Wet streets, shining lights","The wet streets shine, and every light reflects in the rain.");
    else if(place==="kitchen"||cooking)
      add("Place","In a warm kitchen","In the kitchen, good food and good company come together.");
    else if(intentHas(info,"yoga"))
      add("Place","A peaceful place to breathe","In a peaceful place, every breath slows the mind down.");
    else if(sport||place==="field"||place==="playground")
      add("Place","Out on the field","Out on the field, the game brings everyone together.");
    else if(travel)
      add("Place","The journey rolls on","Outside the window, the world keeps moving past.");
    else if(family)
      add("Place","Together is the best place","Being together is what makes this moment special.");
    else if(place==="beach"||intentHas(info,"beach"))
      add("Place","By the sound of the water","Around "+obj+", the water moves softly, and everything feels calm.");
    else if(place==="garden"||place==="park"||intentHas(info,"nature"))
      add("Place", it.animal?"A happy place to play":"Surrounded by green and calm",
          it.animal?"Green grass, fresh air — a perfect place to play."
                   :"Around "+obj+", the "+(place||"garden")+" is green, quiet and peaceful.");
    else if(place==="city"||intentHas(info,"city"))
      add("Place","In the middle of the city","Around "+obj+", the city keeps moving — but this moment is "+poss+" own.");
    else if(place)
      add("Place","A moment in the "+place,"In the "+place+", this small moment becomes a memory.");
    else if(it.animal)
      add("Place","A happy little moment","A happy little moment, full of life and energy.");
    else
      add("Place","A quiet moment","Everything slows down for a little while, and the moment feels peaceful.");
    if(it.theme==="future"&&!it.animal)
      add("Thoughts","Thinking about "+poss+" future",
          "As "+pron+" "+(forms?verb:(plural?"go":"goes"))+", "+pron+" thinks about "+poss+" future and where life will take "+obj+".");
    else if((it.theme==="dream"||it.theme==="hope")&&!it.animal)
      add("Thoughts","Dreaming of what could be",
          plural?"They dream of what could be, and what they want from life."
                :cap(pron)+" dreams of what could be, and what "+pron+" wants from life.");
    else if(it.theme==="memory")
      add("Thoughts","Remembering days gone by","Old memories come back, one by one, like pages of a book.");
    else if(intentHas(info,"thinking")&&!it.animal)
      add("Thoughts","Lost in quiet thoughts","Lost in quiet thoughts, "+pron+" lets the mind wander where it wants.");
    else if(it.animal)
      add("Thoughts","Enjoying every second","No worries, no hurry — just enjoying every second of play.");
    else if(wedding)
      add("Thoughts","Two hearts, one journey","From today, two hearts begin one journey together.");
    else if(birthday)
      add("Thoughts","Another year of memories","Another year, more memories, and so much to be thankful for.");
    else if(elderly)
      add("Thoughts","A lifetime of memories","A lifetime of memories lives in these quiet moments.");
    else if(farmer)
      add("Thoughts","Hard work feeds everyone","Hard work in the fields feeds families everywhere.");
    else if(cooking)
      add("Thoughts","Made with love","Food made with love always tastes better, especially when shared.");
    else if(family)
      add("Thoughts","Time together matters most","These small moments together are the ones we remember forever.");
    else if(intentHas(info,"yoga"))
      add("Thoughts","Calm mind, strong body","A calm mind and a strong body — that is the gift of yoga.");
    else if(sport||playing)
      add("Thoughts","Playing with full heart","Playing with full heart — that is where the real fun is.");
    else if(travel)
      add("Thoughts","Watching the world go by","Watching the world go by, with nowhere else to be but here.");
    else if(rain)
      add("Thoughts","The city feels calm in the rain","In the rain, even a busy city feels calm and quiet.");
    else
      add("Thoughts","Lost in the moment","For a little while, there is nowhere else "+pron+(plural?" need":" needs")+" to be.");
    if(it.theme==="future"&&!it.animal)
      add("Question","What will tomorrow bring?",
          "What will tomorrow bring? "+cap(pron)+(plural?" do":" does")+" not know yet — and that is okay.");
    else if((it.theme==="dream"||it.theme==="hope")&&!it.animal)
      add("Question","One day, this dream…","One day, this dream can become real. It starts with believing.");
    else if(it.animal||playing||sport)
      add("Question","Pure happiness, no worries","Pure happiness needs no reason — it just happens.");
    else if(rain)
      add("Question","Every drop tells a story","Every drop of rain makes the city look new again.");
    else
      add("Question","Every moment tells a story","Every small moment like this is part of a bigger story.");
    if(act==="walking"||act==="running")
      add("Journey","Step by step, "+pron+((plural||pron==="they")?" keep":" keeps")+" going",
          "Step by step, "+pron+((plural||pron==="they")?" keep":" keeps")+" going. Every step is a small promise to "+(pron==="he"?"himself":pron==="she"?"herself":pron==="it"?"itself":"themselves")+".");
    else if(travel)
      add("Journey","Mile by mile","Mile by mile, the journey carries "+obj+" somewhere new.");
    else if(it.animal||playing)
      add("Journey","Play, pause, play again","Play, pause, and play again — the fun never really stops.");
    else
      add("Journey","Moment by moment","Moment by moment, the story quietly moves forward.");
    if(it.animal||family||playing)
      add("Calm","Smiles all around","Smiles all around — this is what happiness looks like.");
    else if(rain)
      add("Calm","Peace in the rain","There is peace in the sound of rain, if you stop and listen.");
    else
      add("Calm","Peace in the present moment","Right now, there is peace — and sometimes, that is enough.");
    if(it.animal||family||cooking)
      add("Hope","Small moments, big memories","Small moments like this become the biggest memories.");
    else
      add("Hope","Hope for the road ahead","There is hope for the road ahead, whatever it brings.");
    if((act==="walking"||act==="running")&&forms)
      add("Closing","Every step moves "+obj+" forward",
          cap(pron)+((plural||pron==="they")?" keep ":" keeps ")+forms.ing+(it.theme==="future"
            ? ", believing "+poss+" future can be bright."
            : ", and the story continues."));
    else if(wedding)
      add("Closing","Happily ever after begins","And happily ever after begins — congratulations to the couple!");
    else if(birthday)
      add("Closing","Make a wish!","Make a wish, blow the candles, and enjoy your special day!");
    else if(it.animal)
      add("Closing","The fun continues","And the fun continues — happy, free, and full of life.");
    else if(rain)
      add("Closing","After rain, a fresh city","After the rain, the whole city feels fresh and new.");
    else
      add("Closing","The story continues","And so the story continues — one quiet moment at a time.");
    /* fit exactly, keeping opening + thoughts + closing */
    var pick={3:[0,2,7],5:[0,1,2,4,7]}[count];
    if(pick) lines=pick.map(function(i){ return lines[i]; });
  } else { /* explainer */
    add("Hook", T+", explained simply","In this video, we explain "+t+" in the simplest possible way.");
    add("Problem","The problem","First, the problem — and why it matters to you.");
    add("Step 1","Step 1: start here","Step one — start here. This is the foundation for everything else.");
    add("Step 2","Step 2: the main part","Step two — the main part, shown clearly so anyone can follow.");
    add("Step 3","Step 3: finish strong","Step three — finish strong with this simple trick.");
    add("Mistake","Avoid this common mistake","Avoid this common mistake — it is where most people go wrong.");
    add("Result","The result","And that is the result. Simple, clear, and it works.");
    add("Outro","Try it yourself today","Now try it yourself today, and share this with someone who needs it.");
  }
  /* fit to requested scene count: keep hook first + outro last */
  if(lines.length>count){
    var keep=[lines[0]], mid=lines.slice(1,-1), need=count-2, step=mid.length/Math.max(need,1), j;
    for(j=0;j<need;j++) keep.push(mid[Math.floor(j*step)]);
    keep.push(lines[lines.length-1]); lines=keep;
  }
  while(lines.length<count){
    lines.splice(lines.length-1,0,{label:"More",on:"And there's more…",voice:"And there is more — keep watching, the best part is still coming."});
  }
  return lines;
}

var CATEGORY_POOLS=[
  {name:"shoe", keys:["shoe","sneaker","boot","footwear","joggers","joota","jootay","joote"], pool:["sneaker","shoeshop2","shoestore","boots","storephone","jogging"]},
  {name:"cat", keys:["cat","kitten","billi"], pool:["catplay","catplay2","familykitchen","home","gardenpath"]},
  {name:"dog", keys:["dog","puppy","kutta"], pool:["dogplay","dogplay2","kidspark","beautifulpark","gardenpath"]},
  {name:"rain", keys:["rain","raining","rainy","barish","monsoon","storm"], pool:["raincity","rainstreet","city","skyline","gardenpath"]},
  {name:"food", keys:["restaurant","food","cooking","chef","bakery","cafe","kitchen","recipe","pizza","burger","biryani","cake"], pool:["chef","familykitchen","grocery","storephone","office"]},
  {name:"family", keys:["family","kids","children","child","baby","parents"], pool:["familykitchen","kidspark","home","beautifulpark","beachwalk"]},
  {name:"house", keys:["house","home","property","villa","apartment","flat","bungalow","duplex","residence","bedroom","marla","kanal","ghar","makan","real estate","plot","land","rent","rental"], pool:["villa","home","countryside","skyline","city"]},
  {name:"fitness", keys:["fitness","gym","running","health","exercise","sport","sports","cricket","football","soccer","tennis","basketball"], pool:["football","manrunning","jogging","kidspark","mountain"]},
  {name:"travel", keys:["train","bus","plane","airport","journey","trip","travel","travelling","traveling","driving","safar"], pool:["trainwindow","city","skyline","countryside","mountain"]},
  {name:"ocean", keys:["ocean","sea","water cycle","beach","wave"], pool:["beachwalk","ocean","manlake","beautifulpark","gardenfountain"]},
  {name:"education", keys:["science","lesson","school","student","class","study","education","photosynthesis","math","history","academy","tuition","admission","admissions","college","university"], pool:["student","books","laptop","gardenpath","beautifulpark"]},
  {name:"business", keys:["business","office","company","technology","computer","coding","software","online"], pool:["office","laptop","city","skyline","storephone"]},
  {name:"garden", keys:["garden","park","bagh","bagicha","flower","flowers","tree","trees","forest","nature"], pool:["manpark","womanpark","gardenpath","floweralley","beautifulpark","gardenfountain"]},
  {name:"walking", keys:["walk","walking","stroll","strolling","wander","wandering"], pool:["manpark","womanpark","beachwalk","manparkback","gardenpath","city"]},
  {name:"thinking", keys:["think","thinking","thought","future","dream","hope","alone","peaceful","calm"], pool:["manlake","thinkingmountain","trainwindow","manparkback","skyline","ocean"]},
  {name:"people", keys:["man","woman","lady","boy","girl","person","people"], pool:["manpark","womanpark","familykitchen","kidspark","trainwindow","office"]},
  {name:"facts", keys:["city","world","space","planet","earth","amazing","fact"], pool:["skyline","city","mountain","ocean","countryside"]},
  /* generic shop pool: neutral store clips only — "sale" alone must never mean shoes */
  {name:"shop", keys:["shop","store","shopping","market","retail","showroom","boutique","supermarket","dukaan","dukan"], pool:["storephone","grocery","supermarketwoman","shoppingbags","office","city"]},
  {name:"wedding", keys:["wedding","bride","groom","marriage","shadi","dulhan","dulha"], pool:["weddingcouple","bridegroom","bridering","couplesunset","familypark"]},
  {name:"birthday", keys:["birthday","salgirah","party","celebration"], pool:["birthdayfriends","birthdaycake","streetdance","familypark","kidspark"]},
  {name:"village", keys:["village","gaon","farm","farmer","kisan","khet","tractor","wheat"], pool:["villagetown","villagehills","tractor","wheatharvest","countryside","oldmanfield"]},
  {name:"bird", keys:["bird","birds","parinda"], pool:["seagulls","hummingbirds","beachaerial","riverrocks","mountain"]},
  {name:"horse", keys:["horse","horses","ghora"], pool:["horsesrunning","countryside","villagehills","mountain","beachwalk"]},
  {name:"technology", keys:["technology","computer","coding","programming","software","laptop","phone","smartphone","mobile"], pool:["coding","laptop","phonehands","office","presentation"]},
  {name:"car", keys:["car","driving","gaari"], pool:["carroad","city","skyline","countryside","mountain"]},
  {name:"cricket", keys:["cricket"], pool:["cricketstadium","football","footballdribble","kidspark","runnerpark"]},
  {name:"elderly", keys:["old man","old woman","elderly","grandfather","grandmother","buzurg"], pool:["oldmanbench","oldmanfield","oldwomanpark","manlake","womanbench"]},
  {name:"couple", keys:["couple","romantic","love"], pool:["couplesunset","weddingcouple","beachwalk","friendssunset","flowergarden"]}
];
function hasKey(lower,key){
  /* whole-word match so "search" ≠ sea, "classic" ≠ class, "workshop" ≠ shop */
  var re=new RegExp("\\b"+key.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(s|es)?\\b");
  return re.test(lower);
}
function poolByName(name){
  for(var i=0;i<CATEGORY_POOLS.length;i++) if(CATEGORY_POOLS[i].name===name) return CATEGORY_POOLS[i];
  return CATEGORY_POOLS[0];
}
function pickFromPool(pool,info,count){
  /* Strongest match first, then the pool in order — no skipping the
     second-best clip (that put a countryside clip on a bedrooms scene). */
  var out=[];
  for(var n=0;n<count;n++) out.push(pool[n%pool.length]);
  return out;
}
/* A property request — house/bungalow/ghar for sale or rent — is a listing even
   if the type dropdown still says Promo; never turn it into a shop/shoe ad. */
function detectListing(info){
  var houseKeys=poolByName("house").keys;
  var isProperty=houseKeys.some(function(k){return hasKey(info.lower,k);});
  return isProperty && /\b(for sale|for rent|book a visit|bedrooms?|marla|kanal|bikau|farokht|kiraya)\b/.test(info.lower);
}
/* Commercial intent must be in the prompt itself. Without it, a prompt is
   never turned into an ad — that was the bug: the default Promo type scored
   shoe/shop clips highest for a garden story that matched nothing. */
function hasCommercialIntent(info){
  /* "off" only counts as an offer with a number/discount ("30% off") —
     "a plane taking off" is a scene, never a promo. */
  return /\b(sale|discount|buy|order|shop|store|price|offer|promo|promotion|advertisement|brand|business|dukaan|dukan|reserve now|limited time)\b/.test(info.lower)
    || /\d+\s*%\s*off\b/.test(info.lower)
    || !!info.discount;
}
function hasStoryIntent(info){
  var it=info.intent||{};
  return !!((it.subject&&it.action)||(it.action&&it.place)||it.theme||it.animal||(it.coreNouns&&it.coreNouns.length)||it.subject
    || intentHas(info,"thinking")||intentHas(info,"garden")||intentHas(info,"walking")
    || intentHas(info,"rain")||intentHas(info,"cooking")||intentHas(info,"family")
    || intentHas(info,"sport")||intentHas(info,"travel")||intentHas(info,"playing"));
}
/* Strong signal = the prompt itself clearly says what kind of video it is.
   Then the prompt wins over a leftover dropdown choice from a previous
   video — that leftover choice was a blunder source (e.g. type stuck on
   Story/Listing after one prompt, forcing the next prompt into it). */
function hasStrongTypeSignal(info){
  return detectListing(info) || hasCommercialIntent(info) || hasStoryIntent(info)
    || /\b(facts?|did you know|lesson|teach|teaching|course|class|tuition|academy|admissions?|how to|how does|how do|why does|why do|what is|explain|explainer)\b/.test(info.lower);
}
/* Auto type: read the prompt, not the dropdown default. */
function detectType(info){
  if(detectListing(info)) return "listing";
  if(/\b(facts?|did you know|amazing facts)\b/.test(info.lower)) return "facts";
  if(/\b(lesson|teach|teaching|course|class|tuition|academy|admissions?)\b/.test(info.lower)) return "lesson";
  if(/\b(how to|how does|how do|why does|why do|what is|explain|explainer)\b/.test(info.lower)) return "explainer";
  /* Selling words make an ad. A shoe/cooking word alone is a scene:
     "a woman cooking in the kitchen" and "a man tying his shoes" are
     stories, not promos. "My restaurant/shop" is a business promo. */
  if(hasCommercialIntent(info)
     || /\b(my|our)\b[^.]*\b(shop|store|restaurant|cafe|bakery|business|brand|showroom|boutique)\b/.test(info.lower))
    return "promo";
  return "story"; /* everyday scene — the safe default, never an ad */
}
/* Only shop/shoe ad clips are commercial-only. Chef/grocery are real
   cooking/food scenes and must be allowed for cooking prompts. */
var COMMERCIAL_CLIPS={sneaker:1,shoestore:1,shoeshop2:1,boots:1,storephone:1};
/* Neutral fallback: scenery only — never a specific person (the old pool
   could show the garden man for a completely different prompt). */
var NEUTRAL_POOL=["gardenpath","beautifulpark","flowergarden","mountain","ocean","skyline","countryside","riverrocks","forest","gardenfountain"];
/* If the prompt is clearly about one of these, a clip with none of its
   core tags is a blunder and is heavily penalised. */
var STRONG_CLIP_TAGS={cat:["cat","kitten"],dog:["dog"],rain:["rain","raining","rainy","wet"],
  cooking:["cooking","cook","kitchen","chef"],sport:["sport","sports","football","fitness","running","cricket","gym","yoga","swimming"],
  travel:["travel","train","journey","car","bus","plane","driving"],family:["family","children","kids","baby","mother"],
  beach:["beach","sea","ocean","sand"],studying:["study","studying","books","student","reading","classroom","teacher"],
  work:["work","working","office","business"],space:["space","sky","stars","moon"],
  wedding:["wedding","bride","groom","couple"],birthday:["birthday","party","celebration","cake"],
  cricket:["cricket","stadium"],car:["car","driving","road"],train:["train","railway"],
  technology:["technology","computer","coding","software","laptop","phone"],
  village:["village","countryside","farm","field"],farmer:["farmer","farm","field","tractor","wheat"],
  bird:["bird","birds","flying"],horse:["horse","horses"],yoga:["yoga"],
  swimming:["swimming","swimmer","pool"],dance:["dancing","dance","music"],
  elderly:["old","elderly","grandfather","grandmother"],baby:["baby","mother","family"],
  snow:["snow","snowing","winter"],river:["river","water","waterfall"],
  shoes:["shoe","shoes","sneakers"],shopping:["shop","store","shopping","market","supermarket"],
  clothes:["clothes","fashion","shopping","bags"],scientist:["scientist","scientists","microscope","laboratory"],
  bakery:["bakery","baker","bread","cake"],doctor:["doctor","hospital"],bicycle:["bicycle","bike","cycling"],
  wildlife:["animal","animals","nature","forest"],nature:["nature","forest","trees","garden","park"],
  dream:["dream","hope","future","horizon"],calm:["calm","peaceful"],happy:["happy"],
  motivational:["future","hope","horizon","running","morning"],romantic:["romantic","love","couple","sunset"],
  city:["city","street","traffic"],garden:["garden","park","nature","green"],home:["home","house","apartment"],
  school:["school","classroom","students","teacher"],work:["work","working","office","business"],
  mountain:["mountain","hills"],travel:["travel","journey","train","car","bus","plane","driving"],
  playing:["playing","play"],sport:["sport","sports","football","cricket","fitness","running"],
  walking:["walking","walk"],running:["running","runner","fitness"],thinking:["thinking","thought"],
  future:["future","hope","horizon"],dream:["dream","hope","future"],nature:["nature","forest","trees","garden"],
  morning:["morning","sunrise"],evening:["evening","sunset","night"],sad:["calm","alone","thinking","rain"]};
var NO_MATCH_NOTE="No close clip for this scene in the library yet — showing the closest neutral clip. Upload yours or press Change clip.";
function clipScore(clip,info,roleTags,used){
  var score=0, intentTags=(info.intent&&info.intent.tags)||[];
  var GENERIC={person:1,people:1,story:1,happy:1,calm:1,outdoor:1,together:1,beautiful:1,green:1,nature:1,alone:1};
  clip.tags.forEach(function(tag){
    var w=GENERIC[tag]?0.4:2;
    if(intentTags.indexOf(tag)>-1) score+=w;
    if(hasKey(info.lower,tag)) score+=w;
  });
  (roleTags||[]).forEach(function(rt,i){
    if(clip.tags.indexOf(rt)>-1) score+=Math.max(6-i*2,2);
  });
  /* a man in the prompt must not become a lady in the video, and vice versa */
  if(intentHas(info,"man")&&!intentHas(info,"woman")&&clip.tags.indexOf("woman")>-1&&clip.tags.indexOf("man")===-1) score-=16;
  if(intentHas(info,"woman")&&!intentHas(info,"man")&&clip.tags.indexOf("man")>-1&&clip.tags.indexOf("woman")===-1) score-=16;
  /* a cat must not become a dog (or a person), rain must not be sunny garden */
  Object.keys(STRONG_CLIP_TAGS).forEach(function(g){
    if(intentHas(info,g) && !STRONG_CLIP_TAGS[g].some(function(t){return clip.tags.indexOf(t)>-1;}))
      score-=22;
  });
  if(info.intent&&info.intent.animal&&clip.tags.indexOf("animal")===-1) score-=10;
  if(info.intent&&!info.intent.animal&&clip.tags.indexOf("animal")>-1) score-=14;
  if(intentHas(info,"cat")&&clip.tags.indexOf("dog")>-1) score-=30;
  if(intentHas(info,"dog")&&clip.tags.indexOf("cat")>-1) score-=30;
  if(intentHas(info,"family")&&(clip.tags.indexOf("man")>-1||clip.tags.indexOf("woman")>-1)
     &&clip.tags.indexOf("family")===-1&&clip.tags.indexOf("children")===-1&&clip.tags.indexOf("kids")===-1) score-=8;
  /* an old man must not appear in a young man's story, and vice versa */
  var elderlyClip=clip.tags.indexOf("elderly")>-1||clip.tags.indexOf("old")>-1;
  if(elderlyClip&&!intentHas(info,"elderly")) score-=18;
  if(!elderlyClip&&intentHas(info,"elderly")&&(clip.tags.indexOf("man")>-1||clip.tags.indexOf("woman")>-1)) score-=10;
  /* wedding/birthday clips only for wedding/birthday prompts */
  if(clip.tags.indexOf("wedding")>-1&&!intentHas(info,"wedding")) score-=26;
  if(clip.tags.indexOf("birthday")>-1&&!intentHas(info,"birthday")) score-=26;
  if(clip.tags.indexOf("baby")>-1&&!intentHas(info,"baby")&&!intentHas(info,"family")) score-=16;
  if(used&&used[clip.id]) score-=9;
  return score;
}
/* Scene focus: what THIS scene must show, from the prompt analysis.
   Opening = who+doing+where, Place = where+mood, Thoughts = feeling/theme,
   and so on — so a beach-sunset-family video can open on the beach, feel
   the sunset, and still show family togetherness in its family scene,
   instead of one global keyword fight picking one wrong clip for all. */
function sceneFocus(info,type,label){
  var it=info.intent||{}, kw=it.keywords||[];
  var core=[it.subject,it.subject2,it.action,it.place].filter(Boolean);
  var byLabel={
    "Opening":core.concat(kw),
    "Place":[it.place,it.mood].filter(Boolean).concat(kw),
    "Thoughts":kw.concat([it.theme,it.mood,"thinking",it.subject,it.action]),
    "Question":kw.concat([it.theme,it.mood,"future","hope","horizon"]),
    "Journey":[it.action,it.subject,it.place].filter(Boolean).concat(kw),
    "Calm":kw.concat([it.mood,"calm","peaceful","nature","happy"]),
    "Hope":kw.concat([it.theme,"future","hope","dream","horizon","happy"]),
    "Closing":core.concat(kw,[it.theme,it.mood])
  };
  var typeTags={promo:["shop","store","sale","business","shopping"],
    lesson:["lesson","education","study","student","books"],
    explainer:["explainer","business","technology","office","laptop"],
    listing:["house","home","property","listing","villa"],
    facts:["facts","amazing","nature","world"]}[type]||[];
  var focus=(byLabel[label]||core.concat(kw)).filter(Boolean);
  if(type!=="story") focus=focus.concat(typeTags);
  /* de-duplicate, keep order (earlier = more important) */
  var seen={},out=[];
  focus.forEach(function(t){ if(t&&!seen[t]){ seen[t]=1; out.push(t); } });
  return out;
}
/* ================= Relevance gate =================
   Every clip shown must PASS against this prompt's own meaning:
   subject / secondary subject / action / place / core noun / specific
   category / type. Hard exclusions remove unrelated categories outright
   (cricket never shows football, a cat never becomes a dog, clothes
   never show a shoe store, rain/snow/vehicles only when asked).
   A clip needs relevance >= 3 AND at least one core hit. If nothing
   passes, the gate reuses the best passing clip or shows neutral
   scenery with an honest note — never an unrelated video as success. */
var SUBJECT_EQUIV={children:["children","kids","child"],kids:["kids","children","child"],
  students:["students","student"],friends:["friends","people"],mother:["mother","woman"],
  father:["father","man"],bride:["bride","wedding","couple"],groom:["groom","wedding","couple"],
  guitarist:["guitarist","guitar","music"],baker:["baker","bakery"],
  scientist:["scientist","scientists","microscope"],fisherman:["fisherman","fishing"],
  chef:["chef","cooking"],swimmer:["swimmer","swimming"],runner:["runner","running"],
  horses:["horse","horses"],birds:["bird","birds"],workers:["workers","worker"],
  car:["car","driving"],"old man":["old","elderly"],"old woman":["old","elderly"],
  "young man":["man"],"young woman":["woman"],"police officer":["police","officer"]};
var ACTION_EQUIV={walking:["walking","walk"],running:["running","runner"],sitting:["sitting"],
  studying:["studying","study","reading"],reading:["reading","books","studying"],
  playing:["playing","play"],cooking:["cooking","cook"],travelling:["travel","travelling","journey"],
  driving:["driving","car"],thinking:["thinking","thought"],dancing:["dancing","dance"],
  singing:["singing","music"],teaching:["teaching","teacher"],fishing:["fishing","fisherman"],
  swimming:["swimming","swimmer"],shopping:["shopping","shop"],
  celebrating:["celebration","celebrating","party","birthday"],
  harvesting:["harvest","wheat","farmer"],graduating:["graduation","students","university","classroom"],
  building:["building","house","houses"],catching:["fishing","fish"],jumping:["jumping"],
  hunting:["hunting"],falling:["rain","snow"],treating:["doctor"],helping:["helping"],
  cycling:["cycling","bicycle"],proposing:["proposing","ring","couple","wedding"],
  riding:["riding"],flying:["flying","plane","bird"],yoga:["yoga"],
  exercising:["exercise","fitness","gym"],working:["working","work","office"],
  looking:["looking"],writing:["writing"],eating:["eating","food"],
  laughing:["happy"],smiling:["happy"],painting:["painting","art"],farming:["farming","farm","farmer"],
  standing:["standing"],sleeping:["sleeping"],takingoff:["plane","flying","airport"]};
var PLACE_EQUIV={garden:["garden","park"],park:["park","garden"],field:["field","grass","meadow"],
  jungle:["jungle","forest"],meadow:["meadow","field","grass"],sea:["sea","ocean","beach"],
  ocean:["ocean","sea","beach"],moon:["moon","sky"],laboratory:["laboratory","microscope","science"],
  mall:["mall","shopping","shop","store"],ice:["ice","snow","winter"],home:["home","house"],
  house:["house","home","houses"],school:["school","classroom","students"],
  university:["university","students","classroom"],college:["college","students"],
  kitchen:["kitchen","cooking"],library:["library","books"],stadium:["stadium","field"],
  pool:["pool","swimming"],gym:["gym","fitness"],market:["market","grocery","supermarket","shopping"],
  shop:["shop","store"],store:["store","shop"],restaurant:["restaurant","cafe","food"],
  cafe:["cafe","restaurant"],airport:["airport","plane"],station:["station","train"],
  playground:["playground","park","field"],farm:["farm","field","village"],
  village:["village","countryside"],city:["city","street"],street:["street","city","road"],
  road:["road","street","driving"],mountain:["mountain","hills"],forest:["forest","trees"],
  river:["river","water"],lake:["lake","water"],beach:["beach","sea","ocean","sand"],
  office:["office","work"]};
var SPECIFIC_GROUPS=["cat","dog","bird","horse","rain","snow","wedding","birthday","cricket",
  "car","train","plane","bus","cooking","family","beach","studying","shopping","shoes","clothes",
  "technology","yoga","swimming","dance","music","farmer","village","elderly","baby","couple",
  "scientist","bakery","river","night","garden","walking","running","thinking","future","dream",
  "work","school","home","city","mountain","travel","playing","sport","phone","classroom","teacher","fishing",
  "nature","dream","calm","motivational","romantic","morning","evening"];
function clipHasAny(clip,tags){ return (tags||[]).some(function(t){ return clip.tags.indexOf(t)>-1; }); }
function subjectTags(name){ return name?(SUBJECT_EQUIV[name]||[name]):[]; }
function clipRelevance(info,type,label,clip){
  var it=info.intent||{}, rel=0, core=false, hits={};
  var add=function(points,hit,name){ if(hit){ rel+=points; core=true; hits[name]=1; } };
  add(3,clipHasAny(clip,subjectTags(it.subject)),"subject");
  add(2,it.subject2&&clipHasAny(clip,subjectTags(it.subject2)),"subject2");
  add(2,it.action&&clipHasAny(clip,ACTION_EQUIV[it.action]||[it.action]),"action");
  add(2,it.place&&clipHasAny(clip,PLACE_EQUIV[it.place]||[it.place]),"place");
  (it.coreNouns||[]).forEach(function(cn){
    var def=CORE_NOUNS.filter(function(c){return c.name===cn;})[0];
    if(def) add(3,clipHasAny(clip,def.tags),"core");
  });
  var groupPoints=0;
  SPECIFIC_GROUPS.forEach(function(g){
    if(!intentHas(info,g)) return;
    var tags=STRONG_CLIP_TAGS[g]||[g];
    if(clipHasAny(clip,tags)&&groupPoints<4){ groupPoints+=2; core=true; hits[g]=1; }
  });
  rel+=groupPoints;
  var DISTINCTIVE=["rain","snow","wedding","birthday","cricket","cat","dog","cooking","swimming",
    "yoga","dance","car","train","plane","bird","horse","scientist","bakery","farmer","fishing",
    "technology","shopping","shoes","clothes","studying","family","beach","garden","village",
    "elderly","baby","couple","river","city","mountain","home","school","work","travel","music",
    "dream","motivational","future","thinking","walking","running","playing","calm","happy",
    "romantic","nature","morning","evening","night","sport"];
  if(DISTINCTIVE.some(function(g){ return hits[g]; })) rel+=2;
  if(it.theme&&clip.tags.indexOf(it.theme)>-1) rel+=1;
  if(it.mood&&clip.tags.indexOf(it.mood)>-1) rel+=1;
  var typeTags={promo:["shop","store","sale","business","shopping","customer"],
    lesson:["lesson","education","study","student","students","books","classroom","teacher"],
    explainer:["explainer","technology","computer","coding","software","laptop","phone","office","business"],
    listing:["house","home","property","listing","villa","apartment"],
    facts:["facts","nature","science","ocean","sea","mountain","city","sky","moon","river","beach","forest"]}[type]||[];
  add(2,type!=="story"&&clipHasAny(clip,typeTags),"type");
  if(type==="lesson"&&clipHasAny(clip,typeTags)) rel+=2;
  if(type==="promo"&&clipHasAny(clip,["shop","store","business","customer","restaurant","cafe","bakery","sale"])) rel+=2;
  return {rel:rel,core:core,hits:hits,pass:rel>=3&&core};
}
function clipEligible(info,type,clip){
  var it=info.intent||{};
  var commercial=type==="promo"||type==="listing"||hasCommercialIntent(info)||intentHas(info,"shoes");
  var propertyWanted=type==="listing"||intentHas(info,"home");
  var shoeWanted=intentHas(info,"shoes");
  var SHOE_CLIPS={sneaker:1,shoestore:1,shoeshop2:1,boots:1};
  var PROPERTY_CLIPS={villa:1,home:1,modernhouses:1,livingroom:1,kitcheninterior:1};
  var has=function(t){ return clip.tags.indexOf(t)>-1; };
  var any=function(list){ return clipHasAny(clip,list); };
  if(!commercial&&COMMERCIAL_CLIPS[clip.id]) return false;
  if(SHOE_CLIPS[clip.id]&&!shoeWanted) return false;
  if(PROPERTY_CLIPS[clip.id]&&!propertyWanted&&type!=="listing") return false;
  /* species: a cat is never a dog/horse/bird, and a pure animal prompt
     never becomes a people video */
  var species=["cat","dog","bird","horse","cow"].filter(function(sp){ return intentHas(info,sp)||it.subject===sp||it.subject===sp+"s"; });
  if(has("animal")){
    var clipSpecies=["cat","dog","bird","horse","cow"].filter(function(sp){ return has(sp)||has(sp+"s"); });
    if(!species.length&&!intentHas(info,"animal")&&!intentHas(info,"farmer")&&!intentHas(info,"fishing")) return false;
    if(species.length&&clipSpecies.length&&!clipSpecies.some(function(sp){ return species.indexOf(sp)>-1; })) return false;
    if(it.animal&&species.length&&!clipSpecies.length) return false;
  }
  if(it.animal&&species.length&&!has("animal")&&NEUTRAL_POOL.indexOf(clip.id)===-1) return false;
  if(it.animal&&!species.length&&any(["man","woman","girl","boy","family","friends","children","kids","people","person","couple","mother","baby"])
     &&NEUTRAL_POOL.indexOf(clip.id)===-1) return false;
  /* specific sport never shows a different sport */
  var namedSport=["cricket","football","tennis","basketball"].filter(function(sp){ return hasKey(info.lower,sp); });
  ["cricket","football","tennis","basketball"].forEach(function(sp){
    if(namedSport.length&&namedSport.indexOf(sp)===-1&&has(sp)) clip._blocked=true;
  });
  if(clip._blocked){ delete clip._blocked; return false; }
  if(intentHas(info,"swimming")&&any(["football","cricket","tennis"])) return false;
  if(intentHas(info,"yoga")&&any(["football","cricket","tennis","gym"])) return false;
  /* weather / vehicles only when asked */
  if(has("rain")&&!intentHas(info,"rain")) return false;
  if(has("snow")&&!intentHas(info,"snow")) return false;
  var vehicleWanted=["train","plane","bus","car"].filter(function(v){ return intentHas(info,v); });
  if(any(["train","railway"])&&vehicleWanted.indexOf("train")===-1
     &&!(intentHas(info,"travel")&&!vehicleWanted.length)) return false;
  if(any(["plane","airplane","airport"])&&vehicleWanted.indexOf("plane")===-1
     &&!(intentHas(info,"travel")&&!vehicleWanted.length)) return false;
  if(has("bus")&&vehicleWanted.indexOf("bus")===-1
     &&!(intentHas(info,"travel")&&!vehicleWanted.length)) return false;
  if((clip.id==="carroad"||clip.id==="drivingforest")&&vehicleWanted.indexOf("car")===-1
     &&!(intentHas(info,"travel")&&!vehicleWanted.length)) return false;
  /* celebrations / life stages only when asked */
  if(has("wedding")&&!intentHas(info,"wedding")) return false;
  if(has("birthday")&&!intentHas(info,"birthday")) return false;
  if(has("baby")&&!intentHas(info,"baby")) return false;
  if(has("couple")&&!intentHas(info,"couple")&&!intentHas(info,"wedding")&&!intentHas(info,"romantic")
     &&it.action!=="proposing") return false;
  if((has("elderly")||has("old"))&&!intentHas(info,"elderly")) return false;
  if(any(["children","kids"])&&!intentHas(info,"family")&&!intentHas(info,"school")
     &&!intentHas(info,"classroom")&&type!=="lesson"
     &&!/^(children|kids|child|boy|girl|family|mother|father|baby|teacher|students)$/.test(it.subject||"")) return false;
  if(has("family")&&!intentHas(info,"family")&&!intentHas(info,"baby")
     &&!/^(family|mother|father|children|kids|baby)$/.test(it.subject||"")) return false;
  /* gender: a man never becomes a lady, and vice versa */
  var manWanted=intentHas(info,"man")||/^(man|boy|father|grandfather|old man|young man|groom|fisherman)$/.test(it.subject||"");
  var womanWanted=intentHas(info,"woman")||/^(woman|girl|mother|grandmother|old woman|young woman|bride)$/.test(it.subject||"");
  if(manWanted&&!womanWanted&&!intentHas(info,"couple")&&!intentHas(info,"wedding")&&!intentHas(info,"family")
     &&any(["woman","girl","women"])&&!has("man")&&!has("boy")) return false;
  if(womanWanted&&!manWanted&&!intentHas(info,"couple")&&!intentHas(info,"wedding")&&!intentHas(info,"family")
     &&has("man")&&!any(["woman","girl","women"])) return false;
  /* category rooms: each only opens for its own prompt */
  var eduClip=any(["classroom","teacher","student","students","library"])||clip.id==="books"||clip.id==="studentreading";
  if(eduClip&&type!=="lesson"&&!intentHas(info,"studying")&&!intentHas(info,"school")
     &&!intentHas(info,"classroom")&&!intentHas(info,"teacher")&&!intentHas(info,"scientist")) return false;
  var cookClip=any(["chef","cooking","bakery","restaurant"])||clip.id==="grocery"||clip.id==="vegpan"||clip.id==="womanslicing";
  if(cookClip&&!intentHas(info,"cooking")&&!intentHas(info,"bakery")&&!intentHas(info,"coffee")
     &&!intentHas(info,"shopping")&&!(intentHas(info,"family")&&(it.place==="kitchen"||it.place==="home"))) return false;
  var shopClip=any(["shopping","supermarket","customer"])||clip.id==="shoppingbags";
  if(shopClip&&!intentHas(info,"shopping")&&!intentHas(info,"clothes")&&!intentHas(info,"shoes")
     &&type!=="promo") return false;
  var officeClip=["office","brainstorm","presentation","laptop","coding","phonehands"].indexOf(clip.id)>-1;
  if(officeClip&&type!=="explainer"&&type!=="promo"&&!intentHas(info,"work")&&!intentHas(info,"technology")
     &&!intentHas(info,"phone")&&!intentHas(info,"motivational")&&!intentHas(info,"scientist")) return false;
  var sportClip=any(["football","cricket","tennis","gym","yoga","swimming","swimmer"])||clip.id==="jogging"||clip.id==="manrunning"||clip.id==="runnerpark";
  if(sportClip&&!intentHas(info,"sport")&&!intentHas(info,"running")&&!intentHas(info,"yoga")
     &&!intentHas(info,"swimming")&&!intentHas(info,"motivational")) return false;
  var musicClip=any(["guitar","guitarist","dancing","dance"])||clip.id==="streetdance";
  if(musicClip&&!intentHas(info,"music")&&!intentHas(info,"dance")&&!intentHas(info,"wedding")
     &&!intentHas(info,"birthday")&&!intentHas(info,"party")) return false;
  var farmClip=["tractor","wheatharvest","cows"].indexOf(clip.id)>-1;
  if(farmClip&&!intentHas(info,"farmer")&&!(intentHas(info,"animal")&&clip.id==="cows")) return false;
  var beachClip=any(["beach","sea","ocean","sand"]);
  if(beachClip&&!intentHas(info,"beach")&&!intentHas(info,"evening")&&!intentHas(info,"couple")
     &&!intentHas(info,"fishing")&&!intentHas(info,"river")&&type!=="facts"&&type!=="listing"
     &&it.place!=="beach"&&it.place!=="sea"&&it.place!=="ocean"&&it.place!=="lake") return false;
  var scienceClip=any(["microscope","scientist","scientists","laboratory"]);
  if(scienceClip&&!intentHas(info,"scientist")&&type!=="lesson"&&type!=="facts") return false;
  if(clip.id==="grocery"&&!intentHas(info,"shopping")&&it.place!=="market"&&type!=="promo") return false;
  if(clip.id==="grocery"&&intentHas(info,"clothes")&&!intentHas(info,"cooking")) return false;
  /* named sport: only that sport's clips, no other sport activity */
  if(namedSport.length&&sportClip&&!namedSport.some(function(sp){ return has(sp); })) return false;
  if(intentHas(info,"wedding")&&any(["dancing","dance"])&&!any(["wedding","bride","groom","couple"])) return false;
  if(intentHas(info,"birthday")&&type==="story"&&any(["shop","store","supermarket","shopping"])) return false;
  if(intentHas(info,"birthday")&&type==="story"&&cookClip&&!any(["birthday","party","celebration","cake"])) return false;
  if(intentHas(info,"swimming")&&!any(["swimming","swimmer","pool","water","beach","sea","ocean"])
     &&!clipHasAny(clip,subjectTags(it.subject))
     &&NEUTRAL_POOL.indexOf(clip.id)===-1) return false;
  if(intentHas(info,"yoga")&&!any(["yoga","meditation","sunset","morning","deck","beach"])
     &&NEUTRAL_POOL.indexOf(clip.id)===-1) return false;
  if(intentHas(info,"fishing")&&["ocean","beachaerial","beachwalk","friendssunset","couplesunset"].indexOf(clip.id)>-1
     &&it.place!=="beach"&&it.place!=="sea"&&it.place!=="ocean") return false;
  /* activity rooms: dance/music/cooking/studying/swimming/yoga/running
     prompts stay with clips of that activity (or neutral scenery) */
  if(intentHas(info,"dance")&&!any(["dancing","dance","music","wedding","birthday","party"])
     &&NEUTRAL_POOL.indexOf(clip.id)===-1) return false;
  if(intentHas(info,"music")&&!intentHas(info,"dance")&&!any(["music","guitar","guitarist","dancing","dance"])
     &&NEUTRAL_POOL.indexOf(clip.id)===-1) return false;
  if(intentHas(info,"cooking")&&type==="story"&&!any(["cooking","cook","kitchen","food","chef","restaurant","cafe","bakery","grocery","market","vegetables"])
     &&NEUTRAL_POOL.indexOf(clip.id)===-1) return false;
  if(intentHas(info,"studying")&&!any(["studying","study","reading","books","student","students","library","classroom","teacher","education","school"])
     &&!(intentHas(info,"technology")&&any(["technology","computer","coding","software","laptop","phone"]))
     &&NEUTRAL_POOL.indexOf(clip.id)===-1) return false;
  if(intentHas(info,"swimming")&&any(["football","cricket","tennis","gym","yoga","running","runner","fitness"])) return false;
  if(intentHas(info,"yoga")&&any(["football","cricket","tennis","gym","swimming","running","runner"])) return false;
  if(has("yoga")&&!intentHas(info,"yoga")) return false;
  if(has("gym")&&it.place!=="gym"&&!hasKey(info.lower,"gym")&&!hasKey(info.lower,"workout")) return false;
  if(any(["swimming","swimmer","pool"])&&!intentHas(info,"swimming")&&it.place!=="pool") return false;
  if(it.place==="gym"&&(clip.id==="jogging"||clip.id==="runnerpark"||clip.id==="manrunning")) return false;
  if(it.place==="gym"&&sportClip&&!any(["gym","fitness","exercise","workout"])) return false;
  if(intentHas(info,"running")&&any(["football","cricket","tennis","gym","yoga","swimming"])) return false;
  /* wild animal subject: no other-species animal clip as a substitute */
  if(it.animal&&!species.length&&has("animal")) return false;
  /* construction: exterior context only, not a living-room interior */
  if(it.missingCore&&it.missingCore.some(function(c){return c.name==="construction";})
     &&["home","livingroom","kitcheninterior"].indexOf(clip.id)>-1) return false;
  if(type==="listing"&&!(has("property")||has("listing")
     ||["countryside","skyline","city","villagehills","villagetown"].indexOf(clip.id)>-1)) return false;
  if(type==="lesson"&&!any(["lesson","education","study","studying","student","students","books","classroom","teacher","library","reading","science","school","university"])
     &&!any(it.tags||[])) return false;
  if(type==="facts"){
    if(!any(["facts","nature","science","ocean","sea","mountain","city","sky","moon","animal","river","beach","forest","village","space"])
       &&!any(it.tags||[])) return false;
    /* facts about a place/thing do not become a people story */
    if(any(["man","woman","girl","family","friends","children","kids"])&&!it.subject&&!intentHas(info,"family")) return false;
  }
  if(type==="explainer"&&!any(["explainer","technology","computer","coding","software","laptop","phone","office","business","city"])
     &&!any(it.tags||[])) return false;
  if(type==="promo"){
    if(intentHas(info,"clothes"))
      return any(["clothes","fashion","bags"])||clip.id==="shoppingbags";
    if(intentHas(info,"coffee"))
      return any(["cafe","restaurant","bakery","food","chef","cooking"])&&clip.id!=="grocery";
    if(intentHas(info,"cooking")||intentHas(info,"bakery"))
      return any(["cooking","cook","kitchen","food","chef","restaurant","cafe","bakery","grocery","market","shop","store"]);
    if(intentHas(info,"shoes"))
      return any(["shoe","shoes","sneakers"])||clip.id==="storephone";
    if(intentHas(info,"school")||intentHas(info,"classroom"))
      return any(["school","student","students","classroom","teacher","education","books","library","study"]);
    if(intentHas(info,"home"))
      return any(["house","home","property","listing","apartment","living","kitchen"]);
    if(intentHas(info,"shopping"))
      return any(["shopping","shop","store","clothes","fashion","supermarket","market","customer","bags"]);
  }
  return true;
}
function rankClips(info,type,label,usedCount){
  var it=info.intent||{};
  var focus=sceneFocus(info,type,label);
  var eligible=CLIPS.filter(function(clip){ return clipEligible(info,type,clip); });
  var strongCount=eligible.filter(function(clip){
    return clipRelevance(info,type,label,clip).rel>=7;
  }).length;
  return eligible
    .map(function(clip){
      var r=clipRelevance(info,type,label,clip);
      var sc=Math.min(clipScore(clip,info,focus,null),18)+r.rel*4;
      if(it.missingCore&&it.missingCore.length){
        if(r.hits.subject) sc+=20;
        if(r.hits.place) sc+=10;
      }
      if(clipHasAny(clip,subjectTags(it.subject))) sc+=10;
      if(it.subject2&&clipHasAny(clip,subjectTags(it.subject2))) sc+=7;
      if(it.action&&clipHasAny(clip,ACTION_EQUIV[it.action]||[it.action])) sc+=8;
      if(it.place&&clipHasAny(clip,PLACE_EQUIV[it.place]||[it.place])) sc+=9;
      ["cricket","wedding","birthday","car","train","bird","horse","yoga","swimming","technology",
       "rain","cat","dog","cooking","family","beach","studying","shopping","shoes","clothes",
       "scientist","bakery","farmer","fishing"].forEach(function(g){
        var primary={car:["carroad","drivingforest"],train:["trainwindow","trainmoving"],
          plane:["planetakeoff"],bus:["buswindowgirl"],cricket:["cricketstadium"]}[g];
        if(intentHas(info,g)&&clip.tags.indexOf(g)>-1&&(!primary||primary.indexOf(clip.id)>-1))
          sc+=(label==="Opening"?26:20);
      });
      if(hasKey(info.lower,"football")&&clip.tags.indexOf("football")>-1) sc+=65;
      if(hasKey(info.lower,"cricket")&&clip.tags.indexOf("cricket")>-1) sc+=65;
      if(hasKey(info.lower,"tennis")&&clip.tags.indexOf("tennis")>-1) sc+=65;
      if(it.subject==="rain"&&clip.tags.indexOf("rain")>-1) sc+=25;
      if(intentHas(info,"snow")&&clip.tags.indexOf("snow")>-1) sc+=25;
      if(intentHas(info,"rain")&&clip.tags.indexOf("rain")>-1) sc+=10;
      if(intentHas(info,"technology")&&clipHasAny(clip,["coding","computer","software","programming"])) sc+=25;
      /* clip title words in the prompt are a strong exact signal:
         "tractor" -> Tractor clip, "teacher" -> Teacher clip */
      var titleBoost=0;
      clip.title.toLowerCase().split(/[^a-z]+/).forEach(function(w){
        if(w.length>=4&&hasKey(info.lower,w)) titleBoost+=10;
      });
      sc+=Math.min(titleBoost,30);
      if(it.action==="proposing"&&clipHasAny(clip,["couple","ring"])) sc+=25;
      if(intentHas(info,"baby")&&clip.tags.indexOf("baby")>-1) sc+=20;
      if(intentHas(info,"motivational")&&["manrunning","runnerpark","thinkingmountain","skyline","mountain"].indexOf(clip.id)>-1) sc+=15;
      if(label==="Thoughts"||label==="Question"){
        if(clipHasAny(clip,["thinking","thought","future","dream","hope","horizon"])) sc+=18;
        if(clipHasAny(clip,subjectTags(it.subject))) sc+=8;
        if(it.mood&&clip.tags.indexOf(it.mood)>-1) sc+=6;
      }
      if(label==="Place"&&it.place&&clipHasAny(clip,PLACE_EQUIV[it.place]||[it.place])) sc+=8;
      if(it.mood&&clip.tags.indexOf(it.mood)>-1) sc+=3;
      if(it.theme&&clip.tags.indexOf(it.theme)>-1) sc+=3;
      if(usedCount&&usedCount[clip.id]){
        /* Repeating the one exact clip beats showing a wrong clip.
           The more relevant a clip is, the smaller its repeat penalty. */
        var penalty=strongCount<=1?18:strongCount===2?30:(r.rel>=7?45:r.rel>=5?55:65);
        sc-=penalty*usedCount[clip.id];
      }
      return {clip:clip,score:sc,rel:r.rel,core:r.core,pass:r.pass,hits:r.hits};
    }).sort(function(a,b){ return b.score-a.score; });
}
function missingCoreNote(info){
  var it=info.intent||{};
  if(!it.missingCore||!it.missingCore.length) return "";
  return "Exact subject not in the library yet: no "+it.missingCore.map(function(c){return c.label;}).join(" / ")+
    " clip — showing the closest neutral/context clip, not an unrelated video. Upload yours or press Change clip.";
}
function matchClips(info, type, count, script){
  var it=info.intent||{};
  var used={}, usedCount={}, ids=[], notes=[], relevance=[], gate=[];
  var known=!!(it.subject||it.action||it.place||(it.groups&&it.groups.length)||(it.coreNouns&&it.coreNouns.length));
  var bestPassing=null;
  for(var n=0;n<count;n++){
    var label=script&&script[n]?script[n].label:"";
    var ranked=known?rankClips(info,type,label,usedCount):[];
    var passing=ranked.filter(function(r){
      if(!r.pass) return false;
      if(intentHas(info,"rain")&&r.clip.tags.indexOf("rain")===-1&&r.rel<5
         &&NEUTRAL_POOL.indexOf(r.clip.id)===-1) return false;
      if(intentHas(info,"running")&&!clipHasAny(r.clip,["running","runner","fitness"])&&r.rel<9
         &&NEUTRAL_POOL.indexOf(r.clip.id)===-1) return false;
      if(intentHas(info,"baby")&&r.clip.tags.indexOf("baby")===-1&&r.rel<10
         &&NEUTRAL_POOL.indexOf(r.clip.id)===-1) return false;
      if(intentHas(info,"fishing")&&!clipHasAny(r.clip,["fishing","fisherman","fish","river","lake","water"])&&r.rel<9
         &&NEUTRAL_POOL.indexOf(r.clip.id)===-1) return false;
      var vehicleWanted2=["train","plane","bus","car"].filter(function(v){ return intentHas(info,v); });
      if(vehicleWanted2.length&&!clipHasAny(r.clip,["train","plane","bus","car","driving","railway","airport"])&&r.rel<10
         &&NEUTRAL_POOL.indexOf(r.clip.id)===-1) return false;
      /* Exact subject missing: action alone (a man walking) is not a
         closest clip for an astronaut. Require place/subject/context
         or neutral scenery. */
      if(it.missingCore&&it.missingCore.length
         &&NEUTRAL_POOL.indexOf(r.clip.id)===-1
         &&!r.hits.place&&!r.hits.subject&&!r.hits.subject2
         &&!r.hits.rain&&!r.hits.snow&&!r.hits.beach&&!r.hits.city
         &&!r.hits.nature&&!r.hits.school&&!r.hits.classroom) return false;
      return true;
    });
    var best=passing[0]||null;
    if(best&&(!bestPassing||best.rel>bestPassing.rel)) bestPassing=best;
    if(!best){
      /* Gate blocked everything: reuse the best passing clip from an
         earlier scene, else neutral scenery only — with an honest note. */
      if(bestPassing&&bestPassing.rel>=5){
        ids.push(bestPassing.clip.id);
        usedCount[bestPassing.clip.id]=(usedCount[bestPassing.clip.id]||0)+1;
        relevance.push(bestPassing.rel); gate.push("reuse");
        notes.push(missingCoreNote(info));
        continue;
      }
      var fallback={lesson:["student","books","classroomhands","studentreading","librarycorridor"],
                    facts:["skyline","mountain","ocean","citynight","riverrocks"],
                    promo:["office","laptop","city","skyline","storephone"],
                    listing:["villa","home","modernhouses","livingroom","kitcheninterior"],
                    explainer:["coding","laptop","phonehands","office","city"]}[type]||NEUTRAL_POOL;
      /* unknown / missing-core prompts: neutral scenery, never a
         type-default or person clip presented as the result */
      if(!known||(it.missingCore&&it.missingCore.length)) fallback=NEUTRAL_POOL;
      var pick=null;
      for(var f=0;f<fallback.length;f++){ if(!used[fallback[f]]){ pick=fallback[f]; break; } }
      if(!pick) pick=fallback[n%fallback.length];
      ids.push(pick); used[pick]=1; usedCount[pick]=(usedCount[pick]||0)+1;
      relevance.push(0); gate.push("neutral");
      notes.push(missingCoreNote(info)||
        ("No close clip for "+(it.subject?("a "+it.subject):("“"+info.topic+"”"))+
         " in the library yet — showing neutral scenery only, not an unrelated video. Upload yours or press Change clip."));
      continue;
    }
    ids.push(best.clip.id); used[best.clip.id]=1;
    usedCount[best.clip.id]=(usedCount[best.clip.id]||0)+1;
    relevance.push(best.rel); gate.push("pass");
    var missing=[];
    if(type==="story"&&(label==="Opening"||n===0)){
      if(it.subject&&!clipHasAny(best.clip,subjectTags(it.subject))
         &&best.clip.tags.indexOf("person")===-1&&best.clip.tags.indexOf("people")===-1)
        missing.push("no "+it.subject+" is visible");
      else if(it.subject&&!clipHasAny(best.clip,subjectTags(it.subject))
         &&/^(man|woman|girl|boy|cat|dog|family|children)$/.test(it.subject))
        missing.push("the "+it.subject+" is not clearly visible");
      if(it.place&&!clipHasAny(best.clip,PLACE_EQUIV[it.place]||[it.place]))
        missing.push("the "+it.place+" is not shown exactly");
      ["rain","snow","cricket","football","wedding","birthday","cat","dog","yoga","swimming",
       "dance","music","cooking","shopping","shoes","clothes","technology","farmer","fishing",
       "beach","garden","city","village","family","baby","elderly","couple","scientist","bakery",
       "train","car","plane","bus","bird","horse"].forEach(function(g){
        var wanted=g==="football"?hasKey(info.lower,"football"):intentHas(info,g);
        if(g==="dance"&&intentHas(info,"wedding")) wanted=false;
        if(g==="music"&&(intentHas(info,"wedding")||intentHas(info,"dance"))) wanted=false;
        if(g==="family"&&(it.animal||/^(children|kids|child)$/.test(it.subject||"")||it.subject2==="children")) wanted=false;
        var tags=g==="football"?["football"]:(STRONG_CLIP_TAGS[g]||[g]);
        if(wanted&&!clipHasAny(best.clip,tags)) missing.push("the "+g+" is not shown exactly");
      });
    }
    missing=missing.filter(function(m,i){ return missing.indexOf(m)===i; });
    notes.push(missingCoreNote(info)||(missing.length
      ? "Closest real clip for this scene — "+missing.join(" and ")+". Upload yours or press Change clip if you want it exact."
      : ""));
  }
  return {ids:ids,notes:notes,relevance:relevance,gate:gate};
}


/* ================= Regression tests (do not remove) =================
   68 random prompts: people, animals, places, actions, jobs, promos,
   lessons, facts, Roman Urdu, misspellings, unusual combos.
   Each case: [prompt, goodTags, badTags, expectNoteEveryScene]
   A case passes when every clip has a good tag (or is neutral scenery
   with an honest note), no clip has a bad tag, and missing-core cases
   carry the exact-subject note on every scene.
   Run in the browser console: __invikiSelfTest()
   Gate: relevance >= 3 + a core hit (subject/action/place/core noun/
   specific category/type); unrelated categories hard-excluded in
   clipEligible(); exact subject missing -> neutral/context + note. */
var INViki_TESTS=[
["a man is walking in the garden and think about his future",["man","walking","garden","thinking","future"],["shoe","wedding","birthday","cat","dog"],0],
["a woman cooking biryani in the kitchen for her family",["cooking","kitchen","woman","family"],["shoe","wedding"],0],
["a cat playing with a ball at home",["cat","kitten"],["dog","shoe"],0],
["a dog running in the park with children",["dog"],["cat","shoe","wedding"],0],
["rain falling on a city street at night",["rain"],["shoe","wedding","cat"],0],
["a girl riding a bicycle to school in the morning",["girl","school","classroom","student","children"],["shoe","wedding","dog"],1],
["an astronaut walking on the moon",["moon","sky","night","garden","park","forest"],["shoe","wedding","cat","dog","office"],1],
["a fisherman catching fish in a river at sunset",["fishing","fisherman","river","lake","water"],["shoe","wedding"],0],
["old man sitting on a bench thinking about his past",["old","elderly","man"],["shoe","wedding"],0],
["children playing football in a stadium",["football","children","kids","stadium"],["cricket","tennis","shoe"],0],
["cricket match in a big stadium, crowd cheering",["cricket","stadium"],["football","tennis"],0],
["a bride and groom dancing at their wedding",["wedding","bride","groom","couple"],["shoe","birthday"],0],
["birthday party with cake and friends",["birthday","cake","friends","party","dancing"],["wedding","shoe"],0],
["farmer harvesting wheat in his field with a tractor",["farmer","tractor","wheat","field","village"],["shoe","wedding"],0],
["a teacher teaching students in a classroom",["teacher","classroom","student","students"],["shoe","chef"],0],
["student reading a book in the library",["student","studying","reading","books","library"],["shoe","chef"],0],
["a man driving a car on a mountain road",["car","driving","road","city","mountain","nature"],["train","plane","shoe"],0],
["train journey through green hills",["train","journey","mountain","nature","hills"],["plane","shoe"],0],
["plane taking off from the airport",["plane","airport"],["train","car","shoe"],0],
["a woman doing yoga at sunrise on the beach",["yoga","woman","sunset","morning"],["football","shoe"],0],
["a man swimming in a pool",["swimming","swimmer","pool"],["football","tennis","shoe"],0],
["girl dancing in the street with music",["dancing","dance","music","street"],["wedding","shoe"],0],
["a guitarist playing a song for friends",["guitar","guitarist","music","dancing"],["football","shoe","children"],0],
["ek aadmi bagh mein chal raha hai aur apne mustaqbil ke baare mein soch raha hai",["man","walking","garden","thinking","future"],["shoe","wedding","cat"],0],
["ek ladki barish mein bheeg rahi hai",["rain","girl","woman"],["shoe","wedding"],0],
["billi ghar mein khel rahi hai",["cat","kitten"],["dog","shoe"],0],
["mera kapron ki dukaan hai, 50% sale hai, order karein",["clothes","fashion","bags","shopping"],["shoe","shoes","sneakers"],0],
["house for sale, 4 bedroom family home, book a visit",["house","home","property","listing","villa","apartment","living","kitchen"],["shoe","wedding"],0],
["my shoe shop is having a big sale, 30% off sneakers",["shoe","shoes","shop","store","sneakers"],["wedding","cat"],0],
["amazing facts about the ocean",["ocean","sea","beach","water"],["man","woman","family","friends","shoe"],0],
["science lesson about photosynthesis for class 6",["classroom","teacher","student","books","studying","education"],["shoe","chef"],0],
["how to make a website with coding",["coding","laptop","computer","technology","phone","software"],["shoe","chef","scientist"],0],
["a lion hunting in the jungle",["forest","nature","trees","river","mountain","garden","park"],["man","woman","shoe","dog","cat"],1],
["a penguin sliding on ice in snow",["snow","winter","forest"],["shoe","man","woman"],1],
["a baby elephant playing in water",["garden","park","nature","mountain","ocean","water"],["baby","mother","children","shoe"],1],
["a doctor treating a patient in a hospital",["garden","park","nature","mountain","ocean"],["shoe","student","office","chef"],1],
["a firefighter putting out a fire",["garden","park","nature","mountain","ocean"],["shoe","student","office"],1],
["a police officer directing traffic",["city","street","traffic","night","sky"],["shoe","wedding"],1],
["a chef making pizza in a restaurant",["chef","cooking","restaurant","food","kitchen","vegetables"],["shoe","wedding"],0],
["a woman buying vegetables at the market",["grocery","market","shopping","woman","vegetables","supermarket"],["shoe","wedding"],0],
["couple walking on the beach at sunset holding hands",["couple","beach","sunset","walking","ocean","friends"],["wedding","shoe"],0],
["a boy flying a kite in a field",["boy","children","kids","field","village","countryside","grass"],["tractor","wheat","shoe"],1],
["horses running across a meadow",["horse","horses"],["man","woman","shoe","dog"],0],
["birds flying over the sea at dawn",["bird","birds","sea","ocean","flying"],["shoe","man"],0],
["a sad man alone in the rain thinking about his life",["rain","thinking","man","calm"],["shoe","wedding","woman"],0],
["motivational video, never give up, work hard for success",["future","hope","horizon","running","mountain","city","dream","thinking"],["shoe","wedding","cat"],0],
["ek kisan khet mein tractor chala raha hai",["farmer","tractor","wheat","village","field"],["shoe","wedding"],0],
["bachay park mein football khel rahe hain",["children","kids","park","football","family","playing"],["cricket","tennis","shoe"],0],
["a womna walkng in teh gardn",["woman","walking","garden","park"],["man","shoe"],0],
["a man is runing in the mornig",["man","running","runner","morning"],["woman","shoe","football"],0],
["my restaurant promo, fresh food, order now, 20% off",["chef","restaurant","food","cooking","kitchen","grocery","vegetables"],["shoe","wedding"],0],
["a scientist looking through a microscope in a laboratory",["scientist","scientists","microscope","laboratory"],["shoe","student"],0],
["a woman shopping for clothes in a mall",["woman","shopping","clothes","fashion","bags","supermarket"],["shoe","shoes"],0],
["family picnic in the park on a sunny day",["family","children","kids","park","sunset","mother"],["shoe","wedding","kitchen"],0],
["a man fishing alone by a lake in the evening",["fishing","fisherman","man","lake","water","evening"],["shoe","wedding","ocean"],0],
["snow falling in a forest in winter",["snow","forest","winter"],["shoe","man","woman"],0],
["a girl reading a book under a tree",["student","reading","books","studying","library"],["shoe","chef"],0],
["workers building a house in a village",["village","countryside","houses","house","nature"],["living","kitchen","shoe"],1],
["a mother playing with her baby at home",["baby","mother","family","home","child"],["shoe","wedding"],0],
["friends celebrating new year with fireworks in the city",["friends","dancing","city","street","sky","night","celebration"],["birthday","wedding","shoe"],1],
["a dolphin jumping out of the ocean",["ocean","sea","beach","water","waves"],["man","woman","friends","family","shoe"],1],
["a robot helping people in a hospital",["garden","park","nature","mountain","ocean"],["office","chef","shoe","student"],1],
["a man proposing to a woman in a garden",["couple","man","woman","garden","park","walking"],["wedding","shoe","runner"],0],
["students graduating from university, throwing caps",["students","classroom","teacher","school","education","student"],["shoe","chef"],1],
["a baker making bread in a bakery early morning",["chef","bakery","baker","bread","cooking","food"],["shoe","wedding"],0],
["a swimmer winning a race in the pool",["swimming","swimmer","pool"],["shoe","running","football"],0],
["gaari pahar ki sarak par chal rahi hai",["car","driving","road","city","forest"],["train","plane","shoe"],0],
["shadi mein dulhan aur dulha nach rahe hain",["wedding","bride","groom","couple"],["shoe","birthday"],0]
];
function invikiSelfTest(){
  var failures=[], passed=0;
  INViki_TESTS.forEach(function(tc){
    var prompt=tc[0], good=tc[1], bad=tc[2], expectNote=tc[3];
    var info=parsePrompt(prompt), type=detectType(info);
    var script=buildScript(info,type,5);
    var m=matchClips(info,type,5,script);
    var problems=[];
    m.ids.forEach(function(id,i){
      var clip=clipById(id);
      var hasGood=good.some(function(t){ return clip.tags.indexOf(t)>-1; });
      var isNeutral=NEUTRAL_POOL.indexOf(id)>-1;
      if(!hasGood&&!(isNeutral&&m.notes[i])) problems.push("scene "+(i+1)+" irrelevant clip "+id);
      bad.forEach(function(t){
        if(clip.tags.indexOf(t)>-1) problems.push("scene "+(i+1)+" forbidden tag "+t+" in "+id);
      });
      if(expectNote&&!m.notes[i]) problems.push("scene "+(i+1)+" missing exact-subject note");
    });
    if(problems.length) failures.push({prompt:prompt,type:type,clips:m.ids,problems:problems});
    else passed++;
  });
  return {pass:passed,total:INViki_TESTS.length,failures:failures};
}
if(typeof window!=="undefined") window.__invikiSelfTest=invikiSelfTest;

/* ================= What Inviki understood (shown to the user) ================= */
function understoodText(info,type){
  var it=info.intent||{};
  var typeName={story:"Story / everyday scene",promo:"Promo / ad",lesson:"Lesson",
    explainer:"Explainer",listing:"House listing",facts:"Facts video"}[type]||type;
  var parts=[];
  if(type==="story"){
    var article=/^(people|children|kids|friends|boys|girls|men|women|students|horses|birds|workers|rain|snow|cricket)$/.test(it.subject||"")?""
      :/^(old|office|astronaut|elephant)/.test(it.subject||"")?"an ":"a ";
    var who=it.subject?(article+it.subject):null;
    var doing=it.action?((ACTION_FORMS[it.action]||{}).ing||it.action):null;
    var prep=/^(beach|sea|ocean)$/.test(it.place||"")?"at the ":it.place==="home"?"at ":/^(field|road|street|playground|moon|ice)$/.test(it.place||"")?"on the ":/^(river|lake|waterfall)$/.test(it.place||"")?"by the ":"in the ";
    var where=it.place?(prep+it.place):null;
    var main=[who,doing,where].filter(Boolean).join(" ");
    if(main && !who && !doing && info.topic.toLowerCase().indexOf((it.place||"~~~"))===-1) main=info.topic+" "+main;
    else if(main && !who && !doing) main=info.topic;
    if(main) parts.push(main);
    if(it.subject2 && it.subject2!==it.subject && !/^(person|people|fish)$/.test(it.subject2))
      parts.push("with "+(/^(children|kids|friends|people|boys|girls|men|women|students|horses|birds|workers|family)$/.test(it.subject2)?"":"a ")+it.subject2);
    if(intentHas(info,"wedding")&&it.subject!=="bride"&&it.subject!=="groom"&&it.subject!=="couple")
      parts.push("a wedding celebration");
    if(intentHas(info,"birthday")) parts.push("a birthday celebration");
    if(it.actions&&it.actions.length>1){
      var second=it.actions.filter(function(a){ return a!==it.action; })[0];
      if(second&&!(second==="thinking"&&it.theme))
        parts.push("also "+(((ACTION_FORMS[second]||{}).ing)||second));
    }
    if(intentHas(info,"rain")&&it.subject!=="rain"&&parts.join(" ").indexOf("rain")===-1) parts.push("in the rain");
    if(intentHas(info,"evening")&&parts.join(" ").indexOf("sunset")===-1&&parts.join(" ").indexOf("evening")===-1) parts.push(hasKey(info.lower,"sunset")?"at sunset":"in the evening");
    if(intentHas(info,"morning")&&parts.join(" ").indexOf("morning")===-1) parts.push("in the morning");
    if(it.theme) parts.push("thinking about "+(it.possessive||"their")+" "+it.theme);
    if(intentHas(info,"motivational")){
      if(it.subject) parts=["a motivational story about a "+it.subject+((/never gives? up/.test(info.lower))?" who never gives up":"")];
      else{
        parts=["a motivational video"];
        if((/never gives? up/.test(info.lower))) parts.push("never give up");
        if(intentHas(info,"dream")) parts.push("work hard for success");
      }
    }
    if(!parts.length) parts.push(info.topic);
  }else{
    var cleanTopic=info.topic.replace(/\s+,/g,",")
      .replace(/\bmera\b/gi,"your").replace(/\bmeri\b/gi,"your")
      .replace(/kapron ki dukaan/gi,"clothes shop").replace(/kapray ki dukaan/gi,"clothes shop")
      .replace(/\bdukaan\b/gi,"shop").replace(/\bdukan\b/gi,"shop")
      .replace(/\b(hai|hain)\b/gi,"").replace(/\s+,/g,",").replace(/,+\s*$/,"").replace(/\s+/g," ").trim();
    parts.push(cleanTopic);
    if(info.discount) parts.push(info.discount+"% off");
    if(info.bedrooms) parts.push(info.bedrooms+" bedrooms");
  }
  var meta=[typeName];
  if(it.mood) meta.push(it.mood+" mood");
  meta.push((it.language||"English")+" prompt");
  if(it.missingCore&&it.missingCore.length)
    meta.push("exact "+it.missingCore.map(function(c){return c.label;}).join(" / ")+" clip not in library yet — closest clips shown with a note");
  return { main:parts.join(", "), meta:meta.join(" · ") };
}

/* ================= Typed public API ================= */
export type VideoType = "story" | "promo" | "lesson" | "explainer" | "listing" | "facts";
export interface Clip { id: string; title: string; tags: string[] }
export interface Scene {
  label: string; on: string; voice: string; clipId: string;
  clipTitle: string; note: string; duration: number; relevance: number; gate: string;
}
export interface JobFields { brand: string; price: string; location: string; phone: string }
export interface VideoPlan {
  prompt: string; type: VideoType; title: string; topic: string;
  understood: { main: string; meta: string };
  keywords: string[]; mood: string | null; scenes: Scene[];
  totalDuration: number; socialText: string;
}
export const CLIP_CATALOG: Clip[] = CLIPS;
export function getClip(id: string): Clip { return clipById(id); }
export function clipVideoSrc(id: string): string { return clipSrc(id); }
export function clipPosterSrc(id: string): string { return clipPoster(id); }
export function runEngineSelfTest() { return invikiSelfTest(); }

/** Alternative clips for a scene, through the same relevance gate. */
export function alternativeClips(prompt: string, type: VideoType, label: string, excludeId: string): Clip[] {
  const info = parsePrompt(prompt);
  const ranked = rankClips(info, type, label, {});
  return ranked.filter((r: any) => r.pass && r.clip.id !== excludeId).slice(0, 8).map((r: any) => r.clip);
}

export function buildSocialTextFor(plan: { prompt: string; type: VideoType; topic: string }, job: JobFields): string {
  const info = parsePrompt(plan.prompt);
  const type = plan.type;
  const lines: string[] = [];
  const hook = ({
    story: cap(info.raw.replace(/[\s.]+$/, "")) + ".",
    promo: cap(info.topic) + " — don't miss this!",
    lesson: "Today we learn: " + info.topic + " — explained step by step in simple words.",
    explainer: cap(info.topic) + ", explained simply.",
    listing: cap(info.topic) + " — now available. Book your visit today!",
    facts: "Amazing facts about " + info.topic + " that will surprise you!",
  } as Record<string, string>)[type] || cap(info.topic);
  lines.push(hook);
  if (type === "promo" && info.discount && !job.price) lines.push(info.discount + "% OFF — limited time only.");
  if (job.brand) lines.push(job.brand + (job.price ? " · " + job.price : ""));
  else if (job.price) lines.push(job.price);
  if (job.location) lines.push("Location: " + job.location);
  if (job.phone) lines.push("Call / WhatsApp: " + job.phone);
  const tags: string[] = []; const seen: Record<string, number> = {};
  const addTag = (t: string) => { t = "#" + t.replace(/[^A-Za-z0-9]/g, ""); if (t.length > 2 && !seen[t.toLowerCase()]) { seen[t.toLowerCase()] = 1; tags.push(t); } };
  info.topic.split(/\s+/).forEach((w: string) => {
    if (/^(my|our|the|for|and|with|near|how|works|about|sale|off)$/i.test(w)) return;
    if (w.length >= 4) addTag(cap(w.toLowerCase()));
  });
  const catTags: Record<string, string[]> = { shoe:["ShoeShop","Sneakers","Sale"],food:["FoodLovers","Restaurant"],house:["HouseForSale","Property","RealEstate"],ocean:["OceanFacts","AmazingFacts"],education:["LearnEveryDay","Education","Students"],fitness:["Fitness","HealthyLife"],business:["SmallBusiness","GrowYourBusiness"],facts:["AmazingFacts","DidYouKnow"],garden:["Garden","Nature","Peaceful"],walking:["Walking","NatureWalk"],thinking:["Thinking","Future","Life"],people:["EverydayLife"],cat:["CatLovers","CuteCat","Pet"],dog:["DogLovers","HappyDog","Pet"],rain:["Rain","RainyDay","CityLife"],family:["FamilyTime","Together"],travel:["Travel","Journey","TrainJourney"],wedding:["Wedding","BrideAndGroom","Shadi"],birthday:["Birthday","HappyBirthday","Celebration"],village:["VillageLife","FarmLife"],bird:["Birds","Nature"],horse:["Horse","Nature"],technology:["Technology","Coding"],car:["RoadTrip","Driving"],cricket:["Cricket","MatchDay"],elderly:["LifeStories","Respect"],couple:["CoupleGoals","Romantic"],shop:["ShopLocal","Sale","SmallBusiness"] };
  let catHits = 0;
  for (let c = 0; c < CATEGORY_POOLS.length && catHits < 2; c++) {
    const cat = CATEGORY_POOLS[c];
    if (cat.keys.some((k: string) => hasKey(info.lower, k))) { (catTags[cat.name] || []).forEach(addTag); catHits++; }
  }
  (({ story:["Story","EverydayMoments"],promo:["Promo","ShopLocal"],lesson:["Education"],explainer:["Explained","HowTo"],listing:["HouseForSale","Property"],facts:["AmazingFacts"] } as Record<string,string[]>)[type] || []).forEach(addTag);
  addTag("Inviki"); addTag("PromptToVideo"); addTag("FreeVideo");
  lines.push(""); lines.push(tags.slice(0, 10).join(" "));
  return lines.join("\n");
}

/**
 * Generate a complete scene plan from a prompt — coding-based generation.
 * Type "auto" detects from the prompt's own words; a manual type that
 * disagrees with a clear prompt signal is overridden by the prompt.
 */
export function generatePlan(
  prompt: string,
  options: { type?: VideoType | "auto"; duration?: number; job?: JobFields } = {}
): VideoPlan {
  const raw = prompt.trim();
  const info = parsePrompt(raw);
  const detected: VideoType = detectType(info);
  const selected = options.type ?? "auto";
  const type: VideoType = selected === "auto" ? detected
    : selected !== detected && hasStrongTypeSignal(info) ? detected : selected;
  const dur = options.duration ?? 30;
  const count = dur === 15 ? 3 : dur === 30 ? 5 : 8;
  const script = buildScript(info, type, count);
  const matched = matchClips(info, type, count, script);
  const base = Math.floor(dur / count), rem = dur - base * count;
  const scenes: Scene[] = script.map((s: any, i: number) => ({
    label: s.label, on: s.on, voice: s.voice,
    clipId: matched.ids[i], clipTitle: clipById(matched.ids[i]).title,
    note: matched.notes[i] || "", duration: base + (i < rem ? 1 : 0),
    relevance: matched.relevance[i] ?? 0, gate: matched.gate[i] ?? "",
  }));
  const typeName = ({ story:"Story",promo:"Promo",lesson:"Lesson",explainer:"Explainer",listing:"Listing",facts:"Facts" } as Record<string,string>)[type];
  const job = options.job ?? { brand: "", price: "", location: "", phone: "" };
  return {
    prompt: raw, type, topic: info.topic,
    title: (type === "story" ? script[0].on : cap(info.topic)) + " — " + typeName,
    understood: understoodText(info, type),
    keywords: (info.intent?.keywords ?? []).slice(0, 8),
    mood: info.intent?.mood ?? null,
    scenes, totalDuration: dur,
    socialText: buildSocialTextFor({ prompt: raw, type, topic: info.topic }, job),
  };
}
