// Situaciones, laboratorio de pronunciación y examen de ubicación.

// Cada nodo: en/es = lo que dice el otro personaje.
// o: opciones [texto en inglés, español, nodo siguiente, calidad 2|1|0, comentario]
// Un nodo sin opciones termina la escena.
export const SCENARIOS = [
{
  id: 'restaurant', emoji: '🍽️', title: 'En el restaurante', unit: 6, who: 'Mesera',
  goal: 'Consigue mesa, pide de comer y paga.',
  nodes: {
    start: { en: 'Good evening! A table for how many?', es: '¡Buenas noches! ¿Mesa para cuántos?', o: [
      ['A table for two, please.', 'Mesa para dos, por favor.', 'drink', 2, 'Clara y amable.'],
      ['Two.', 'Dos.', 'drink', 1, 'Se entiende, pero suena seco. Agrega “please”.'],
      ['I have two years.', 'Tengo dos años.', 'confused', 0, 'Eso intenta hablar de edad, no de personas.']] },
    confused: { en: "Sorry, I don't understand. How many people?", es: 'Perdón, no entiendo. ¿Cuántas personas?', o: [
      ['Two people, please.', 'Dos personas, por favor.', 'drink', 2, 'Bien corregido.'],
      ["Sorry. We're two.", 'Perdón. Somos dos.', 'drink', 1, 'Se entiende. Es más natural “There are two of us”.']] },
    drink: { en: 'This way, please. Would you like something to drink?', es: 'Por aquí, por favor. ¿Desean algo de tomar?', o: [
      ["I'd like some water, please.", 'Quisiera agua, por favor.', 'order', 2, "I'd like es la forma ideal de pedir."],
      ['I want water.', 'Quiero agua.', 'order', 1, "Suena brusco. Mejor: I'd like some water."],
      ["No, thank you. We're ready to order.", 'No, gracias. Estamos listos para ordenar.', 'order', 2, 'Perfecto.']] },
    order: { en: 'Are you ready to order? We have chicken and fish today.', es: '¿Listos para ordenar? Hoy tenemos pollo y pescado.', o: [
      ['Does the fish have cheese?', '¿El pescado lleva queso?', 'cheese', 2, 'Excelente pregunta con does.'],
      ["I'd like the chicken with rice, please.", 'Quisiera el pollo con arroz, por favor.', 'food', 2, 'Muy natural.'],
      ['The chicken have rice?', '¿El pollo tiene arroz?', 'food', 0, 'Falta does: Does the chicken have rice?']] },
    cheese: { en: "Yes, it does. Is that a problem?", es: 'Sí. ¿Es un problema?', o: [
      ["Yes, I can't eat cheese. I'd like the chicken, please.", 'Sí, no puedo comer queso. Quisiera el pollo, por favor.', 'food', 2, 'Explicas y pides: perfecto.'],
      ["No, it's fine. The fish, please.", 'No, está bien. El pescado, por favor.', 'food', 2, 'Muy bien.']] },
    food: { en: 'Here you are. Is everything OK?', es: 'Aquí tienen. ¿Todo bien?', o: [
      ["Yes, it's very good, thank you.", 'Sí, está muy bueno, gracias.', 'pay', 2, 'Muy bien.'],
      ['Excuse me, my food is cold.', 'Disculpe, mi comida está fría.', 'cold', 2, 'Queja clara y educada.']] },
    cold: { en: "I'm so sorry! Here is a new plate.", es: '¡Lo siento mucho! Aquí tiene otro plato.', o: [
      ['Thank you very much.', 'Muchas gracias.', 'pay', 2, 'Perfecto.'],
      ['OK.', 'Está bien.', 'pay', 1, 'Mejor agradece: Thank you.']] },
    pay: { en: 'Anything else?', es: '¿Algo más?', o: [
      ['Can we have the check, please?', '¿Nos da la cuenta, por favor?', 'end', 2, 'La frase exacta.'],
      ['The check.', 'La cuenta.', 'end', 1, 'Agrega “please”.']] },
    end: { en: 'Here it is. Thank you, and have a good night!', es: 'Aquí está. ¡Gracias y buenas noches!' },
  },
},
{
  id: 'airport', emoji: '✈️', title: 'En el aeropuerto', unit: 8, who: 'Agente',
  goal: 'Pasa migración y encuentra tu hotel.',
  nodes: {
    start: { en: 'Good morning. Your passport, please.', es: 'Buenos días. Su pasaporte, por favor.', o: [
      ['Good morning. Here you are.', 'Buenos días. Aquí tiene.', 'why', 2, '“Here you are” es la frase para entregar algo.'],
      ['Take it.', 'Tómelo.', 'why', 1, 'Suena brusco. Usa “Here you are”.'],
      ['Sorry, can you repeat that, please?', 'Perdón, ¿puede repetirlo, por favor?', 'repeat', 2, 'Muy útil cuando no entiendes.']] },
    repeat: { en: 'Of course. Can I see your passport?', es: 'Claro. ¿Puedo ver su pasaporte?', o: [
      ['Yes, here you are.', 'Sí, aquí tiene.', 'why', 2, 'Perfecto.']] },
    why: { en: 'Why are you visiting our country?', es: '¿Por qué visita nuestro país?', o: [
      ["I'm here on vacation.", 'Estoy aquí de vacaciones.', 'days', 2, 'La respuesta típica de un turista.'],
      ["I'm here for work.", 'Estoy aquí por trabajo.', 'days', 2, 'Clara y correcta.'],
      ['Is my vacation.', 'Es mi vacación.', 'days', 0, "Falta el sujeto: I'm here on vacation."]] },
    days: { en: 'How long are you going to stay?', es: '¿Cuánto tiempo se va a quedar?', o: [
      ['I am going to stay for ten days.', 'Me voy a quedar diez días.', 'where', 2, 'Excelente uso de going to.'],
      ['Ten days.', 'Diez días.', 'where', 1, 'Correcto y breve. En migración es aceptable.'],
      ['I have ten days old.', 'Tengo diez días de edad.', 'where', 0, 'Eso suena a edad. Di: ten days.']] },
    where: { en: 'And where are you staying?', es: '¿Y dónde se hospeda?', o: [
      ['At a hotel near the beach.', 'En un hotel cerca de la playa.', 'ok', 2, 'Muy bien.'],
      ["At my sister's house.", 'En casa de mi hermana.', 'ok', 2, "Buen uso de 's."]] },
    ok: { en: 'Perfect. Welcome! Enjoy your trip.', es: 'Perfecto. ¡Bienvenido! Disfrute su viaje.', o: [
      ['Thank you! Excuse me, where is the bus to the city?', '¡Gracias! Disculpe, ¿dónde está el autobús a la ciudad?', 'bus', 2, 'Aprovechas para preguntar. Muy bien.'],
      ['Thank you. Goodbye!', 'Gracias. ¡Adiós!', 'end', 2, 'Perfecto.']] },
    bus: { en: 'Go straight and turn right. The bus is next to the taxis.', es: 'Siga derecho y dé vuelta a la derecha. El autobús está junto a los taxis.', o: [
      ['Straight, and then right. Thank you!', 'Derecho y luego a la derecha. ¡Gracias!', 'end', 2, 'Repetir las indicaciones ayuda a confirmar.'],
      ['I turn left?', '¿Doy vuelta a la izquierda?', 'left', 0, 'Dijo “turn right”: a la derecha.']] },
    left: { en: 'No, turn right. The bus is on the right.', es: 'No, a la derecha. El autobús está a la derecha.', o: [
      ['On the right. Thank you very much!', 'A la derecha. ¡Muchas gracias!', 'end', 2, 'Aclarado.']] },
    end: { en: 'Have a nice day!', es: '¡Que tenga un buen día!' },
  },
},
{
  id: 'doctor', emoji: '🩺', title: 'Con el doctor', unit: 7, who: 'Doctora',
  goal: 'Explica qué te duele y entiende las indicaciones.',
  nodes: {
    start: { en: "Hello, I'm Doctor Smith. What's the problem?", es: 'Hola, soy la doctora Smith. ¿Cuál es el problema?', o: [
      ['I have a headache.', 'Me duele la cabeza.', 'when', 2, 'Los dolores se dicen con have: I have a headache.'],
      ['My stomach hurts.', 'Me duele el estómago.', 'when', 2, 'Parte del cuerpo + hurts. Muy bien.'],
      ['Me hurts the head.', '', 'when', 0, 'Es traducción literal. Di: My head hurts, o I have a headache.']] },
    when: { en: "I'm sorry to hear that. When did it start?", es: 'Lo lamento. ¿Cuándo empezó?', o: [
      ['It started yesterday.', 'Empezó ayer.', 'fever', 2, 'Pasado correcto: started.'],
      ['Yesterday.', 'Ayer.', 'fever', 1, 'Bien. Más completo: It started yesterday.'],
      ['It start yesterday.', '', 'fever', 0, 'Es pasado, así que falta -ed: It started yesterday.']] },
    fever: { en: 'Do you have a fever?', es: '¿Tiene fiebre?', o: [
      ["No, I don't, but I'm very tired.", 'No, pero estoy muy cansado.', 'allergy', 2, 'Respuesta corta y un dato útil.'],
      ['Yes, I do.', 'Sí.', 'allergy', 2, 'Correcto: do repite el ayudante de la pregunta.'],
      ['Yes, I have fever since yesterday.', '', 'allergy', 0, 'Se entiende, pero se dice: Yes, I have a fever. It started yesterday.']] },
    allergy: { en: 'Are you allergic to any medicine?', es: '¿Es alérgico a alguna medicina?', o: [
      ["No, I'm not.", 'No.', 'advice', 2, 'La pregunta usa are, la respuesta usa am.'],
      ["Yes, I'm allergic to penicillin.", 'Sí, soy alérgico a la penicilina.', 'advice', 2, 'Información muy importante y bien dicha.'],
      ["No, I don't.", '', 'advice', 1, "Se entiende, pero la pregunta es con are: No, I'm not."]] },
    advice: { en: 'OK. Take this medicine every eight hours, and drink a lot of water.', es: 'Bien. Tome esta medicina cada ocho horas y beba mucha agua.', o: [
      ['Every eight hours. Can I go to work?', 'Cada ocho horas. ¿Puedo ir a trabajar?', 'work', 2, 'Confirmas y preguntas con can. Excelente.'],
      ['Can you write it down, please?', '¿Me lo puede escribir, por favor?', 'write', 2, 'Pedirlo por escrito es muy buena idea.']] },
    write: { en: 'Of course. Here you are.', es: 'Claro. Aquí tiene.', o: [
      ['Thank you. Can I go to work tomorrow?', 'Gracias. ¿Puedo ir a trabajar mañana?', 'work', 2, 'Muy bien.']] },
    work: { en: 'No, please stay home and sleep.', es: 'No, quédese en casa y duerma, por favor.', o: [
      ['OK. Thank you, doctor.', 'Está bien. Gracias, doctora.', 'end', 2, 'Perfecto.']] },
    end: { en: "You're welcome. Get well soon!", es: 'De nada. ¡Que se mejore pronto!' },
  },
},
{
  id: 'interview', emoji: '🤝', title: 'Entrevista de trabajo', unit: 10, who: 'Entrevistador',
  goal: 'Preséntate y consigue el puesto.',
  nodes: {
    start: { en: 'Good morning. Please sit down. How are you today?', es: 'Buenos días. Tome asiento, por favor. ¿Cómo está?', o: [
      ["I'm very well, thank you. And you?", 'Muy bien, gracias. ¿Y usted?', 'about', 2, 'Devolver la pregunta causa buena impresión.'],
      ['Fine.', 'Bien.', 'about', 1, "Muy seco para una entrevista. Di: I'm fine, thank you."],
      ['I have good.', '', 'about', 0, "“Estoy” es to be: I'm good, thank you."]] },
    about: { en: "I'm great, thanks. Tell me about yourself.", es: 'Muy bien, gracias. Hábleme de usted.', o: [
      ["I'm an engineer, and I work in a small office.", 'Soy ingeniero y trabajo en una oficina pequeña.', 'skills', 2, 'Profesión con an y presente simple.'],
      ['I am engineer.', '', 'skills', 0, 'Falta el artículo: I am an engineer.'],
      ["I'm a student, and I want to learn.", 'Soy estudiante y quiero aprender.', 'skills', 2, 'Honesto y bien dicho.']] },
    skills: { en: 'Very interesting. What can you do well?', es: 'Muy interesante. ¿Qué sabe hacer bien?', o: [
      ['I can use a computer, and I can work with a team.', 'Sé usar la computadora y trabajar en equipo.', 'english', 2, 'Can + verbo solo. Muy bien.'],
      ['I can to drive.', '', 'english', 0, 'Después de can no va to: I can drive.']] },
    english: { en: 'And how is your English?', es: '¿Y qué tal su inglés?', o: [
      ["It's basic, but I study every day.", 'Es básico, pero estudio todos los días.', 'why', 2, 'Sincero y positivo. Excelente.'],
      ['My English is perfect.', 'Mi inglés es perfecto.', 'perfect', 1, 'Correcto, ¡pero prepárate para que lo comprueben!']] },
    perfect: { en: "Great! Then let's discuss your long-term career aspirations.", es: '¡Genial! Entonces hablemos de sus aspiraciones profesionales a largo plazo.', o: [
      ['Sorry, can you speak slowly, please?', 'Perdón, ¿puede hablar despacio, por favor?', 'why', 2, 'Buena salida: pides ayuda con cortesía.']] },
    why: { en: 'Good. Why do you want this job?', es: 'Bien. ¿Por qué quiere este trabajo?', o: [
      ['Because I like your company, and I can learn a lot.', 'Porque me gusta su empresa y puedo aprender mucho.', 'ask', 2, 'Because para responder a why. Perfecto.'],
      ['Because I need money.', 'Porque necesito dinero.', 'ask', 1, 'Gramática perfecta, pero en una entrevista conviene otra razón.']] },
    ask: { en: 'Do you have any questions for me?', es: '¿Tiene alguna pregunta para mí?', o: [
      ['Yes. What time does the office open?', 'Sí. ¿A qué hora abre la oficina?', 'time', 2, 'Siempre conviene preguntar algo.'],
      ["No, I don't. Thank you.", 'No. Gracias.', 'end', 1, 'Correcto, pero hacer una pregunta muestra interés.']] },
    time: { en: 'At nine. Can you start on Monday?', es: 'A las nueve. ¿Puede empezar el lunes?', o: [
      ['Yes, I can. Thank you very much!', 'Sí. ¡Muchas gracias!', 'end', 2, '¡Conseguiste el trabajo!']] },
    end: { en: 'Thank you for coming. It was nice to meet you.', es: 'Gracias por venir. Fue un gusto conocerle.' },
  },
},
{
  id: 'phone', emoji: '📞', title: 'Llamada telefónica', unit: 11, who: 'Recepcionista',
  goal: 'Haz una cita por teléfono y deja un mensaje.',
  nodes: {
    start: { en: 'Hello, City Office. How can I help you?', es: 'Hola, City Office. ¿En qué le puedo ayudar?', o: [
      ['Hello, this is Alex. Can I speak to Ms. Green, please?', 'Hola, habla Alex. ¿Puedo hablar con la Srta. Green, por favor?', 'busy', 2, 'Por teléfono se dice “this is…”, no “I am…”.'],
      ['Hello, I am Alex. I want Ms. Green.', 'Hola, soy Alex. Quiero a la Srta. Green.', 'busy', 1, 'Mejor: This is Alex. Can I speak to…?'],
      ['Hello, who are you?', 'Hola, ¿quién eres?', 'who', 0, 'Suena grosero por teléfono. Primero preséntate.']] },
    who: { en: 'This is the reception. Who is calling, please?', es: 'Es la recepción. ¿Quién llama, por favor?', o: [
      ['Sorry. This is Alex. Can I speak to Ms. Green?', 'Perdón. Habla Alex. ¿Puedo hablar con la Srta. Green?', 'busy', 2, 'Bien corregido.']] },
    busy: { en: "I'm sorry, she's in a meeting now. Can I take a message?", es: 'Lo siento, está en una reunión. ¿Quiere dejar un mensaje?', o: [
      ['Yes, please. I need an appointment for tomorrow.', 'Sí, por favor. Necesito una cita para mañana.', 'time', 2, 'An appointment = una cita formal.'],
      ['Yes. Can she call me back?', 'Sí. ¿Me puede regresar la llamada?', 'number', 2, 'Call back = devolver la llamada.'],
      ['She is meeting now?', '¿Está en reunión ahora?', 'time', 0, 'En pregunta: Is she in a meeting now? Y eso ya te lo dijo.']] },
    number: { en: "Of course. What's your phone number?", es: 'Claro. ¿Cuál es su número de teléfono?', o: [
      ["It's five, five, five, two, one, three, four.", 'Es cinco, cinco, cinco, dos, uno, tres, cuatro.', 'confirm', 2, 'Los números se dicen uno por uno.'],
      ['Sorry, can you speak more slowly, please?', 'Perdón, ¿puede hablar más despacio, por favor?', 'slow', 2, 'Frase salvavidas por teléfono.']] },
    slow: { en: 'Sure. Your phone number, please?', es: 'Seguro. ¿Su número de teléfono, por favor?', o: [
      ["It's five, five, five, two, one, three, four.", 'Es cinco, cinco, cinco, dos, uno, tres, cuatro.', 'confirm', 2, 'Muy bien.']] },
    time: { en: 'What time is good for you? Ten or four?', es: '¿Qué hora le queda bien? ¿A las diez o a las cuatro?', o: [
      ['Ten is perfect, thank you.', 'A las diez está perfecto, gracias.', 'confirm', 2, 'Natural y claro.'],
      ["I can't at ten. Four is better.", 'A las diez no puedo. Mejor a las cuatro.', 'confirm', 2, 'Muy bien explicado.'],
      ['In the ten.', '', 'confirm', 0, 'Las horas van con at: At ten.']] },
    confirm: { en: 'Great. Can you spell your name, please?', es: 'Muy bien. ¿Me deletrea su nombre, por favor?', o: [
      ['Yes. A, L, E, X.', 'Sí. A, L, E, X.', 'end', 2, 'Practica deletrear tu propio nombre.']] },
    end: { en: 'Perfect, Alex. Thank you for calling. Goodbye!', es: 'Perfecto, Alex. Gracias por llamar. ¡Adiós!' },
  },
},
];

