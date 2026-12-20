// Glosario para traducir cualquier palabra tocada en historias y diálogos.
// 'inglés=español', separado por |. Las palabras del vocabulario de unidades se agregan solas.
const RAW = `
a=un, una|an=un, una|the=el, la, los, las|i=yo|you=tú, usted, ustedes|he=él|she=ella|it=eso (cosa, clima)|we=nosotros|they=ellos, ellas
me=me, mí|him=lo, le, él|her=su (de ella); a ella|us=nosotros, nos|them=ellos; los, las|my=mi, mis|your=tu, su|his=su (de él)|our=nuestro|their=su (de ellos)
am=soy, estoy|is=es, está|are=eres, son, están|was=era, estaba, fue|were=eran, estaban, fueron|be=ser, estar|been=sido, estado
i'm=yo soy / estoy|you're=tú eres / estás|he's=él es / está|she's=ella es / está|it's=es / está|we're=somos / estamos|they're=ellos son / están|that's=eso es|what's=qué es / cuál es|there's=hay
isn't=no es / no está|aren't=no son / no están|don't=no (negación)|doesn't=no (negación con he, she, it)|didn't=no (negación en pasado)|can't=no puede, no sabe|i'll=yo (futuro: voy a)|i'd=yo (quisiera: I'd like)|do=hacer; ayudante de pregunta|does=hace; ayudante de pregunta|did=hizo; ayudante en pasado
not=no|no=no|yes=sí|and=y|but=pero|or=o|because=porque|too=también; demasiado|very=muy|just=solo, apenas|only=solo|also=también
this=este, esta, esto|that=ese, esa, eso; que|these=estos, estas|those=esos, esas|here=aquí|there=ahí; there is = hay
in=en, dentro de|on=en, sobre|at=en, a (hora o lugar)|to=a, para|from=de, desde|with=con|for=para, por; durante|of=de|across=al otro lado|between=entre|under=debajo de|next=próximo, siguiente; next to = junto a|near=cerca de|behind=detrás de|up=arriba|out=fuera|back=de regreso; atrás
what=qué, cuál|who=quién|where=dónde|when=cuándo|why=por qué|how=cómo|whose=de quién|many=muchos|much=mucho|lot=montón; a lot = mucho|some=algo de, algunos|any=algún, ninguno|all=todo|every=cada, todos los|everything=todo|nothing=nada|something=algo
hi=hola|hello=hola|good=bueno|morning=mañana (parte del día)|afternoon=tarde|evening=noche (al llegar)|night=noche|bye=adiós|see=ver|meet=conocer|nice=agradable, bonito|welcome=bienvenido|excuse=disculpar; excuse me = disculpe|course=curso; of course = por supuesto|ok=está bien|oh=oh, ay|thanks=gracias|thank=agradecer|please=por favor|really=de veras
mr=señor|mom=mamá|mexico=México|canada=Canadá|japan=Japón|italian=italiano|canadian=canadiense|american=estadounidense|spanish=español|english=inglés|puebla=Puebla
first=primero|second=segundo|day=día|today=hoy|class=clase|happy=feliz|nervous=nervioso|new=nuevo|same=mismo|two=dos|four=cuatro|six=seis|seven=siete|eight=ocho|nine=nueve|eighty=ochenta|thirty=treinta|forty=cuarenta|ninety=noventa|years=años|time=hora, tiempo; vez|times=veces
funny=divertido, chistoso|great=genial|teachers=maestros|students=estudiantes|small=pequeño|big=grande|have=tener|has=tiene|had=tuvo, tenía|family=familia|sisters=hermanas|brothers=hermanos|love=amar, encantar|loves=ama, le encanta|look=mirar; verse|photo=foto|boy=niño|girl=niña
desk=escritorio|books=libros|keys=llaves|orange=naranja|color=color|need=necesitar|needs=necesita|ready=listo
nurse=enfermera|works=trabaja|wakes=wakes up = se despierta|wake=wake up = despertarse|takes=toma|take=tomar, llevar|shower=regadera, baño|goes=va|go=ir|sleep=dormir|job=trabajo, empleo|home=casa, hogar|then=luego, entonces|watch=ver, mirar; reloj|tv=televisión|monday=lunes|friday=viernes|sunday=domingo|weekend=fin de semana
like=gustar; como|likes=le gusta|restaurant=restaurante|order=pedir, ordenar|eat=comer|meat=carne|eggs=huevos|drink=beber|food=comida|want=querer|wants=quiere|come=venir|coming=viniendo|would=(forma amable: would you like = desea)
apartment=departamento|still=todavía|available=disponible|rooms=cuartos|bedrooms=recámaras|bathrooms=baños|beds=camas|living=living room = sala|room=cuarto|dogs=perros|cats=gatos|box=caja|open=abrir; abierto|alone=solo|little=pequeño; a little = un poco
get=llegar, conseguir|turn=dar vuelta|straight=derecho|blocks=cuadras|far=lejos|minutes=minutos|interview=entrevista|wrong=equivocado|says=dice|worry=preocuparse|late=tarde|story=historia|main=principal|corner=esquina
shoes=zapatos|beautiful=hermoso|dollars=dólares|pays=paga|rains=llueve|things=cosas|sometimes=a veces|can=poder, saber|perfect=perfecto|medium=mediano|try=probar, intentar|money=dinero
languages=idiomas|one=uno|guitar=guitarra|problem=problema|use=usar|machine=máquina|coffee=café|asks=pregunta|make=hacer|talk=platicar, hablar|better=mejor|learn=aprender|start=empezar|well=bien|now=ahora
full=lleno|people=gente, personas|running=corriendo|man=hombre|woman=mujer|tree=árbol|reading=leyendo|playing=tocando, jugando|sleeping=durmiendo|doing=haciendo|writing=escribiendo|waiting=esperando|raining=lloviendo|lucky=con suerte|wait=esperar
last=pasado, último|traveled=viajé, viajó|walked=caminé, caminó|hours=horas|asked=pregunté, pidió; asked for = pedí|directions=indicaciones|helped=ayudó, ayudaron|understand=entender|going=yendo; going to = ir a|went=fui, fue, fuimos|weather=clima|visit=visitar|trip=viaje
hundred=cien|mother=madre|white=blanco|cold=frío
`;

export const GLOSS = {};
for (const item of RAW.trim().split(/[|\n]/)) {
  const i = item.indexOf('=');
  if (i > 0) GLOSS[item.slice(0, i).trim()] = item.slice(i + 1).trim();
}
