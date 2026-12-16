import * as api from './api.js';
import {tr,setLang,LOC,getLang,deviceLang} from './i18n.js';
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const DAY=864e5;
const IC={share:'M12 3v13M7 8l5-5 5 5M5 13v8h14v-8',medal:'M8 2l3 7M16 2l-3 7M12 22a6 6 0 100-12 6 6 0 000 12z',home:'M3 11l9-8 9 8M5 10v10h14V10',hist:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',lib:'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',friends:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 100-6M22 20c0-3-2-5-5-5',me:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',plus:'M12 5v14M5 12h14',check:'M5 12l5 5 9-10',x:'M6 6l12 12M18 6L6 18',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',back:'M15 5l-7 7 7 7',search:'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',trophy:'M8 4h8v5a4 4 0 01-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 13v4M8 20h8',clock:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',play:'M7 4l13 8-13 8z',chev:'M9 5l7 7-7 7',video:'M3 6h13v12H3zM16 10l5-3v10l-5-3',calc:'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',edit:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',swap:'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7'};
const ic=(n,s='')=>`<svg viewBox="0 0 24 24" ${s}><path d="${IC[n]}"/></svg>`;
const fmtD=t=>new Date(t).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'});
const fmtDL=t=>new Date(t).toLocaleDateString(LOC(),{day:'numeric',month:'long',year:'numeric'});
const dur=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}${getLang()==='en'?'h':'u'} ${String(m).padStart(2,'0')}m`:`${m}:${String(x).padStart(2,'0')}`};
const clock=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const parseDay=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12).getTime()};
const weekStart=t=>{const d=new Date(t);d.setHours(0,0,0,0);const w=(d.getDay()+6)%7;return d.getTime()-w*DAY};
const num=v=>{if(v===''||v==null)return '';const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:''};

/* ---------- exercises ---------- */
const EXR=`bench|Bench press|Borst|Barbell|bp|wr|Schouderbladen samen en omlaag, voeten stevig op de grond, laat de stang zakken tot je onderborst.
ibench|Incline bench press|Borst|Barbell|ip|wr|Bank op 30–45°. De stang zakt naar je bovenborst.
dbench|Decline bench press|Borst|Barbell|bp|wr|Haak je benen goed vast; de stang gaat naar je onderste borst.
dbp|Dumbbell bench press|Borst|Dumbbell|bp|wr|Dumbbells zakken tot naast je borst, ellebogen ±45° van je romp.
idbp|Incline dumbbell press|Borst|Dumbbell|ip|wr|Druk de dumbbells boven je bovenborst, licht naar elkaar toe.
sbench|Smith machine bench press|Borst|Smith|bp|wr|Leg de bank zo dat de stang op je onderborst landt.
cpress|Chest press (machine)|Borst|Machine|bp|wr|Handgrepen op borsthoogte, rug tegen het kussen.
dfly|Dumbbell fly|Borst|Dumbbell|fl|wr|Lichte buiging in je ellebogen, voel de rek in je borst.
cfly|Cable fly|Borst|Kabel|fl|wr|Breng je handen in een boog samen voor je borst.
pecdeck|Pec deck|Borst|Machine|fl|wr|Ellebogen op schouderhoogte, knijp 1 tel samen.
pushup|Push-up|Borst|Lichaamsgewicht|pp|r|Lichaam als een plank, borst bijna tot de grond.
dips|Dips (borst)|Borst|Lichaamsgewicht|dp|r|Leun iets voorover om je borst meer te raken.
wdips|Weighted dips (borst)|Borst|Lichaamsgewicht|dp|wr|Leun iets voorover voor je borst. Vul bij +KG het extra gewicht in dat je aan een dipgordel hangt.
wtdips|Weighted dips (triceps)|Triceps|Lichaamsgewicht|dp|wr|Romp rechtop voor je triceps. Vul bij +KG het extra gewicht in dat je aan een dipgordel hangt.
dpush|Decline push-up|Borst|Lichaamsgewicht|pp|r|Voeten verhoogd: meer nadruk op je bovenborst.
ipush|Incline push-up|Borst|Lichaamsgewicht|pp|r|Handen op een bank: makkelijkere variant voor beginners.
pullover|Dumbbell pullover|Borst|Dumbbell|tro|wr|Armen bijna gestrekt, laat de dumbbell achter je hoofd zakken.
lcfly|Low-to-high cable fly|Borst|Kabel|ra|wr|Van laag naar hoog, richt op je bovenborst.
landpress|Landmine press|Borst|Barbell|oh|wr|Druk schuin naar voren en omhoog.
svend|Svend press|Borst|Overig|ra|wr|Knijp een schijf tussen je handpalmen en druk vooruit.
dead|Deadlift|Rug|Barbell|hg|wr|Stang tegen je schenen, rug neutraal, duw de vloer weg.
sumo|Sumo deadlift|Rug|Barbell|hg|wr|Brede stand, tenen naar buiten, handen binnen je knieën.
rack|Rack pull|Rug|Barbell|hg|wr|Start net onder de knie, focus op de lockout.
brow|Barbell row|Rug|Barbell|row|wr|Romp ±45°, trek de stang naar je navel.
pendlay|Pendlay row|Rug|Barbell|row|wr|Elke herhaling vanaf de grond, explosief trekken.
dbrow|Dumbbell row (één arm)|Rug|Dumbbell|row|wr|Knie en hand op de bank, trek je elleboog langs je heup.
trow|T-bar row|Rug|Barbell|row|wr|Borst vooruit, trek de handgrepen naar je borst.
crow|Seated cable row|Rug|Kabel|row|wr|Rechtop zitten, schouderbladen samenknijpen aan het einde.
mrow|Machine row|Rug|Machine|row|wr|Borst tegen het kussen, trek met je ellebogen.
csrow|Chest-supported row|Rug|Dumbbell|row|wr|Borst op een schuine bank: geen momentum mogelijk.
pullup|Pull-up|Rug|Lichaamsgewicht|pu|r|Handpalmen van je weg, trek tot je kin boven de stang.
chinup|Chin-up|Rug|Lichaamsgewicht|pu|r|Handpalmen naar je toe: meer biceps.
wpull|Weighted pull-up (rug)|Rug|Lichaamsgewicht|pu|wr|Trek je ellebogen naar je heupen voor je rug. Vul bij +KG het extra gewicht in dat je aan een dipgordel hangt of tussen je voeten klemt.
wpullb|Weighted pull-up (biceps)|Biceps|Lichaamsgewicht|pu|wr|Smallere greep en trek tot je kin boven de stang voor meer biceps. Vul bij +KG het extra gewicht in.
wchinr|Weighted chin-up (rug)|Rug|Lichaamsgewicht|pu|wr|Handpalmen naar je toe, trek je ellebogen naar je heupen voor je rug. Vul bij +KG het extra gewicht in.
wchin|Weighted chin-up (biceps)|Biceps|Lichaamsgewicht|pu|wr|Handpalmen naar je toe, focus op je armen buigen voor je biceps. Vul bij +KG het extra gewicht in.
apull|Assisted pull-up|Rug|Machine|pu|wr|Vul het hulpgewicht in; minder hulp = zwaarder.
latpd|Lat pulldown|Rug|Kabel|pu|wr|Trek naar je bovenborst met een lichte achteroverleun.
clatpd|Close-grip lat pulldown|Rug|Kabel|pu|wr|V-handvat, ellebogen dicht bij je lichaam.
slpd|Straight-arm pulldown|Rug|Kabel|tr|wr|Armen gestrekt, duw de kabel naar je dijen.
facepull|Face pull|Schouders|Kabel|row|wr|Touw naar je gezicht, ellebogen hoog, duimen naar achteren.
hyper|Back extension|Rug|Lichaamsgewicht|hg|r|Buig vanuit je heupen en kom tot een rechte lijn.
goodm|Good morning|Hamstrings|Barbell|hg|wr|Stang op je rug, heupen naar achteren, rug recht.
invrow|Inverted row|Rug|Lichaamsgewicht|row|r|Onder een stevige tafel of lage stang: lichaam recht, trek je borst omhoog.
towelrow|Handdoek-roeien aan een deur|Rug|Lichaamsgewicht|row|r|Handdoek rond beide deurklinken van een gesloten deur, leun achterover en trek jezelf naar de deur.
superman|Superman|Rug|Lichaamsgewicht|cr|r|Op je buik, til armen en benen tegelijk op en hou 2 tellen vast.
bandrow|Band row|Rug|Band|row|r|Band rond een paal of je voeten, trek je ellebogen naar achteren.
bandpull|Band pull-apart|Schouders|Band|fl|r|Armen gestrekt voor je, trek de band uit elkaar tot aan je borst.
shrug|Barbell shrug|Rug|Barbell|sh|wr|Schouders recht omhoog, niet rollen.
dshrug|Dumbbell shrug|Rug|Dumbbell|sh|wr|Hou 1 tel vast bovenaan.
meadow|Meadows row|Rug|Barbell|row|wr|Landmine-stang, één arm, voeten in spreidstand.
sealrow|Seal row|Rug|Barbell|row|wr|Liggend op een hoge bank: puur rugwerk.
ohp|Overhead press|Schouders|Barbell|oh|wr|Billen en buik aanspannen, druk de stang recht boven je hoofd.
dbohp|Dumbbell shoulder press|Schouders|Dumbbell|oh|wr|Zittend of staand, dumbbells van oorhoogte omhoog.
arnold|Arnold press|Schouders|Dumbbell|oh|wr|Draai je handpalmen tijdens het drukken naar voren.
mshp|Shoulder press (machine)|Schouders|Machine|oh|wr|Handgrepen op schouderhoogte, rug tegen het kussen.
pushp|Push press|Schouders|Barbell|oh|wr|Kleine kniebuiging: je benen brengen de stang op gang.
latr|Lateral raise|Schouders|Dumbbell|ra|wr|Til zijwaarts tot schouderhoogte, pinken iets hoger.
clatr|Cable lateral raise|Schouders|Kabel|ra|wr|Kabel achter je lichaam voor constante spanning.
mlatr|Lateral raise (machine)|Schouders|Machine|ra|wr|Je ellebogen leiden de beweging.
frontr|Front raise|Schouders|Dumbbell|ra|wr|Til voor je uit tot ooghoogte, zak gecontroleerd.
rdfly|Reverse fly|Schouders|Dumbbell|fl|wr|Voorovergebogen, armen zijwaarts openen.
rpdeck|Reverse pec deck|Schouders|Machine|fl|wr|Achterkant schouder: armen naar achteren openen.
uprow|Upright row|Schouders|Barbell|sh|wr|Trek tot borsthoogte, ellebogen hoger dan je handen.
lmpress|Landmine shoulder press|Schouders|Barbell|oh|wr|Schoudervriendelijke drukbeweging.
hspu|Handstand push-up|Schouders|Lichaamsgewicht|oh|r|Tegen een muur, hoofd gecontroleerd naar de grond.
pikepush|Pike push-up|Schouders|Lichaamsgewicht|pp|r|Billen hoog in een omgekeerde V, laat je hoofd naar de grond zakken.
bcurl|Barbell curl|Biceps|Barbell|cu|wr|Ellebogen tegen je zij, niet zwaaien.
ezcurl|EZ-bar curl|Biceps|EZ-bar|cu|wr|De gebogen stang is vriendelijker voor je polsen.
dcurl|Dumbbell curl|Biceps|Dumbbell|cu|wr|Draai je pols naar buiten bovenaan.
hammer|Hammer curl|Biceps|Dumbbell|cu|wr|Duimen omhoog; traint ook je onderarm.
incurl|Incline dumbbell curl|Biceps|Dumbbell|cu|wr|Op een schuine bank, armen hangen achter je.
precurl|Preacher curl|Biceps|EZ-bar|cu|wr|Armen op het kussen, niet helemaal strekken onderaan.
ccurl|Cable curl|Biceps|Kabel|cu|wr|Constante spanning door de kabel.
conc|Concentration curl|Biceps|Dumbbell|cu|wr|Elleboog tegen de binnenkant van je dij.
spider|Spider curl|Biceps|Dumbbell|cu|wr|Borst op een schuine bank, armen hangen recht naar beneden.
mcurl|Bicep curl (machine)|Biceps|Machine|cu|wr|Gecontroleerd, volle range.
bandcurl|Band curl|Biceps|Band|cu|r|Sta op de band en curl zoals met een dumbbell.
rcurl|Reverse curl|Onderarmen|Barbell|cu|wr|Bovenhandse greep: traint je onderarmen.
pushd|Triceps pushdown|Triceps|Kabel|tr|wr|Ellebogen vast tegen je zij, duw volledig uit.
rpushd|Rope pushdown|Triceps|Kabel|tr|wr|Trek het touw onderaan uit elkaar.
skull|Skull crusher|Triceps|EZ-bar|tro|wr|Liggend; de stang zakt naar je voorhoofd, ellebogen stil.
ohext|Overhead triceps extension|Triceps|Dumbbell|tro|wr|Dumbbell achter je hoofd, ellebogen naar voren gericht.
cohext|Cable overhead extension|Triceps|Kabel|tro|wr|Met je rug naar de kabel, strek naar voren-boven.
cgbench|Close-grip bench press|Triceps|Barbell|bp|wr|Handen op schouderbreedte, ellebogen dicht bij je lichaam.
tdips|Dips (triceps)|Triceps|Lichaamsgewicht|dp|r|Romp rechtop houden voor meer triceps.
bdips|Bench dips|Triceps|Lichaamsgewicht|dp|r|Handen op een bank achter je, zak tot 90°.
kickb|Triceps kickback|Triceps|Dumbbell|tr|wr|Bovenarm parallel aan de grond, strek naar achteren.
diapush|Diamond push-up|Triceps|Lichaamsgewicht|pp|r|Handen samen in een ruit onder je borst.
jmpress|JM press|Triceps|Barbell|bp|wr|Mix van close-grip bench en skull crusher.
squat|Back squat|Benen|Barbell|sq|wr|Stang op je bovenrug, zak tot je heupen onder je knieën, knieën volgen je tenen.
fsquat|Front squat|Benen|Barbell|sq|wr|Stang op je voorste schouders, ellebogen hoog, romp rechtop.
gsquat|Goblet squat|Benen|Dumbbell|sq|wr|Dumbbell tegen je borst: de ideale squat om mee te starten.
hsquat|Hack squat|Benen|Machine|sq|wr|Rug tegen het kussen, diep zakken.
ssquat|Smith machine squat|Benen|Smith|sq|wr|Voeten iets voor de stang.
bwsquat|Bodyweight squat|Benen|Lichaamsgewicht|sq|r|Armen vooruit voor balans.
jsquat|Jump squat|Benen|Lichaamsgewicht|jump|r|Squat en spring explosief omhoog, land zacht.
bwlunge|Lunge zonder gewicht|Benen|Lichaamsgewicht|lu|r|Grote stap, achterste knie bijna tot de grond, wissel van been.
lpress|Leg press|Benen|Machine|lp|wr|Onderrug tegen het kussen, knieën niet op slot.
lext|Leg extension|Benen|Machine|le|wr|1 tel bovenaan vasthouden.
lunge|Lunge|Benen|Dumbbell|lu|wr|Grote stap, achterste knie bijna tot de grond.
wlunge|Walking lunge|Benen|Dumbbell|lu|wr|Stap door naar de volgende lunge.
rlunge|Reverse lunge|Benen|Dumbbell|lu|wr|Stap naar achteren: vriendelijker voor je knieën.
bss|Bulgarian split squat|Benen|Dumbbell|lu|wr|Achterste voet op een bank, zak recht naar beneden.
stepup|Step-up|Benen|Dumbbell|lu|wr|Duw je op met het been op de bank, niet afzetten met het andere.
pistol|Pistol squat|Benen|Lichaamsgewicht|sq|r|Op één been, ander been gestrekt vooruit.
sissy|Sissy squat|Benen|Lichaamsgewicht|sq|r|Knieën naar voren, lichaam schuin naar achteren.
wsit|Wall sit|Benen|Lichaamsgewicht|sq|t|Rug tegen de muur, knieën op 90°.
bsquat|Box squat|Benen|Barbell|sq|wr|Ga kort zitten op een box en duw explosief op.
pausesq|Pause squat|Benen|Barbell|sq|wr|2 tellen pauze onderaan.
belt|Belt squat|Benen|Machine|sq|wr|Ontlast je rug volledig.
pendsq|Pendulum squat|Benen|Machine|sq|wr|Diepe range, constante spanning.
cossack|Cossack squat|Benen|Lichaamsgewicht|lu|r|Zijwaarts, één been gestrekt.
rdl|Romanian deadlift|Hamstrings|Barbell|hg|wr|Knieën licht gebogen, heupen naar achteren tot je rek voelt.
drdl|Dumbbell Romanian deadlift|Hamstrings|Dumbbell|hg|wr|Dumbbells dicht langs je benen.
sldl|Stiff-leg deadlift|Hamstrings|Barbell|hg|wr|Bijna gestrekte benen.
lcurl|Lying leg curl|Hamstrings|Machine|lc|wr|Heupen op het kussen houden.
slcurl|Seated leg curl|Hamstrings|Machine|lc|wr|Kussen net boven je enkels.
nordic|Nordic curl|Hamstrings|Lichaamsgewicht|lc|r|Laat je zo traag mogelijk voorover zakken.
srdl|Single-leg RDL|Hamstrings|Dumbbell|hg|wr|Op één been, heupen recht houden.
ghr|Glute-ham raise|Hamstrings|Machine|lc|r|Knieën op het kussen, kom op met je hamstrings.
hthrust|Hip thrust|Bilspieren|Barbell|ht|wr|Bovenrug op de bank, knijp je billen bovenaan.
bridge|Glute bridge|Bilspieren|Lichaamsgewicht|ht|r|Op de grond, duw je heupen omhoog.
slbridge|Single-leg glute bridge|Bilspieren|Lichaamsgewicht|ht|r|Eén been gestrekt in de lucht, duw op met het andere.
mht|Hip thrust (machine)|Bilspieren|Machine|ht|wr|Kin licht naar je borst.
ckick|Cable kickback|Bilspieren|Kabel|lc|wr|Been naar achteren, rug niet hol.
abduct|Hip abduction|Bilspieren|Machine|le|wr|Knieën naar buiten duwen.
adduct|Hip adduction|Benen|Machine|le|wr|Knieën naar binnen, gecontroleerd.
pthrough|Cable pull-through|Bilspieren|Kabel|hg|wr|Heupen naar achteren, knijp je billen naar voren.
frog|Frog pump|Bilspieren|Lichaamsgewicht|ht|r|Voetzolen tegen elkaar, korte pompende herhalingen.
scalf|Standing calf raise|Kuiten|Machine|ca|wr|Volledig strekken en diep zakken.
secalf|Seated calf raise|Kuiten|Machine|ca|wr|Traint vooral de diepere kuitspier.
lpcalf|Calf press (leg press)|Kuiten|Machine|ca|wr|Alleen de bal van je voet op het platform.
bwcalf|Bodyweight calf raise|Kuiten|Lichaamsgewicht|ca|r|Op een trede voor extra range.
dcalf|Single-leg calf raise|Kuiten|Dumbbell|ca|wr|Hou je vast voor balans.
plank|Plank|Core|Lichaamsgewicht|pl|t|Ellebogen onder je schouders, billen aanspannen.
splank|Side plank|Core|Lichaamsgewicht|pl|t|Heupen omhoog in een rechte lijn.
crunch|Crunch|Core|Lichaamsgewicht|cr|r|Krul je romp, onderrug blijft op de grond.
ccrunch|Cable crunch|Core|Kabel|cr|wr|Geknield, krul naar beneden vanuit je buik.
hlr|Hanging leg raise|Core|Lichaamsgewicht|lr2|r|Niet zwaaien, kantel je bekken bovenaan.
hkr|Hanging knee raise|Core|Lichaamsgewicht|lr2|r|Makkelijkere variant van de leg raise.
lraise|Lying leg raise|Core|Lichaamsgewicht|cr|r|Druk je onderrug tegen de grond.
russian|Russian twist|Core|Lichaamsgewicht|cr|r|Draai vanuit je romp, niet alleen met je armen.
abwheel|Ab wheel rollout|Core|Overig|pp|r|Rol uit zonder dat je onderrug doorzakt.
deadbug|Dead bug|Core|Lichaamsgewicht|cr|r|Tegenovergestelde arm en been strekken.
situp|Sit-up|Core|Lichaamsgewicht|cr|r|Gecontroleerd op en neer.
vup|V-up|Core|Lichaamsgewicht|cr|r|Armen en benen tegelijk omhoog.
mclimb|Mountain climber|Core|Lichaamsgewicht|run|t|Knieën snel naar je borst in plankpositie.
pallof|Pallof press|Core|Kabel|oh|wr|Weersta de draaiing, druk recht vooruit.
woodchop|Cable woodchop|Core|Kabel|ra|wr|Diagonaal van hoog naar laag draaien.
hollow|Hollow hold|Core|Lichaamsgewicht|cr|t|Onderrug plat, schouders en benen los van de grond.
dragon|Dragon flag|Core|Lichaamsgewicht|lr2|r|Gevorderd: hou je lichaam kaarsrecht.
wcurl|Wrist curl|Onderarmen|Barbell|cu|wr|Onderarmen op je dijen, alleen je pols beweegt.
farmer|Farmer's walk|Onderarmen|Dumbbell|car|t|Zware dumbbells, rechtop lopen, schouders laag.
dhang|Dead hang|Onderarmen|Lichaamsgewicht|pu|t|Hang zo lang mogelijk aan de stang.
plate|Plate pinch|Onderarmen|Overig|car|t|Knijp twee schijven samen met je vingers.
clean|Power clean|Full body|Barbell|hg|wr|Explosief strekken, vang de stang op je schouders.
snatch|Power snatch|Full body|Barbell|oh|wr|In één beweging van de grond boven je hoofd.
cleanj|Clean & jerk|Full body|Barbell|oh|wr|Techniek eerst: oefen met een lege stang.
thruster|Thruster|Full body|Barbell|sq|wr|Front squat die overloopt in een press.
kbswing|Kettlebell swing|Full body|Kettlebell|sw|wr|De kracht komt uit je heupen, niet uit je armen.
kbgob|Kettlebell goblet squat|Benen|Kettlebell|sq|wr|Kettlebell tegen je borst.
tgu|Turkish get-up|Full body|Kettlebell|oh|wr|Langzaam, de kettlebell blijft boven je schouder.
burpee|Burpee|Full body|Lichaamsgewicht|jump|r|Plank, push-up, sprong: één vloeiende beweging.
boxjump|Box jump|Full body|Lichaamsgewicht|jump|r|Zacht landen, stap terug naar beneden.
jjack|Jumping jacks|Cardio|Lichaamsgewicht|jump|t|Goede warming-up.
sled|Sled push|Full body|Overig|run|d|Lage houding, korte krachtige stappen.
wball|Wall ball|Full body|Overig|sq|r|Squat en gooi de bal naar een doel.
mbslam|Medicine ball slam|Full body|Overig|jump|r|Gooi de bal hard naar de grond.
battle|Battle ropes|Full body|Overig|ra|t|Snelle golven met beide armen.
run|Hardlopen|Cardio|Geen|run|d|Ontspannen schouders, kleine passen.
tread|Loopband|Cardio|Cardio-toestel|run|d|Zet de band op 1% helling voor een realistischer gevoel.
bike|Fietsen (hometrainer)|Cardio|Cardio-toestel|bike|d|Zadel op heuphoogte als je ernaast staat.
erg|Roeien (ergometer)|Cardio|Cardio-toestel|erg|d|Benen, romp, armen; en terug in omgekeerde volgorde.
ski|SkiErg|Cardio|Cardio-toestel|tro|d|Trek met je hele lichaam, niet enkel je armen.
stair|Stairmaster|Cardio|Cardio-toestel|lu|t|Niet op de leuningen hangen.
ellip|Crosstrainer|Cardio|Cardio-toestel|run|t|Rechtop blijven staan.
rope|Touwspringen|Cardio|Overig|jump|t|Blijf op de ballen van je voeten.
walk|Wandelen|Cardio|Geen|car|d|Stevig tempo telt al als training.
swim|Zwemmen|Cardio|Geen|run|d|Rustig ademen, lang uitglijden.`.split('\n').map(l=>{const [id,n,m,e,p,k,t]=l.split('|');return {id,n,m,e,p,k,t}});
const MUSC=['Borst','Rug','Schouders','Biceps','Triceps','Benen','Hamstrings','Bilspieren','Kuiten','Core','Onderarmen','Full body','Cardio'];
const EQ=['Barbell','Dumbbell','Machine','Kabel','Lichaamsgewicht','Kettlebell','Smith','EZ-bar','Band','Cardio-toestel','Overig','Geen'];
const KINDS={wr:'Gewicht × reps',r:'Reps (+ extra gewicht)',t:'Tijd',d:'Afstand + tijd'};

/* ---------- materiaal ---------- */
const EQUIP=[['gym','Fitnesszaal','toestellen, kabels: alles'],['dumbbell','Dumbbells',''],['barbell','Lange halter + rek',''],['bench','Fitnessbank',''],['ezbar','EZ-stang',''],['kettlebell','Kettlebell',''],['band','Weerstandsbanden',''],['pullupbar','Optrekstang',''],['dipbars','Dipstation of brug',''],['cardio','Cardiotoestel','loopband, fiets, roeier']];
const EQL=Object.fromEntries(EQUIP.map(x=>[x[0],x[1]]));
const NEED_EQ={Barbell:['barbell'],Dumbbell:['dumbbell'],'EZ-bar':['ezbar|barbell'],Kettlebell:['kettlebell'],Band:['band'],Machine:['gym'],Kabel:['gym'],Smith:['gym'],Overig:['gym'],'Cardio-toestel':['cardio']};
const NEED_ID={};
for(const k of ['pullup','chinup','hlr','hkr','dhang'])NEED_ID[k]=['pullupbar'];
for(const k of ['dips','tdips'])NEED_ID[k]=['dipbars'];
NEED_ID.wpull=NEED_ID.wpullb=NEED_ID.wchin=NEED_ID.wchinr=['pullupbar','dumbbell|kettlebell'];NEED_ID.wdips=NEED_ID.wtdips=['dipbars','dumbbell|kettlebell'];
for(const k of ['bench','ibench','dbench','cgbench','jmpress','dbp','idbp','dfly','pullover','skull','incurl','spider','csrow','sealrow','precurl','dragon'])NEED_ID[k]=['bench'];
NEED_ID.hyper=['gym'];
const needs=e=>e.custom?[]:[...(NEED_EQ[e.e]||[]),...(NEED_ID[e.id]||[])];
const availWith=(e,set)=>!set||set.has('gym')||needs(e).every(r=>r.split('|').some(k=>set.has(k)));
const myEq=()=>{const q=settings().equip;return Array.isArray(q)?new Set(q):null};
const avail=e=>availWith(e,myEq());
const needLabels=e=>needs(e).map(r=>r.split('|').map(k=>EQL[k]||k).join(' of '));
const filtering=()=>{const q=myEq();return !!q&&!q.has('gym')};
function equipForm(){
 const s=st.eq,gym=s.has('gym'),n=EXR.filter(e=>availWith(e,s)).length;
 const opt=([k,l,d])=>{const on=gym||s.has(k);return `<button class="li" style="border:1px solid ${on?'var(--blue)':'var(--line)'};border-radius:12px;padding:10px 12px;background:${on?'color-mix(in srgb,var(--blue) 12%,transparent)':'var(--card)'}" data-a="eqtog" data-k="${k}" aria-pressed="${on}" ${gym?'disabled':''}><span class="t"><b>${esc(l)}</b>${d?`<span class="xs mut">${esc(d)}</span>`:''}</span><span class="badge" style="min-width:26px;justify-content:center;${on?'background:var(--blue);color:#fff':'background:var(--soft)'}">${on?'✓':''}</span></button>`};
 return `<div id="eqbox"><div class="grid2" style="margin:12px 0"><button class="btn ${gym?'p':''}" data-a="eqpreset" data-p="gym" aria-pressed="${gym}">Ik train in een fitnesszaal</button><button class="btn ${!s.size?'p':''}" data-a="eqpreset" data-p="none" aria-pressed="${!s.size}">Geen materiaal</button></div>
 <p class="sm mut" style="margin:8px 0">${gym?'Alles is beschikbaar. Tik nog eens op "fitnesszaal" om zelf te kiezen.':'Of duid aan wat je thuis hebt:'}</p>
 <div style="display:grid;gap:8px">${EQUIP.filter(x=>x[0]!=='gym').map(opt).join('')}</div>
 <p style="margin:14px 0 0"><b>${n}</b> van ${EXR.length} oefeningen beschikbaar</p></div>`;
}
function eqSummary(){const q=myEq();if(!q)return 'Nog niet ingesteld: alle oefeningen zichtbaar.';if(q.has('gym'))return 'Fitnesszaal: alle oefeningen.';if(!q.size)return 'Geen materiaal: oefeningen met je eigen lichaamsgewicht.';return [...q].map(k=>EQL[k]||k).join(', ')+'.'}
function vEquipSetup(){
 return `<div class="wrap" style="padding-top:calc(12px + env(safe-area-inset-top))">${langSwitch()}<h1>Welk materiaal heb je?</h1><p class="mut" style="margin:8px 0 0">Dan tonen we alleen oefeningen en schema's die je echt kan doen. Je kan dit altijd aanpassen in je profiel.</p>${equipForm()}<button class="btn p full" style="margin-top:18px" data-a="eqsave">Verder</button></div>`;
}