// Laboratorio de pronunciación. pairs: [a, español, b, español]
export const PRON = {
  sh: { title: 'ship o sheep', sound: 'i corta / i larga', tip: 'En “sheep” estira los labios como sonrisa y alarga. En “ship” relaja la boca: es un sonido corto entre “i” y “e”.',
    pairs: [['ship', 'barco', 'sheep', 'oveja'], ['live', 'vivir', 'leave', 'irse'], ['sit', 'sentarse', 'seat', 'asiento'], ['this', 'este', 'these', 'estos'], ['chip', 'papa frita', 'cheap', 'barato'], ['fill', 'llenar', 'feel', 'sentir']],
    phrases: [['These shoes are cheap.', 'Estos zapatos son baratos.'], ['I live in a big city.', 'Vivo en una ciudad grande.'], ['Please sit in this seat.', 'Siéntese en este asiento, por favor.']] },
  th: { title: 'think, this', sound: 'th', tip: 'Saca un poco la punta de la lengua entre los dientes y sopla. En “think” no vibra la garganta; en “this” sí.',
    pairs: [['think', 'pensar', 'sink', 'lavabo'], ['three', 'tres', 'tree', 'árbol'], ['thank', 'agradecer', 'tank', 'tanque'], ['they', 'ellos', 'day', 'día'], ['mouth', 'boca', 'mouse', 'ratón'], ['thin', 'delgado', 'tin', 'lata']],
    phrases: [['Thank you for the three books.', 'Gracias por los tres libros.'], ['This is my mother.', 'Esta es mi mamá.'], ['They think it is Thursday.', 'Ellos creen que es jueves.']] },
  bv: { title: 'boat o vote', sound: 'b / v', tip: 'En español suenan igual; en inglés no. Para la “v” pon los dientes de arriba sobre el labio de abajo y haz vibrar.',
    pairs: [['boat', 'barco', 'vote', 'votar'], ['berry', 'baya', 'very', 'muy'], ['best', 'mejor', 'vest', 'chaleco'], ['ban', 'prohibir', 'van', 'camioneta'], ['bet', 'apostar', 'vet', 'veterinario']],
    phrases: [['It is a very big van.', 'Es una camioneta muy grande.'], ['I have seven books.', 'Tengo siete libros.'], ['We visit every village.', 'Visitamos cada pueblo.']] },
  h: { title: 'hello, house', sound: 'h', tip: 'La “h” inglesa sí suena: es solo aire, como empañar un vidrio. Más suave que la “j” del español.',
    pairs: [['hat', 'sombrero', 'at', 'en'], ['hear', 'oír', 'ear', 'oreja'], ['hand', 'mano', 'and', 'y'], ['hill', 'colina', 'ill', 'enfermo'], ['heat', 'calor', 'eat', 'comer']],
    phrases: [['Hello, how are you?', 'Hola, ¿cómo estás?'], ['He is at home.', 'Él está en casa.'], ['I have a happy house.', 'Tengo una casa feliz.']] },
  sc: { title: 'school, street', sound: 's inicial', tip: 'No digas “eschool”. Empieza directo con una “s” larga: sssschool. Practica uniendo: this school, this street.',
    pairs: [['state', 'estado', 'estate', 'finca'], ['sleep', 'dormir', 'asleep', 'dormido'], ['steam', 'vapor', 'esteem', 'estima']],
    phrases: [['The school is on this street.', 'La escuela está en esta calle.'], ['I study Spanish at school.', 'Estudio español en la escuela.'], ['Stop and speak slowly.', 'Detente y habla despacio.']] },
  ed: { title: 'worked, wanted', sound: '-ed final', tip: 'La “-ed” tiene tres sonidos: /t/ en worked, /d/ en called, e /id/ solo si el verbo termina en t o d: wanted, needed. Nunca digas “work-ed”.',
    pairs: [['work', 'trabajo', 'worked', 'trabajé'], ['call', 'llamo', 'called', 'llamé'], ['want', 'quiero', 'wanted', 'quise'], ['walk', 'camino', 'walked', 'caminé'], ['need', 'necesito', 'needed', 'necesité']],
    phrases: [['I worked and walked a lot.', 'Trabajé y caminé mucho.'], ['She called and visited me.', 'Ella me llamó y me visitó.'], ['We wanted and needed help.', 'Queríamos y necesitábamos ayuda.']] },
  s3: { title: 'works, watches', sound: '-s final', tip: 'Pronuncia siempre la -s final: cambia la gramática. Después de ch, sh, s suena como una sílaba extra: watch-iz.',
    pairs: [['work', 'trabajo', 'works', 'trabaja'], ['watch', 'miro', 'watches', 'mira'], ['eat', 'como', 'eats', 'come'], ['live', 'vivo', 'lives', 'vive'], ['need', 'necesito', 'needs', 'necesita']],
    phrases: [['She works and studies.', 'Ella trabaja y estudia.'], ['He watches TV and eats.', 'Él ve la tele y come.'], ['My brother lives here.', 'Mi hermano vive aquí.']] },
  fin: { title: 'can o can’t', sound: 'consonantes finales', tip: 'El español casi no termina en consonantes fuertes, así que tendemos a comérnoslas. Ciérralas por completo: work, not, can’t.',
    pairs: [['can', 'puedo', "can't", 'no puedo'], ['card', 'tarjeta', 'car', 'carro'], ['bag', 'bolsa', 'back', 'espalda'], ['send', 'enviar', 'sent', 'enviado'], ['bed', 'cama', 'bet', 'apostar']],
    phrases: [["I can drive, but I can't swim.", 'Sé manejar, pero no sé nadar.'], ['Send the red card back.', 'Regresa la tarjeta roja.'], ['Put the bag on the bed.', 'Pon la bolsa en la cama.']] },
};

