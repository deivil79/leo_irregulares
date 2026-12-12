// Transcripción de las 128 entradas del PDF "IRREGULAR VERBS - COMPLETE LIST".
// Columnas: bloque | infinitivo | pasado | participio | significado.
// Correcciones de lectura del PDF: fit, mean, fly/flown, shoot/filmar.
const VERBS_TEXT = `
1|Be|was/were|been|ser/estar
1|Can|could|(been able to)|poder, ser capaz de
1|Do|did|done|hacer
1|Get|got|got|conseguir
1|Go|went|gone|ir
1|Have|had|had|tener
1|Make|made|made|hacer/fabricar
1|May|might|-|puede que
2|Bet|bet|bet|apostar
2|Broadcast|broadcast|broadcast|emitir, transmitir
2|Cost|cost|cost|costar
2|Cut|cut|cut|cortar
2|Fit|fit|fit|caber, entrar/quedar bien
2|Hit|hit|hit|pegar, golpear
2|Hurt|hurt|hurt|lastimar, herir/doler
2|Let|let|let|permitir, dejar
2|Put|put|put|poner
2|Read|read|read|leer
2|Set|set|set|colocar
2|Shut|shut|shut|cerrar
2|Spread|spread|spread|extenderse/propagarse/untar
2|Quit|quit|quit|dejar de hacer algo/renunciar
3|Bend|bent|bent|doblar/inclinarse
3|Lend|lent|lent|prestar
3|Mean|meant|meant|querer decir, significar
3|Send|sent|sent|enviar
3|Spend|spent|spent|gastar dinero/pasar tiempo
4|Build|built|built|construir
4|Deal|dealt|dealt|tratar con, lidiar con/resolver
4|Feel|felt|felt|sentir
4|Keep|kept|kept|guardar/continuar/mantener
4|Sleep|slept|slept|dormir
4|Sweep|swept|swept|barrer
4|Weep|wept|wept|sollozar
5|Burn|burnt/burned|burnt/burned|quemar
5|Dream|dreamt/dreamed|dreamt/dreamed|soñar
5|Lean|leant/leaned|leant/leaned|inclinarse
5|Learn|learnt/learned|learnt/learned|aprender
5|Smell|smelt/smelled|smelt/smelled|oler
5|Spell|spelt/spelled|spelt/spelled|deletrear
5|Spill|spilt/spilled|spilt/spilled|derramar, verter
6A|Pay|paid|paid|pagar
6A|Say|said|said|decir
6B|Bleed|bled|bled|sangrar
6B|Breed|bred|bred|reproducirse/criar
6B|Feed|fed|fed|alimentar
6B|Meet|met|met|conocer a alguien por primera vez/encontrarse con/quedar
7A|Sell|sold|sold|vender
7A|Tell|told|told|contar algo
7B|Bring|brought|brought|llevar/traer
7B|Buy|bought|bought|comprar
7B|Catch|caught|caught|coger, capturar
7B|Fight|fought|fought|luchar
7B|Teach|taught|taught|instruir/enseñar
7B|Think|thought|thought|pensar/creer
8|Arise|arose|arisen|surgir
8|Awake|awoke|awoken|despertarse/darse cuenta
8|Beat|beat|beaten|vencer/golpear
8|Bite|bit|bitten|morder
8|Break|broke|broken|romper
8|Choose|chose|chosen|elegir, escoger
8|Drive|drove|driven|conducir
8|Eat|ate|eaten|comer
8|Fall|fell|fallen|caer
8|Forbid|forbade|forbidden|prohibir
8|Forget|forgot|forgotten|olvidar
8|Forgive|forgave|forgiven|perdonar
8|Freeze|froze|frozen|congelar
8|Give|gave|given|dar
8|Hide|hid|hidden|esconder
8|Ride|rode|ridden|montar
8|Rise|rose|risen|subir/crecer/alzarse
8|Shake|shook|shaken|agitar/temblar
8|Speak|spoke|spoken|hablar
8|Steal|stole|stolen|robar
8|Swell|swelled|swollen|hinchar/aumentar
8|Take|took|taken|agarrar/tomar
8|Wake|woke|woken|despertar
8|Write|wrote|written|escribir
9|Bear|bore|borne|soportar, aguantar
9|Blow|blew|blown|soplar/estallar
9|Draw|drew|drawn|dibujar/atraer
9|Fly|flew|flown|volar
9|Grow|grew|grown|crecer/cultivar
9|Know|knew|known|saber, conocer
9|Show|showed|shown|mostrar, enseñar
9|Sow|sowed|sown|sembrar
9|Swear|swore|sworn|jurar
9|Tear|tore|torn|arrancar
9|Throw|threw|thrown|lanzar
9|Wear|wore|worn|llevar puesto
10|Become|became|become|convertirse
10|Begin|began|begun|empezar
10|Come|came|come|venir/llegar
10|Drink|drank|drunk|beber
10|Ring|rang|rung|llamar/timbrar
10|Run|ran|run|correr/hacer funcionar
10|Shrink|shrank|shrunk|encoger, reducir
10|Sing|sang|sung|cantar
10|Sink|sank|sunk|hundir(se)
10|Stink|stank|stunk|apestar
10|Swim|swam|swum|nadar
11A|Cling|clung|clung|aferrarse
11A|Dig|dug|dug|cavar/investigar a fondo
11A|Hang|hung|hung|colgar
11A|Stick|stuck|stuck|adherir/pegar
11A|Sting|stung|stung|(insectos) picar
11A|Strike|struck|struck|golpear/dar la impresión
11A|Swing|swung|swung|balancearse
11B|Bind|bound|bound|atar/obligar a
11B|Find|found|found|encontrar
12|Hear|heard|heard|oír
12|Hold|held|held|sostener, agarrar/abrazar
12|Lead|led|led|guiar/dirigir
12|Leave|left|left|marcharse/abandonar
13|Lie (in bed)|lay|lain|tumbarse
13|Lie (to not tell the truth)|lied|lied|mentir
13|Light|lit|lit|encender/iluminar
13|Lose|lost|lost|perder
14|See|saw|seen|ver
14|Shine|shone|shone|brillar
14|Shoot|shot|shot|disparar/filmar
14|Sit|sat|sat|sentar(se)
14|Slide|slid|slid|deslizar
14|Spit|spat|spat|escupir
14|Stand|stood|stood|estar de pie
14|Understand|understood|understood|comprender
14|Win|won|won|ganar`.trim();
const VERBS = VERBS_TEXT.split("\n").map((line, id) => {
  const [block,base,past,part,meaning] = line.split("|");
  return {id, block,base,past,part,meaning};
});
const BLOCKS = [...new Set(VERBS.map(v => v.block))];
if (VERBS.length !== 128) console.error("Lista incompleta:",VERBS.length);