/* ---------- movement patterns: instructions ---------- */
const PI={
sq:{n:'Squat',s:['Voeten op schouderbreedte, tenen licht naar buiten.','Adem in, span je buik aan en hou je borst omhoog.','Zak met je heupen naar achteren en beneden; je knieën volgen je tenen.','Duw door je hele voet terug omhoog tot je rechtop staat.'],f:['Knieën die naar binnen vallen','Hielen die loskomen','Ronde onderrug onderaan']},
hg:{n:'Hip hinge',s:['Voeten op heupbreedte, gewicht dicht bij je lichaam.','Duw je heupen naar achteren met een neutrale, rechte rug.','Hou je armen lang en je schouders boven het gewicht.','Kom omhoog door je heupen naar voren te duwen en je billen aan te spannen.'],f:['Ronde rug','Gewicht ver van je lichaam','Overstrekken bovenaan']},
bp:{n:'Liggend drukken',s:['Lig met je ogen onder de stang, voeten plat op de grond.','Trek je schouderbladen samen en omlaag.','Laat het gewicht gecontroleerd zakken naar je borst.','Druk krachtig terug omhoog tot je armen gestrekt zijn.'],f:['Billen die van de bank komen','Ellebogen 90° naar buiten','De stang laten stuiteren op je borst']},
ip:{n:'Schuin drukken',s:['Zet de bank op 30–45°.','Trek je schouderbladen samen en omlaag.','Laat het gewicht zakken naar je bovenborst.','Druk omhoog tot je armen gestrekt zijn.'],f:['Bank te steil (dan wordt het een schouderoefening)','Ellebogen te ver naar buiten']},
oh:{n:'Boven je hoofd drukken',s:['Sta stevig, voeten op heupbreedte, billen en buik aangespannen.','Start met het gewicht op schouderhoogte.','Druk recht omhoog en breng je hoofd onder het gewicht door.','Laat gecontroleerd terug zakken naar je schouders.'],f:['Hol trekken met je onderrug','Het gewicht voor je uit drukken']},
row:{n:'Roeien',s:['Buig vanuit je heupen tot je romp ±45° staat, rug recht.','Laat je armen hangen onder je schouders.','Trek je ellebogen naar achteren, langs je lichaam.','Knijp je schouderbladen samen en laat gecontroleerd zakken.'],f:['Rukken met je hele lichaam','Ronde rug','Schouders naar je oren trekken']},
pu:{n:'Verticaal trekken',s:['Pak de stang iets breder dan schouderbreedte.','Begin met gestrekte armen en span je buik aan.','Trek je ellebogen naar beneden en je borst naar de stang.','Laat jezelf gecontroleerd zakken tot je armen gestrekt zijn.'],f:['Zwaaien of schoppen','Halve herhalingen']},
cu:{n:'Curl',s:['Sta rechtop met het gewicht in je handen, armen gestrekt.','Hou je ellebogen vast tegen je zij.','Buig je armen en breng het gewicht naar je schouders.','Laat traag zakken tot je armen weer gestrekt zijn.'],f:['Zwaaien met je rug','Ellebogen naar voren laten komen']},
tr:{n:'Strekken (triceps)',s:['Hou je bovenarmen stil tegen je lichaam.','Strek je arm volledig uit vanuit de elleboog.','Hou de spanning 1 tel vast.','Laat gecontroleerd terugkomen.'],f:['Meedrukken met je schouders','Ellebogen laten bewegen']},
tro:{n:'Strekken boven je hoofd',s:['Breng het gewicht boven of achter je hoofd.','Je ellebogen wijzen naar voren/omhoog en blijven stil.','Laat het gewicht zakken door je ellebogen te buigen.','Strek je armen weer volledig uit.'],f:['Ellebogen die uitwaaieren','Holle rug']},
lu:{n:'Lunge',s:['Sta rechtop met je voeten op heupbreedte.','Zet een grote stap (of gebruik een bank achter je).','Zak tot je achterste knie bijna de grond raakt.','Duw je op via de hiel van je voorste voet.'],f:['Voorste knie die naar binnen valt','Te kleine stap']},
pp:{n:'Push-up',s:['Handen iets breder dan schouderbreedte, lichaam in een rechte lijn.','Span je buik en billen aan.','Laat je borst zakken tot net boven de grond, ellebogen ±45°.','Duw jezelf terug omhoog.'],f:['Doorzakkende heupen','Hoofd naar voren steken']},
ra:{n:'Heffen',s:['Sta rechtop met een lichte buiging in je ellebogen.','Til het gewicht tot schouderhoogte.','Hou 1 tel vast bovenaan.','Laat traag zakken.'],f:['Zwaaien met je lichaam','Te zwaar gewicht']},
cr:{n:'Buikspieren',s:['Lig op je rug, onderrug tegen de grond.','Span je buik aan voor je beweegt.','Krul gecontroleerd op en adem uit.','Rol traag terug.'],f:['Trekken aan je nek','Te snel bewegen']},
lp:{n:'Leg press',s:['Ga zitten met je rug en billen tegen het kussen.','Voeten op schouderbreedte op het platform.','Laat het platform zakken tot je knieën ±90° gebogen zijn.','Duw terug zonder je knieën op slot te zetten.'],f:['Billen die loskomen','Knieën op slot']},
le:{n:'Machine (zittend)',s:['Stel de stoel zo in dat je knie op het draaipunt zit.','Hou je vast aan de handgrepen.','Beweeg gecontroleerd tot het eindpunt.','Laat traag terugkomen.'],f:['Werken met momentum']},
lc:{n:'Leg curl',s:['Lig of zit met het kussen net boven je enkels.','Hou je heupen stil op het kussen.','Buig je knieën en trek je hielen naar je billen.','Laat traag terugkomen.'],f:['Heupen optillen','Het gewicht laten vallen']},
ca:{n:'Kuiten',s:['Sta met de bal van je voeten op een verhoging.','Zak met je hielen zo diep mogelijk.','Duw jezelf zo hoog mogelijk op je tenen.','Hou 1 tel vast bovenaan.'],f:['Halve herhalingen','Veren in plaats van gecontroleerd bewegen']},
ht:{n:'Hip thrust',s:['Leg je bovenrug tegen een bank, voeten plat op de grond.','Het gewicht ligt op je heupen (gebruik een pad).','Duw je heupen omhoog tot je lichaam een rechte lijn vormt.','Knijp je billen samen en zak gecontroleerd.'],f:['Hol trekken met je onderrug','Voeten te ver of te dichtbij']},
pl:{n:'Statisch houden',s:['Ellebogen onder je schouders.','Lichaam in een rechte lijn van hoofd tot hielen.','Span je buik en billen aan.','Blijf rustig ademen.'],f:['Doorzakkende heupen','Billen te hoog']},
dp:{n:'Dips',s:['Steun met gestrekte armen.','Zak tot je bovenarmen ongeveer parallel zijn aan de grond.','Hou je schouders laag, weg van je oren.','Duw terug omhoog.'],f:['Te diep zakken met pijn in je schouder']},
fl:{n:'Fly',s:['Start met de gewichten voor je borst.','Hou een lichte buiging in je ellebogen.','Open je armen in een brede boog tot je rek voelt.','Breng ze in dezelfde boog terug samen.'],f:['Armen helemaal strekken','Te zwaar gewicht']},
sh:{n:'Shrug',s:['Sta rechtop met het gewicht in je handen.','Trek je schouders recht omhoog naar je oren.','Hou 1 tel vast.','Laat traag zakken.'],f:['Schouders rollen']},
car:{n:'Dragen / lopen',s:['Pak het gewicht op met een rechte rug.','Sta rechtop, schouders laag en naar achteren.','Loop met korte, gecontroleerde stappen.','Zet het gewicht neer met een rechte rug.'],f:['Voorover hangen']},
run:{n:'Lopen / conditie',s:['Warm 5 minuten rustig op.','Hou je schouders ontspannen en kijk vooruit.','Land onder je lichaam, niet ver voor je.','Bouw tempo en afstand geleidelijk op.'],f:['Te snel starten']},
bike:{n:'Fietsen',s:['Stel het zadel in: lichte kniebuiging onderaan.','Hou je romp stabiel.','Trap rond, niet alleen duwen.','Kies een weerstand die je lang volhoudt.'],f:['Zadel te laag']},
erg:{n:'Roeien',s:['Start met je benen, dan je romp, dan je armen.','Trek de hendel naar je onderste ribben.','Terug: armen, romp, dan benen.','Hou een rustig, krachtig ritme.'],f:['Te veel met je armen trekken']},
sw:{n:'Swing',s:['Sta breed met de kettlebell voor je.','Hinge: zwaai de kettlebell tussen je benen.','Duw je heupen explosief naar voren.','Laat de kettlebell tot borsthoogte zweven.'],f:['Squatten in plaats van hingen','Optillen met je armen']},
jump:{n:'Springen',s:['Sta op heupbreedte.','Zak kort en zwaai je armen naar achteren.','Spring explosief omhoog.','Land zacht met gebogen knieën.'],f:['Hard landen met gestrekte benen']},
lr2:{n:'Hangend benen heffen',s:['Hang aan de stang met gestrekte armen.','Span je buik aan.','Til je benen gecontroleerd op.','Laat traag zakken zonder te zwaaien.'],f:['Zwaaien']}};