// Examen de ubicación: [unidad, pregunta, [correcta, ...]]. Dos por unidad, en orden.
export const PLACEMENT = [
  [1, 'Hello, I ___ Ana.', ['am', 'is', 'are']],
  [1, 'How ___ you?', ['are', 'is', 'do']],
  [2, '¿Cómo se dice “Ella tiene 20 años”?', ['She is twenty years old.', 'She has twenty years.', 'She is twenty years.']],
  [2, 'They ___ from Canada.', ['are', 'is', 'am']],
  [3, 'My brother ___ two children.', ['has', 'have', 'is']],
  [3, 'Anna is here with ___ husband.', ['her', 'his', 'she']],
  [4, '___ are my keys.', ['These', 'This', 'That']],
  [4, 'Elige la frase correcta.', ['I have a red car.', 'I have a car red.', 'I have red car.']],
  [5, 'She ___ in an office.', ['works', 'work', 'working']],
  [5, "He ___ like coffee.", ["doesn't", "don't", "isn't"]],
  [6, '___ you like fish?', ['Do', 'Are', 'Does']],
  [6, 'Forma amable de pedir:', ["I'd like a coffee, please.", 'I like a coffee.', 'I want coffee.']],
  [7, 'There ___ two bathrooms.', ['are', 'is', 'have']],
  [7, 'The shoes are ___ the bed. (debajo)', ['under', 'on', 'behind']],
  [8, '___ left at the corner.', ['Turn', 'Turns', 'Turning']],
  [8, 'The bank is across ___ the park.', ['from', 'of', 'to']],
  [9, 'How much ___ these shoes?', ['are', 'is', 'do']],
  [9, 'This shirt is ___ small for me.', ['too', 'to', 'many']],
  [10, 'She can ___ three languages.', ['speak', 'speaks', 'to speak']],
  [10, 'He is ___ engineer.', ['an', 'a', 'the']],
  [11, 'Look! It ___.', ['is raining', 'rains', 'raining']],
  [11, 'What ___ you doing now?', ['are', 'do', 'is']],
  [12, "I didn't ___ to the party.", ['go', 'went', 'going']],
  [12, 'We ___ visit Puebla next week.', ['are going to', 'going to', 'went to']],
];
