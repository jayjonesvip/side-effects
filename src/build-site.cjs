const fs=require('fs')
fs.mkdirSync('meridian',{recursive:true})
fs.writeFileSync('meridian/index.html','<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../morbigen/index.html"><title>Morbigen Therapeutics</title><a href="../morbigen/index.html">Morbigen Therapeutics</a>')
fs.mkdirSync('morbigen',{recursive:true})
fs.copyFileSync(__dirname+'/morbigen.html','morbigen/index.html')
const powerKeys=require('./reward-tiers.json').flatMap(([,keys])=>keys)
const fileVersion=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,10)
const styleVersion=fileVersion('site.css')
const base=process.argv[2]?new URL(process.argv[2].replace(/\/?$/,'/')):null
if(base&&!['http:','https:'].includes(base.protocol))throw Error('Use the public website URL')
const url=path=>base?new URL(path,base).href:path
const playLabel='<svg viewBox="0 0 16 18" aria-hidden="true"><path d="M1 0v18l15-9z"/></svg>Play now'
const cta='<a class="button" href="play.html">'+playLabel+'</a>'
const brand='<a class="brand" href="index.html" aria-label="Side Effects home"><img src="assets/vial.svg" alt="">SIDE <span>EFFECTS</span></a>'
const art='<img class="keyart" src="assets/side-effects.webp" alt="Jack Mercer throws an electrified punch as Morbigen agents close in against the Cleveland skyline." fetchpriority="high" width="1774" height="887">'
const game={ '@context':'https://schema.org','@type':'VideoGame',name:'Side Effects',inLanguage:'en',genre:['Beat ’em up','Arcade'],gamePlatform:'Web browser',playMode:'https://schema.org/SinglePlayer',operatingSystem:'Any',applicationCategory:'GameApplication',isAccessibleForFree:true,description:'Fight through Cleveland as Jack Mercer. Time your punches, collect fifteen different powers and reach Morbigen HQ after 45 bounty hunters and three street bosses.',image:url('assets/share.jpg'),url:url('play.html')}
function page(story,content){
 const title=story?'Friday Night | Side Effects Comic #1':'Side Effects | Free One-Button Beat ’Em Up Game'
 const desc=story?'Read Jack Mercer’s origin story in seven comic pages. Discover the truth about Serum-9, then join Jack on the streets of Cleveland in Side Effects.':'Play Side Effects, a free one-button beat ’em up set in Cleveland. Time your punches, unleash fifteen superpowers and fight your way to Morbigen HQ in your browser.'
 const file=story?'story.html':'index.html'
 const data=story?{'@context':'https://schema.org','@type':'WebPage',name:title,description:desc,about:game,url:url(file)}:game
 fs.writeFileSync(file,`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#090a14">
<meta name="robots" content="index,follow,max-image-preview:large">
${base?'<link rel="canonical" href="'+url(story?file:'')+'">':''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Side Effects">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
${base?'<meta property="og:url" content="'+url(story?file:'')+'">':''}
<meta property="og:image" content="${url('assets/share.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Jack Mercer battling Morbigen agents in Cleveland">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${url('assets/share.jpg')}">
<link rel="icon" href="assets/vial.svg" type="image/svg+xml">
<link rel="preload" href="assets/BlackOpsOne.ttf" as="font" type="font/ttf" crossorigin>
<style>[hidden]{display:none!important}</style>
<link rel="stylesheet" href="site.css?v=${styleVersion}">
<script type="application/ld+json">${JSON.stringify(data)}</script>
</head>
<body>
<header><div class="wrap">${brand}
<nav aria-label="Main"><a href="${story?'index.html':''}#how-to-play">How to play</a><a data-comic href="story.html"${story?' aria-current="page"':''}>Backstory</a>${cta}</nav></div></header>
<main>${content}</main>
<footer><div class="wrap"><span>Side Effects · Contains graphic arcade violence</span><a href="morbigen/index.html">Morbigen Therapeutics</a><a href="${story?'index.html':'story.html'}">${story?'Back to home':'Read the comic'} →</a></div></footer>
<script>
function showProgress(){
 const powers=${JSON.stringify(powerKeys)}
 let found=[]
 try{const saved=JSON.parse(localStorage.sideEffectsPowers);if(Array.isArray(saved))found=saved}catch{}
 const total=powers.filter(key=>found.includes(key)).length
 document.querySelectorAll('[data-unstable]').forEach(el=>el.hidden=total!==powers.length)
 document.querySelectorAll('[data-remaining]').forEach(el=>{
  el.hidden=total===powers.length
  el.textContent='Unlock Unstable • '+total+' / '+powers.length+' powers found'
 })
 let endings=0,best=0
 try{endings=Number(localStorage.meridianEndings)&15;best=Number(localStorage.rampageBest)||0}catch{}
 document.body.classList.toggle('cleared',!!endings)
 document.querySelectorAll('[data-unlock]').forEach(el=>el.hidden=!endings)
 document.querySelectorAll('[data-comic]').forEach(a=>a.textContent=endings?'Full comic':'Backstory')
 document.querySelectorAll('[data-record]').forEach(record=>record.textContent=best?'Best: '+best+' KOs':'Endless mode')
 const count=document.querySelector('#found')
 if(count)count.textContent=[1,2,4,8].filter(bit=>endings&bit).length+' / 4 endings'
 document.querySelectorAll('[data-ending]').forEach((block,i)=>{
  block.hidden=!(endings&(1<<i))
  if(!block.hidden)block.querySelector('img').src='assets/ending-0'+(i+1)+'.webp'
 })
}
addEventListener('pageshow',showProgress)
addEventListener('storage',event=>{
 if(event.key===null||['meridianEndings','rampageBest','sideEffectsPowers'].includes(event.key))showProgress()
})
showProgress()
</script>
</body></html>`)
}
page(false,`<section class="hero" aria-labelledby="game-title">
${art}
<div class="wrap">
<p class="eyebrow"><i class="slashes"></i>One-button beat ’em up</p>
<h1 class="logo" id="game-title"><span>SIDE</span> <span>EFFECTS</span></h1>
<p class="tagline">May cause extreme violence</p>
<p class="lede">Fight through Cleveland with fifteen unstable superpowers and a score to settle at Morbigen HQ.</p>
<div class="modes">
<div class="actions"><a class="button" href="play.html">${playLabel.replace('Play now','Play')}<small>Story mode</small></a>
<a class="button rampage" data-unlock hidden href="play.html?mode=rampage"><i class="slashes"></i>Rampage<small data-record></small></a></div>
<p class="mode-note"><span>Story mode</span><span data-record></span></p>
<p class="locked">Finish the story to unlock Rampage.</p>
<a class="button unstable" data-unstable hidden href="play.html?mode=unstable">Unstable<small>15 powers. Zero control.</small></a>
<div class="extras"><a data-comic href="story.html">Backstory</a><a class="replay" data-unlock hidden href="play.html?mode=offer">Meet Voss</a></div>
<a class="powers-link" href="play.html?collection=1"><i class="slashes"></i> Power collection <span>↗</span></a>
<p class="remaining" data-remaining hidden></p>
</div>
</div></section>
<section class="wrap guide" id="how-to-play">
<h2 class="section-title"><i class="slashes"></i>How to play</h2>
<ol class="steps">
<li><img width="480" height="270" src="assets/charge.png" alt="Jack prepares to punch."><h3><span>01</span>Time your punch</h3><p>Tap or press Space and Jack closes the gap. Wait for the white glow against bosses and fake-outs. On Euclid, raised shields block. Wait for the shield to drop and the white glow, then tap. On E. 9th, watch for solo hunters with shields. Take down pairs with two punches or one power. Blue means Serum Fist. Red means a vial power is active. The meters refill automatically.</p></li>
<li><img width="480" height="270" src="assets/bolt.png" alt="Jack uses Shock Fingers to send lightning across the sidewalk."><h3><span>02</span>Take the serum</h3><p>A knockout with Serum Fist can knock loose a red vial. Jack takes it automatically and gains one of fifteen random powers. Common powers give you 2 attacks, Uncommon 3, and Rare or higher 4.</p></li>
<li><img width="480" height="270" src="assets/lab.png" alt="A Lab Tech confronts Jack inside Morbigen’s lab."><h3><span>03</span>Reach Morbigen HQ</h3><p>Clear three Cleveland streets with 15 Bounty Hunters and one boss each. Jack carries three S9 Revival vials. Each one lets you restart the current street, floor or boss fight. Lose with none left and it’s back to the hospital. Fight 10 Lab Techs on each floor. Defeat The Swarm in Clinical Research and Bedrock in Tissue Engineering, then take down 15 members of Executive Security to reach Chairman Conrad Voss.</p></li>
</ol></section>`)
const pages=[
 ['Friday night','01',1536,'Jack reads a text over a pizza box as Candice and the kids drive home. Dan grabs the door while Wade looks on. Freddy blasts ice across the road.',
 'Cleveland, Ohio. Friday night. Jack has just picked up dinner after second shift at the docks. Candice texts him, “Movie’s over. Save me a corner piece.”|At a red light Dan grabs the handle of her car. Wade and Freddy stand behind him. A red vial falls. “Out of the car!” Candice tells Tommy and Becca, “Heads down. Hang on.” She keeps driving.|“What the—” Ice bursts from Freddy’s hands. KRAKKK! The car skids off the road. The pizza was still warm when the hospital called.'],
 ['The call','02',1536,'Jack hugs his children at the hospital, then sits beside Candice.',
 'Twelve minutes later. Jack bursts through the emergency doors. “Candice Mercer! Where’s my wife?”|“Dad!” Tommy and Becca had broken bones. They’d heal. A doctor tells Jack, “Candice is in a coma. The next few hours are critical.”|Jack takes his wife’s hand. “I saved you the corner piece.”'],
 ['Project Continuum','03',1536,'In the cool morning light of a hospital hallway, Jack receives an envelope exposing Morbigen Therapeutics’ street trial of Serum-9.',
 'The next morning, someone hands Jack an envelope. “You didn’t get this from me.”|Morbigen Therapeutics. Project Continuum. Serum-9, Batch 01. Tissue regeneration. Street trial. Three subjects. Dr. Elias Rusk gave the first batch to three street thugs. None of them knew what it would do.|The report is stamped “Trial approved to continue.” Jack clenches his fist. “Continue?”'],
 ['Lot 01','04',1435,'Jack traces a shipment at the docks, finds a red vial at the crash site and watches the handoff on security footage. He opens Morbigen’s leadership page on his laptop.',
 'Jack had spent twenty years on the docks. Give him a lot number, he could trace any shipment.|Right where they hit Candice’s car. Jack picks up a red vial from the broken glass.|The lot number in Morbigen’s file led him to the security footage. Jack holds a shipping manifest marked “Morbigen. Lot 01.” On the monitor, Dr. Elias Rusk hands out red vials to the three thugs at the docks.|By Friday, he had names. Jack opens the Morbigen Therapeutics leadership page. Three portraits appear on his laptop. Conrad Voss, Dr. Elias Rusk and Dr. Graham Holt.'],
 ['The first dose','05-dose',1536,'Jack drinks S9 Catalyst from the red vial, drops to his knees and rises with blue lightning arcing from his hands against the Cleveland sunset.',
 'And one vial. Jack tips the red serum into his mouth.|KZZZT! Jack falls to his knees. The lights blow out. The empty vial lies on the floor beside him.|Jack rises on the docks. Blue lightning crackles between his fingers as the sun sets behind him.'],
 ['The first three','subjects',1536,'In a dock warehouse, Jack identifies Candice’s attackers and takes three cyan S9 Revival vials.',
 'Three men put Candice in that bed. Jack studies Morbigen’s file.|01 • Freddy Kline. He froze the road.|02 • Dan Russo. He grabbed the door.|03 • Wade Heller. He called the shots.|Morbigen had a backup plan. Jack opens a case marked S9 Revival. Jack took all three.'],
 ['The bounty','06-promise',1946,'Morbigen puts a price on Jack’s head. Jack promises Candice he’ll make Morbigen pay and leaves the hospital knowing who signed the trial and which floor to find them on.',
 'Morbigen got the word out first. A billboard over the laundromat shows Jack’s face. “Morbigen. $1,000,000. Jack Mercer • Alive.”|One green injection. A million bucks.|Jack holds Candice’s hand in the hospital. “The kids are safe, Candice. I swear I’ll make Morbigen pay.”|Jack steps out of the emergency department. Beyond the laundromat, Morbigen HQ rises over downtown Cleveland. Jack knew who signed the trial. He even knew their floor.']
]
const endings=[
 ['The price of peace','Jack trades his phone for cash and the gold antidote, S9 Reversal. His family reunites as Morbigen announces more trials.',
 '“Voss put the pink vial away. The real cure was gold.” Jack hands Conrad Voss his phone. A gold vial lies beside the cash.|“I kept my end of the deal.” Jack gives Candice the gold antidote. She wakes and hugs Tommy and Becca. “Did you save me a slice?”|On TV, Conrad Voss of Morbigen Therapeutics appears. The headline reads “Morbigen expands human trials.”'],
 ['Never trust a suit','Jack takes Voss’s keys and finds a refrigerator full of S9 Reversal. Candice wakes in the hospital.',
 'He took the footage. Jack took his keys.|He had a cure for every last one of them. Rows of golden vials fill the refrigerator.|Jack presses Candice’s hand to his face. She opens her eyes. “Did you win?” Jack answers, “You’re here.”'],
 ['No side effects','Jack sends newsrooms the footage of Dr. Elias Rusk handing out red vials. The FBI raids Morbigen. The Mercers share pizza.',
 'The antidote was right there. Jack opens Voss’s private safe and finds gold vials of S9 Reversal.|By dawn, every newsroom had the footage. Jack’s phone shows the security recording from the docks. The scientist with slicked-back dark hair and dark-rimmed glasses hands red vials to the three thugs. “Upload complete.”|FBI agents rush into Morbigen HQ.|Jack shares pizza with Candice and the kids in her hospital room. “Saved you the corner piece.”'],
 ['The Constant','A Morbigen tech injects pink S9 Apex into Candice’s IV. She wakes with glowing pink eyes. Jack floats in a tank marked Subject 04 — The Constant.',
 'The last dose was never meant to wear off. Jack collapses in Voss’s office.|“Project Continuum. Jack Mercer. Compatibility 100%. Mutation 0%. Trial complete.”|A Morbigen tech injects the serum from a pink vial into Candice’s IV.|Candice opens her eyes. They glow pink. “Where’s Jack?”|Beneath Morbigen, scientists watch Jack float in a tank marked “Subject 04 — The Constant.”']
]
const transcript=lines=>`<details><summary>Read transcript</summary>${lines.split('|').map(line=>'<p>'+line+'</p>').join('')}</details>`
const comic=pages.map(([title,file,height,alt,lines],i)=>`
<section class="sheet" id="page-${i+1}" aria-labelledby="chapter-${i+1}">
 <h2 id="chapter-${i+1}"><span>0${i+1}</span> ${title}</h2>
 <figure>
  <img width="${i===3?1096:1024}" height="${height}" src="assets/comic-${file}.webp?v=${fileVersion('assets/comic-'+file+'.webp')}" alt="${alt}" ${i?'loading="lazy"':'fetchpriority="high"'}>
${i===3?'<a class="laptop-link" href="morbigen/index.html#leadership" aria-label="Open Morbigen’s leadership page"></a>':''}
${i===pages.length-1?'<a class="final-panel" href="play.html#hospital" aria-label="Play Side Effects"><span class="button">'+playLabel+'</span></a>':''}
 </figure>
${i===3?'<a class="meridian-link" href="morbigen/index.html#leadership">Visit Morbigen Therapeutics →</a>':''}
 ${transcript(lines)}
</section>`).join('')
page(true,`<article class="reader">
<div class="issue"><p class="eyebrow"><i class="slashes"></i>Side Effects &nbsp; / &nbsp; Issue 01</p>
<h1>Friday <span>night</span></h1></div>
<nav class="page-nav" aria-label="Comic pages">
<span>Page</span>${pages.map(([title],i)=>'<a href="#page-'+(i+1)+'" aria-label="Page '+(i+1)+', '+title+'">'+(i+1)+'</a>').join('')}
<a class="replay" data-unlock hidden href="#endings" aria-label="Endings">★</a></nav>
${comic}
<section class="finales" id="endings" data-unlock hidden>
<p class="eyebrow"><i class="slashes"></i><span id="found"></span></p>
<h2 class="section-title">The offer</h2>
<p>Ten million dollars and a cure for Candice. Conrad Voss wants the footage. What else is he after?</p>
<a class="button" href="play.html?mode=offer">Meet Voss</a>
${endings.map(([title,alt,lines],i)=>`<section class="sheet" data-ending hidden><h2><span>0${i+1}</span> ${title}</h2><img width="${i===3?925:1024}" height="${i===3?1700:1536}" loading="lazy" alt="${alt}">${transcript(lines)}</section>`).join('')}
<a class="button rampage" href="play.html?mode=rampage">Play Rampage</a>
</section>
</article>
<script>
 const sheets=[...document.querySelectorAll('.reader > .sheet,.finales')]
 const jumps=document.querySelectorAll('.page-nav a')
 function progress(){
  const current=sheets.reduce((idx,page,i)=>page.offsetHeight&&page.getBoundingClientRect().top<=innerHeight*.45?i:idx,0)
  jumps.forEach((link,i)=>{
   if(i===current)link.setAttribute('aria-current','page')
   else link.removeAttribute('aria-current')
  })
 }
 addEventListener('scroll',progress,{passive:true})
 addEventListener('resize',progress)
 progress()
</script>`)
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\n'+(base?'Sitemap: '+url('sitemap.xml')+'\n':''))
if(base)fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','story.html','play.html'].map(p=>'<url><loc>'+url(p)+'</loc></url>').join('')+'</urlset>')