/* ---------- animated figure ---------- */
const S0={hd:[100,34],nk:[100,54],hp:[100,104],kn:[101,141],ft:[100,178],el:[100,80],ha:[102,104]};
const LY={hd:[46,116],nk:[62,120],hp:[112,122],kn:[140,120],ft:[148,170]};
const PU={hd:[102,50],nk:[100,64],hp:[100,112],kn:[100,146],ft:[98,176],el:[100,40],ha:[100,18]};
const PP={a:{hd:[158,104],nk:[144,112],hp:[96,136],kn:[70,150],ft:[44,172],el:[146,140],ha:[146,170]},b:{hd:[160,144],nk:[144,150],hp:[96,160],kn:[70,166],ft:[44,172],el:[124,160],ha:[146,170]}};
const P={
sq:{a:{el:[88,70],ha:[97,56]},b:{hd:[118,66],nk:[110,84],hp:[76,126],kn:[110,138],ft:[100,178],el:[98,96],ha:[107,82]},pr:['bar@ha']},
hg:{a:{el:[101,80],ha:[103,106]},b:{hd:[138,80],nk:[124,92],hp:[80,112],kn:[108,142],ft:[100,178],el:[124,118],ha:[122,144]},pr:['bar@ha']},
bp:{a:{...LY,el:[64,96],ha:[66,72]},b:{el:[54,118],ha:[64,100]},pr:['bench','bar@ha']},
ip:{a:{hd:[56,86],nk:[66,100],hp:[100,128],kn:[130,124],ft:[140,170],el:[76,76],ha:[84,52]},b:{el:[56,100],ha:[72,84]},pr:['incline','bar@ha']},
oh:{a:{el:[114,70],ha:[108,54]},b:{el:[104,32],ha:[102,8]},pr:['bar@ha']},
row:{a:{hd:[140,74],nk:[126,84],hp:[82,104],kn:[104,140],ft:[100,178],el:[128,110],ha:[128,136]},b:{el:[100,96],ha:[116,112]},pr:['bar@ha']},
pu:{a:PU,b:{hd:[104,12],nk:[100,32],hp:[100,80],kn:[100,114],ft:[98,146],el:[80,44],ha:[100,18]},pr:['pullbar']},
cu:{a:{el:[101,80],ha:[104,106]},b:{ha:[120,66]},pr:['db@ha']},
tr:{a:{el:[106,82],ha:[120,62]},b:{ha:[110,108]},pr:['cable@ha']},
tro:{a:{el:[106,30],ha:[88,46]},b:{ha:[110,4]},pr:['db@ha']},
lu:{a:{},b:{hd:[100,64],nk:[100,84],hp:[100,132],kn:[126,134],ft:[128,178],kn2:[92,172],ft2:[62,178],el:[100,110],ha:[102,132]},pr:['db@ha']},
pp:{a:PP.a,b:PP.b,pr:[]},
ra:{a:{el:[102,80],ha:[104,104]},b:{el:[124,62],ha:[148,58]},pr:['db@ha']},
cr:{a:{hd:[56,166],nk:[72,170],hp:[118,170],kn:[138,140],ft:[160,176],el:[62,156],ha:[58,160]},b:{hd:[84,138],nk:[94,150],el:[82,142],ha:[76,140]},pr:[]},
lp:{a:{hd:[60,92],nk:[70,106],hp:[100,140],kn:[110,104],ft:[140,106],el:[84,128],ha:[100,140]},b:{kn:[140,124],ft:[176,108]},pr:['lpseat','plat@ft']},
le:{a:{hd:[80,60],nk:[82,78],hp:[86,128],kn:[122,128],ft:[124,170],el:[86,104],ha:[100,128]},b:{ft:[160,126]},pr:['seat']},
lc:{a:{hd:[40,128],nk:[56,134],hp:[104,136],kn:[140,136],ft:[176,138],el:[60,150],ha:[44,150]},b:{ft:[150,100]},pr:['bench2']},
ca:{a:{},b:{hd:[100,24],nk:[100,44],hp:[100,94],kn:[101,131],ft:[103,170],el:[100,70],ha:[102,94]},pr:[]},
ht:{a:{hd:[52,118],nk:[64,124],hp:[104,166],kn:[136,136],ft:[146,178],el:[78,150],ha:[104,162]},b:{hp:[106,128],kn:[138,124],ha:[106,124],el:[84,130]},pr:['lowbench','bar@hp']},
pl:{a:{hd:[158,140],nk:[146,146],hp:[98,152],kn:[70,160],ft:[44,172],el:[144,172],ha:[164,172]},b:{hp:[98,148]},pr:[]},
dp:{a:{hd:[100,36],nk:[100,56],hp:[98,104],kn:[104,136],ft:[92,156],el:[98,80],ha:[100,100]},b:{hd:[104,62],nk:[100,82],hp:[96,128],kn:[102,160],ft:[90,176],el:[80,84]},pr:['dip']},
fl:{a:{...LY,el:[64,92],ha:[66,66]},b:{el:[42,116],ha:[24,112]},pr:['bench','db@ha']},
sh:{a:{},b:{hd:[100,26],nk:[100,46],el:[100,72],ha:[102,96]},pr:['bar@ha']},
car:{a:{kn:[108,140],ft:[114,178],kn2:[94,140],ft2:[86,178]},b:{kn:[94,140],ft:[86,178],kn2:[108,140],ft2:[114,178]},pr:['db@ha']},
run:{a:{hd:[108,34],nk:[106,54],hp:[100,102],kn:[122,124],ft:[114,156],kn2:[94,140],ft2:[74,164],el:[116,78],ha:[128,68],el2:[92,78],ha2:[96,100]},b:{kn:[94,140],ft:[74,164],kn2:[122,124],ft2:[114,156],el:[92,78],ha:[96,100],el2:[116,78],ha2:[128,68]},pr:[]},
bike:{a:{hd:[100,52],nk:[98,70],hp:[84,112],el:[114,88],ha:[130,96],kn:[112,104],ft:[118,140],kn2:[104,126],ft2:[100,160]},b:{kn:[104,126],ft:[100,160],kn2:[112,104],ft2:[118,140]},pr:['bikef']},
erg:{a:{hd:[126,88],nk:[118,104],hp:[100,150],kn:[126,118],ft:[150,160],el:[140,124],ha:[152,130]},b:{hd:[52,94],nk:[60,108],hp:[76,150],kn:[104,140],el:[74,126],ha:[90,124]},pr:['rail']},
sw:{a:{hd:[136,82],nk:[122,92],hp:[80,112],kn:[106,142],ft:[100,178],el:[112,118],ha:[100,140]},b:{...S0,el:[124,60],ha:[148,58]},pr:['kb@ha']},
jump:{a:{hd:[104,64],nk:[102,84],hp:[84,124],kn:[112,136],ft:[100,178],el:[92,104],ha:[80,116]},b:{hd:[100,12],nk:[100,32],hp:[100,82],kn:[101,119],ft:[100,156],el:[106,14],ha:[110,-6]},pr:[]},
lr2:{a:PU,b:{kn:[136,110],ft:[172,108]},pr:['pullbar']}};
function pose(o){const p={...S0,...o};p.kn2=p.kn2||p.kn;p.ft2=p.ft2||p.ft;p.el2=p.el2||p.el;p.ha2=p.ha2||p.ha;return p}
const PC={};
function figSVG(pk,e){
 const d=P[pk]||P.sq;
 if(!PC[pk])PC[pk]=[pose(d.a),pose({...d.a,...d.b})];
 const [A,B]=PC[pk],q={};
 for(const k in A)q[k]=[A[k][0]+(B[k][0]-A[k][0])*e,A[k][1]+(B[k][1]-A[k][1])*e];
 const pt=(...ks)=>ks.map(k=>q[k][0].toFixed(1)+','+q[k][1].toFixed(1)).join(' ');
 const pl=(pts,c='')=>`<polyline class="${c}" points="${pts}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
 const toe=(k,c='')=>`<line class="${c}" x1="${q[k][0]}" y1="${q[k][1]}" x2="${q[k][0]+11}" y2="${q[k][1]}" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>`;
 let s=`<line class="gr" x1="14" y1="183" x2="186" y2="183"/>`,top='';
 for(const pr of d.pr){
  const [t,j]=pr.split('@'),c=j?q[j]:null;
  if(t==='bench')s+=`<path class="eq" d="M28 132H142M40 134V180M130 134V180"/>`;
  else if(t==='bench2')s+=`<path class="eq" d="M24 146H150M40 148V180M136 148V180"/>`;
  else if(t==='lowbench')s+=`<path class="eq" d="M22 132H70M30 134V180M62 134V180"/>`;
  else if(t==='incline')s+=`<path class="eq" d="M52 92L104 138H130M110 140V180M64 112V180"/>`;
  else if(t==='pullbar'||t==='dip')s+=t==='pullbar'?`<path class="eq" d="M54 16H150M60 16V183M144 16V183"/>`:`<path class="eq" d="M74 104H132M80 104V180M126 104V180"/>`;
  else if(t==='seat')s+=`<path class="eq" d="M62 136H112M72 70L78 136M88 138V180"/>`;
  else if(t==='lpseat')s+=`<path class="eq" d="M48 86L96 148H120M100 150V180"/>`;
  else if(t==='rail')s+=`<path class="eq" d="M34 160H176M40 162V180M170 162V180"/>`;
  else if(t==='bikef')s+=`<path class="eq" d="M70 112H94M84 114L108 150L132 96M108 150V180M126 96H138"/><circle cx="108" cy="150" r="14" class="eq"/>`;
  else if(t==='bar')top+=`<circle class="pl" cx="${c[0]}" cy="${c[1]}" r="17"/><circle cx="${c[0]}" cy="${c[1]}" r="4" fill="var(--bg)"/>`;
  else if(t==='db')top+=`<rect class="pl" x="${c[0]-11}" y="${c[1]-6}" width="22" height="12" rx="4"/>`;
  else if(t==='kb')top+=`<circle class="pl" cx="${c[0]}" cy="${c[1]+9}" r="10"/><path d="M${c[0]-6} ${c[1]+2}a6 6 0 0112 0" stroke="var(--red)" stroke-width="4" fill="none"/>`;
  else if(t==='cable')s+=`<line x1="${c[0]}" y1="${c[1]}" x2="128" y2="-8" stroke="var(--mut)" stroke-width="2.5"/><path class="eq" d="M128 -8V183"/>`;
  else if(t==='plat')top+=`<line x1="${c[0]+8}" y1="${c[1]-22}" x2="${c[0]+8}" y2="${c[1]+22}" stroke="var(--mut)" stroke-width="7" stroke-linecap="round"/>`;
 }
 s+=pl(pt('hp','kn2','ft2'),'bk')+toe('ft2','bk')+pl(pt('nk','el2','ha2'),'bk');
 s+=pl(pt('nk','hp'))+`<circle cx="${q.hd[0]}" cy="${q.hd[1]}" r="12" fill="currentColor"/>`;
 s+=pl(pt('hp','kn','ft'))+toe('ft')+pl(pt('nk','el','ha'))+top;
 return s;
}
const fig=(pk,e=.5,cls='fig')=>`<svg class="${cls}" viewBox="0 -14 200 204" aria-hidden="true">${figSVG(pk,e)}</svg>`;
let animRAF=0;
function animate(){
 cancelAnimationFrame(animRAF);
 const els=[...document.querySelectorAll('svg[data-anim]')];if(!els.length)return;
 const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const t0=performance.now();
 const tick=now=>{
  for(const el of els){if(!el.isConnected)continue;const pk=el.dataset.anim,per=pk==='pl'?3000:pk==='run'||pk==='car'||pk==='bike'?1100:2400;
   const ph=((now-t0)%per)/per,e=rm?.5:.5-.5*Math.cos(ph*2*Math.PI);el.innerHTML=figSVG(pk,e)}
  if(!rm&&els.some(e=>e.isConnected))animRAF=requestAnimationFrame(tick);
 };
 animRAF=requestAnimationFrame(tick);
}

/* ---------- state ---------- */
const st={mode:'loading',fc:{},fanAll:false,auth:'login',uid:null,rx:[],rxErr:false,ftab:'feed',copen:null,bm:'kg',items:new Map(),profiles:new Map(),follows:[],stats:new Map(),ok:{priv:false,prof:false},view:'home',stack:[],active:null,closed:null,lib:{q:'',m:'Alle'},hist:{m:0},fq:'',fres:[],email:''};
const items=t=>[...st.items.values()].filter(d=>d&&d.t===t);
const settings=()=>({unit:'kg',rest:90,awake:'1',goal:3,...(st.items.get('settings')||{})});
const U=()=>settings().unit;
const KG2LB=2.20462;
const toD=kg=>kg===''||kg==null?'':+(U()==='lb'?kg*KG2LB:kg).toFixed(2);
const fromD=v=>v===''?'':(U()==='lb'?v/KG2LB:v);
const wfmt=kg=>{const v=toD(kg);return v===''?'–':(+v.toFixed(1)).toLocaleString(LOC())+' '+U()};
const volfmt=kg=>{const v=U()==='lb'?kg*KG2LB:kg;return v>=1e4?(getLang()==='en'?(v/1000).toFixed(1):(v/1000).toFixed(1).replace('.',','))+'k':Math.round(v).toLocaleString(LOC())};
const customEx=()=>items('x').map(x=>({id:x.id,n:x.n,m:x.m,e:x.e,p:x.p||'sq',k:x.k||'wr',t:x.tip||'',custom:true}));
const allEx=()=>[...EXR,...customEx()];
const EXM=()=>{const m=new Map();for(const e of allEx())m.set(e.id,e);return m};
let exCache=null,exKey='';
const ex=id=>{const k=st.items.size+':'+items('x').length;if(!exCache||exKey!==k){exCache=EXM();exKey=k}return exCache.get(id)||{id,n:'Onbekende oefening',m:'Overig',e:'',p:'sq',k:'wr',t:''}};

/* ---------- storage ---------- */
const queues={};
function enqueue(key,fn){const p=(queues[key]||Promise.resolve()).then(fn,fn);queues[key]=p.catch(()=>{});return p}
function fail(e){console.error(e);toast(navigator.onLine===false?'Geen internet: wijziging niet opgeslagen.':'Opslaan mislukt, probeer opnieuw.',4000)}
/* Offline-wachtrij: elke wijziging wordt eerst op het toestel bewaard en verstuurd zodra er internet is. */
let outbox={},flushing=false,flushFailed=false,cacheT=0;
const kOB=()=>'ijzer.outbox.'+st.uid,kC=()=>'ijzer.cache.'+st.uid,kP=()=>'ijzer.prof.'+st.uid;
function obLoad(){try{outbox=JSON.parse(localStorage.getItem(kOB())||'{}')}catch(e){outbox={}}}
function obSave(){try{localStorage.setItem(kOB(),JSON.stringify(outbox))}catch(e){}}
function cacheNow(){clearTimeout(cacheT);if(st.mode!=='cloud'||!st.uid)return;try{localStorage.setItem(kC(),JSON.stringify([...st.items]))}catch(e){}}
function cacheItems(){clearTimeout(cacheT);cacheT=setTimeout(()=>{try{localStorage.setItem(kC(),JSON.stringify([...st.items]))}catch(e){}},500)}
function updateSync(){const n=Object.keys(outbox).length,el=$('#sync');if(!el)return;el.innerHTML=n&&(flushFailed||navigator.onLine===false)?`<span class="pill" role="status">Offline · ${n} ${n===1?'wijziging wacht':'wijzigingen wachten'}</span>`:''}
let wasOffline=false;
async function flush(){
 if(flushing||!st.uid||st.mode==='guest')return;flushing=true;
 try{for(const [id,o] of Object.entries(outbox)){
  try{o.del?await api.deleteItem(id):await api.saveItem(id,o.data);flushFailed=false;if(outbox[id]===o){delete outbox[id];obSave()}}
  catch(e){flushFailed=true;wasOffline=true;console.warn('sync',e);break}}}
 finally{flushing=false;updateSync();const left=Object.keys(outbox).length;if(!flushFailed&&left)setTimeout(flush,50);
  if(!flushFailed&&!left&&wasOffline){wasOffline=false;toast('Weer online: alles is geüpload ✓',3000);pushStats();refreshFriends().then(rerenderSoft)}}
}
setInterval(()=>{if(Object.keys(outbox).length)flush()},15000);
addEventListener('online',()=>setTimeout(flush,800));addEventListener('offline',()=>{wasOffline=true;updateSync()});
/* Gastmodus: alles blijft in localStorage op dit toestel */
const GK='fj.guest',GM='fj.mode';
const isGuestPref=()=>{try{return localStorage.getItem(GM)==='guest'}catch(e){return false}};
const setGuestPref=v=>{try{v?localStorage.setItem(GM,'guest'):localStorage.removeItem(GM)}catch(e){}};
function guestLoad(){try{return JSON.parse(localStorage.getItem(GK)||'[]')}catch(e){return []}}
let guestT=0;
function guestNow(){clearTimeout(guestT);if(st.mode!=='guest')return;try{localStorage.setItem(GK,JSON.stringify([...st.items]))}catch(e){}}
function guestSave(){clearTimeout(guestT);guestT=setTimeout(()=>{try{localStorage.setItem(GK,JSON.stringify([...st.items]))}catch(e){toast('Opslaan op dit toestel lukt niet: de opslag is vol.',5000)}},200)}
async function save(id,data){if(st.mode==='guest'){st.items.set(id,data);guestSave();return true}st.items.set(id,data);outbox[id]={data};obSave();cacheItems();flush();return true}
async function remove(id){if(st.mode==='guest'){st.items.delete(id);guestSave();return true}st.items.delete(id);outbox[id]={del:true};obSave();cacheItems();flush();return true}

/* ---------- analytics ---------- */
const doneW=()=>items('w').filter(w=>w.end).sort((a,b)=>b.start-a.start);
const e1=(w,r)=>!(w>0)||!(r>0)?0:r===1?w:w*(1+Math.min(r,12)/30);
function setVol(s,k){return (k==='wr'||k==='r')&&s.w>0&&s.r>0?s.w*s.r:0}
function wVol(w){let v=0;for(const x of w.ex)for(const s of x.sets)v+=setVol(s,ex(x.id).k);return v}
function wSets(w){return w.ex.reduce((a,x)=>a+x.sets.length,0)}
function bests(id,skipWid){
 const b={w:0,wr:0,e1:0,r:0,vol:0,s:0,d:0,n:0,date:0};
 const add=(s,date)=>{const w=+s.w||0,r=+s.r||0;b.n++;
  if(w>b.w||(w===b.w&&r>b.wr)){if(w>0){b.w=w;b.wr=r;b.date=date}}
  const e=e1(w,r);if(e>b.e1)b.e1=e;if(r>b.r)b.r=r;if(w*r>b.vol)b.vol=w*r;if((+s.s||0)>b.s)b.s=+s.s;if((+s.d||0)>b.d)b.d=+s.d};
 for(const w of doneW()){if(w.id===skipWid)continue;for(const x of w.ex)if(x.id===id)for(const s of x.sets)add(s,w.start)}
 for(const p of items('p'))if(p.ex===id)add(p,p.date);
 return b;
}
function exHistory(id){
 const out=[];
 for(const w of doneW())for(const x of w.ex)if(x.id===id&&x.sets.length)out.push({wid:w.id,date:w.start,sets:x.sets});
 for(const p of items('p'))if(p.ex===id)out.push({pid:p.id,date:p.date,sets:[p],manual:true});
 return out.sort((a,b)=>b.date-a.date);
}
function prevSets(id){for(const w of doneW())for(const x of w.ex)if(x.id===id&&x.sets.length)return x.sets;return []}
function prList(){
 const ids=new Set();for(const w of doneW())for(const x of w.ex)ids.add(x.id);for(const p of items('p'))ids.add(p.ex);
 return [...ids].map(id=>({id,b:bests(id)})).filter(o=>o.b.n);
}
function streak(ws){
 const set=new Set(ws.map(w=>weekStart(w.start)));let wk=weekStart(Date.now());
 if(!set.has(wk))wk-=7*DAY;let n=0;
 while(set.has(wk)){n++;wk=weekStart(wk-3*DAY)}
 return n;
}
function weeksCounts(ws,n=8){
 const cur=weekStart(Date.now()),out=[];
 for(let i=n-1;i>=0;i--){const s=weekStart(cur-i*7*DAY+3*DAY);out.push({s,c:ws.filter(w=>weekStart(w.start)===s).length})}
 return out;
}
const r2=v=>v===''||v==null||!isFinite(+v)?'':Math.round(+v*100)/100;
function weekSum(ws,s0){const a=ws.filter(w=>weekStart(w.start)===s0);return {s:s0,n:a.length,vol:Math.round(a.reduce((t,w)=>t+wVol(w),0)),sets:a.reduce((t,w)=>t+wSets(w),0)}}
function buildStats(){
 const ws=doneW(),prs={};
 for(const {id,b} of prList()){const o={w:b.w,r:b.wr,e:Math.round(b.e1*10)/10,R:b.r,s:b.s,d:b.d};if(id[0]==='x'&&!EXR.some(e=>e.id===id))o.n=ex(id).n;prs[id]=o}
 const now=new Date(),ms=new Date(now.getFullYear(),now.getMonth(),1).getTime();
 return {uid:st.uid,upd:Date.now(),total:ws.length,vol:Math.round(ws.reduce((a,w)=>a+wVol(w),0)),streak:streak(ws),month:ws.filter(w=>w.start>=ms).length,weeks:weeksCounts(ws,8).map(x=>x.c),
  last:ws.slice(0,10).map(w=>({id:w.id,n:w.name,d:w.start,dur:Math.round((w.end-w.start)/1000),vol:Math.round(wVol(w)),sets:wSets(w),ex:w.ex.map(x=>[x.id,x.sets.length,ex(x.id).n,x.sets.map(t=>[r2(t.w),r2(t.r),r2(t.s),r2(t.d),t.k||'n']),x.ss||'']),pr:(w.prs||[]).slice(0,8).map(x=>[x.id,x.txt])})),prs,
  wk:weekSum(ws,weekStart(Date.now())),pwk:weekSum(ws,weekStart(weekStart(Date.now())-3*DAY))};
}
let lastStats='';
async function pushStats(){
 if(st.mode!=='cloud'||!myProfile())return;
 const s=buildStats(),k=JSON.stringify({...s,upd:0});if(k===lastStats)return;lastStats=k;
 try{await api.putStats(s);st.stats.set(st.uid,s)}catch(e){lastStats='';fail(e)}
}

/* ---------- ui primitives ---------- */
let toastT=0;
function toast(msg,ms=2600,act){const el=$('#toast');el.innerHTML=`<div class="toast" role="status"${act?' style="display:flex;align-items:center;gap:12px;pointer-events:auto"':''}><span>${esc(msg)}</span>${act?`<button class="btn sm" style="flex:none;background:rgba(127,127,127,.25);color:inherit" data-a="${act.a}">${esc(act.label)}</button>`:''}</div>`;clearTimeout(toastT);toastT=setTimeout(()=>el.innerHTML='',ms)}
let modalCb=null;
function modal(html,cb){if(!$('#modal').innerHTML)try{history.pushState({ij:'m'},'')}catch(e){}$('#modal').innerHTML=`<div class="mod" data-a="modbg"><div role="dialog" aria-modal="true">${html}</div></div>`;modalCb=cb||null;const f=$('#modal input,#modal select');if(f)setTimeout(()=>f.focus(),50)}
function closeModal(fromPop){if(!$('#modal').innerHTML)return;$('#modal').innerHTML='';modalCb=null;if(!fromPop&&history.state&&history.state.ij==='m'){skipPop++;history.back()}}
function confirmBox(title,msg,ok,fn,danger=true){modal(`<h2>${esc(title)}</h2><p class="mut">${esc(msg)}</p><div class="row" style="margin-top:16px"><button class="btn" data-a="mclose">Annuleren</button><button class="btn ${danger?'p':'b'}" data-a="mok">${esc(ok)}</button></div>`,fn)}
const top=(title,back=true,right='')=>`<div class="top">${back?`<button class="ib" data-a="back" aria-label="Terug">${ic('back')}</button>`:''}<h2>${esc(title)}</h2>${right}</div>`;
const COLORS=['#d9302a','#1f5fd1','#1d9a52','#b8860b','#7a3fd1','#0f8a8a','#c2410c'];
const avColor=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return COLORS[h%COLORS.length]};
const av=p=>`<div class="av" style="background:${avColor(p?.uid||p?.handle||'x')}">${esc(((p?.name||p?.handle||'?')[0]||'?').toUpperCase())}</div>`;
const myProfile=()=>st.mode==='guest'?{uid:'guest',handle:'',name:st.items.get('settings')?.gname||'Gast',goal:st.items.get('settings')?.ggoal||'',bio:''}:st.profiles.get(st.uid);
const isApp=()=>st.mode==='cloud'||st.mode==='guest';

/* ---------- render ---------- */
/* Verder waar je was: scherm, scrollpositie en rusttimer onthouden */
const kUI=()=>'fj.ui.'+st.uid;
const UIPAGES=['workout','exercise','wdetail','badges','friend','summary','fwork'];
function saveUI(){
 if(!isApp()||!st.uid||!st.ok.priv)return;
 try{localStorage.setItem(kUI(),JSON.stringify({view:st.view,ftab:st.ftab,stack:st.stack.filter(p=>UIPAGES.includes(p.type)).map(p=>({type:p.type,id:p.id,nb:p.nb,u:p.u,wid:p.wid})),y:Math.round(scrollY),rest:rest.end>Date.now()?{end:rest.end,total:rest.total}:null,t:Date.now()}))}catch(e){}
}
function restoreUI(){
 let u=null;try{u=JSON.parse(localStorage.getItem(kUI())||'null')}catch(e){}
 if(!u||Date.now()-u.t>24*3600e3){if(st.active)st.stack=[{type:'workout'}];return}
 st.view=['home','hist','lib','friends','me'].includes(u.view)?u.view:'home';st.ftab=u.ftab||'feed';
 st.stack=(u.stack||[]).filter(p=>UIPAGES.includes(p.type)&&(p.type!=='workout'||st.active)&&(!['wdetail','summary'].includes(p.type)||st.items.has(p.id)));
 if(u.rest&&u.rest.end>Date.now()&&st.active){rest.end=u.rest.end;rest.total=u.rest.total}
 st.stack.forEach((p,i)=>{try{history.pushState({ij:i+1},'')}catch(e){}});
 st._restoreY=u.y||0;
}
let uiT=0;addEventListener('scroll',()=>{clearTimeout(uiT);uiT=setTimeout(saveUI,400)},{passive:true});
function leaving(){if(st.active)saveActiveNow();cacheNow();guestNow();saveUI()}
addEventListener('pagehide',leaving);
/* Taal: gekozen taal in je instellingen; bestaande accounts zonder keuze blijven Nederlands; nieuwe accounts en het inlogscherm starten in het Engels (of de laatst gekozen taal op dit toestel). */
function wantLang(){if(isApp()&&(st.mode==='guest'||st.ok.priv)){const s=st.items.get('settings');if(s&&(s.lang==='en'||s.lang==='nl'))return s.lang;if(s&&s.equip!==undefined)return 'nl'}return deviceLang()}
const langSwitch=()=>`<div class="row" translate="no" style="justify-content:flex-end;gap:6px;margin:0 0 8px" role="group" aria-label="Language / Taal">${[['en','English'],['nl','Nederlands']].map(([k,l])=>`<button type="button" class="btn sm ${getLang()===k?'p':''}" style="flex:none" data-a="lang" data-l="${k}" aria-pressed="${getLang()===k}">${l}</button>`).join('')}</div>`;
function render(){
 const main=$('#main');
 if(st.mode==='loading'){return}
 setLang(wantLang());
 if(st.recovering){st.auth='newpw'}
 if(st.mode==='auth'||st.recovering){$('#nav').hidden=true;$('#float').innerHTML='';main.innerHTML=vAuth();animate();return}
 if(st.mode==='cloud'&&(!st.ok.priv||!st.ok.prof)){main.innerHTML=`<div class="wrap" style="padding-top:38vh;text-align:center"><h1>Fit Journey</h1><p class="mut">Je gegevens worden geladen…</p></div>`;return}
 if(st.mode==='cloud'&&!myProfile()){$('#nav').hidden=true;$('#float').innerHTML='';main.innerHTML=vOnboard();animate();return}
 if(isApp()&&settings().equip===undefined){if(!st.eq)st.eq=new Set();$('#nav').hidden=true;$('#float').innerHTML='';main.innerHTML=vEquipSetup();return}
 if(st.mode==='cloud'&&!settings().welcomed&&!st.welcomeShown){st.welcomeShown=true;setTimeout(showWelcome,500)}
 const pg=st.stack[st.stack.length-1];
 main.innerHTML=pg?vPage(pg):({home:vHome,hist:vHist,lib:vLib,friends:vFriends,me:vMe}[st.view])();
 const nav=$('#nav');nav.hidden=!!(pg&&(pg.type==='workout'||pg.type==='pick'));
 const nb=st.mode==='cloud'?rel().inc.length+unseenRx():0;
 nav.innerHTML=`<div>${[['home','Home'],['hist','Historie'],['lib','Oefeningen'],['friends','Vrienden'],['me','Profiel']].map(([k,l])=>`<button class="${!pg&&st.view===k?'on':''}" data-a="tab" data-v="${k}" aria-label="${l}${k==='friends'&&nb?`, ${nb} nieuw`:''}">${ic(k)}<span>${l}</span>${k==='friends'&&nb?`<i class="nb">${nb}</i>`:''}</button>`).join('')}</div>`;
 renderFloat();updateSync();syncWake();
 drawCharts();animate();
 if(st._restoreY!=null&&st.ok.priv){const y=st._restoreY;st._restoreY=null;requestAnimationFrame(()=>requestAnimationFrame(()=>scrollTo(0,y)))}
 saveUI();
}
function renderFloat(){
 const pg=st.stack[st.stack.length-1];
 let h='';
 if(rest.end&&Date.now()<rest.end)h+=`<div class="rest" role="timer"><span class="xs">Rust</span><b data-rest>${clock((rest.end-Date.now())/1000)}</b><button data-a="rest" data-d="-15">−15</button><button data-a="rest" data-d="15">+15</button><button data-a="rest" data-d="x">Stop</button><i class="bar" data-restbar style="width:${100*(rest.end-Date.now())/rest.total}%"></i></div>`;
 else if(st.active&&!(pg&&(pg.type==='workout'||pg.type==='pick')))h+=`<button class="abar" data-a="openw"><span class="t"><b>${esc(st.active.name||'Training')}</b><br><span class="xs" style="opacity:.75">Training bezig · <span data-elapsed></span></span></span>${ic('chev','style="width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2"')}</button>`;
 $('#float').innerHTML=h;tickClock();
}
/* Terugknop van Android en de veeg-terug-beweging volgen de schermen in de app */
let skipPop=0;
function push(pg){st.stack.push(pg);try{history.pushState({ij:st.stack.length},'')}catch(e){}render();scrollTo(0,0)}
function popPage(){if(history.state&&typeof history.state.ij==='number'){skipPop++;history.back()}st.stack.pop()}
function back(){popPage();render()}
addEventListener('popstate',()=>{if(skipPop){skipPop--;return}if($('#modal').innerHTML){closeModal(true);return}if(st.stack.length){st.stack.pop();render()}else if(st.view!=='home'&&st.mode==='cloud'){st.view='home';render()}});

/* ---------- onboarding ---------- */
const heroAuth=()=>`<div class="wrap" style="padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:0">${langSwitch()}</div><div class="hero" style="grid-template-columns:minmax(0,1fr) 150px;min-height:auto"><div><h1>Fit Journey</h1><p style="margin:6px 0 0;font-size:18px">Log je sets, breek je records en train samen met je vrienden.</p></div><svg class="fig" data-anim="sq" viewBox="0 -14 200 204" style="max-height:190px"></svg></div>`;
const unameNorm=v=>String(v||'').replace(/^@/,'').replace(/[^\p{L}\p{N} ._'-]/gu,'').replace(/\s{2,}/g,' ').replace(/^\s+/,'').slice(0,20);
const unameKey=v=>String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const unameField=(v='')=>`<label class="l" for="au-u">Gebruikersnaam</label><input class="in" id="au-u" name="u" required minlength="3" maxlength="20" placeholder="bv. Kobe Lift" autocomplete="username" autocapitalize="words" autocorrect="off" spellcheck="false" data-in="uname" value="${esc(v)}"><p class="xs mut" style="margin:4px 0 0">3 tot 20 tekens. Hoofdletters en spaties mogen, bv. <b>Kobe Lift</b>. Niemand anders kan dezelfde naam kiezen, ook niet met andere hoofdletters of spaties.</p>`;
function vAuth(){
 const m=st.auth;
 const sw=(t,l)=>`<button type="button" class="btn sm" style="background:none;color:var(--blue);padding:0" data-a="authmode" data-m="${t}">${l}</button>`;
 let f='';
 if(m==='login')f=`<form class="wrap" data-form="login"><h2 style="margin-top:20px">Inloggen</h2>
  <label class="l" for="au-e">E-mail</label><input class="in" id="au-e" name="e" type="email" required autocomplete="email">
  <label class="l" for="au-p">Wachtwoord</label><input class="in" id="au-p" name="p" type="password" required autocomplete="current-password">
  <button class="btn p full" style="margin-top:20px">Inloggen</button>
  <div class="row" style="margin-top:14px;justify-content:space-between">${sw('forgot','Wachtwoord vergeten?')}${sw('register','Nog geen account? Registreer')}</div></form>`;
 else if(m==='register')f=`<form class="wrap" data-form="register"><h2 style="margin-top:20px">Account maken</h2>
  <label class="l" for="au-e">E-mail</label><input class="in" id="au-e" name="e" type="email" required autocomplete="email">
  <label class="l" for="au-p">Wachtwoord</label><input class="in" id="au-p" name="p" type="password" required minlength="8" autocomplete="new-password"><p class="xs mut" style="margin:4px 0 0">Minstens 8 tekens.</p>
  ${unameField()}
  <label class="l" for="au-n">Naam</label><input class="in" id="au-n" name="n" required maxlength="40" autocomplete="name">
  <button class="btn p full" style="margin-top:20px">Account aanmaken</button>
  <p class="xs mut">Je gebruikersnaam en naam zijn zichtbaar voor andere gebruikers. Je trainingen en records zien alleen jij en je vrienden.</p>
  <div style="margin-top:10px">${sw('login','Al een account? Log in')}</div></form>`;
 else if(m==='forgot')f=`<form class="wrap" data-form="forgot"><h2 style="margin-top:20px">Wachtwoord vergeten</h2><p class="mut sm">Je krijgt een e-mail met een link om een nieuw wachtwoord te kiezen.</p>
  <label class="l" for="au-e">E-mail</label><input class="in" id="au-e" name="e" type="email" required autocomplete="email">
  <button class="btn p full" style="margin-top:20px">Stuur link</button><div style="margin-top:14px">${sw('login','Terug naar inloggen')}</div></form>`;
 else if(m==='newpw')f=`<form class="wrap" data-form="newpw"><h2 style="margin-top:20px">Nieuw wachtwoord</h2>
  <label class="l" for="au-p">Nieuw wachtwoord</label><input class="in" id="au-p" name="p" type="password" required minlength="8" autocomplete="new-password">
  <button class="btn p full" style="margin-top:20px">Opslaan</button>${st.uid?`<div style="margin-top:14px">${sw('back','Annuleren')}</div>`:''}</form>`;
 else if(m==='confirm')f=`<div class="wrap"><h2 style="margin-top:20px">Check je mailbox</h2><p>We hebben een bevestigingslink gestuurd naar <b>${esc(st.authEmail||'je e-mailadres')}</b>. Klik erop en log daarna in.</p><button class="btn p full" data-a="authmode" data-m="login">Naar inloggen</button></div>`;
 else if(m==='config')f=`<div class="wrap"><h2 style="margin-top:20px">Nog niet gekoppeld</h2><p class="mut">De Supabase-gegevens ontbreken. Zet <code>VITE_SUPABASE_URL</code> en <code>VITE_SUPABASE_ANON_KEY</code> in je <code>.env</code> (lokaal) of in Vercel bij Environment Variables, en deploy opnieuw.</p></div>`;
 const g=guestLoad().filter(([k,v])=>v&&v.t==='w').length;
 const guest=['login','register','config'].includes(m)?`<div class="wrap" style="margin-top:22px"><div class="card" style="text-align:center"><b>Eerst even proberen?</b><p class="sm mut" style="margin:4px 0 12px">${g?`Je hebt ${g} ${g===1?'training':'trainingen'} als gast op dit toestel.`:'Zonder account. Je gegevens blijven alleen op dit toestel.'}</p><button class="btn full" data-a="guest">${g?'Verder als gast':'Doorgaan als gast'}</button></div></div>`:'';
 return heroAuth()+f+guest;
}
function vOnboard(){
 return heroAuth()+`<form class="wrap" data-form="onboard"><h2 style="margin-top:20px">Kies je gebruikersnaam</h2>${unameField()}
 <label class="l" for="au-n">Naam</label><input class="in" id="au-n" name="n" required maxlength="40">
 <button class="btn p full" style="margin-top:20px">Verder</button><button type="button" class="btn full" style="margin-top:10px" data-a="logout">Uitloggen</button></form>`;
}


/* ---------- spierkaart ---------- */
const MGRP={Borst:['chest'],Rug:['back'],Schouders:['delts'],Biceps:['bi'],Triceps:['tri'],Benen:['quad'],Hamstrings:['ham'],Bilspieren:['glute'],Kuiten:['calf'],Core:['abs'],Onderarmen:['fore'],'Full body':['quad','back','chest','delts','glute','abs']};
const MNAME={chest:'Borst',back:'Rug',delts:'Schouders',bi:'Biceps',tri:'Triceps',quad:'Benen',ham:'Hamstrings',glute:'Bilspieren',calf:'Kuiten',abs:'Core',fore:'Onderarmen'};
function muscleLoad(days){const since=Date.now()-days*DAY,c={};for(const w of doneW())if(w.start>=since)for(const x of w.ex){const e=ex(x.id),n=x.sets.filter(t=>t.k!=='w').length;for(const k of (MGRP[e.m]||[]))c[k]=(c[k]||0)+(e.m==='Full body'?n/2:n)}return c}
function lastTrained(){const r={};for(const w of doneW())for(const x of w.ex)for(const k of (MGRP[ex(x.id).m]||[]))if(!r[k]||w.start>r[k])r[k]=w.start;return r}
function muscleMap(){
 const c=muscleLoad(7);
 const f=k=>{const t=Math.min(1,(c[k]||0)/10);return t?`fill="var(--red)" fill-opacity="${(0.3+0.7*t).toFixed(2)}"`:'fill="var(--line)"'};
 const tt=k=>`<title>${MNAME[k]}: ${Math.round(c[k]||0)} sets</title>`;
 const E=(k,cx,cy,rx,ry)=>`<ellipse ${f(k)} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}">${tt(k)}</ellipse>`;
 const base=`<g fill="var(--soft)"><circle cx="60" cy="18" r="13"/><rect x="53" y="29" width="14" height="10"/><rect x="38" y="38" width="44" height="80" rx="14"/><rect x="19" y="42" width="15" height="86" rx="7"/><rect x="86" y="42" width="15" height="86" rx="7"/><rect x="40" y="108" width="40" height="22" rx="8"/><rect x="40" y="120" width="19" height="120" rx="9"/><rect x="61" y="120" width="19" height="120" rx="9"/></g>`;
 const front=`<g>${base}${E('delts',33,50,9,8)}${E('delts',87,50,9,8)}${E('chest',50,58,10,9)}${E('chest',70,58,10,9)}<rect ${f('abs')} x="51" y="71" width="18" height="38" rx="6">${tt('abs')}</rect>${E('bi',26,75,5.5,12)}${E('bi',94,75,5.5,12)}${E('fore',26,105,5,13)}${E('fore',94,105,5,13)}${E('quad',50,155,8,27)}${E('quad',70,155,8,27)}${E('calf',49,210,6,18)}${E('calf',71,210,6,18)}</g>`;
 const back=`<g transform="translate(130 0)">${base}<path ${f('back')} d="M45 42H75L67 51H53Z">${tt('back')}</path>${E('delts',33,50,9,8)}${E('delts',87,50,9,8)}${E('back',50,67,9,15)}${E('back',70,67,9,15)}<rect ${f('back')} x="53" y="85" width="14" height="22" rx="5">${tt('back')}</rect>${E('tri',26,75,5.5,12)}${E('tri',94,75,5.5,12)}${E('fore',26,105,5,13)}${E('fore',94,105,5,13)}${E('glute',50,124,9,9)}${E('glute',70,124,9,9)}${E('ham',50,161,8,23)}${E('ham',70,161,8,23)}${E('calf',49,210,7,18)}${E('calf',71,210,7,18)}</g>`;
 const lt=lastTrained(),now=Date.now(),cold=Object.keys(MNAME).filter(k=>!lt[k]||now-lt[k]>7*DAY);
 return `<svg class="mmap" viewBox="0 0 250 252" role="img" aria-label="Spierkaart van de laatste 7 dagen">${front}${back}<text x="60" y="251" text-anchor="middle" font-size="10" fill="var(--mut)">voor</text><text x="190" y="251" text-anchor="middle" font-size="10" fill="var(--mut)">achter</text></svg>
 <div class="row xs mut" style="margin-top:8px"><span style="flex:none">0 sets</span><i style="height:8px;border-radius:4px;background:linear-gradient(90deg,var(--line),var(--red))"></i><span style="flex:none">10+ sets</span></div>
 ${cold.length?`<p class="sm" style="margin:10px 0 0"><b>Langer dan een week niet getraind:</b> ${cold.map(k=>MNAME[k]).join(', ')}</p>`:`<p class="sm" style="margin:10px 0 0">Alle spiergroepen getraind deze week. Sterk bezig!</p>`}`;
}

/* ---------- badges en weekdoel ---------- */
function longestStreak(ws){const wk=[...new Set(ws.map(w=>weekStart(w.start)))].sort((a,b)=>a-b);let best=0,cur=0,prev=null;for(const s0 of wk){cur=prev!==null&&weekStart(prev+10*DAY)===s0?cur+1:1;best=Math.max(best,cur);prev=s0}return best}
function goalWeeks(ws,g){const c={};for(const w of ws){const k=weekStart(w.start);c[k]=(c[k]||0)+1}return Object.values(c).filter(n=>n>=g).length}
const B=(id,n,d,f,t,kg)=>({id,n,d,f,t,kg});
const BADGES=[
 B('hi','Welkom aan boord','Bevestig je e-mailadres via de link in je mailbox en log voor het eerst in.',c=>c.ok,1),
 B('w1','Eerste training','Rond je eerste training af. Druk op "Start training", log minstens één set en tik op "Afronden".',c=>c.n,1),
 B('w10','Op dreef','Rond in totaal 10 trainingen af.',c=>c.n,10),B('w25','Gewoonte','Rond in totaal 25 trainingen af.',c=>c.n,25),B('w50','Vaste klant','Rond in totaal 50 trainingen af.',c=>c.n,50),B('w100','Honderd!','Rond in totaal 100 trainingen af.',c=>c.n,100),B('w250','Legende','Rond in totaal 250 trainingen af.',c=>c.n,250),
 B('s4','Een maand volgehouden','Train 4 weken na elkaar, minstens 1 keer per week (maandag tot zondag).',c=>c.ls,4),B('s12','Kwartaal-krijger','Train 12 weken na elkaar, minstens 1 keer per week.',c=>c.ls,12),B('s26','Half jaar sterk','Train 26 weken na elkaar, minstens 1 keer per week.',c=>c.ls,26),B('s52','Een jaar lang','Train 52 weken na elkaar, minstens 1 keer per week.',c=>c.ls,52),
 B('g1','Doel bereikt','Haal je weekdoel: train {g} keer in één week (maandag tot zondag). Je weekdoel pas je aan op het startscherm.',c=>c.gw,1),B('g10','Doelgericht','Haal je weekdoel ({g} keer per week) in 10 verschillende weken.',c=>c.gw,10),
 B('p1','Eerste record','Verbreek een persoonlijk record (PR): til meer gewicht, doe meer herhalingen of haal een hogere geschatte 1RM dan ooit op een oefening. Je eerste keer op een oefening telt nog niet.',c=>c.prs,1),B('p25','Recordjager','Verbreek in totaal 25 persoonlijke records.',c=>c.prs,25),B('p100','Onstopbaar','Verbreek in totaal 100 persoonlijke records.',c=>c.prs,100),
 B('v10','Zwaar werk','Til 10.000 kg in één training. Volume = gewicht × herhalingen, opgeteld over al je sets.',c=>c.mv,10000,1),B('t100','100 ton','Til in totaal 100.000 kg over al je trainingen samen.',c=>c.tv,1e5,1),B('t1000','1.000 ton','Til in totaal 1.000.000 kg over al je trainingen samen.',c=>c.tv,1e6,1),
 B('bp60','Bench 60','Doe een bench press met 60 kg, minstens 1 herhaling.',c=>c.bw('bench'),60,1),B('bp100','Bench 100','Doe een bench press met 100 kg, minstens 1 herhaling.',c=>c.bw('bench'),100,1),
 B('sq100','Squat 100','Doe een back squat met 100 kg, minstens 1 herhaling.',c=>c.bw('squat'),100,1),B('sq140','Squat 140','Doe een back squat met 140 kg, minstens 1 herhaling.',c=>c.bw('squat'),140,1),
 B('dl100','Deadlift 100','Doe een deadlift met 100 kg, minstens 1 herhaling.',c=>c.bw('dead'),100,1),B('dl140','Deadlift 140','Doe een deadlift met 140 kg, minstens 1 herhaling.',c=>c.bw('dead'),140,1),B('dl180','Deadlift 180','Doe een deadlift met 180 kg, minstens 1 herhaling.',c=>c.bw('dead'),180,1),
 B('pu10','Optrekker','Doe 10 pull-ups of chin-ups na elkaar in één set.',c=>c.pull,10),B('pp50','Push-up pro','Doe 50 push-ups na elkaar in één set.',c=>c.push,50),
 B('early','Vroege vogel','Start een training vóór 7 uur \'s ochtends.',c=>c.early,1),B('late','Nachtuil','Start een training na 22 uur \'s avonds.',c=>c.late,1),
 B('f1','Trainingsmaatje','Word vrienden met iemand: zoek iemand op gebruikersnaam en jullie voegen elkaar allebei toe.',c=>c.fr,1),B('f5','De crew','Heb 5 vrienden in de app.',c=>c.fr,5)];
function badgeCtx(){
 const ws=doneW(),g=+settings().goal||3,hours=ws.map(w=>new Date(w.start).getHours());
 return {ok:st.mode==='cloud'&&st.uid?1:0,n:ws.length,ls:longestStreak(ws),gw:goalWeeks(ws,g),prs:ws.reduce((a,w)=>a+(w.prs||[]).length,0),mv:Math.max(0,...ws.map(wVol)),tv:ws.reduce((a,w)=>a+wVol(w),0),
  bw:id=>bests(id).w,pull:Math.max(bests('pullup').r,bests('chinup').r),push:bests('pushup').r,early:hours.some(h=>h<7)?1:0,late:hours.some(h=>h>=22)?1:0,fr:st.mode==='cloud'?rel().mutual.length:0};
}
function badgeState(){const c=badgeCtx(),g=+settings().goal||3;return BADGES.map(b=>{const v=b.f(c)||0;return {...b,d:b.d.replace('{g}',g),v,on:v>=b.t}})}
const earnedIds=()=>new Set(badgeState().filter(b=>b.on).map(b=>b.id));
const bnl=v=>Math.round(v).toLocaleString(LOC());
const bprog=b=>b.kg?`${bnl(Math.min(b.v,b.t))} / ${bnl(b.t)} kg`:`${Math.min(Math.floor(b.v),b.t)} / ${b.t}`;
const medal=(on,sz=38)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true" style="fill:${on?'var(--yel)':'var(--line)'};color:${on?'var(--red)':'var(--line)'}"><path d="M8 2l3 7M16 2l-3 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="16" r="6.5"/></svg>`;
function badgeTile(b){
 return `<button class="bdg ${b.on?'on':''}" data-a="bdg" data-id="${b.id}" aria-label="${esc(b.n)}: ${b.on?'behaald':'nog niet behaald'}. ${esc(b.d)}">${medal(b.on)}<b>${esc(b.n)}</b><span>${b.on?'✓ Behaald':esc(bprog(b))}</span>${b.on?'':`<i style="width:${Math.min(100,100*b.v/b.t)}%"></i>`}<span class="tip" role="tooltip"><strong>${b.on?'Behaald!':'Zo verdien je hem:'}</strong>${esc(b.d)}${b.on?'':`<em>${esc(bprog(b))}</em>`}</span></button>`;
}
function showWelcome(){
 if($('#modal').innerHTML){setTimeout(showWelcome,1500);return}
 save('settings',{...settings(),t:'s',welcomed:true});buzz([30,60,30]);
 modal(`<div style="text-align:center;padding-top:6px">${medal(true,88)}<p style="margin:8px 0 0;font-weight:700;color:var(--grn)">Je eerste badge!</p><h2 style="margin-top:4px">Welkom aan boord</h2><p class="mut" style="margin:8px 0 0">Je account is bevestigd. Er liggen nog ${BADGES.length-1} badges op je te wachten: train regelmatig, breek records en haal je weekdoel.</p></div>
 <div class="grid2" style="margin-top:18px"><button class="btn" data-a="welcomebadges">Bekijk badges</button><button class="btn p" data-a="mclose">Aan de slag</button></div>`);
}
function badgeSheet(id){
 const b=badgeState().find(x=>x.id===id);if(!b)return;
 const pct=Math.min(100,100*b.v/b.t),left=Math.max(0,b.t-Math.floor(b.v));
 modal(`<div style="text-align:center">${medal(b.on,76)}<h2 style="margin-top:6px">${esc(b.n)}</h2><p class="${b.on?'':'mut'}" style="margin:4px 0 0;font-weight:700;${b.on?'color:var(--grn)':''}">${b.on?'✓ Behaald':'Nog niet behaald'}</p></div>
 <div class="card" style="margin-top:16px"><b>${b.on?'Zo heb je hem verdiend':'Wat moet je doen?'}</b><p style="margin:6px 0 0">${esc(b.d)}</p>
 ${b.on?'':`<div style="margin-top:14px;height:10px;background:var(--soft);border-radius:5px;overflow:hidden"><i style="display:block;height:100%;width:${pct}%;background:var(--blue)"></i></div><div class="row sm" style="margin-top:6px"><span class="mut">${esc(bprog(b))}</span><b style="text-align:end">nog ${b.kg?bnl(left)+' kg':left} te gaan</b></div>`}</div>
 <button class="btn full" data-a="mclose">Sluiten</button>`);
}
function vBadges(){
 const bs=badgeState().sort((a,b)=>(b.on-a.on)||(b.v/b.t-a.v/a.t)),n=bs.filter(b=>b.on).length;
 return top('Badges')+`<div class="wrap"><p class="mut" style="margin:0 0 10px">${n} van ${bs.length} behaald · ${matchMedia('(hover:hover)').matches?'ga met je muis over een badge of klik erop':'tik op een badge'} om te zien wat je moet doen</p><div class="badges">${bs.map(badgeTile).join('')}</div></div>`;
}

/* ---------- lichaamsmaten ---------- */
const MEAS=[['kg','Gewicht',''],['fat','Vet','%'],['waist','Taille','cm'],['chest','Borst','cm'],['hips','Heupen','cm'],['arm','Arm','cm'],['thigh','Dij','cm'],['calf','Kuit','cm']];
const mUnit=k=>k==='kg'?U():MEAS.find(x=>x[0]===k)[2];
const mShow=(k,v)=>k==='kg'?+toD(v):+v;
function measSeries(k){const out=[];if(k==='kg')for(const b of items('b'))if(b.kg>0)out.push([b.date,b.kg]);for(const m of items('m'))if(m[k]>0)out.push([m.date,m[k]]);return out.sort((a,b)=>a[0]-b[0])}
function vBody(){
 const have=MEAS.filter(([k])=>measSeries(k).length);let sel=st.bm;if(!have.some(x=>x[0]===sel))sel=have[0]?.[0]||'kg';
 const ser=measSeries(sel),fmt=(k,v)=>(+mShow(k,v).toFixed(1)).toLocaleString(LOC());
 const all=[...items('m'),...items('b')].sort((a,b)=>b.date-a.date).slice(0,12);
 return `<div class="sec"><h2>Lichaam</h2><button class="btn sm" data-a="measadd">${ic('plus')} Meting</button></div><div class="card">
 ${have.length?`<div class="mt">${have.map(([k,l])=>{const a=measSeries(k),last=a[a.length-1][1],d=a.length>1?mShow(k,last)-mShow(k,a[0][1]):0;return `<button class="${k===sel?'on':''}" data-a="meask" data-k="${k}" aria-pressed="${k===sel}"><span>${l}</span><b>${fmt(k,last)} <small>${mUnit(k)}</small></b>${a.length>1?`<span>${d>0?'+':''}${(+d.toFixed(1)).toLocaleString(LOC())} sinds start</span>`:''}</button>`}).join('')}</div>
 ${ser.length>1?`<svg class="lc" style="margin-top:10px" data-p="${esc(JSON.stringify(ser.map(([t,v])=>[t,mShow(sel,v)])))}"></svg>`:`<p class="sm mut" style="margin:10px 0 0">Voeg nog een meting toe om je verloop te zien.</p>`}
 <details style="margin-top:10px"><summary class="sm" style="cursor:pointer;font-weight:600">Alle metingen</summary>${all.map(m=>`<div class="row sm" style="padding:8px 0;border-bottom:1px solid var(--line)"><span style="flex:none;width:80px">${fmtD(m.date)}</span><span>${m.t==='b'?`Gewicht ${fmt('kg',m.kg)} ${U()}`:MEAS.filter(([k])=>m[k]>0).map(([k,l])=>`${l} ${fmt(k,m[k])}${mUnit(k)==='%'?'%':' '+mUnit(k)}`).join(' · ')}</span><button class="btn sm d" style="flex:none" data-a="measdel" data-id="${esc(m.id)}" aria-label="Verwijder meting">${ic('trash')}</button></div>`).join('')}</details>`
 :`<p class="mut" style="margin:0">Hou je gewicht en maten bij (taille, armen, vetpercentage …) om je progressie te zien, ook als de weegschaal niet beweegt.</p>`}</div>`;
}
function measForm(){
 modal(`<form data-form="meas"><h2>Nieuwe meting</h2><p class="sm mut" style="margin:4px 0 0">Vul in wat je wil, de rest mag leeg blijven.</p>
 <label class="l" for="ms-d">Datum</label><input class="in" id="ms-d" name="dt" type="date" value="${today()}" max="${today()}">
 <div class="grid2">${MEAS.map(([k,l])=>`<div><label class="l" for="ms-${k}">${l} (${mUnit(k)})</label><input class="in" id="ms-${k}" name="${k}" inputmode="decimal" autocomplete="off"></div>`).join('')}</div>
 <div class="row" style="margin-top:18px"><button type="button" class="btn" data-a="mclose">Annuleren</button><button class="btn p">Opslaan</button></div></form>`);
}

/* ---------- home ---------- */
const TEMPL=[
 {name:'Full body thuis A',d:'Zonder materiaal · 3× per week, wissel af met B',ex:[['bwsquat',3,15],['pushup',3,10],['towelrow',3,12],['bwlunge',3,10],['slbridge',3,12],['plank',3,0]]},
 {name:'Full body thuis B',d:'Zonder materiaal · 3× per week, wissel af met A',ex:[['jsquat',3,10],['pikepush',3,8],['invrow',3,10],['bdips',3,10],['superman',3,12],['mclimb',3,0]]},
 {name:'Start thuis (beginner)',d:'Zonder materiaal · rustig beginnen, 2–3× per week',ex:[['bwsquat',2,12],['ipush',2,10],['bridge',2,15],['superman',2,10],['plank',2,0]]},
 {name:'Full body A (beginner)',d:'Fitnesszaal · wissel af met B',ex:[['squat',3,8],['bench',3,8],['brow',3,8],['ohp',2,10],['plank',3,0]]},
 {name:'Full body B (beginner)',d:'Fitnesszaal · wissel af met A',ex:[['dead',3,5],['idbp',3,10],['latpd',3,10],['lunge',3,10],['pushd',3,12]]},
 {name:'Push',ex:[['bench',4,6],['idbp',3,10],['ohp',3,8],['latr',3,15],['pushd',3,12]]},
 {name:'Pull',ex:[['dead',3,5],['pullup',3,8],['crow',3,10],['facepull',3,15],['dcurl',3,12]]},
 {name:'Legs',ex:[['squat',4,6],['rdl',3,8],['lpress',3,12],['lcurl',3,12],['scalf',4,15]]}];
function weeksHTML(arr){const mx=Math.max(1,...arr.map(x=>x.c));return `<div class="weeks">${arr.map(x=>`<div><b class="xs">${x.c||''}</b><i class="${x.c?'':'z'}" style="height:${x.c?Math.max(8,80*x.c/mx):3}%"></i><span>${new Date(x.s).getDate()}/${new Date(x.s).getMonth()+1}</span></div>`).join('')}</div>`}
function wCard(w){
 const names=w.ex.slice(0,4).map(x=>`${x.sets.length}× ${esc(ex(x.id).n)}`).join('<br>');
 return `<button class="card" style="display:block;width:100%;text-align:start;color:inherit" data-a="wopen" data-id="${esc(w.id)}"><div class="row" style="align-items:flex-start"><div><h3>${esc(w.name||'Training')}</h3><span class="sm mut">${fmtD(w.start)} · ${dur((w.end-w.start)/1000)} · ${volfmt(wVol(w))} ${U()}</span></div>${(w.prs||[]).length?`<span class="badge" style="flex:none">${ic('trophy','style="width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2"')} ${w.prs.length} PR</span>`:''}</div><p class="sm" style="margin:8px 0 0">${names}${w.ex.length>4?`<br><span class="mut">+${w.ex.length-4} meer</span>`:''}</p></button>`;
}
const tplOK=t=>t.ex.every(e=>avail(ex(e[0])));
const tplRow=(t,i)=>`<div class="li"><div class="t"><b>${esc(t.name)}</b>${t.d?`<span class="xs" style="display:block;color:var(--blue);font-weight:600">${esc(t.d)}</span>`:''}<span class="xs mut">${t.ex.map(e=>esc(ex(e[0]).n)).join(' · ')}</span></div><button class="btn sm" data-a="tadd" data-i="${i}">Toevoegen</button></div>`;
const tplList=()=>TEMPL.map((t,i)=>tplOK(t)?tplRow(t,i):'').join('');
function vHome(){
 const p=myProfile(),ws=doneW(),sk=streak(ws),wk=weekStart(Date.now()),thisW=ws.filter(w=>w.start>=wk);
 const h=new Date().getHours(),gr=h<6?'Goeienacht':h<12?'Goeiemorgen':h<18?'Goeiemiddag':'Goeienavond';
 const rs=items('r').sort((a,b)=>(a.name||'').localeCompare(b.name||''));
 const recentPR=ws.flatMap(w=>(w.prs||[]).map(x=>({...x,d:w.start}))).slice(0,5);
 return `<section class="hero"><div><p style="margin:0 0 4px;font-weight:600">${gr}, ${esc(p?.name||'')}</p><div class="big">${sk}</div><p style="margin:2px 0 12px;font-weight:600">${sk===1?'week':'weken'} op rij getraind</p>${(()=>{const g=+settings().goal||3,n=thisW.length;return `<button class="goal" data-a="goaledit" aria-label="Weekdoel aanpassen"><span><b>Weekdoel</b><b>${Math.min(n,g)}/${g}${n>=g?' ✓':''}</b></span><i><i style="width:${Math.min(100,100*n/g)}%"></i></i></button>`})()}
 <button class="btn w" data-a="startempty">${ic('play','style="fill:currentColor;stroke:none"')} Start training</button></div>
 <svg class="fig" data-anim="${['sq','hg','bp','oh','pu'][new Date().getDay()%5]}" viewBox="0 -14 200 204"></svg></section>
 <div class="wrap">${installCard()}<div class="tiles" style="margin-top:14px"><div class="tile"><b>${thisW.length}</b><span>trainingen deze week</span></div><div class="tile"><b>${volfmt(thisW.reduce((a,w)=>a+wVol(w),0))}</b><span>${U()} volume deze week</span></div><div class="tile"><b>${ws.length}</b><span>trainingen totaal</span></div></div>
 ${ws.length?`<div class="sec"><h2>Spieren deze week</h2></div><div class="card">${muscleMap()}</div>`:''}
 <div class="sec"><h2>Mijn schema's</h2><button class="btn sm" data-a="newroutine">${ic('plus')} Nieuw</button></div>
 ${rs.length?rs.map(r=>`<div class="card" style="display:flex;gap:12px;align-items:center"><button style="flex:1;background:none;border:0;padding:0;text-align:start" data-a="redit" data-id="${esc(r.id)}"><h3>${esc(r.name)}</h3><span class="sm mut">${r.ex.map(e=>esc(ex(e.id).n)).slice(0,4).join(' · ')}${r.ex.length>4?' …':''}</span></button><button class="btn p sm" data-a="rstart" data-id="${esc(r.id)}">Start</button></div>`).join(''):`<div class="card"><p style="margin:0 0 10px">Nog geen schema's. Begin met een voorbeeld:</p>${tplList()}</div>`}
 ${rs.length?`<details class="card"><summary style="font-weight:600;cursor:pointer">Voorbeeldschema's</summary>${tplList()}</details>`:''}
 <div class="sec"><h2>Laatste 8 weken</h2></div><div class="card">${weeksHTML(weeksCounts(ws))}</div>
 ${recentPR.length?`<div class="sec"><h2>Recente records</h2></div><div class="card">${recentPR.map(x=>`<button class="li" data-a="exopen" data-id="${esc(x.id)}"><span class="ico">${ic('trophy','style="width:24px;height:24px;fill:none;stroke:var(--yel);stroke-width:2"')}</span><span class="t"><b>${esc(ex(x.id).n)}</b><span class="sm mut">${esc(x.txt)} · ${fmtD(x.d)}</span></span></button>`).join('')}</div>`:''}
 <div class="sec"><h2>Recente trainingen</h2>${ws.length>3?`<button class="btn sm" data-a="tab" data-v="hist">Alles</button>`:''}</div>
 ${ws.length?ws.slice(0,3).map(wCard).join(''):`<div class="empty card">Nog geen trainingen. Druk op <b>Start training</b> om je eerste te loggen.</div>`}</div>`;
}

/* ---------- history ---------- */
function vHist(){
 const ws=doneW(),now=new Date(),m=new Date(now.getFullYear(),now.getMonth()+st.hist.m,1);
 const days=new Set(ws.map(w=>{const d=new Date(w.start);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}));
 const first=(m.getDay()+6)%7,n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
 let cal=(getLang()==='en'?['Mo','Tu','We','Th','Fr','Sa','Su']:['ma','di','wo','do','vr','za','zo']).map(d=>`<span>${d}</span>`).join('')+'<b></b>'.repeat(first);
 for(let d=1;d<=n;d++){const on=days.has(m.getFullYear()+'-'+m.getMonth()+'-'+d),td=st.hist.m===0&&d===now.getDate();cal+=`<b class="${on?'on':''} ${td?'td':''}">${d}</b>`}
 const inM=ws.filter(w=>{const d=new Date(w.start);return d.getMonth()===m.getMonth()&&d.getFullYear()===m.getFullYear()}).length;
 return top('Historie',false)+`<div class="wrap"><div class="card"><div class="row" style="margin-bottom:8px"><button class="ib" style="flex:none" data-a="calm" data-d="-1" aria-label="Vorige maand">${ic('back')}</button><div style="text-align:center"><h3>${m.toLocaleDateString(LOC(),{month:'long',year:'numeric'})}</h3><span class="xs mut">${inM} ${inM===1?'training':'trainingen'}</span></div><button class="ib" style="flex:none" data-a="calm" data-d="1" aria-label="Volgende maand" ${st.hist.m>=0?'disabled':''}>${ic('chev')}</button></div><div class="cal">${cal}</div></div>
 ${ws.length?ws.map(wCard).join(''):`<div class="empty">Hier verschijnen je afgeronde trainingen.</div>`}</div>`;
}
function vWorkoutDetail(pg){
 const w=st.items.get(pg.id);if(!w)return top('Training')+`<div class="empty">Training niet gevonden.</div>`;
 return top(w.name||'Training',true,`<button class="ib" data-a="wdel" data-id="${esc(w.id)}" aria-label="Verwijderen">${ic('trash')}</button>`)+`<div class="wrap"><p class="mut" style="margin:0">${fmtDL(w.start)} · ${new Date(w.start).toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'})}</p>
 <div class="tiles" style="margin-top:12px"><div class="tile"><b>${dur((w.end-w.start)/1000)}</b><span>duur</span></div><div class="tile"><b>${volfmt(wVol(w))}</b><span>${U()} volume</span></div><div class="tile"><b>${wSets(w)}</b><span>sets</span></div></div>
 ${(w.prs||[]).length?`<div class="card" style="border-color:var(--yel)"><h3>${ic('trophy','style="width:20px;height:20px;fill:none;stroke:var(--yel);stroke-width:2;vertical-align:-3px"')} Records</h3>${w.prs.map(x=>`<p class="sm" style="margin:6px 0 0"><b>${esc(ex(x.id).n)}</b>: ${esc(x.txt)}</p>`).join('')}</div>`:''}
 ${w.notes?`<div class="card"><p style="margin:0;white-space:pre-wrap">${esc(w.notes)}</p></div>`:''}
 ${(()=>{const L=ssLabels(w.ex);return w.ex.map(x=>{const e=ex(x.id);return `<div class="card" style="${x.ss?'border-left:5px solid var(--blue)':''}"><button class="li" style="padding-top:0" data-a="exopen" data-id="${esc(x.id)}"><span class="ico">${fig(e.p)}</span><span class="t">${ssTag(x,L)}<b>${esc(e.n)}</b><span class="xs mut">${esc(e.m)}</span></span></button>${x.sets.map((s,i)=>`<div class="row sm" style="padding:6px 4px;border-top:1px solid var(--line)"><span style="flex:none;width:28px;font-weight:800;color:${s.k==='w'?'var(--yel)':s.k==='d'?'var(--blue)':s.k==='f'?'var(--red)':'inherit'}">${s.k&&s.k!=='n'?s.k.toUpperCase():i+1}</span><span>${setTxt(s,e.k)}</span><span class="mut" style="text-align:end">${e.k==='wr'&&s.w>0&&s.r>0?'1RM ≈ '+wfmt(e1(s.w,s.r)):''}</span></div>`).join('')}${x.note?`<p class="sm mut" style="margin:6px 0 0">${esc(x.note)}</p>`:''}</div>`}).join('')})()}
 <button class="btn full" style="margin-bottom:10px" data-a="share" data-id="${esc(w.id)}">${ic('share')} Deel als afbeelding</button>
 <div class="grid2"><button class="btn b" data-a="wrepeat" data-id="${esc(w.id)}">Herhaal training</button><button class="btn" data-a="wtoroutine" data-id="${esc(w.id)}">Opslaan als schema</button></div></div>`;
}
function setTxt(s,k){
 if(k==='t')return `${dur(+s.s||0)}${s.w>0?' · +'+wfmt(s.w):''}`;
 if(k==='d')return `${(+s.d||0).toLocaleString(LOC())} km${s.s?' · '+dur(s.s):''}`;
 if(k==='r')return `${+s.r||0} reps${s.w>0?' · +'+wfmt(s.w):''}`;
 return `${wfmt(+s.w||0)} × ${+s.r||0}`;
}

/* ---------- library ---------- */
function exRow(e,extra=''){const b=bests(e.id);return `<button class="li" data-a="exopen" data-id="${esc(e.id)}"><span class="ico">${fig(e.p)}</span><span class="t"><b>${esc(e.n)}</b><span class="xs mut">${esc(e.m)} · ${esc(e.e)}${e.custom?' · eigen':''}${avail(e)?'':' · <span style="color:var(--red)">materiaal ontbreekt</span>'}</span></span>${b.n&&e.k==='wr'&&b.w?`<span class="badge">${wfmt(b.w)}</span>`:''}${extra}</button>`}
function filterEx(q,m,all){q=q.trim().toLowerCase();return allEx().filter(e=>(all||avail(e))&&(m==='Alle'||e.m===m||(m==='Mijn'&&e.custom))&&(!q||e.n.toLowerCase().includes(q)||e.m.toLowerCase().includes(q)||e.e.toLowerCase().includes(q)))}
function chips(cur,act){return `<div class="chips">${['Alle',...(items('x').length?['Mijn']:[]),...MUSC].map(m=>`<button class="chip ${m===cur?'on':''}" data-a="${act}" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div>`}
function vLib(){
 return top('Oefeningen',false,`<button class="ib" data-a="newex" aria-label="Eigen oefening">${ic('plus')}</button>`)+`<div class="wrap"><input class="in" type="search" id="libq" data-in="libq" placeholder="Zoek ${allEx().length} oefeningen…" value="${esc(st.lib.q)}"></div>${chips(st.lib.m,'libm')}<div class="wrap" id="liblist">${libList()}</div>`;
}
const eqHead=(all,n,act)=>filtering()?`<div class="row sm" style="margin:0 0 4px"><span class="mut">${all?'Alle oefeningen':'Met jouw materiaal'} · ${n}</span><button class="btn sm" style="flex:none" data-a="${act}">${all?'Enkel mijn materiaal':'Toon alles'}</button></div>`:'';
function libList(){const l=filterEx(st.lib.q,st.lib.m,st.lib.all);return eqHead(st.lib.all,l.length,'liball')+(l.length?`<div class="card" style="padding:4px 12px;margin-top:4px">${l.map(e=>exRow(e)).join('')}</div>`:`<div class="empty">Niets gevonden. <button class="btn sm" data-a="newex">Eigen oefening maken</button></div>`)}
function vExercise(pg){
 const e=ex(pg.id),info=PI[e.p]||PI.sq,b=bests(e.id),h=exHistory(e.id);
 const yt='https://www.youtube.com/results?search_query='+encodeURIComponent(e.n+' exercise proper form');
 const pts=[];for(const x of [...h].reverse()){let m=0;for(const s of x.sets)m=Math.max(m,e.k==='wr'?e1(+s.w,+s.r):e.k==='r'?+s.r||0:e.k==='t'?+s.s||0:+s.d||0);if(m)pts.push([x.date,e.k==='wr'?+toD(m):m])}
 const tiles=e.k==='wr'?[[wfmt(b.w),'zwaarste gewicht'+(b.wr?` (×${b.wr})`:'')],[wfmt(b.e1),'geschat 1RM'],[b.r||'–','meeste reps'],[b.vol?volfmt(b.vol)+' '+U():'–','beste set-volume']]:e.k==='r'?[[b.r||'–','meeste reps'],[b.w?'+'+wfmt(b.w):'–','meeste extra gewicht']]:e.k==='t'?[[b.s?dur(b.s):'–','langste tijd'],[b.n,'sets gelogd']]:[[b.d?b.d.toLocaleString(LOC())+' km':'–','langste afstand'],[b.s?dur(b.s):'–','langste tijd']];
 return top(e.n)+`<div class="wrap"><div class="demo"><svg class="fig" data-anim="${esc(e.p)}" viewBox="0 -14 200 204" role="img" aria-label="Bewegende demo van ${esc(e.n)}"></svg></div>
 <p class="sm mut" style="margin:10px 0 0">${esc(e.m)} · ${esc(KINDS[e.k])}</p>
 <p class="sm" style="margin:4px 0 0"><b>Materiaal:</b> ${needLabels(e).length?needLabels(e).map(esc).join(', '):'geen nodig'}${avail(e)?'':' · <span style="color:var(--red)">niet in jouw materiaal</span>'}</p>
 ${e.t?`<p style="font-size:18px;font-weight:600;margin:8px 0">${esc(e.t)}</p>`:''}
 <a class="btn b full" style="text-decoration:none;margin-top:6px" href="${yt}" target="_blank" rel="noopener">${ic('video')} Bekijk video's van deze oefening</a>
 <div class="sec"><h2>Zo doe je het</h2><span class="xs mut">${esc(info.n)}</span></div><ol class="steps">${info.s.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
 <p class="sm" style="margin:12px 0 0"><b>Let op:</b> ${info.f.map(esc).join(' · ')}</p>
 <div class="sec"><h2>Jouw records</h2><button class="btn sm" data-a="praddex" data-id="${esc(e.id)}">${ic('plus')} PR invullen</button></div>
 ${b.n?`<div class="prt">${tiles.map(([v,l])=>`<div class="tile"><b>${v}</b><span>${l}</span></div>`).join('')}</div>`:`<div class="card empty" style="padding:18px">Nog niets gelogd. Voeg de oefening toe aan een training of vul je PR in.</div>`}
 ${pts.length>1?`<div class="sec"><h2>Progressie</h2><span class="xs mut">${e.k==='wr'?'geschat 1RM ('+U()+')':e.k==='r'?'max reps':e.k==='t'?'seconden':'km'}</span></div><div class="card"><svg class="lc" data-p="${esc(JSON.stringify(pts))}"></svg></div>`:''}
 ${h.length?`<div class="sec"><h2>Geschiedenis</h2></div><div class="card">${h.slice(0,30).map(x=>`<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="sm">${fmtD(x.date)}${x.manual?' · handmatig':''}</b>${x.manual?`<button class="btn sm d" style="flex:none" data-a="prdel" data-id="${esc(x.pid)}">Verwijder</button>`:''}</div><span class="sm mut">${x.sets.map(s=>setTxt(s,e.k)).join(' · ')}</span></div>`).join('')}</div>`:''}
 ${e.custom?`<button class="btn d full" style="margin-top:20px" data-a="exdel" data-id="${esc(e.id)}">Eigen oefening verwijderen</button>`:''}</div>`;
}
function vNewEx(){
 return top('Eigen oefening')+`<form class="wrap" data-form="newex"><label class="l" for="nx-n">Naam</label><input class="in" id="nx-n" name="n" required maxlength="50">
 <div class="grid2"><div><label class="l" for="nx-m">Spiergroep</label><select class="in" id="nx-m" name="m">${MUSC.map(m=>`<option>${m}</option>`).join('')}</select></div><div><label class="l" for="nx-e">Materiaal</label><select class="in" id="nx-e" name="e">${EQ.map(m=>`<option>${m}</option>`).join('')}</select></div></div>
 <label class="l" for="nx-k">Wat log je?</label><select class="in" id="nx-k" name="k">${Object.entries(KINDS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
 <label class="l" for="nx-p">Bewegingstype (voor de demo)</label><select class="in" id="nx-p" name="p">${Object.entries(PI).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}</select>
 <label class="l" for="nx-t">Tip (optioneel)</label><input class="in" id="nx-t" name="t" maxlength="140">
 <button class="btn p full" style="margin-top:20px">Opslaan</button></form>`;
}

/* ---------- picker ---------- */
function vPick(pg){
 return `<div class="top"><button class="ib" data-a="back" aria-label="Sluiten">${ic('x')}</button><h2>${pg.for==='replace'?'Alternatief kiezen':'Kies oefening'+(pg.multi?'en':'')}</h2>${pg.multi?`<button class="btn p" data-a="pickdone" ${pg.sel.length?'':'disabled'}>Voeg ${pg.sel.length||''} toe</button>`:''}</div>
 ${pg.for==='replace'?`<p class="sm mut wrap" style="margin:0 0 8px">Voor <b style="color:var(--ink)">${esc(pg.alt||'')}</b>. Je ziet oefeningen voor dezelfde spiergroep met jouw materiaal. Kies "Alle" of zoek voor iets anders.</p>`:''}<div class="wrap"><input class="in" type="search" data-in="pickq" placeholder="Zoeken…" value="${esc(pg.q||'')}"></div>${chips(pg.m||'Alle','pickm')}<div class="wrap" id="picklist">${pickList(pg)}</div>`;
}
/* Oefeningen die al in de training of het schema staan: elke oefening maar één keer */
function pickUsed(pg){
 if(pg.for==='routine'){const r=st.stack.find(x=>x.type==='routine');return new Set(r&&r.r?r.r.ex.map(e=>e.id):[])}
 return new Set(st.active?st.active.ex.map(e=>e.id):[]);
}
function pickList(pg){
 const cur=pg.for==='replace'&&st.active?st.active.ex[pg.idx]?.id:null,used=pickUsed(pg),l=filterEx(pg.q||'',pg.m||'Alle',pg.all).filter(e=>e.id!==cur),h=eqHead(pg.all,l.length,'pickall');
 if(!l.length)return h+`<div class="empty">Niets gevonden.</div>`;
 return h+`<div class="card" style="padding:4px 12px;margin-top:4px">${l.map(e=>{const on=pg.sel.includes(e.id);if(used.has(e.id))return `<div class="li" aria-disabled="true" style="opacity:.45"><span class="ico">${fig(e.p)}</span><span class="t"><b>${esc(e.n)}</b><span class="xs mut">${esc(e.m)} · ${esc(e.e)}</span></span><span class="xs mut" style="flex:none">✓ Al toegevoegd</span></div>`;return `<button class="li" data-a="picktog" data-id="${esc(e.id)}" aria-pressed="${on}" style="${on?'background:color-mix(in srgb,var(--blue) 12%,transparent)':''}"><span class="ico">${fig(e.p)}</span><span class="t"><b>${esc(e.n)}</b><span class="xs mut">${esc(e.m)} · ${esc(e.e)}</span></span>${on?`<span class="badge" style="background:var(--blue);color:#fff">${pg.multi?pg.sel.indexOf(e.id)+1:'✓'}</span>`:''}</button>`}).join('')}</div>`;
}

/* ---------- active workout ---------- */
const newSet=()=>({w:'',r:'',s:'',d:'',k:'n',done:false});
/* Supersets: oefeningen met dezelfde ss-code horen samen; geen rust tussen de oefeningen van een superset */
function ssNormalize(list){const c={};for(const x of list)if(x.ss)c[x.ss]=(c[x.ss]||0)+1;for(const x of list)if(x.ss&&c[x.ss]<2)delete x.ss}
function ssLabels(list){const m={};let n=0;for(const x of list)if(x.ss&&!(x.ss in m))m[x.ss]=String.fromCharCode(65+n++);return m}
const ssNext=(list,i)=>!!(list[i]&&list[i].ss&&list[i+1]&&list[i+1].ss===list[i].ss);
function ssToggle(list,i){
 const x=list[i],y=list[i+1];if(!y)return;
 if(ssNext(list,i)){const g=x.ss,ng=nid('g');for(let k=i+1;k<list.length&&list[k].ss===g;k++)list[k].ss=ng}
 else{const g=x.ss||y.ss||nid('g'),old=y.ss;x.ss=g;if(old&&old!==g){for(const z of list)if(z.ss===old)z.ss=g}else y.ss=g}
 ssNormalize(list);
}
const ssTag=(x,L)=>x.ss?`<span class="xs" style="display:block;color:var(--blue);font-weight:800;letter-spacing:.3px">SUPERSET ${L[x.ss]||''}</span>`:'';
function startWorkout(name,exs,rid){
 if(st.active){toast('Er loopt al een training.');openW();return}
 st.active={id:nid('w'),t:'w',name:tr(name)||defaultName(),start:Date.now(),notes:'',ex:exs||[],...(rid?{rid}:{})};
 saveActiveNow();push({type:'workout'});
}
function defaultName(){const h=new Date().getHours();return tr(h<12?'Ochtendtraining':h<17?'Middagtraining':'Avondtraining')}
function openW(){if(st.active){st.stack=st.stack.filter(p=>p.type!=='workout');push({type:'workout'})}}
let actT=0;
function saveActive(){clearTimeout(actT);actT=setTimeout(saveActiveNow,700)}
function saveActiveNow(){clearTimeout(actT);if(st.active)save('active',{...clone(st.active),t:'a'})}
function phTxt(s,k,f){if(!s)return '';if(f==='w')return s.w===''||s.w==null?'':toD(s.w);if(f==='r')return s.r??'';if(f==='s')return s.s??'';if(f==='d')return s.d??'';return ''}
function vWorkout(){
 const A=st.active;if(!A)return top('Training')+`<div class="empty">Geen actieve training.</div>`;
 return `<div class="top"><button class="ib" data-a="back" aria-label="Minimaliseren">${ic('back')}</button><div style="flex:1"><span class="timer" data-elapsed></span></div><button class="btn p" data-a="finish">Afronden</button></div>
 <div class="wrap"><input class="in" style="font:700 24px 'Barlow Condensed',sans-serif;border:0;background:transparent;padding-left:0" data-f="name" value="${esc(A.name)}" aria-label="Naam van de training" maxlength="60">${A.rid&&st.items.has(A.rid)?`<div class="card" style="margin:4px 0 10px;padding:10px 12px;border-color:color-mix(in srgb,var(--blue) 35%,var(--line))"><p class="sm" style="margin:0"><b>Druk in de gym?</b> Met ${ic('swap','style="width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;vertical-align:-3px"')} vervang je een oefening door een alternatief, of kies ⋯ → <b>Later doen</b> of <b>Weglaten</b>.</p><p class="xs mut" style="margin:4px 0 0">Dit geldt enkel voor deze training. Je schema "${esc(st.items.get(A.rid).name)}" blijft zoals het is.</p></div>`:''}${'ontouchstart' in window?'<p class="xs mut" style="margin:0">Tik op het setnummer voor warm-up/drop/failure · veeg een set naar links om te verwijderen</p>':''}
 ${(()=>{const L=ssLabels(A.ex);return A.ex.map((x,i)=>wkEx(x,i,L)).join('')})()||`<div class="empty card">Voeg je eerste oefening toe.</div>`}
 <button class="btn b full" data-a="addex">${ic('plus')} Oefening toevoegen</button>
 <label class="l" for="wnotes">Notities</label><textarea class="in" id="wnotes" data-f="notes" placeholder="Hoe voelde het?">${esc(A.notes||'')}</textarea>
 <button class="btn d full" style="margin-top:20px" data-a="discard">Training annuleren</button></div>`;
}
function wkEx(x,i,L={}){
 const e=ex(x.id),pv=prevSets(x.id),k=e.k;
 const cols=k==='wr'?[(/^(wpull|wpullb|wchin|wchinr|wdips|wtdips)$/.test(x.id)?'+':'')+U(),'reps']:k==='r'?['+'+U(),'reps']:k==='t'?['+'+U(),'sec']:['km','sec'];
 const fs=k==='wr'||k==='r'?['w','r']:k==='t'?['w','s']:['d','s'];
 let n=0;
 return `<div class="wk" style="${x.ss?'border-left:5px solid var(--blue);':''}${ssNext(st.active.ex,i)?'margin-bottom:4px':''}"><div class="h"><button class="name" data-a="exopen" data-id="${esc(x.id)}">${ssTag(x,L)}${esc(e.n)}</button><button class="ib" data-a="xreplace" data-e="${i}" aria-label="Vervang ${esc(e.n)}">${ic('swap')}</button><button class="ib" data-a="exmenu" data-e="${i}" aria-label="Meer opties voor ${esc(e.n)}">⋯</button></div>
 ${x.note!=null&&x.note!==undefined&&x.showNote?`<div style="padding:0 12px 6px"><input class="in" data-f="xnote" data-e="${i}" value="${esc(x.note||'')}" placeholder="Notitie bij deze oefening"></div>`:''}
 <div class="set hd"><span>SET</span><span>VORIGE</span><span style="text-align:center">${cols[0].toUpperCase()}</span><span style="text-align:center">${cols[1].toUpperCase()}</span><span></span></div>
 ${x.sets.map((s,j)=>{const lab=s.k&&s.k!=='n'?s.k.toUpperCase():++n,p=pv[j];
  return `<div class="set ${s.done?'done':''}" data-row="${i}-${j}"><button class="n ${s.k||'n'}" data-a="skind" data-e="${i}" data-s="${j}" aria-label="Settype">${lab}</button><span class="pv">${p?esc(setTxt(p,k)):x.tr?'doel '+x.tr:'–'}</span>${fs.map(f=>`<input inputmode="decimal" enterkeyhint="next" data-f="${f}" data-e="${i}" data-s="${j}" value="${f==='w'?esc(toD(s.w)):esc(s[f]??'')}" placeholder="${esc(f==='r'&&!p&&x.tr?x.tr:phTxt(p,k,f))}" aria-label="${f}">`).join('')}<button class="ok" data-a="sdone" data-e="${i}" data-s="${j}" aria-label="Set klaar"><svg viewBox="0 0 24 24"><path d="${IC.check}"/></svg></button></div>`}).join('')}
 <div class="f"><button class="btn sm" data-a="addset" data-e="${i}">${ic('plus')} Set</button><button class="btn sm" data-a="delset" data-e="${i}" ${x.sets.length?'':'disabled'}>− Set</button></div></div>`;
}
function exMenu(i){
 const x=st.active.ex[i];
 modal(`<h2>${esc(ex(x.id).n)}</h2><div style="display:grid;gap:8px;margin-top:14px">
 <button class="btn full" data-a="xreplace" data-e="${i}">${ic('swap')} Vervang door alternatief</button>
 ${i<st.active.ex.length-1?`<button class="btn full" data-a="xlater" data-e="${i}">${ic('clock')} Later doen (naar het einde)</button>`:''}
 <button class="btn full" data-a="xnote" data-e="${i}">${ic('edit')} Notitie toevoegen</button>
 ${i<st.active.ex.length-1?`<button class="btn full" data-a="xss" data-e="${i}">${ssNext(st.active.ex,i)?'Superset opheffen':'Superset met volgende oefening'}</button>`:''}
 <button class="btn full" data-a="xup" data-e="${i}" ${i?'':'disabled'}>Naar boven</button>
 <button class="btn full" data-a="xdown" data-e="${i}" ${i<st.active.ex.length-1?'':'disabled'}>Naar beneden</button>
 <button class="btn d full" data-a="xdel" data-e="${i}">${ic('trash')} Weglaten uit deze training</button>
 <button class="btn full" data-a="mclose">Sluiten</button></div>`);
}
function fillFromPrev(i,j){
 const x=st.active.ex[i],s=x.sets[j],k=ex(x.id).k,p=prevSets(x.id)[j];
 const fs=k==='wr'||k==='r'?['w','r']:k==='t'?['w','s']:['d','s'];
 for(const f of fs)if(s[f]===''||s[f]==null){if(p&&p[f]!==''&&p[f]!=null)s[f]=p[f];else if(f==='r'&&x.tr)s[f]=+x.tr;else if(j>0&&x.sets[j-1][f]!=='')s[f]=x.sets[j-1][f]}
}
function prTexts(w){
 const out=[];
 for(const x of w.ex){
  const e=ex(x.id),prev=bests(x.id,w.id);if(!prev.n)continue;
  const cur={w:0,wr:0,e1:0,r:0,s:0,d:0};
  for(const s of x.sets){const W=+s.w||0,R=+s.r||0;if(W>cur.w||(W===cur.w&&R>cur.wr)){cur.w=W;cur.wr=R}cur.e1=Math.max(cur.e1,e1(W,R));cur.r=Math.max(cur.r,R);cur.s=Math.max(cur.s,+s.s||0);cur.d=Math.max(cur.d,+s.d||0)}
  const t=[];
  if(e.k==='wr'){if(cur.w>prev.w)t.push(`zwaarste: ${wfmt(cur.w)} × ${cur.wr}`);if(cur.e1>prev.e1+0.01)t.push(`1RM ≈ ${wfmt(cur.e1)}`)}
  else if(e.k==='r'){if(cur.r>prev.r)t.push(`${cur.r} reps`);if(cur.w>prev.w)t.push(`+${wfmt(cur.w)}`)}
  else if(e.k==='t'){if(cur.s>prev.s)t.push(dur(cur.s))}
  else{if(cur.d>prev.d)t.push(cur.d+' km')}
  if(t.length)out.push({id:x.id,txt:t.join(' · ')});
 }
 return out;
}
async function finish(){
 const A=clone(st.active);A.end=Date.now();
 for(const x of A.ex){x.sets=x.sets.filter(s=>{const k=ex(x.id).k;return s.done||(k==='wr'||k==='r'?s.r!=='':k==='t'?s.s!=='':s.d!=='')});for(const s of x.sets){for(const f of ['w','r','s','d'])s[f]=s[f]===''?'':+s[f];delete s.done}delete x.showNote}
 A.ex=A.ex.filter(x=>x.sets.length);
 if(!A.ex.length){toast('Geen ingevulde sets: vul minstens één set in of annuleer de training.');return}
 A.prs=prTexts(A);A.t='w';const before=earnedIds();
 st.closed=st.active.id;st.active=null;rest.end=0;
 await save(A.id,A);await remove('active');
 const nb=[...earnedIds()].filter(x=>!before.has(x));if(nb.length)buzz([30,60,30]);
 st.stack=[{type:'summary',id:A.id,nb}];render();scrollTo(0,0);
 pushStats();
}
function vSummary(pg){
 const w=st.items.get(pg.id);if(!w)return '';
 return `<div class="hero" style="grid-template-columns:minmax(0,1fr) 120px;min-height:auto"><div><p style="margin:0;font-weight:600">Training klaar</p><h1>${esc(w.name)}</h1><p style="margin:8px 0 0">${dur((w.end-w.start)/1000)} · ${volfmt(wVol(w))} ${U()} · ${wSets(w)} sets</p></div><svg class="fig" data-anim="jump" viewBox="0 -14 200 204"></svg></div>
 <div class="wrap">${w.prs.length?`<div class="sec"><h2>${w.prs.length} nieuw${w.prs.length>1?'e':''} record${w.prs.length>1?'s':''}</h2></div><div class="card" style="border-color:var(--yel)">${w.prs.map(x=>`<div class="li"><span class="ico">${ic('trophy','style="width:24px;height:24px;fill:none;stroke:var(--yel);stroke-width:2"')}</span><span class="t"><b>${esc(ex(x.id).n)}</b><span class="sm">${esc(x.txt)}</span></span></div>`).join('')}</div>`:`<p class="mut">Geen nieuwe records deze keer: consistentie wint.</p>`}
 ${st.mode==='cloud'?'<p class="sm mut">Je vrienden zien deze training in je profiel.</p>':''}
 ${(pg.nb||[]).length?`<div class="sec"><h2>Nieuwe badge${pg.nb.length>1?'s':''}!</h2></div><div class="badges">${badgeState().filter(b=>pg.nb.includes(b.id)).map(badgeTile).join('')}</div>`:''}
 <button class="btn b full" style="margin-top:16px" data-a="share" data-id="${esc(w.id)}">${ic('share')} Deel als afbeelding</button>
 <div class="grid2" style="margin-top:10px"><button class="btn" data-a="wtoroutine" data-id="${esc(w.id)}">Opslaan als schema</button><button class="btn p" data-a="home">Klaar</button></div></div>`;
}

/* ---------- mobiel ---------- */
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;rerenderSoft()});
addEventListener('appinstalled',()=>{installEvt=null;rerenderSoft()});
function installCard(){
 let off=false;try{off=localStorage.getItem('ijzer.noinstall')==='1'}catch(e){}
 if(standalone()||off)return '';
 const x=`<button class="ib" style="flex:none;background:none" data-a="noinstall" aria-label="Verbergen">${ic('x')}</button>`;
 if(installEvt)return `<div class="card" style="display:flex;gap:12px;align-items:center"><img src="/icons/icon-192.png" alt="" width="46" height="46" style="border-radius:12px"><div style="flex:1"><b>Zet Fit Journey op je beginscherm</b><br><span class="sm mut">Opent schermvullend, werkt ook offline.</span></div><button class="btn p sm" data-a="install">Installeer</button>${x}</div>`;
 if(isIOS)return `<div class="card" style="display:flex;gap:12px;align-items:center"><img src="/icons/icon-192.png" alt="" width="46" height="46" style="border-radius:12px"><div style="flex:1"><b>Zet Fit Journey op je beginscherm</b><br><span class="sm mut">Tik in Safari op <b>Deel</b> <svg viewBox="0 0 24 24" width="16" height="16" style="vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:2"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg> en kies <b>Zet op beginscherm</b>.</span></div>${x}</div>`;
 return '';
}
/* Scherm blijft aan tijdens een training */
let wl=null;
function syncWake(){
 const want=!!st.active&&settings().awake!=='0'&&document.visibilityState==='visible';
 if(want&&!wl&&'wakeLock' in navigator){wl='pending';navigator.wakeLock.request('screen').then(l=>{wl=l;l.addEventListener('release',()=>{wl=null})}).catch(()=>{wl=null})}
 else if(!want&&wl&&wl!=='pending'){wl.release().catch(()=>{});wl=null}
}
document.addEventListener('visibilitychange',()=>{syncWake();if(document.visibilityState==='visible'){tickClock();if(st.mode==='cloud'&&st.uid){flush();refreshFriends().then(rerenderSoft)}}else leaving()});
/* Veeg een set naar links om hem te verwijderen */
let swp=null;
document.addEventListener('touchstart',e=>{const r=e.target.closest('.set[data-row]');if(!r||e.touches.length>1)return;swp={r,x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,lock:null}},{passive:true});
document.addEventListener('touchmove',e=>{if(!swp)return;const t=e.touches[0],dx=t.clientX-swp.x,dy=t.clientY-swp.y;
 if(swp.lock===null&&(Math.abs(dx)>10||Math.abs(dy)>10))swp.lock=Math.abs(dx)>Math.abs(dy)*1.3;
 if(swp.lock){swp.dx=Math.min(0,dx);swp.r.classList.add('sw');swp.r.style.transform=`translateX(${swp.dx}px)`;const k=swp.dx<-90;if(k!==swp.r.classList.contains('kill')){swp.r.classList.toggle('kill',k);if(k)buzz(10)}}},{passive:true});
document.addEventListener('touchend',()=>{if(!swp)return;const {r,dx}=swp;swp=null;r.classList.remove('sw');r.style.transform='';
 if(dx<-90&&st.active){const [i,j]=r.dataset.row.split('-').map(Number);const x=st.active.ex[i];if(x&&x.sets[j]){x.sets.splice(j,1);saveActive();render();buzz(20);toast('Set verwijderd')}}else r.classList.remove('kill')});
document.addEventListener('touchcancel',()=>{if(swp){swp.r.style.transform='';swp.r.classList.remove('sw','kill');swp=null}});
if('serviceWorker' in navigator&&import.meta.env.PROD)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

/* ---------- rest timer ---------- */
const rest={end:0,total:0};let actx=null;
const restOn=()=>settings().restOn!==false&&+settings().rest>0;
function startRest(){const r=+settings().rest;if(!restOn())return;rest.total=r*1000;rest.end=Date.now()+rest.total;renderFloat();saveUI()}
function beep(){try{if(!actx)return;const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+.25);setTimeout(()=>{const o2=actx.createOscillator();o2.frequency.value=1175;o2.connect(g);o2.start();o2.stop(actx.currentTime+.3)},300)}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
function tickClock(){
 if(st.active)document.querySelectorAll('[data-elapsed]').forEach(el=>el.textContent=clock((Date.now()-st.active.start)/1000));
 if(rest.end){const left=rest.end-Date.now();if(left<=0){rest.end=0;beep();toast('Rust voorbij — volgende set!');renderFloat()}else{const b=$('[data-rest]');if(b)b.textContent=clock(left/1000);const br=$('[data-restbar]');if(br)br.style.width=100*left/rest.total+'%'}}
}
setInterval(tickClock,500);

/* ---------- routines ---------- */
function vRoutine(pg){
 const r=pg.r;
 return top(r.id&&st.items.has(r.id)?'Schema bewerken':'Nieuw schema',true,r.id&&st.items.has(r.id)?`<button class="ib" data-a="rdel" aria-label="Verwijderen">${ic('trash')}</button>`:'')+`<div class="wrap"><label class="l" for="rn">Naam</label><input class="in" id="rn" data-f="rname" value="${esc(r.name)}" maxlength="50" placeholder="bv. Push dag">
 <div class="sec"><h2>Oefeningen</h2></div>
 ${(()=>{const L=ssLabels(r.ex);return r.ex.map((x,i)=>`<div class="card" style="padding:10px 12px;${x.ss?'border-left:5px solid var(--blue);':''}${ssNext(r.ex,i)?'margin-bottom:4px;':''}"><div class="row"><span class="ico" style="flex:none">${fig(ex(x.id).p)}</span><b>${ssTag(x,L)}${esc(ex(x.id).n)}</b><button class="ib" style="flex:none" data-a="rxdel" data-i="${i}" aria-label="Verwijder">${ic('x')}</button></div><div class="grid2" style="margin-top:8px"><label class="sm">Sets<input class="in" inputmode="numeric" data-f="rsets" data-i="${i}" value="${esc(x.n)}"></label><label class="sm">${ex(x.id).k==='wr'||ex(x.id).k==='r'?'Doel reps':'Doel (optioneel)'}<input class="in" inputmode="numeric" data-f="rreps" data-i="${i}" value="${esc(x.r||'')}"></label></div>${i<r.ex.length-1?`<button class="btn sm" style="margin-top:8px;${ssNext(r.ex,i)?'color:var(--blue)':''}" data-a="rss" data-i="${i}">${ssNext(r.ex,i)?'Superset opheffen':'+ Superset met volgende'}</button>`:''}</div>`).join('')})()||`<div class="empty card">Nog geen oefeningen.</div>`}
 <button class="btn b full" data-a="raddex">${ic('plus')} Oefening toevoegen</button>
 <div class="grid2" style="margin-top:20px"><button class="btn" data-a="rsave">Opslaan</button><button class="btn p" data-a="rsavestart">Opslaan & starten</button></div></div>`;
}
function routineToActive(r){return r.ex.map(e=>({id:e.id,...(e.ss?{ss:e.ss}:{}),tr:e.r?String(e.r):'',sets:Array.from({length:Math.max(1,Math.min(20,+e.n||3))},newSet)}))}


/* ---------- vriendenfeed ---------- */
const fmtAgo=t=>{const m=Math.round((Date.now()-t)/6e4);if(m<1)return 'zonet';if(m<60)return m+' min geleden';const h=Math.round(m/60);if(h<24)return h+' u geleden';const d=Math.round(h/24);return d===1?'gisteren':d<7?d+' dagen geleden':fmtD(t)};
const rxFor=(o,w)=>st.rx.filter(r=>r.owner===o&&r.workout===w);
const pname=u=>u===st.uid?'Jij':(st.profiles.get(u)?.name||'Iemand');
function rxSeenKey(){return 'fj.rxseen.'+st.uid}
function unseenRx(){let seen=0;try{seen=+localStorage.getItem(rxSeenKey())||0}catch(e){}return st.rx.filter(r=>r.owner===st.uid&&r.author!==st.uid&&Date.parse(r.created_at)>seen).length}
function markRxSeen(){try{localStorage.setItem(rxSeenKey(),String(Date.now()))}catch(e){}}
function feedItems(){const {mutual,following}=rel(),mine=buildStats(),out=[];for(const u of [st.uid,...mutual,...following]){const s0=u===st.uid?mine:st.stats.get(u);for(const w of (s0?.last||[]))out.push({u,w})}return out.sort((a,b)=>b.w.d-a.w.d).slice(0,40)}
function feedCard({u,w}){
 const p=st.profiles.get(u)||{uid:u,name:'?',handle:''},me=u===st.uid,key=u+'/'+w.id;
 const rx=w.id?rxFor(u,w.id):[],likes=rx.filter(r=>r.kind==='like'),cm=rx.filter(r=>r.kind==='comment'),liked=likes.some(r=>r.author===st.uid),open=st.copen===key;
 const names=likes.map(r=>pname(r.author).replace('Jij','jij'));
 const box=(v,l)=>`<div class="tile" style="padding:8px 10px"><b style="font-size:22px">${v}</b><span>${l}</span></div>`;
 return `<article class="card">
 <div class="row">${av(p)}<div><b>${esc(me?'Jij':p.name)}</b><br><span class="xs mut">${esc(fmtAgo(w.d))}</span></div>${me&&w.id&&st.items.has(w.id)?`<button class="ib" style="flex:none" data-a="share" data-id="${esc(w.id)}" aria-label="Delen als afbeelding">${ic('share')}</button>`:''}</div>
 <button style="display:block;width:100%;text-align:start;background:none;border:0;padding:0;color:inherit" ${w.id?`data-a="fwopen" data-u="${esc(u)}" data-w="${esc(w.id)}"`:''} aria-label="Bekijk de sets van ${esc(w.n||'deze training')}">
 <h3 style="margin:12px 0 8px">${esc(w.n||'Training')}</h3>
 <div class="tiles">${box(dur(w.dur||0),'duur')}${box(volfmt(w.vol||0),U()+' volume')}${box(w.sets||0,'sets')}</div>
 <p class="sm" style="margin:10px 0 0">${(w.ex||[]).map(x=>`${+x[1]}× ${esc(x[2]||ex(x[0]).n)}`).join('<br>')}</p>
 ${w.id?'<p class="xs" style="margin:8px 0 0;color:var(--blue);font-weight:700">Bekijk sets ›</p>':''}</button>
 ${(w.pr||[]).length?`<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">${w.pr.map(x=>`<span class="badge">${ic('trophy','style="width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2"')} ${esc(ex(x[0]).n)}: ${esc(x[1])}</span>`).join('')}</div>`:''}
 ${w.id&&!st.rxErr?`<div class="row" style="margin-top:12px;gap:8px"><button class="btn sm ${liked?'p':''}" style="flex:none" data-a="like" data-o="${esc(u)}" data-w="${esc(w.id)}" aria-pressed="${liked}" aria-label="Spierballetje geven">💪 ${likes.length||''}</button><button class="btn sm" style="flex:none" data-a="copen" data-o="${esc(u)}" data-w="${esc(w.id)}" aria-label="Reageren">💬 ${cm.length||''}</button><span class="xs mut">${likes.length?esc(names.slice(0,3).join(', ')+(names.length>3?' +'+(names.length-3):'')):''}</span></div>
 ${cm.length?`<div style="margin-top:6px">${(open?cm:cm.slice(-2)).map(r=>`<p class="sm" style="margin:6px 0 0"><b>${esc(pname(r.author))}</b> <span translate="no">${esc(r.body)}</span>${r.author===st.uid||me?` <button class="xbtn" data-a="rxrm" data-id="${esc(r.id)}" aria-label="Reactie verwijderen">✕</button>`:''}</p>`).join('')}${!open&&cm.length>2?`<button class="xs" style="border:0;background:none;color:var(--blue);padding:6px 0" data-a="copen" data-o="${esc(u)}" data-w="${esc(w.id)}">Alle ${cm.length} reacties</button>`:''}</div>`:''}
 ${open?`<form class="row" style="margin-top:10px" data-form="cmt"><input type="hidden" name="o" value="${esc(u)}"><input type="hidden" name="w" value="${esc(w.id)}"><input class="in" id="cmt-in" name="b" maxlength="280" placeholder="Schrijf een reactie…" required autocomplete="off"><button class="btn b" style="flex:none">Stuur</button></form>`:''}`:''}
 </article>`;
}
function vFeed(){
 const it=feedItems(),{mutual,following}=rel();
 return `${st.rxErr?`<div class="card" style="border-color:var(--yel)"><p class="sm" style="margin:0"><b>Likes en reacties staan nog uit.</b> De beheerder moet de database nog bijwerken (migratie 002).</p></div>`:''}
 ${!mutual.length&&!following.length?`<div class="card"><p style="margin:0 0 10px">Hier zie je de trainingen van je vrienden. Geef een 💪 of laat een reactie achter.</p><button class="btn b" data-a="ftab" data-k="list">Vrienden zoeken</button></div>`:''}
 ${it.length?it.map(feedCard).join(''):`<div class="empty">Nog geen trainingen in je feed.</div>`}`;
}

/* ---------- weekuitdaging ---------- */
function wkVal(s0,key,prev){const cur=weekStart(Date.now()),t=prev?weekStart(cur-3*DAY):cur;if(s0?.wk?.s===t)return s0.wk[key]||0;if(prev&&s0?.pwk?.s===t)return s0.pwk[key]||0;return 0}
function vChal(){
 const {mutual}=rel(),mine=buildStats();
 const people=[st.uid,...mutual].map(u=>({u,p:st.profiles.get(u),s:u===st.uid?mine:st.stats.get(u)})).filter(x=>x.p);
 const left=7-((new Date().getDay()+6)%7);
 const board=(t,key,fmt,src)=>{const arr=people.map(x=>({...x,v:src?src(x.s):wkVal(x.s,key)})).sort((a,b)=>b.v-a.v),mx=Math.max(1,...arr.map(x=>x.v));return `<div class="card"><h3>${t}</h3>${arr.map((x,i)=>`<div class="lb ${x.u===st.uid?'me':''}"><b>${i+1}</b><span>${esc(x.p.name)}${x.u===st.uid?' (jij)':''}</span><b>${x.v?fmt(x.v):'–'}</b><i style="width:${100*x.v/mx}%"></i></div>`).join('')}</div>`};
 const pw=people.map(x=>({...x,v:wkVal(x.s,'vol',true)})).sort((a,b)=>b.v-a.v),win=pw[0]&&pw[0].v>0&&mutual.length?pw[0]:null;
 return `<div class="card" style="background:var(--ink);color:var(--bg);border-color:var(--ink)"><h2>Weekuitdaging</h2><p class="sm" style="margin:4px 0 0;opacity:.8">Nog ${left} ${left===1?'dag':'dagen'} · begint elke maandag opnieuw</p>${win?`<p style="margin:12px 0 0">${ic('trophy','style="width:18px;height:18px;fill:none;stroke:var(--yel);stroke-width:2;vertical-align:-3px"')} Winnaar vorige week: <b>${esc(win.p.name)}</b> · ${volfmt(win.v)} ${U()}</p>`:''}</div>
 ${!mutual.length?`<div class="card"><p style="margin:0 0 10px">Voeg vrienden toe om de strijd aan te gaan.</p><button class="btn b" data-a="ftab" data-k="list">Vrienden zoeken</button></div>`:''}
 ${board('Volume deze week','vol',v=>volfmt(v)+' '+U())}${board('Trainingen deze week','n',v=>v)}${board('Sets deze week','sets',v=>v)}
 <div class="sec"><h2>Altijd</h2></div>${board('Trainingen deze maand','',v=>v,s0=>s0?.month||0)}${board('Big 3 totaal (geschat 1RM)','',v=>wfmt(v),s0=>big3(s0))}`;
}

/* ---------- training delen als afbeelding ---------- */
function bestSetTxt(x){const e=ex(x.id);let b=null;for(const t of x.sets){if(e.k==='wr'){if(!b||e1(+t.w,+t.r)>e1(+b.w,+b.r))b=t}else if(e.k==='r'){if(!b||(+t.r||0)>(+b.r||0))b=t}else if(e.k==='t'){if(!b||(+t.s||0)>(+b.s||0))b=t}else if(!b||(+t.d||0)>(+b.d||0))b=t}return b?setTxt(b,e.k):''}
function wrapText(x,t,max){const w=String(t).split(/\s+/),out=[];let l='';for(const word of w){const tst=l?l+' '+word:word;if(x.measureText(tst).width>max&&l){out.push(l);l=word}else l=tst}if(l)out.push(l);return out}
function rr(x,X,Y,W,H,r){x.beginPath();if(x.roundRect)x.roundRect(X,Y,W,H,r);else x.rect(X,Y,W,H)}
async function makeShareImage(w){
 try{await Promise.all([document.fonts.load('800 100px "Barlow Condensed"'),document.fonts.load('600 40px "Barlow"')])}catch(e){}
 const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');{const f=x.fillText.bind(x),mt=x.measureText.bind(x);x.fillText=(t,...a)=>f(tr(String(t)),...a);x.measureText=t=>mt(tr(String(t)))}
 const F=(wt,sz,fam)=>x.font=`${wt} ${sz}px "${fam||'Barlow Condensed'}", system-ui, sans-serif`;
 x.fillStyle='#d9302a';x.fillRect(0,0,W,H);x.fillStyle='#fff';
 F(800,60);x.fillText('FIT JOURNEY',80,150);
 F(600,40,'Barlow');x.globalAlpha=.85;x.fillText(fmtDL(w.start),80,210);x.globalAlpha=1;
 F(800,128);const tl=wrapText(x,w.name||'Training',W-160).slice(0,2);tl.forEach((l,i)=>x.fillText(l,80,350+i*124));
 let y=350+(tl.length-1)*124+70;
 const sts=[[dur((w.end-w.start)/1000),'duur'],[volfmt(wVol(w))+' '+U(),'volume'],[String(wSets(w)),'sets']],bw=(W-200)/3;
 sts.forEach(([v,l],i)=>{const bx=80+i*(bw+20);x.fillStyle='rgba(255,255,255,.16)';rr(x,bx,y,bw,170,26);x.fill();x.fillStyle='#fff';F(800,62);x.fillText(v,bx+28,y+92);F(600,34,'Barlow');x.globalAlpha=.85;x.fillText(l,bx+28,y+140);x.globalAlpha=1});
 y+=260;F(800,46);x.fillText('OEFENINGEN',80,y);y+=10;
 for(const e of w.ex.slice(0,7)){y+=68;F(600,42,'Barlow');let n=`${e.sets.length}× ${ex(e.id).n}`;while(x.measureText(n).width>560&&n.length>8)n=n.slice(0,-2);if(n!==`${e.sets.length}× ${ex(e.id).n}`)n+='…';x.fillText(n,80,y);const b=bestSetTxt(e);if(b){x.globalAlpha=.85;x.textAlign='right';x.fillText(b,W-80,y);x.textAlign='left';x.globalAlpha=1}}
 if(w.ex.length>7){y+=60;F(600,36,'Barlow');x.globalAlpha=.8;x.fillText(`+${w.ex.length-7} meer`,80,y);x.globalAlpha=1}
 const prs=(w.prs||[]).slice(0,4);
 if(prs.length&&y<H-520){y+=90;x.fillStyle='#f2c40f';rr(x,60,y,W-120,90+prs.length*58,28);x.fill();x.fillStyle='#15171a';F(800,48);x.fillText(`${w.prs.length} NIEUW${w.prs.length>1?'E':''} RECORD${w.prs.length>1?'S':''}`,100,y+66);prs.forEach((p,i)=>{F(600,36,'Barlow');let t=`${ex(p.id).n}: ${p.txt}`;while(x.measureText(t).width>W-200&&t.length>10)t=t.slice(0,-2);x.fillText(t,100,y+124+i*58)});y+=90+prs.length*58}
 const pk=ex(w.ex[0].id).p,figH=Math.min(520,H-y-180);
 if(figH>260){const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 200 204" width="${figH}" height="${figH}" color="#ffffff"><style>.gr{stroke:rgba(255,255,255,.4);stroke-width:3}.eq{stroke:rgba(255,255,255,.6);stroke-width:6;stroke-linecap:round;fill:none}.pl{fill:#15171a}.bk{opacity:.5}</style>${figSVG(pk,1).replace(/var\(--bg\)/g,'#d9302a').replace(/var\(--red\)/g,'#15171a').replace(/var\(--mut\)/g,'rgba(255,255,255,.6)')}</svg>`;
  try{const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();x.drawImage(img,W-figH-60,H-figH-130,figH,figH)}catch(e){}}
 x.fillStyle='#fff';F(600,36,'Barlow');x.globalAlpha=.9;x.fillText(location.host,80,H-80);x.globalAlpha=1;
 return await new Promise(r=>c.toBlob(r,'image/png'));
}
let shareFile=null;
async function shareWorkout(id){
 const w=st.items.get(id);if(!w)return;
 toast('Afbeelding maken…',1200);
 const blob=await makeShareImage(w);if(!blob){toast('Afbeelding maken lukte niet.');return}
 shareFile=new File([blob],'fit-journey-training.png',{type:'image/png'});
 const url=URL.createObjectURL(blob),can=!!(navigator.canShare&&navigator.canShare({files:[shareFile]}));
 modal(`<h2>Deel je training</h2><img src="${url}" alt="Afbeelding van je training" style="display:block;width:100%;max-width:260px;margin:12px auto;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.25)"><div class="grid2">${can?`<button class="btn p" data-a="sharego">${ic('share')} Delen</button>`:''}<a class="btn ${can?'':'p'}" href="${url}" download="fit-journey-training.png" style="text-decoration:none">Downloaden</a></div><button class="btn full" style="margin-top:10px" data-a="mclose">Sluiten</button>`);
}

/* ---------- friends ---------- */
const myList=()=>st.follows.filter(r=>r.follower===st.uid).map(r=>r.followee);
const followers=()=>st.follows.filter(r=>r.followee===st.uid).map(r=>r.follower);
/* mutual = vrienden (beide richtingen). Naar een openbaar account is een eenzijdige rij "volgen" (following),
   naar een privé-account een verzoek (sent). Ben je zelf openbaar, dan zijn binnenkomende eenzijdige rijen volgers (fans), anders verzoeken (inc). */
function rel(){
 const mine=myList(),fol=followers(),mutual=mine.filter(f=>fol.includes(f)),out=mine.filter(f=>!fol.includes(f));
 const following=out.filter(f=>st.profiles.get(f)?.pub),sent=out.filter(f=>!st.profiles.get(f)?.pub);
 const in0=fol.filter(f=>!mine.includes(f)),pub=!!st.profiles.get(st.uid)?.pub;
 return {mutual,sent,following,inc:pub?[]:in0,fans:pub?in0:[]};
}
const big3=s=>['squat','bench','dead'].reduce((a,k)=>a+(s?.prs?.[k]?.e||0),0);
function vFriends(){
 if(st.mode==='guest')return top('Vrienden',false)+`<div class="wrap"><div class="card" style="text-align:center;padding:24px 18px"><h2>Samen trainen</h2><p style="margin:8px 0 16px">Maak een gratis account om vrienden toe te voegen, hun trainingen te zien in je feed, een 💪 te geven en mee te doen aan de weekuitdaging.</p><button class="btn p full" data-a="guestup">Account maken</button><p class="xs mut" style="margin:10px 0 0">Je trainingen als gast gaan mee naar je account.</p></div></div>`;
 const {inc:inc0}=rel(),un=unseenRx();
 if(st.ftab==='feed')markRxSeen();
 const tabs=`<div class="tabs">${[['feed','Feed'+(un&&st.ftab!=='feed'?` (${un})`:'')],['chal','Uitdaging'],['list','Vrienden'+(inc0.length?` (${inc0.length})`:'')]].map(([k,l])=>`<button class="${st.ftab===k?'on':''}" data-a="ftab" data-k="${k}" aria-pressed="${st.ftab===k}">${l}</button>`).join('')}</div>`;
 if(st.ftab==='feed')return top('Vrienden',false)+tabs+`<div class="wrap">${vFeed()}</div>`;
 if(st.ftab==='chal')return top('Vrienden',false)+tabs+`<div class="wrap">${vChal()}</div>`;
 return top('Vrienden',false)+tabs+vFriendList();
}
function vFriendList(){
 const me=myProfile(),{mutual,sent,inc,following,fans}=rel(),q=st.fq.trim().toLowerCase().replace(/^@/,'');
 const res=q.length>=2?st.fres:[];
 const board=[st.uid,...mutual].map(u=>({u,p:st.profiles.get(u),s:st.stats.get(u)})).filter(x=>x.p);
 const byMonth=[...board].sort((a,b)=>(b.s?.month||0)-(a.s?.month||0)),byB3=[...board].sort((a,b)=>big3(b.s)-big3(a.s));
 const prow=(p,btn)=>`<div class="li">${av(p)}<button class="t" style="background:none;border:0;text-align:start;padding:0" data-a="fopen" data-id="${esc(p.uid)}"><b>${esc(p.name)}</b><span class="xs mut">@${esc(p.handle)}</span></button>${btn}</div>`;
 return `<div class="wrap"><div class="card" style="display:flex;gap:12px;align-items:center">${av(me)}<div style="flex:1"><b>Jouw gebruikersnaam</b><br><span class="mut">@${esc(me.handle)}</span></div><button class="btn sm" data-a="copyhandle">Kopieer</button></div>
 <label class="l" for="fq">Vrienden zoeken</label><input class="in" id="fq" type="search" data-in="fq" placeholder="Gebruikersnaam of naam" value="${esc(st.fq)}" autocapitalize="none">
 <div id="fres">${fRes(res,mutual,sent,inc,prow,q)}</div>
 ${fans.length?`<div class="sec"><h2>Volgers (${fans.length})</h2></div><div class="card">${fans.map(u=>st.profiles.get(u)).filter(Boolean).slice(0,st.fanAll?9999:20).map(p=>prow(p,`<span style="display:flex;gap:6px;flex:none"><button class="btn sm" style="padding:0;width:40px" data-a="fdecline" data-id="${esc(p.uid)}" aria-label="Volger verwijderen">${ic('x')}</button><button class="btn b sm" data-a="fadd" data-id="${esc(p.uid)}">Volg terug</button></span>`)).join('')}${fans.length>20&&!st.fanAll?`<button class="btn full" style="margin:8px 0" data-a="fanall">Toon alles</button>`:''}</div><p class="xs mut" style="margin:6px 2px 0">Volg iemand terug om vrienden te worden: dan doen jullie samen mee aan de weekuitdaging.</p>`:''}
 ${inc.length?`<div class="sec"><h2>Verzoeken (${inc.length})</h2></div><div class="card">${inc.map(u=>st.profiles.get(u)).filter(Boolean).map(p=>prow(p,`<span style="display:flex;gap:6px;flex:none"><button class="btn sm" style="padding:0;width:40px" data-a="fdecline" data-id="${esc(p.uid)}" aria-label="Weigeren">${ic('x')}</button><button class="btn p sm" style="padding:0;width:40px" data-a="fadd" data-id="${esc(p.uid)}" aria-label="Accepteren">${ic('check')}</button></span>`)).join('')}</div>`:''}
 <div class="sec"><h2>Vrienden</h2><span class="mut sm">${mutual.length}</span></div>
 ${mutual.length?`<div class="card">${mutual.map(u=>st.profiles.get(u)).filter(Boolean).map(p=>{const s=st.stats.get(p.uid);return prow(p,`<span class="xs mut" style="flex:none;text-align:end;max-width:42%">${s?.month||0} deze maand<br>${s?.streak||0} wk streak</span>`)}).join('')}</div>`:`<div class="card empty">Nog geen vrienden. Zoek op gebruikersnaam en stuur een verzoek.</div>`}
 ${following.length?`<div class="sec"><h2>Volgend</h2><span class="mut sm">${following.length}</span></div><div class="card">${following.map(u=>st.profiles.get(u)).filter(Boolean).map(p=>prow(p,`<button class="btn sm" data-a="funfollow" data-id="${esc(p.uid)}">Ontvolgen</button>`)).join('')}</div>`:''}
 ${sent.length?`<div class="sec"><h3>Verstuurd</h3></div><div class="card">${sent.map(u=>st.profiles.get(u)).filter(Boolean).map(p=>prow(p,`<button class="btn sm" data-a="funfollow" data-id="${esc(p.uid)}">Intrekken</button>`)).join('')}</div>`:''}
 <p class="xs mut" style="margin-top:20px">Deel je gebruikersnaam zodat vrienden je kunnen vinden. Jullie zien elkaars statistieken zodra jullie elkaar allebei hebben toegevoegd.</p></div>`;
}
function fRes(res,mutual,sent,inc,prow,q){
 if(q.length<2)return '';
 if(!res.length)return `<p class="mut sm">Niemand gevonden met “${esc(q)}”.</p>`;
 const fl=myList();
 return `<div class="card">${res.map(p=>prow(p,mutual.includes(p.uid)?`<span class="badge">Vrienden</span>`:p.pub?(fl.includes(p.uid)?`<span class="badge">Volgend</span>`:`<button class="btn p sm" data-a="fadd" data-id="${esc(p.uid)}">Volgen</button>`):sent.includes(p.uid)?`<span class="xs mut">Verstuurd</span>`:`<button class="btn ${inc.includes(p.uid)?'p':'b'} sm" data-a="fadd" data-id="${esc(p.uid)}">${inc.includes(p.uid)?'Accepteer':'Toevoegen'}</button>`)).join('')}</div>`;
}
function vFriend(pg){
 const p=st.profiles.get(pg.id),s=st.stats.get(pg.id),mine=buildStats();
 if(!p)return top('Vriend')+`<div class="empty">Profiel niet gevonden.</div>`;
 const {mutual,following}=rel(),isF=mutual.includes(p.uid),isFol=following.includes(p.uid);
 if(p.pub&&st.fc[p.uid]===undefined){st.fc[p.uid]=null;api.followerCount(p.uid).then(n=>{st.fc[p.uid]=n;rerenderSoft()}).catch(()=>{})}
 const fcTxt=p.pub&&st.fc[p.uid]!=null?`${st.fc[p.uid]} ${st.fc[p.uid]===1?'volger':'volgers'}`:'';
 const nm=(id,o)=>o?.n||ex(id).n;
 const common=Object.keys(s?.prs||{}).filter(k=>mine.prs[k]&&ex(k).k==='wr'&&s.prs[k].w&&mine.prs[k].w);
 const wk=s?.weeks||[],mx=Math.max(1,...wk);
 return top('@'+p.handle)+`<div class="wrap"><div class="card" style="display:flex;gap:14px;align-items:center">${av(p)}<div><h2>${esc(p.name)}</h2><span class="sm mut">${esc(p.goal||'')}${p.bio?` · <span translate="no">${esc(p.bio)}</span>`:''}</span></div></div>
 ${p.pub?`<p class="sm mut" style="margin:-4px 2px 12px">🌍 Openbaar account${fcTxt?' · '+fcTxt:''}</p>`:''}
 ${!isF&&p.pub&&!isFol?`<div class="card"><p style="margin:0 0 10px">Volg ${esc(p.name)} om de trainingen, records en statistieken te zien. Je hoeft niet te wachten op een bevestiging.</p><button class="btn p" data-a="fadd" data-id="${esc(p.uid)}">Volgen</button></div>`:''}
 ${!isF&&!p.pub?`<div class="card"><p style="margin:0 0 10px">Jullie zijn nog geen vrienden.</p><button class="btn b" data-a="fadd" data-id="${esc(p.uid)}">${myList().includes(p.uid)?'Verzoek verstuurd':'Vriendschapsverzoek sturen'}</button></div>`:''}
 ${s?`<div class="tiles"><div class="tile"><b>${s.total}</b><span>trainingen</span></div><div class="tile"><b>${s.streak}</b><span>weken streak</span></div><div class="tile"><b>${s.month}</b><span>deze maand</span></div></div>
 <div class="sec"><h2>Laatste 8 weken</h2></div><div class="card"><div class="weeks">${wk.map(c=>`<div><b class="xs">${c||''}</b><i class="${c?'':'z'}" style="height:${c?Math.max(8,80*c/mx):3}%;background:var(--blue)"></i></div>`).join('')}</div></div>
 ${common.length?`<div class="sec"><h2>Jij vs ${esc(p.name)}</h2></div><div class="card"><table class="cmp"><thead><tr><th>Oefening</th><th>Jij</th><th>${esc(p.name)}</th></tr></thead><tbody>${common.map(k=>{const a=mine.prs[k].w,b=s.prs[k].w;return `<tr><td>${esc(nm(k,s.prs[k]))}</td><td class="${a>b?'win':''}">${wfmt(a)}</td><td class="${b>a?'win':''}">${wfmt(b)}</td></tr>`}).join('')}</tbody></table></div>`:''}
 <div class="sec"><h2>Records</h2></div><div class="card">${Object.entries(s.prs||{}).length?Object.entries(s.prs).sort((a,b)=>(b[1].e||0)-(a[1].e||0)).map(([k,o])=>{const kd=ex(k).k;return `<div class="row sm" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${esc(nm(k,o))}</span><b style="text-align:end">${kd==='wr'?wfmt(o.w)+' × '+(o.r||0):kd==='r'?(o.R||0)+' reps':kd==='t'?dur(o.s||0):(o.d||0)+' km'}</b></div>`}).join(''):'<p class="mut">Nog geen records.</p>'}</div>
 <div class="sec"><h2>Recente trainingen</h2></div>${(s.last||[]).map(w=>`<button class="card" style="display:block;width:100%;text-align:start;color:inherit" ${w.id?`data-a="fwopen" data-u="${esc(p.uid)}" data-w="${esc(w.id)}"`:''}><div class="row"><h3>${esc(w.n)}</h3>${w.id?`<span style="flex:none;color:var(--mut)">${ic('chev','style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2"')}</span>`:''}</div><span class="sm mut">${fmtD(w.d)} · ${dur(w.dur)} · ${volfmt(w.vol)} ${U()} · ${w.sets} sets</span><p class="sm" style="margin:6px 0 0">${(w.ex||[]).map(x=>`${+x[1]}× ${esc(x[2]||ex(x[0]).n)}`).join('<br>')}</p>${w.id?'<p class="xs" style="margin:8px 0 0;color:var(--blue);font-weight:700">Bekijk sets</p>':''}</button>`).join('')||'<p class="mut">Nog geen trainingen.</p>'}`:`<div class="empty card">${isF?esc(p.name)+' heeft nog geen trainingen gelogd.':'Statistieken zijn zichtbaar zodra jullie vrienden zijn.'}</div>`}
 ${isF?`<button class="btn d full" style="margin-top:20px" data-a="fremove" data-id="${esc(p.uid)}">Vriend verwijderen</button>`:myList().includes(p.uid)?`<button class="btn d full" style="margin-top:20px" data-a="funfollow" data-id="${esc(p.uid)}">${isFol?'Ontvolgen':'Verzoek intrekken'}</button>`:''}</div>`;
}

/* ---------- profile ---------- */
function vMe(){
 const p=myProfile(),ws=doneW(),prs=prList(),bw=items('b').sort((a,b)=>a.date-b.date),set=settings();
 const since=Date.now()-30*DAY,mc={};for(const w of ws)if(w.start>=since)for(const x of w.ex){const m=ex(x.id).m;mc[m]=(mc[m]||0)+x.sets.length}
 const mx=Math.max(1,...Object.values(mc));
 const byM={};for(const o of prs){const m=ex(o.id).m;(byM[m]=byM[m]||[]).push(o)}
 return top('Profiel',false,`<button class="ib" data-a="editprof" aria-label="Profiel bewerken">${ic('edit')}</button>`)+`<div class="wrap"><div class="card" style="display:flex;gap:14px;align-items:center">${av(p)}<div><h2>${esc(p.name)}</h2><span class="sm mut">${p.handle?'@'+esc(p.handle)+' · ':'Gast · '}${esc(p.goal||'')}</span></div></div>
 <div class="tiles"><div class="tile"><b>${ws.length}</b><span>trainingen</span></div><div class="tile"><b>${volfmt(ws.reduce((a,w)=>a+wVol(w),0))}</b><span>${U()} totaal</span></div><div class="tile"><b>${prs.length}</b><span>oefeningen met PR</span></div></div>
 <div class="sec"><h2>Persoonlijke records</h2><button class="btn sm" data-a="pradd">${ic('plus')} PR invullen</button></div>
 ${prs.length?Object.keys(byM).sort((a,b)=>MUSC.indexOf(a)-MUSC.indexOf(b)).map(m=>`<div class="card" style="padding:6px 14px"><p class="xs mut" style="margin:6px 0 0;font-weight:700">${esc(m)}</p>${byM[m].map(({id,b})=>{const e=ex(id);return `<button class="li" data-a="exopen" data-id="${esc(id)}"><span class="t"><b>${esc(e.n)}</b>${e.k==='wr'&&b.e1?`<span class="xs mut">1RM ≈ ${wfmt(b.e1)}</span>`:''}</span><b>${e.k==='wr'?wfmt(b.w)+' × '+b.wr:e.k==='r'?b.r+' reps':e.k==='t'?dur(b.s):b.d+' km'}</b></button>`}).join('')}</div>`).join(''):`<div class="card empty">Je records verschijnen hier automatisch zodra je traint. Je kan ook oude PR's invullen.</div>`}
 <div class="sec"><h2>Spiergroepen</h2><span class="xs mut">sets, laatste 30 dagen</span></div><div class="card">${Object.keys(mc).length?Object.entries(mc).sort((a,b)=>b[1]-a[1]).map(([m,c])=>`<div class="mbar"><span>${esc(m)}</span><i style="width:${100*c/mx}%"></i><b>${c}</b></div>`).join(''):'<p class="mut" style="margin:0">Nog geen trainingen deze maand.</p>'}</div>
 ${(()=>{const bs=badgeState(),on=bs.filter(b=>b.on);const show=(on.length?on.slice(-6).reverse():bs.slice(0,3));return `<div class="sec"><h2>Badges</h2><button class="btn sm" data-a="badges">${on.length}/${bs.length} · Alle</button></div><div class="badges">${show.map(badgeTile).join('')}</div>`})()}
 ${vBody()}
 <div class="sec"><h2>Mijn materiaal</h2><button class="btn sm" data-a="eqedit">Aanpassen</button></div><div class="card"><p style="margin:0">${esc(eqSummary())}</p>${filtering()?`<p class="sm mut" style="margin:6px 0 0">${allEx().filter(avail).length} oefeningen beschikbaar. Iets bijgekocht? Tik op Aanpassen.</p>`:''}</div>
 <div class="sec"><h2>Tools</h2></div><div class="grid2"><button class="btn" data-a="tool1rm">${ic('calc')} 1RM-calculator</button><button class="btn" data-a="toolplate">Schijven&shy;calculator</button></div>
 <div class="sec"><h2>Instellingen</h2></div><div class="card">
 ${st.mode==='cloud'&&p.uid===st.uid?`<div class="row" style="justify-content:space-between;margin-bottom:14px"><div><b>Openbaar account</b><br><span class="sm mut">${p.pub?`Iedereen kan je volgen · ${rel().fans.length} ${rel().fans.length===1?'volger':'volgers'}`:'Alleen vrienden zien je trainingen'}</span></div><button class="sw ${p.pub?'on':''}" style="flex:none" data-a="pubtog" role="switch" aria-checked="${!!p.pub}" aria-label="Openbaar account aan of uit"><i></i></button></div>`:''}
 <div class="row" style="justify-content:space-between"><div><b>Rusttimer</b><br><span class="sm mut">${restOn()?'Start automatisch na elke set':'Staat uit'}</span></div><button class="sw ${restOn()?'on':''}" style="flex:none" data-a="resttog" role="switch" aria-checked="${restOn()}" aria-label="Rusttimer aan of uit"><i></i></button></div>
 ${restOn()?`<label class="l" for="s-r">Rusttijd</label><select class="in" id="s-r" data-set="rest">${[30,45,60,75,90,120,150,180,240,300].map(v=>`<option value="${v}" ${+set.rest===v?'selected':''}>${dur(v)}</option>`).join('')}</select>`:''}
 <label class="l" for="s-l">Taal · Language</label><select class="in" id="s-l" data-set="lang" translate="no"><option value="en" ${getLang()==='en'?'selected':''}>English</option><option value="nl" ${getLang()==='nl'?'selected':''}>Nederlands</option></select>
 <label class="l" for="s-u">Eenheid</label><select class="in" id="s-u" data-set="unit"><option value="kg" ${set.unit==='kg'?'selected':''}>kg</option><option value="lb" ${set.unit==='lb'?'selected':''}>lb</option></select>
 <label class="l" for="s-g">Weekdoel</label><select class="in" id="s-g" data-set="goal">${[1,2,3,4,5,6,7].map(v=>`<option value="${v}" ${+set.goal===v?'selected':''}>${v} ${v===1?'training':'trainingen'} per week</option>`).join('')}</select>
 <label class="l" for="s-a">Scherm aan houden tijdens training</label><select class="in" id="s-a" data-set="awake"><option value="1" ${settings().awake!=='0'?'selected':''}>Aan</option><option value="0" ${settings().awake==='0'?'selected':''}>Uit</option></select>
 ${!standalone()&&(installEvt||isIOS)?`<button class="btn b full" style="margin-top:14px" data-a="${installEvt?'install':'iosinstall'}">Zet op beginscherm</button>`:''}
 <button class="btn full" style="margin-top:14px" data-a="export">Kopieer al mijn gegevens (JSON)</button></div>
 <div class="sec"><h2>Account</h2></div>${st.mode==='guest'?`<div class="card" style="border-color:var(--yel)"><b>Je gebruikt de app als gast</b><p class="sm" style="margin:6px 0 12px">Je gegevens staan alleen op dit toestel. Maak een gratis account om ze te bewaren, vrienden toe te voegen en mee te doen aan de weekuitdaging. Je trainingen gaan mee naar je account.</p><button class="btn p full" data-a="guestup">Account maken</button><button class="btn full" style="margin-top:8px" data-a="guestexit">Stoppen als gast</button></div>`:`<div class="card"><p class="sm mut" style="margin:0 0 12px">Ingelogd als ${esc(st.email||'')}</p><div class="grid2"><button class="btn" data-a="authmode" data-m="newpw">Wachtwoord wijzigen</button><button class="btn d" data-a="logout">Uitloggen</button></div></div>`}
 <p class="xs mut">${st.mode==='guest'?'Let op: wis je je browsergegevens of gebruik je de app lang niet in Safari, dan kunnen je gegevens verdwijnen. Zet de app op je beginscherm of maak een account.':'Je trainingen zijn privé. Je records en je laatste trainingen zijn alleen zichtbaar voor je vrienden; je gebruikersnaam en naam voor iedereen die ingelogd is.'}</p></div>`;
}
function prForm(id){
 const e=id?ex(id):null;
 modal(`<form data-form="pr"><h2>PR invullen</h2>${e?`<p class="mut" style="margin:4px 0 0">${esc(e.n)}</p><input type="hidden" name="ex" value="${esc(id)}">`:`<label class="l" for="pr-ex">Oefening</label><select class="in" id="pr-ex" name="ex">${allEx().filter(x=>x.k==='wr').map(x=>`<option value="${esc(x.id)}">${esc(x.n)}</option>`).join('')}</select>`}
 ${!e||e.k==='wr'||e.k==='r'?`<div class="grid2"><div><label class="l" for="pr-w">${e&&e.k==='r'?'Extra gewicht':'Gewicht'} (${U()})</label><input class="in" id="pr-w" name="w" inputmode="decimal" ${e&&e.k==='r'?'':'required'}></div><div><label class="l" for="pr-r">Reps</label><input class="in" id="pr-r" name="r" inputmode="numeric" required value="1"></div></div>`:e.k==='t'?`<label class="l" for="pr-s">Tijd (seconden)</label><input class="in" id="pr-s" name="s" inputmode="numeric" required>`:`<div class="grid2"><div><label class="l" for="pr-d">Afstand (km)</label><input class="in" id="pr-d" name="d" inputmode="decimal" required></div><div><label class="l" for="pr-s">Tijd (sec)</label><input class="in" id="pr-s" name="s" inputmode="numeric"></div></div>`}
 <label class="l" for="pr-dt">Datum</label><input class="in" id="pr-dt" name="dt" type="date" value="${today()}" max="${today()}">
 <div class="row" style="margin-top:18px"><button type="button" class="btn" data-a="mclose">Annuleren</button><button class="btn p">Opslaan</button></div></form>`);
}

/* ---------- tools ---------- */
function tool1rm(){
 modal(`<h2>1RM-calculator</h2><p class="mut sm">Schatting met de Epley-formule.</p><div class="grid2"><div><label class="l" for="t-w">Gewicht (${U()})</label><input class="in" id="t-w" inputmode="decimal" data-in="calc1"></div><div><label class="l" for="t-r">Reps</label><input class="in" id="t-r" inputmode="numeric" data-in="calc1"></div></div><div id="t-out" style="margin-top:14px"></div><button class="btn full" style="margin-top:14px" data-a="mclose">Sluiten</button>`);
}
function calc1(){
 const w=num($('#t-w').value),r=num($('#t-r').value),o=$('#t-out');if(!(w>0&&r>0)){o.innerHTML='';return}
 const m=e1(w,r);o.innerHTML=`<div class="tile"><b>${(+m.toFixed(1)).toLocaleString(LOC())} ${U()}</b><span>geschat 1RM</span></div><table class="cmp" style="margin-top:8px"><tbody>${[[95,2],[90,4],[85,6],[80,8],[75,10],[70,12],[60,15]].map(([p,rr])=>`<tr><td>${p}% · ±${rr} reps</td><td><b>${(+(m*p/100).toFixed(1)).toLocaleString(LOC())} ${U()}</b></td></tr>`).join('')}</tbody></table>`;
}
function toolPlate(){
 modal(`<h2>Schijvencalculator</h2><div class="grid2"><div><label class="l" for="p-t">Doelgewicht (${U()})</label><input class="in" id="p-t" inputmode="decimal" data-in="calcp" value="${U()==='kg'?100:225}"></div><div><label class="l" for="p-b">Stang (${U()})</label><select class="in" id="p-b" data-in="calcp">${(U()==='kg'?[20,15,10]:[45,35,15]).map(v=>`<option>${v}</option>`).join('')}</select></div></div><div id="p-out"></div><button class="btn full" style="margin-top:10px" data-a="mclose">Sluiten</button>`);calcp();
}
function calcp(){
 const t=num($('#p-t').value),b=+$('#p-b').value,o=$('#p-out');
 const pl=U()==='kg'?[[25,'#d9302a',150],[20,'#1f5fd1',150],[15,'#f2c40f',130],[10,'#1d9a52',110],[5,'#e8e8e8',80],[2.5,'#15171a',60],[1.25,'#9aa1ab',50]]:[[45,'#1f5fd1',150],[35,'#f2c40f',130],[25,'#1d9a52',110],[10,'#e8e8e8',80],[5,'#15171a',60],[2.5,'#9aa1ab',50]];
 if(!(t>b)){o.innerHTML=`<p class="mut">Vul een gewicht hoger dan de stang in.</p>`;return}
 let side=(t-b)/2;const use=[];for(const [w,c,h] of pl){while(side>=w-1e-9){use.push([w,c,h]);side-=w}}
 o.innerHTML=`<div class="plates" aria-label="Schijven per kant">${[...use].reverse().map(([w,c,h])=>`<i style="height:${h}px;background:${c};border:1px solid var(--line)"></i>`).join('')}<span class="bar"></span>${use.map(([w,c,h])=>`<i style="height:${h}px;background:${c};border:1px solid var(--line)"></i>`).join('')}</div><p style="text-align:center;margin:0"><b>Per kant:</b> ${use.length?use.map(u=>u[0]).join(' + ').replace(/\./g,','):'geen'} ${U()}${side>0.01?`<br><span class="mut sm">${(+side.toFixed(2)+'').replace('.',',')} ${U()} per kant kan niet met standaardschijven</span>`:''}</p>`;
}

/* ---------- charts ---------- */
function drawCharts(){document.querySelectorAll('svg.lc').forEach(svg=>{if(!svg._ro){svg._ro=new ResizeObserver(()=>drawLine(svg));svg._ro.observe(svg)}drawLine(svg)})}
function drawLine(svg){
 let pts;try{pts=JSON.parse(svg.dataset.p)}catch(e){return}
 const W=svg.clientWidth||300,H=170,pad={l:40,r:10,t:12,b:24};if(pts.length<2)return;
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs)||x0+1;let y0=Math.min(...ys),y1=Math.max(...ys);if(y0===y1){y0-=1;y1+=1}const yr=(y1-y0)*.1;y0-=yr;y1+=yr;
 const X=x=>pad.l+(W-pad.l-pad.r)*((x-x0)/((x1-x0)||1)),Y=y=>pad.t+(H-pad.t-pad.b)*(1-(y-y0)/(y1-y0));
 const ticks=[y0+yr,(y0+y1)/2,y1-yr];
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 svg.innerHTML=ticks.map(t=>`<line x1="${pad.l}" x2="${W-pad.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="${pad.l-6}" y="${Y(t)+4}" text-anchor="end" font-size="11" fill="var(--mut)">${Math.round(t)}</text>`).join('')+
 `<polyline points="${pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`+pts.map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" fill="var(--red)"/>`).join('')+
 `<text x="${pad.l}" y="${H-6}" font-size="11" fill="var(--mut)">${esc(fmtD(x0))}</text><text x="${W-pad.r}" y="${H-6}" font-size="11" fill="var(--mut)" text-anchor="end">${esc(fmtD(x1))}</text>`;
}

/* ---------- page dispatch ---------- */
function vFWork(pg){
 const s0=pg.u===st.uid?buildStats():st.stats.get(pg.u),w=(s0?.last||[]).find(x=>x.id===pg.wid),p=st.profiles.get(pg.u)||{uid:pg.u,name:'?'};
 if(!w)return top('Training')+`<div class="wrap"><div class="empty card">Deze training is niet meer beschikbaar.</div></div>`;
 const L={};let n=0;for(const x of (w.ex||[]))if(x[4]&&!(x[4] in L))L[x[4]]=String.fromCharCode(65+n++);
 const hasSets=(w.ex||[]).some(x=>Array.isArray(x[3]));
 const kc=k=>k==='w'?'var(--yel)':k==='d'?'var(--blue)':k==='f'?'var(--red)':'inherit';
 return top(w.n||'Training')+`<div class="wrap">
 <div class="row" style="margin-bottom:10px">${av(p)}<div><b>${esc(pg.u===st.uid?'Jij':p.name)}</b><br><span class="sm mut">${fmtDL(w.d)} · ${new Date(w.d).toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'})}</span></div></div>
 <div class="tiles"><div class="tile"><b>${dur(w.dur||0)}</b><span>duur</span></div><div class="tile"><b>${volfmt(w.vol||0)}</b><span>${U()} volume</span></div><div class="tile"><b>${w.sets||0}</b><span>sets</span></div></div>
 ${(w.pr||[]).length?`<div class="card" style="border-color:var(--yel)"><h3>${ic('trophy','style="width:20px;height:20px;fill:none;stroke:var(--yel);stroke-width:2;vertical-align:-3px"')} Records</h3>${w.pr.map(x=>`<p class="sm" style="margin:6px 0 0"><b>${esc(ex(x[0]).n)}</b>: ${esc(x[1])}</p>`).join('')}</div>`:''}
 ${hasSets?'':`<div class="card"><p class="sm mut" style="margin:0">De details per set verschijnen zodra ${esc(p.name)} de app opnieuw opent.</p></div>`}
 ${(w.ex||[]).map(x=>{const e=ex(x[0]),nm=x[2]||e.n,sets=Array.isArray(x[3])?x[3]:null;let c=0;
  return `<div class="card" style="${x[4]?'border-left:5px solid var(--blue)':''}"><button class="li" style="padding-top:0" data-a="exopen" data-id="${esc(x[0])}"><span class="ico">${fig(e.p)}</span><span class="t">${x[4]?`<span class="xs" style="display:block;color:var(--blue);font-weight:800">SUPERSET ${L[x[4]]}</span>`:''}<b>${esc(nm)}</b><span class="xs mut">${esc(e.m)}</span></span></button>
  ${sets?sets.map(t=>{const o={w:t[0],r:t[1],s:t[2],d:t[3],k:t[4]},lab=o.k&&o.k!=='n'?o.k.toUpperCase():++c;return `<div class="row sm" style="padding:6px 4px;border-top:1px solid var(--line)"><span style="flex:none;width:28px;font-weight:800;color:${kc(o.k)}">${lab}</span><span>${setTxt(o,e.k)}</span><span class="mut" style="text-align:end">${e.k==='wr'&&o.w>0&&o.r>0?'1RM ≈ '+wfmt(e1(+o.w,+o.r)):''}</span></div>`}).join(''):`<p class="sm mut" style="margin:6px 0 0">${+x[1]} sets</p>`}</div>`}).join('')}
 </div>`;
}
function vPage(pg){return ({fwork:vFWork,workout:vWorkout,exercise:vExercise,pick:vPick,routine:vRoutine,wdetail:vWorkoutDetail,summary:vSummary,badges:vBadges,newex:vNewEx,friend:vFriend})[pg.type](pg)}

/* ---------- events ---------- */
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('[data-a]');if(!el)return;
 const a=el.dataset.a,id=el.dataset.id,pg=st.stack[st.stack.length-1];
 const i=+el.dataset.e,j=+el.dataset.s;
 if(a==='modbg'){if(ev.target===el)closeModal();return}
 switch(a){
 case 'tab':st.stack=[];st.view=el.dataset.v;render();scrollTo(0,0);break;
 case 'home':st.stack=[];st.view='home';render();scrollTo(0,0);break;
 case 'back':back();break;
 case 'mclose':closeModal();break;
 case 'mok':{const cb=modalCb;closeModal();cb&&cb();break}
 case 'startempty':startWorkout();break;
 case 'openw':openW();break;
 case 'exopen':push({type:'exercise',id});break;
 case 'wopen':push({type:'wdetail',id});break;
 case 'newex':push({type:'newex'});break;
 case 'libm':st.lib.m=el.dataset.m;render();break;
 case 'ftab':st.ftab=el.dataset.k;st.copen=null;render();scrollTo(0,0);break;
 case 'badges':push({type:'badges'});break;
 case 'bdg':badgeSheet(el.dataset.id);break;
 case 'resttog':{const on=!restOn(),cur=settings();await save('settings',{...cur,t:'s',restOn:on,rest:on&&!(+cur.rest>0)?90:cur.rest});if(!on){rest.end=0;renderFloat()}buzz(10);render();toast(on?'Rusttimer staat aan':'Rusttimer staat uit');break}
 case 'guest':startGuest();break;
 case 'lang':{const l=el.dataset.l;if(isApp()&&settings().equip!==undefined){await save('settings',{...settings(),t:'s',lang:l})}if(st.mode==='cloud')api.setLangMeta(l);setLang(l);render();break}
 case 'guestup':st.mode='auth';st.auth='register';st.stack=[];render();scrollTo(0,0);break;
 case 'guestexit':confirmBox('Stoppen als gast?','Je gegevens blijven op dit toestel bewaard. Kies later opnieuw "Verder als gast" om verder te gaan.','Stoppen',()=>{setGuestPref(false);toAuth()},false);break;
 case 'welcomebadges':closeModal();st.stack=[];st.view='me';push({type:'badges'});break;
 case 'goaledit':{const g=+settings().goal||3;modal(`<h2>Weekdoel</h2><p class="sm mut" style="margin:4px 0 12px">Hoeveel keer wil je per week trainen?</p><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">${[1,2,3,4,5,6,7].map(v=>`<button class="btn ${v===g?'p':''}" style="padding:0" data-a="goalset" data-v="${v}">${v}</button>`).join('')}</div><button class="btn full" style="margin-top:14px" data-a="mclose">Sluiten</button>`);break}
 case 'goalset':await save('settings',{...settings(),t:'s',goal:+el.dataset.v});closeModal();render();toast('Weekdoel: '+el.dataset.v+'× per week');break;
 case 'measadd':measForm();break;
 case 'meask':st.bm=el.dataset.k;render();break;
 case 'measdel':confirmBox('Meting verwijderen?','Dit kan niet ongedaan gemaakt worden.','Verwijder',async()=>{await remove(id);render()});break;
 case 'share':shareWorkout(id);break;
 case 'sharego':if(shareFile)try{await navigator.share({files:[shareFile],title:tr('Mijn training')})}catch(e){}break;
 case 'copen':{const k=el.dataset.o+'/'+el.dataset.w;st.copen=st.copen===k?null:k;render();if(st.copen){const f=$('#cmt-in');if(f){f.focus();f.scrollIntoView({block:'center'})}}break}
 case 'like':{
  const o=el.dataset.o,w=el.dataset.w,mine=st.rx.find(r=>r.owner===o&&r.workout===w&&r.kind==='like'&&r.author===st.uid);buzz(12);
  if(mine){st.rx=st.rx.filter(r=>r!==mine);render();try{if(!String(mine.id).startsWith('tmp'))await api.deleteReaction(mine.id)}catch(e){st.rx.push(mine);render();fail(e)}}
  else{const t={id:'tmp'+Date.now(),owner:o,workout:w,author:st.uid,kind:'like',body:'',created_at:new Date().toISOString()};st.rx.push(t);render();try{const r=await api.addReaction(o,w,'like');st.rx=st.rx.map(x=>x===t?r:x)}catch(e){st.rx=st.rx.filter(x=>x!==t);render();fail(e)}}
  break}
 case 'rxrm':{const r=st.rx.find(x=>x.id===id);if(!r)break;st.rx=st.rx.filter(x=>x!==r);render();try{await api.deleteReaction(id)}catch(e){st.rx.push(r);render();fail(e)}break}
 case 'liball':st.lib.all=!st.lib.all;$('#liblist').innerHTML=libList();break;
 case 'pickall':pg.all=!pg.all;$('#picklist').innerHTML=pickList(pg);break;
 case 'eqtog':{const k=el.dataset.k;st.eq.has(k)?st.eq.delete(k):st.eq.add(k);$('#eqbox').outerHTML=equipForm();break}
 case 'eqpreset':{const p=el.dataset.p;st.eq=p==='gym'?(st.eq.has('gym')?new Set():new Set(['gym'])):new Set();$('#eqbox').outerHTML=equipForm();break}
 case 'eqedit':st.eq=new Set(myEq()||['gym']);modal(`<h2>Mijn materiaal</h2><p class="sm mut" style="margin:4px 0 0">We tonen alleen oefeningen en schema's die je met dit materiaal kan doen.</p>${equipForm()}<div class="row" style="margin-top:16px"><button class="btn" data-a="mclose">Annuleren</button><button class="btn p" data-a="eqsave">Opslaan</button></div>`);break;
 case 'eqsave':{const set=st.eq||new Set();if(st.mode==='cloud'&&!settings().lang)api.setLangMeta(getLang());await save('settings',{...settings(),t:'s',lang:settings().lang||getLang(),equip:[...set]});st.eq=null;closeModal();exCache=null;render();scrollTo(0,0);toast(`${allEx().filter(avail).length} oefeningen beschikbaar met jouw materiaal`);break}
 case 'pickm':pg.m=el.dataset.m;render();break;
 case 'calm':st.hist.m=Math.min(0,st.hist.m+ +el.dataset.d);render();break;
 case 'addex':push({type:'pick',for:'workout',multi:true,sel:[]});break;
 case 'picktog':{
  if(pickUsed(pg).has(id)){toast('Deze oefening staat al in je training.');break}
  if(!pg.multi){pg.sel=[id];return pickDone(pg)}
  const k=pg.sel.indexOf(id);k<0?pg.sel.push(id):pg.sel.splice(k,1);
  $('#picklist').innerHTML=pickList(pg);const b=$('[data-a=pickdone]');if(b){b.disabled=!pg.sel.length;b.textContent='Voeg '+(pg.sel.length||'')+' toe'}break}
 case 'pickdone':pickDone(pg);break;
 case 'addset':{const x=st.active.ex[i];x.sets.push(newSet());saveActive();render();break}
 case 'delset':{const x=st.active.ex[i];x.sets.pop();saveActive();render();break}
 case 'skind':{const s=st.active.ex[i].sets[j],o=['n','w','d','f'];s.k=o[(o.indexOf(s.k||'n')+1)%4];saveActive();render();break}
 case 'sdone':{
  try{if(!actx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)actx=new AC()}else if(actx.state==='suspended')actx.resume()}catch(e){}
  const s=st.active.ex[i].sets[j];s.done=!s.done;buzz(s.done?15:8);if(s.done){fillFromPrev(i,j);if(ssNext(st.active.ex,i))toast('Superset: door naar '+ex(st.active.ex[i+1].id).n,1600);else startRest()}saveActive();render();break}
 case 'exmenu':exMenu(i);break;
 case 'xnote':{const x=st.active.ex[i];x.showNote=true;x.note=x.note||'';closeModal();saveActive();render();break}
 case 'xreplace':{closeModal();const e0=ex(st.active.ex[i].id);push({type:'pick',for:'replace',idx:i,multi:false,sel:[],m:e0.m,alt:e0.n});break}
 case 'xlater':{const E=st.active.ex,[x]=E.splice(i,1);delete x.ss;E.push(x);ssNormalize(E);closeModal();saveActive();render();toast(ex(x.id).n+' staat nu als laatste');break}
 case 'xss':ssToggle(st.active.ex,i);closeModal();saveActive();render();break;
 case 'xup':case 'xdown':{const E=st.active.ex,k=a==='xup'?i-1:i+1;delete E[i].ss;delete E[k].ss;[E[i],E[k]]=[E[k],E[i]];ssNormalize(E);closeModal();saveActive();render();break}
 case 'xdel':{const [x]=st.active.ex.splice(i,1);st.lastDel={x:clone(x),i};ssNormalize(st.active.ex);closeModal();saveActive();render();toast(ex(x.id).n+' weggelaten',5000,{label:'Ongedaan maken',a:'xundo'});break}
 case 'xundo':{if(st.lastDel&&st.active){st.active.ex.splice(Math.min(st.lastDel.i,st.active.ex.length),0,st.lastDel.x);st.lastDel=null;ssNormalize(st.active.ex);saveActive();render();toast('Teruggezet')}break}
 case 'finish':{
  const open=st.active.ex.reduce((n,x)=>n+x.sets.filter(s=>!s.done).length,0);
  if(open)confirmBox('Training afronden?',`${open} set${open>1?'s zijn':' is'} niet afgevinkt. Ingevulde sets worden bewaard, lege sets niet.`,'Afronden',finish,false);else finish();break}
 case 'discard':confirmBox('Training annuleren?','Alles wat je in deze training hebt ingevuld wordt verwijderd.','Annuleer training',async()=>{st.closed=st.active.id;st.active=null;rest.end=0;st.stack=[];await remove('active');render()});break;
 case 'rest':{const d=el.dataset.d;if(d==='x')rest.end=0;else{rest.end+=+d*1000;rest.total=Math.max(rest.total,rest.end-Date.now())}renderFloat();saveUI();break}
 case 'wdel':confirmBox('Training verwijderen?','Dit kan niet ongedaan gemaakt worden.','Verwijder',async()=>{await remove(id);popPage();render();pushStats()});break;
 case 'wrepeat':{const w=st.items.get(id);startWorkout(w.name,w.ex.map(x=>({id:x.id,...(x.ss?{ss:x.ss}:{}),sets:x.sets.map(()=>newSet())})));break}
 case 'wtoroutine':{const w=st.items.get(id);push({type:'routine',r:{id:nid('r'),t:'r',name:w.name,ex:w.ex.map(x=>({id:x.id,...(x.ss?{ss:x.ss}:{}),n:x.sets.length,r:x.sets[0]?.r||''}))}});break}
 case 'newroutine':push({type:'routine',r:{id:nid('r'),t:'r',name:'',ex:[]}});break;
 case 'redit':push({type:'routine',r:clone(st.items.get(id))});break;
 case 'rstart':{const r=st.items.get(id);startWorkout(r.name,routineToActive(r),r.id);break}
 case 'tadd':{const t=TEMPL[+el.dataset.i],rid=nid('r');await save(rid,{t:'r',id:rid,name:tr(t.name),ex:t.ex.map(([id,n,r])=>({id,n,r}))});render();toast('Schema toegevoegd');break}
 case 'raddex':push({type:'pick',for:'routine',multi:true,sel:[]});break;
 case 'rxdel':pg.r.ex.splice(+el.dataset.i,1);ssNormalize(pg.r.ex);render();break;
 case 'rss':ssToggle(pg.r.ex,+el.dataset.i);render();break;
 case 'rsave':case 'rsavestart':{
  const r=pg.r;if(!r.name.trim()){toast('Geef je schema een naam.');return}if(!r.ex.length){toast('Voeg minstens één oefening toe.');return}
  await save(r.id,r);popPage();if(a==='rsavestart')startWorkout(r.name,routineToActive(r),r.id);else{render();toast('Schema opgeslagen')}break}
 case 'rdel':confirmBox('Schema verwijderen?','Je trainingen blijven bewaard.','Verwijder',async()=>{await remove(pg.r.id);popPage();render()});break;
 case 'praddex':prForm(id);break;
 case 'pradd':prForm(null);break;
 case 'prdel':await remove(id);render();pushStats();break;
 case 'exdel':confirmBox('Oefening verwijderen?','Gelogde sets blijven in je historie staan.','Verwijder',async()=>{await remove(id);popPage();render()});break;
 case 'bwadd':measForm();break;
 case 'bwadd_old':modal(`<form data-form="bw"><h2>Weging</h2><label class="l" for="bw-k">Gewicht (${U()})</label><input class="in" id="bw-k" name="k" inputmode="decimal" required><label class="l" for="bw-d">Datum</label><input class="in" id="bw-d" name="d" type="date" value="${today()}" max="${today()}"><div class="row" style="margin-top:18px"><button type="button" class="btn" data-a="mclose">Annuleren</button><button class="btn p">Opslaan</button></div></form>`);break;
 case 'tool1rm':tool1rm();break;
 case 'toolplate':toolPlate();break;
 case 'export':{const data=JSON.stringify([...st.items.values()].filter(d=>d.t!=='a'),null,1);try{await navigator.clipboard.writeText(data);toast('Gegevens gekopieerd')}catch(e){modal(`<h2>Je gegevens</h2><textarea class="in" style="min-height:300px;font-size:12px" readonly>${esc(data)}</textarea><button class="btn full" style="margin-top:10px" data-a="mclose">Sluiten</button>`)}break}
 case 'editprof':{const p=myProfile();if(st.mode==='guest'){modal(`<form data-form="gprof"><h2>Profiel bewerken</h2><label class="l" for="ep-n">Naam</label><input class="in" id="ep-n" name="n" required maxlength="40" value="${esc(p.name)}"><label class="l" for="ep-g">Doel</label><input class="in" id="ep-g" name="g" maxlength="40" value="${esc(p.goal||'')}"><div class="row" style="margin-top:18px"><button type="button" class="btn" data-a="mclose">Annuleren</button><button class="btn p">Opslaan</button></div></form>`);break}modal(`<form data-form="prof"><h2>Profiel bewerken</h2>${unameField(p.handle)}<label class="l" for="ep-n">Naam</label><input class="in" id="ep-n" name="n" required maxlength="40" value="${esc(p.name)}"><label class="l" for="ep-g">Doel</label><input class="in" id="ep-g" name="g" maxlength="40" value="${esc(p.goal||'')}"><label class="l" for="ep-b">Bio</label><input class="in" id="ep-b" name="b" maxlength="120" value="${esc(p.bio||'')}"><div class="row" style="margin-top:18px"><button type="button" class="btn" data-a="mclose">Annuleren</button><button class="btn p">Opslaan</button></div></form>`);break}
 case 'copyhandle':try{await navigator.clipboard.writeText('@'+myProfile().handle);toast('Gekopieerd')}catch(e){toast('@'+myProfile().handle)}break;
 case 'fopen':push({type:'friend',id});break;
 case 'fwopen':{const u=el.dataset.u,w=el.dataset.w;if(u===st.uid&&st.items.has(w))push({type:'wdetail',id:w});else push({type:'fwork',u,wid:w});break}
 case 'fanall':st.fanAll=true;render();break;
 case 'funfollow':{try{await api.unfollow(id);st.follows=st.follows.filter(r=>!(r.follower===st.uid&&r.followee===id));if(!followers().includes(id))st.stats.delete(id);render()}catch(e){fail(e)}break}
 case 'pubtog':{const me=st.profiles.get(st.uid);if(!me)break;const on=!me.pub;const go=async()=>{try{const p=await api.setPublic(on);st.profiles.set(st.uid,{...me,...p});cacheNow();await refreshFriends();render();toast(on?'Je account is nu openbaar':'Je account is nu privé')}catch(e){console.warn(e);toast(/is_public|column|schema/i.test(String(e?.message||e))?'De beheerder moet de database nog bijwerken (migratie 004).':'Opslaan mislukt, probeer opnieuw.')}};if(on)confirmBox('Openbaar account?','Iedereen kan je dan volgen zonder dat je moet accepteren. Volgers zien je trainingen, records en statistieken en kunnen reageren. Openstaande vriendschapsverzoeken worden volgers.','Openbaar maken',go,false);else confirmBox('Weer privé?','Je volgers zien je trainingen dan niet meer, tot je hun verzoek accepteert. Je vrienden blijven je vrienden.','Privé maken',go,false);break}
 case 'fadd':{if(myList().includes(id))return;el.disabled=true;try{await api.follow(id);st.follows.push({follower:st.uid,followee:id});const pp=st.profiles.get(id);toast(followers().includes(id)?'Jullie zijn nu vrienden':pp?.pub?'Je volgt nu '+pp.name:'Verzoek verstuurd');await refreshFriends();render()}catch(e){el.disabled=false;fail(e)}break}
 case 'fdecline':case 'fremove':{const go=async()=>{try{await api.unfriend(id);st.follows=st.follows.filter(r=>!(r.follower===id&&r.followee===st.uid)&&!(r.follower===st.uid&&r.followee===id));st.stats.delete(id);render()}catch(e){fail(e)}};if(a==='fdecline')go();else confirmBox('Verwijderen?','Jullie zien elkaars statistieken dan niet meer.','Verwijder',go);break}
 case 'install':if(installEvt){installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;render()}break;
 case 'iosinstall':modal(`<h2>Op je beginscherm zetten</h2><ol class="steps"><li>Open deze pagina in Safari.</li><li>Tik onderaan op het Deel-icoon.</li><li>Scrol en kies “Zet op beginscherm”.</li><li>Tik op “Voeg toe”. Fit Journey opent nu schermvullend als app.</li></ol><button class="btn full" data-a="mclose">Begrepen</button>`);break;
 case 'noinstall':try{localStorage.setItem('ijzer.noinstall','1')}catch(e){}render();break;
 case 'authmode':if(el.dataset.m==='back'){st.mode='cloud';st.recovering=false}else{st.auth=el.dataset.m;if(st.uid&&el.dataset.m==='newpw')st.mode='auth'}render();scrollTo(0,0);break;
 case 'logout':confirmBox('Uitloggen?','Een lopende training blijft bewaard in je account.','Uitloggen',async()=>{saveActiveNow();try{localStorage.removeItem('fj.last');localStorage.removeItem(kUI())}catch(e){}await api.signOut()},false);break;
 }
});
function pickDone(pg){
 {const u=pickUsed(pg);pg.sel=[...new Set(pg.sel)].filter(i=>!u.has(i))}
 popPage();const nxt=st.stack[st.stack.length-1];
 if(pg.for==='workout'){for(const id of pg.sel)st.active.ex.push({id,sets:[newSet(),newSet(),newSet()]});saveActive()}
 else if(pg.for==='replace'&&pg.sel[0]){const E=st.active.ex,old=E[pg.idx],done=old.sets.filter(t=>t.done),n=Math.max(1,old.sets.length-done.length),nw={id:pg.sel[0],...(old.tr?{tr:old.tr}:{}),sets:Array.from({length:n},newSet)};
  if(done.length){old.sets=done;delete old.ss;E.splice(pg.idx+1,0,nw)}else{E[pg.idx]={...nw,...(old.ss?{ss:old.ss}:{})}}
  ssNormalize(E);saveActive();toast('Vervangen door '+ex(pg.sel[0]).n)}
 else if(pg.for==='routine'&&nxt&&nxt.type==='routine'){for(const id of pg.sel)nxt.r.ex.push({id,n:3,r:ex(id).k==='wr'||ex(id).k==='r'?10:''})}
 render();
}
document.addEventListener('input',ev=>{
 const el=ev.target,f=el.dataset.f,ik=el.dataset.in;
 if(ik==='uname'){const v=unameNorm(el.value);if(v!==el.value)el.value=v;return}
 if(ik==='libq'){st.lib.q=el.value;$('#liblist').innerHTML=libList();return}
 if(ik==='pickq'){const pg=st.stack[st.stack.length-1];pg.q=el.value;$('#picklist').innerHTML=pickList(pg);return}
 if(ik==='fq'){st.fq=el.value;clearTimeout(st.fqT);st.fqT=setTimeout(async()=>{const q=st.fq.trim().toLowerCase().replace(/^@/,'');let res=[];if(q.length>=2){try{res=await api.searchProfiles(q)}catch(e){fail(e)}}if(q!==st.fq.trim().toLowerCase().replace(/^@/,''))return;st.fres=res;for(const p of res)st.profiles.set(p.uid,p);const {mutual,sent,inc}=rel();const box=$('#fres');if(box)box.innerHTML=fRes(res,mutual,sent,inc,(p,btn)=>`<div class="li">${av(p)}<button class="t" style="background:none;border:0;text-align:start;padding:0" data-a="fopen" data-id="${esc(p.uid)}"><b>${esc(p.name)}</b><span class="xs mut">@${esc(p.handle)}</span></button>${btn}</div>`,q)},250);return}
 if(ik==='calc1')return calc1();
 if(ik==='calcp')return calcp();
 if(!f)return;
 const pg=st.stack[st.stack.length-1];
 if(f==='name'&&st.active){st.active.name=el.value;saveActive();return}
 if(f==='notes'&&st.active){st.active.notes=el.value;saveActive();return}
 if(f==='xnote'&&st.active){st.active.ex[+el.dataset.e].note=el.value;saveActive();return}
 if(f==='rname'&&pg?.r){pg.r.name=el.value;return}
 if(f==='rsets'&&pg?.r){pg.r.ex[+el.dataset.i].n=Math.max(1,Math.min(20,parseInt(el.value)||1));return}
 if(f==='rreps'&&pg?.r){pg.r.ex[+el.dataset.i].r=el.value.replace(/[^0-9\-]/g,'');return}
 if(['w','r','s','d'].includes(f)&&st.active){const s=st.active.ex[+el.dataset.e].sets[+el.dataset.s];const v=num(el.value);s[f]=f==='w'?(v===''?'':fromD(v)):v;saveActive()}
});
document.addEventListener('change',async ev=>{
 const el=ev.target,k=el.dataset.set;if(!k)return;
 const s={...settings(),t:'s',[k]:k==='rest'||k==='goal'?+el.value:el.value};await save('settings',s);if(k==='lang'&&st.mode==='cloud')api.setLangMeta(el.value);render();
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'&&$('#modal').innerHTML)closeModal();
 if(ev.key==='Enter'&&ev.target.matches('.set input')){ev.preventDefault();const all=[...document.querySelectorAll('.set input')],n=all.indexOf(ev.target);(all[n+1]||ev.target).focus()}
});
document.addEventListener('focusin',ev=>{if(ev.target.matches('.set input'))ev.target.select&&ev.target.select()});
document.addEventListener('submit',async ev=>{
 const f=ev.target,t=f.dataset.form;if(!t)return;ev.preventDefault();
 const d=Object.fromEntries(new FormData(f));
 const btn=f.querySelector('button:not([type=button])');const busy=v=>{if(btn){btn.disabled=v}};
 const uname=()=>{const h=unameNorm(d.u).trim();if(h.length<3||unameKey(h).length<2){toast('Kies een gebruikersnaam van 3 tot 20 tekens, met minstens 2 letters of cijfers.');return null}return h};
 const authErr=e=>{const m=String(e&&e.message||'');toast(/invalid login/i.test(m)?'E-mail of wachtwoord klopt niet.':/not confirmed/i.test(m)?'Bevestig eerst je e-mailadres via de link in je mailbox.':/already registered/i.test(m)?'Er bestaat al een account met dit e-mailadres.':/password/i.test(m)?'Kies een sterker wachtwoord (minstens 8 tekens).':/rate|security purposes/i.test(m)?'Even wachten en opnieuw proberen.':/profiles_username_check|database error saving new user/i.test(m)?'Deze gebruikersnaam kan niet: gebruik letters, cijfers en spaties (of hij is al bezet).':/duplicate|unique|profiles_username/i.test(m)?'Deze gebruikersnaam is al bezet.':'Er ging iets mis: '+m,5000)};
 if(t==='login'){busy(true);try{await api.signIn(d.e.trim(),d.p)}catch(e){authErr(e)}busy(false)}
 if(t==='register'){
  const h=uname();if(!h)return;busy(true);
  try{if(!await api.usernameAvailable(h)){toast('Deze gebruikersnaam is al bezet.');busy(false);return}
   const r=await api.signUp(d.e.trim(),d.p,h,d.n.trim().slice(0,40),getLang());
   if(r.needsConfirm){st.authEmail=d.e.trim();st.auth='confirm';render()}}catch(e){authErr(e)}
  busy(false);
 }
 if(t==='forgot'){busy(true);try{await api.resetPassword(d.e.trim());toast('Check je mailbox voor de link.',5000);st.auth='login';render()}catch(e){authErr(e)}busy(false)}
 if(t==='newpw'){busy(true);try{await api.updatePassword(d.p);toast('Wachtwoord gewijzigd');st.recovering=false;st.auth='login';try{history.replaceState(null,'',location.pathname)}catch(e){}if(st.uid&&loadedFor===st.uid){st.mode='cloud';render()}else if(st.uid)loadAll(st.uid);else{st.mode='auth';render()}}catch(e){authErr(e)}busy(false)}
 if(t==='onboard'){
  const h=uname();if(!h)return;busy(true);
  try{if(!await api.usernameAvailable(h)){toast('Deze gebruikersnaam is al bezet.');busy(false);return}
   const p=await api.createProfile(h,d.n.trim().slice(0,40));st.profiles.set(st.uid,p);render();pushStats();toast('Welkom bij Fit Journey, '+p.name+'!')}catch(e){authErr(e);busy(false)}
 }
 if(t==='gprof'){await save('settings',{...settings(),t:'s',gname:d.n.trim().slice(0,40),ggoal:(d.g||'').slice(0,40)});closeModal();render();return}
 if(t==='prof'){
  const h=uname();if(!h)return;const cur=myProfile();busy(true);
  try{if(unameKey(h)!==unameKey(cur.handle)&&!await api.usernameAvailable(h)){toast('Deze gebruikersnaam is al bezet.');busy(false);return}
   const p=await api.updateProfile({...cur,handle:h,name:d.n.trim().slice(0,40),goal:(d.g||'').slice(0,40),bio:(d.b||'').slice(0,120)});st.profiles.set(st.uid,p);closeModal();render();toast('Profiel opgeslagen')}catch(e){authErr(e);busy(false)}
 }
 if(t==='pr'){
  const e=ex(d.ex),o={t:'p',id:nid('p'),ex:d.ex,date:parseDay(d.dt||today()),w:'',r:'',s:'',d:''};
  if(d.w!=null){const w=num(d.w);o.w=w===''?'':fromD(w)}if(d.r!=null)o.r=num(d.r);if(d.s!=null)o.s=num(d.s);if(d.d!=null)o.d=num(d.d);
  if(e.k==='wr'&&!(o.w>0&&o.r>0)){toast('Vul gewicht en reps in.');return}
  await save(o.id,o);closeModal();render();pushStats();toast('PR opgeslagen');
 }
 if(t==='meas'){const o={t:'m',id:nid('m'),date:parseDay(d.dt||today())};let any=false;for(const [k] of MEAS){const v=num(d[k]);if(v!==''&&v>0){o[k]=k==='kg'?fromD(v):v;any=true}}if(!any){toast('Vul minstens één waarde in.');return}await save(o.id,o);closeModal();st.bm=MEAS.find(([k])=>o[k])[0];render();toast('Meting opgeslagen')}
 if(t==='cmt'){const b=(d.b||'').trim().slice(0,280);if(!b)return;const tmp={id:'tmp'+Date.now(),owner:d.o,workout:d.w,author:st.uid,kind:'comment',body:b,created_at:new Date().toISOString()};st.rx.push(tmp);render();try{const r=await api.addReaction(d.o,d.w,'comment',b);st.rx=st.rx.map(x=>x===tmp?r:x)}catch(e){st.rx=st.rx.filter(x=>x!==tmp);render();fail(e)}}
 if(t==='bw'){const k=num(d.k);if(!(k>0)){toast('Vul een geldig gewicht in.');return}const o={t:'b',id:nid('b'),date:parseDay(d.d||today()),kg:fromD(k)};await save(o.id,o);closeModal();render()}
 if(t==='newex'){const o={t:'x',id:nid('x'),n:d.n.trim().slice(0,50),m:d.m,e:d.e,k:d.k,p:d.p,tip:(d.t||'').slice(0,140)};if(!o.n)return;await save(o.id,o);popPage();exCache=null;push({type:'exercise',id:o.id});toast('Oefening toegevoegd')}
});

/* ---------- boot ---------- */
function rerenderSoft(){
 const pg=st.stack[st.stack.length-1],ae=document.activeElement;
 if(pg&&(pg.type==='workout'||pg.type==='routine'||pg.type==='pick'||pg.type==='newex'))return;
 if(ae&&ae.closest&&ae.closest('#main')&&ae.matches('input,textarea,select'))return;
 if($('#modal').innerHTML)return;
 render();
}
async function refreshFriends(){
 try{
  st.follows=await api.loadFollows();
  const ids=[...new Set(st.follows.flatMap(r=>[r.follower,r.followee]))].filter(x=>x!==st.uid&&!st.profiles.has(x));
  for(const p of await api.getProfiles(ids))st.profiles.set(p.uid,p);
  const {mutual,following}=rel();
  for(const r of await api.getStats([st.uid,...mutual,...following]))st.stats.set(r.user_id,r.data);
 }catch(e){console.error(e)}
 try{
  const {mutual,following}=rel();st.rx=await api.getReactions([st.uid,...mutual,...following],new Date(Date.now()-60*DAY).toISOString());st.rxErr=false;
  const miss=[...new Set(st.rx.map(r=>r.author))].filter(x=>x!==st.uid&&!st.profiles.has(x));
  if(miss.length)for(const p of await api.getProfiles(miss))st.profiles.set(p.uid,p);
 }catch(e){st.rxErr=true;console.warn('reacties',e)}
}
let loadedFor=null;
async function loadAll(uid){
 if(loadedFor===uid)return;loadedFor=uid;
 st.mode='cloud';st.uid=uid;st.ok={priv:false,prof:false};st.stack=[];st.view='home';render();
 try{
  obLoad();
  let rows,profs,offline=false;
  const slowNet=new Promise((_,rej)=>setTimeout(()=>rej(new Error('traag netwerk')),localStorage.getItem(kC())?7000:30000));
  try{if(navigator.onLine===false&&localStorage.getItem(kC()))throw new Error('offline');[rows,profs]=await Promise.race([Promise.all([api.loadItems(),api.getProfiles([uid])]),slowNet])}
  catch(e){const c=localStorage.getItem(kC()),p=localStorage.getItem(kP());if(!c||!p)throw e;rows=JSON.parse(c).map(([id,data])=>({id,data}));profs=JSON.parse(p);offline=true}
  st.items=new Map(rows.map(r=>[r.id,r.data]));
  for(const [id,o] of Object.entries(outbox))o.del?st.items.delete(id):st.items.set(id,o.data);
  exCache=null;cacheItems();
  if(profs[0]){st.profiles.set(uid,profs[0]);try{localStorage.setItem(kP(),JSON.stringify([profs[0]]))}catch(e){}}
  try{localStorage.setItem('fj.last',JSON.stringify({uid,email:st.email||''}))}catch(e){}
  if(offline){flushFailed=true;wasOffline=true;toast('Geen internet: je werkt verder op dit toestel. Alles wordt geüpload zodra je verbinding hebt.',4500)}else flush();
  const a=st.items.get('active');if(a&&!st.active)st.active=clone({...a,t:'w'});
  st.ok={priv:true,prof:true};restoreUI();render();
  await refreshFriends();rerenderSoft();
  try{api.subscribeReactions(async r=>{if(!r||r.author===st.uid)return;await refreshFriends();toast(pname(r.author)+(r.kind==='like'?' gaf je training een 💪':' reageerde: '+String(r.body).slice(0,60)),4000);rerenderSoft()})}catch(e){}
  api.subscribeFollows(async()=>{const b=rel(),bi=b.inc.length,bf=b.fans.length;await refreshFriends();const r=rel();if(r.inc.length>bi)toast('Nieuw vriendschapsverzoek');else if(r.fans.length>bf)toast('Nieuwe volger');rerenderSoft()});
  pushStats();
  setTimeout(offerGuestMerge,1200);
 }catch(e){console.error(e);$('#main').innerHTML=`<div class="wrap" style="padding-top:30vh;text-align:center"><h1>Fit Journey</h1><p class="mut">Je gegevens konden niet geladen worden. Controleer je internetverbinding.</p><button class="btn" onclick="location.reload()">Opnieuw proberen</button></div>`;loadedFor=null}
}
function startGuest(){
 setGuestPref(true);loadedFor=null;
 Object.assign(st,{mode:'guest',uid:'guest',items:new Map(guestLoad()),ok:{priv:true,prof:true},stack:[],view:'home',active:null,welcomeShown:true});
 const a=st.items.get('active');if(a)st.active=clone({...a,t:'w'});
 exCache=null;restoreUI();render();
}
async function offerGuestMerge(){
 if($('#modal').innerHTML||st.mode!=='cloud'){if(st.mode==='cloud')setTimeout(offerGuestMerge,1500);return}
 const g=guestLoad().filter(([k,v])=>v&&['w','r','x','p','b','m'].includes(v.t));
 if(!g.length)return;
 const n=g.filter(([k,v])=>v.t==='w').length,key='fj.merged.'+st.uid;
 try{if(localStorage.getItem(key))return;localStorage.setItem(key,'asked')}catch(e){}
 confirmBox('Gastgegevens overzetten?',`Je hebt als gast ${n} ${n===1?'training':'trainingen'}${g.length>n?' en andere gegevens (schema\'s, PR\'s, metingen)':''} op dit toestel. Wil je die toevoegen aan je account?`,'Overzetten',async()=>{
  for(const [id,v] of g)if(!st.items.has(id))await save(id,v);
  try{localStorage.removeItem(GK)}catch(e){}
  exCache=null;render();pushStats();toast(`${n} ${n===1?'training':'trainingen'} overgezet naar je account`);
 },false);
}
function toAuth(mode='login'){
 st.recovering=false;
 if(st.uid&&!Object.keys(outbox).length){try{localStorage.removeItem(kC());localStorage.removeItem(kP())}catch(e){}}
 outbox={};flushFailed=false;try{if(wl&&wl!=='pending')wl.release()}catch(e){}wl=null;
 loadedFor=null;Object.assign(st,{welcomeShown:false,mode:'auth',auth:mode,uid:null,rx:[],rxErr:false,ftab:'feed',copen:null,eq:null,view:'home',items:new Map(),profiles:new Map(),follows:[],stats:new Map(),stack:[],active:null,fq:'',fres:[]});rest.end=0;lastStats='';render();
}
async function boot(){
 if(/type=recovery/.test(location.hash+location.search))st.recovering=true;
 if(!api.configured){if(isGuestPref())startGuest();else{st.mode='auth';st.auth='config';render()}return}
 api.onAuth((ev,uid,email)=>{
  if(ev==='PASSWORD_RECOVERY'){st.recovering=true;st.auth='newpw';st.uid=uid;st.email=email||'';setTimeout(()=>loadAll(uid),0);render();return}
  if(!uid&&ev!=='SIGNED_OUT'&&navigator.onLine===false){let last=null;try{last=JSON.parse(localStorage.getItem('fj.last')||'null')}catch(e){}if(last&&localStorage.getItem('ijzer.cache.'+last.uid)){st.email=last.email||'';setTimeout(()=>loadAll(last.uid),0);return}}
  if(ev==='SIGNED_OUT'||!uid){if(isGuestPref()){if(st.mode!=='guest')startGuest()}else if(st.mode!=='guest')toAuth();return}
  if(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'){setGuestPref(false);st.email=email||'';setTimeout(()=>loadAll(uid),0)}
 });
 const uid=await api.getUserId();
 if(!uid&&st.mode==='loading'){if(isGuestPref())startGuest();else toAuth()}
}
boot();
