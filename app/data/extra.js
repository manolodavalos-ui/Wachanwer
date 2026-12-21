// Situaciones, laboratorio de pronunciación y examen de ubicación.

// Cada situación se abre al terminar su unidad (unit) y solo usa lo enseñado hasta ahí.
// words: palabras nuevas que se muestran antes de empezar, con su traducción.
// Cada nodo: en/es = lo que dice el otro personaje.
// o: opciones [texto en inglés, español, nodo siguiente, calidad 2|1|0, comentario]
// Un nodo sin opciones termina la escena.
export const SCENARIOS = [
{
  id: 'restaurant', emoji: '🍽️', title: 'En el restaurante', unit: 'u9', who: 'Mesera',
  goal: 'Consigue mesa, pide de comer y paga.',
  words: [['table for two', 'mesa para dos'], ['want', 'querer'], ['ready', 'listo, lista'], ['order', 'pedir, ordenar'], ['plate', 'plato']],
  nodes: {
    start: { en: 'Good evening! A table for two?', es: '¡Buenas noches! ¿Mesa para dos?', o: [
      ['Yes, a table for two, please.', 'Sí, mesa para dos, por favor.', 'drink', 2, 'Clara y amable.'],
      ['Yes.', 'Sí.', 'drink', 1, 'Se entiende, pero suena seco. Agrega “please”.'],
      ['I have two years.', 'Tengo dos años.', 'confused', 0, 'Eso habla de edad. Di: A table for two, please.']] },
    confused: { en: "Sorry, I don't understand. A table for two?", es: 'Perdón, no entiendo. ¿Mesa para dos?', o: [
      ['Yes, please. A table for two.', 'Sí, por favor. Mesa para dos.', 'drink', 2, 'Bien corregido.']] },
    drink: { en: 'Here you are, the menu. Can I have your drink order?', es: 'Aquí tiene el menú. ¿Qué van a tomar?', o: [
      ["I'd like water, please.", 'Quisiera agua, por favor.', 'order', 2, 'I’d like es la forma ideal de pedir.'],
      ['I want water.', 'Quiero agua.', 'order', 1, 'Suena brusco. Mejor: I’d like water, please.'],
      ["Can I have an orange juice, please?", '¿Me da un jugo de naranja, por favor?', 'order', 2, 'Perfecto.']] },
    order: { en: 'Are you ready to order? We have chicken and fish today.', es: '¿Listos para ordenar? Hoy tenemos pollo y pescado.', o: [
      ['Does the fish have cheese?', '¿El pescado lleva queso?', 'cheese', 2, 'Excelente pregunta con does.'],
      ["I'd like the chicken with rice, please.", 'Quisiera el pollo con arroz, por favor.', 'food', 2, 'Muy natural.'],
      ['The chicken have rice?', '¿El pollo tiene arroz?', 'food', 0, 'Falta does: Does the chicken have rice?']] },
    cheese: { en: 'Yes, it does.', es: 'Sí.', o: [
      ["I don't like cheese. I'd like the chicken, please.", 'No me gusta el queso. Quisiera el pollo, por favor.', 'food', 2, 'Explicas y pides: perfecto.'],
      ['OK. The fish, please.', 'Está bien. El pescado, por favor.', 'food', 2, 'Muy bien.']] },
    food: { en: 'Here you are. Is it good?', es: 'Aquí tiene. ¿Está bueno?', o: [
      ["Yes, it's very good, thank you.", 'Sí, está muy bueno, gracias.', 'pay', 2, 'Muy bien.'],
      ['Excuse me, my food is cold.', 'Disculpe, mi comida está fría.', 'cold', 2, 'Queja clara y educada.']] },
    cold: { en: "I'm sorry! Here is a new plate.", es: '¡Lo siento! Aquí tiene otro plato.', o: [
      ['Thank you.', 'Gracias.', 'pay', 2, 'Perfecto.'],
      ['OK.', 'Está bien.', 'pay', 1, 'Mejor agradece: Thank you.']] },
    pay: { en: 'Anything else? A dessert?', es: '¿Algo más? ¿Un postre?', o: [
      ["No, that's all. Can I have the check, please?", 'No, es todo. ¿Me da la cuenta, por favor?', 'end', 2, 'La frase exacta.'],
      ['The check.', 'La cuenta.', 'end', 1, 'Agrega “please”: Can I have the check, please?']] },
    end: { en: 'Here you are. Thank you, and good night!', es: 'Aquí tiene. ¡Gracias y buenas noches!' },
  },
},
{
  id: 'interview', emoji: '🤝', title: 'Entrevista de trabajo', unit: 'u10', who: 'Entrevistador',
  goal: 'Preséntate y consigue el puesto.',
  words: [['job', 'trabajo, empleo'], ['learn', 'aprender'], ['a lot', 'mucho'], ['use', 'usar'], ['team', 'equipo'], ['question', 'pregunta'], ['money', 'dinero']],
  nodes: {
    start: { en: 'Good morning. Please sit down. How are you?', es: 'Buenos días. Siéntese, por favor. ¿Cómo está?', o: [
      ["I'm fine, thank you. And you?", 'Bien, gracias. ¿Y usted?', 'about', 2, 'Devolver la pregunta causa buena impresión.'],
      ['Fine.', 'Bien.', 'about', 1, 'Muy seco para una entrevista. Di: I’m fine, thank you.'],
      ['I have fine.', '', 'about', 0, '“Estoy” es to be: I’m fine, thank you.']] },
    about: { en: "I'm fine, thanks. What do you do?", es: 'Bien, gracias. ¿A qué se dedica?', o: [
      ["I'm an engineer. I work in a small office.", 'Soy ingeniero. Trabajo en una oficina pequeña.', 'skills', 2, 'Profesión con an y presente simple.'],
      ['I am engineer.', '', 'skills', 0, 'Falta el artículo: I am an engineer.'],
      ["I'm a student. I study every day.", 'Soy estudiante. Estudio todos los días.', 'skills', 2, 'Bien dicho.']] },
    skills: { en: 'Very good. What can you do?', es: 'Muy bien. ¿Qué sabe hacer?', o: [
      ['I can use a computer, and I can work with a team.', 'Sé usar la computadora y trabajar en equipo.', 'english', 2, 'Can + verbo. Muy bien.'],
      ['I can to drive.', '', 'english', 0, 'Después de can no va to: I can drive.']] },
    english: { en: 'Can you speak English?', es: '¿Habla inglés?', o: [
      ["Yes, I can. I study English every day.", 'Sí. Estudio inglés todos los días.', 'why', 2, 'Respuesta corta y un dato útil.'],
      ['Yes, I do.', 'Sí.', 'why', 0, 'La pregunta es con can: Yes, I can.']] },
    why: { en: 'Why do you like this job?', es: '¿Por qué le gusta este trabajo?', o: [
      ['Because I can learn a lot.', 'Porque puedo aprender mucho.', 'ask', 2, 'Because para responder a why. Perfecto.'],
      ['For money.', 'Por dinero.', 'ask', 1, 'Se entiende, pero en una entrevista conviene otra razón.']] },
    ask: { en: 'Do you have any questions?', es: '¿Tiene alguna pregunta?', o: [
      ['Yes. What time does the office open?', 'Sí. ¿A qué hora abre la oficina?', 'time', 2, 'Siempre conviene preguntar algo.'],
      ["No, I don't. Thank you.", 'No. Gracias.', 'end', 1, 'Correcto, pero hacer una pregunta muestra interés.']] },
    time: { en: 'At nine. Can you start on Monday?', es: 'A las nueve. ¿Puede empezar el lunes?', o: [
      ['Yes, I can. Thank you!', 'Sí. ¡Gracias!', 'end', 2, '¡Conseguiste el trabajo!']] },
    end: { en: 'Thank you. Nice to meet you!', es: 'Gracias. ¡Mucho gusto!' },
  },
},
{
  id: 'doctor', emoji: '🩺', title: 'Con la doctora', unit: 'u12', who: 'Doctora',
  goal: 'Explica cómo te sientes y entiende las indicaciones.',
  words: [['problem', 'problema'], ['head', 'cabeza'], ['hurt', 'doler'], ['medicine', 'medicina'], ['hour', 'hora (duración)'], ['stay', 'quedarse']],
  nodes: {
    start: { en: "Hello, I'm Doctor Brown. What's the problem?", es: 'Hola, soy la doctora Brown. ¿Cuál es el problema?', o: [
      ['My head hurts.', 'Me duele la cabeza.', 'tired', 2, 'Parte del cuerpo + hurts. Muy bien.'],
      ["I'm very tired and my head hurts.", 'Estoy muy cansado y me duele la cabeza.', 'tired', 2, 'Excelente: dos datos.'],
      ['Me hurts the head.', '', 'tired', 0, 'Es traducción literal. Di: My head hurts.']] },
    tired: { en: 'Are you sleeping well?', es: '¿Está durmiendo bien?', o: [
      ["No, I'm not. I go to bed very late.", 'No. Me duermo muy tarde.', 'work', 2, 'Respuesta con am y un dato útil.'],
      ["No, I don't.", '', 'work', 1, 'La pregunta es con are: No, I’m not.']] },
    work: { en: 'Do you work on the computer?', es: '¿Trabaja en la computadora?', o: [
      ['Yes, I do. I work on the computer every day.', 'Sí. Trabajo en la computadora todos los días.', 'advice', 2, 'Do en la pregunta, do en la respuesta.'],
      ['Yes, I am.', '', 'advice', 0, 'La pregunta es con do: Yes, I do.']] },
    advice: { en: 'OK. Take this medicine every eight hours, and drink water.', es: 'Bien. Tome esta medicina cada ocho horas y tome agua.', o: [
      ['Every eight hours. Can I go to work?', 'Cada ocho horas. ¿Puedo ir a trabajar?', 'stay', 2, 'Confirmas y preguntas con can. Excelente.'],
      ['Can you write it, please?', '¿Me lo puede escribir, por favor?', 'write', 2, 'Pedirlo por escrito es muy buena idea.']] },
    write: { en: 'Of course. Here you are.', es: 'Claro. Aquí tiene.', o: [
      ['Thank you. Can I go to work tomorrow?', 'Gracias. ¿Puedo ir a trabajar mañana?', 'stay', 2, 'Muy bien.']] },
    stay: { en: "No, you can't. Please stay home and sleep.", es: 'No. Quédese en casa y duerma, por favor.', o: [
      ['OK. Thank you, doctor.', 'Está bien. Gracias, doctora.', 'end', 2, 'Perfecto.']] },
    end: { en: 'Goodbye!', es: '¡Adiós!' },
  },
},
{
  id: 'phone', emoji: '📞', title: 'Llamada telefónica', unit: 'u12', who: 'Recepcionista',
  goal: 'Pide hablar con alguien y deja tus datos.',
  words: [['want', 'querer'], ['speak to', 'hablar con'], ['call you', 'llamarte'], ['meeting', 'reunión']],
  nodes: {
    start: { en: 'Hello, Green Office. Can I help you?', es: 'Hola, Green Office. ¿En qué le ayudo?', o: [
      ['Hello, this is Sam. Can I speak to Mrs Lee, please?', 'Hola, habla Sam. ¿Puedo hablar con la Sra. Lee, por favor?', 'busy', 2, 'Por teléfono se dice “this is…”.'],
      ['Hello, I want Mrs Lee.', 'Hola, quiero a la Sra. Lee.', 'busy', 1, 'Mejor: Can I speak to Mrs Lee, please?'],
      ['Hello, who are you?', 'Hola, ¿quién eres?', 'who', 0, 'Suena grosero por teléfono. Primero preséntate.']] },
    who: { en: 'This is Green Office. What is your name, please?', es: 'Es Green Office. ¿Cuál es su nombre, por favor?', o: [
      ['Sorry. This is Sam. Can I speak to Mrs Lee?', 'Perdón. Habla Sam. ¿Puedo hablar con la Sra. Lee?', 'busy', 2, 'Bien corregido.']] },
    busy: { en: "I'm sorry, she isn't here. She's in a meeting. Can she call you?", es: 'Lo siento, no está. Está en una reunión. ¿Ella le llama?', o: [
      ['Yes, please.', 'Sí, por favor.', 'number', 2, 'Claro y amable.'],
      ['She is meeting now?', '¿Está en reunión ahora?', 'number', 0, 'Ya te lo dijo. Y la pregunta sería: Is she in a meeting?']] },
    number: { en: "OK. What's your phone number?", es: 'Bien. ¿Cuál es su número de teléfono?', o: [
      ["It's five, five, five, two, one, three, four.", 'Es cinco, cinco, cinco, dos, uno, tres, cuatro.', 'spell', 2, 'Los números se dicen uno por uno.'],
      ['Sorry, can you speak slowly, please?', 'Perdón, ¿puede hablar despacio, por favor?', 'slow', 2, 'Frase salvavidas por teléfono.']] },
    slow: { en: 'Sure. Your phone number, please?', es: 'Claro. ¿Su número de teléfono, por favor?', o: [
      ["It's five, five, five, two, one, three, four.", 'Es cinco, cinco, cinco, dos, uno, tres, cuatro.', 'spell', 2, 'Muy bien.']] },
    spell: { en: 'Thank you. How do you spell your name?', es: 'Gracias. ¿Cómo se escribe su nombre?', o: [
      ['S-A-M.', 'S-A-M.', 'end', 2, 'Practica deletrear tu propio nombre.']] },
    end: { en: 'Thank you, Sam. Goodbye!', es: 'Gracias, Sam. ¡Adiós!' },
  },
},
{
  id: 'airport', emoji: '✈️', title: 'En el aeropuerto', unit: 'u12', who: 'Agente',
  goal: 'Pasa migración y encuentra el autobús.',
  words: [['passport', 'pasaporte'], ['vacation', 'vacaciones'], ['hotel', 'hotel'], ['welcome', 'bienvenido']],
  nodes: {
    start: { en: 'Good morning. Your passport, please.', es: 'Buenos días. Su pasaporte, por favor.', o: [
      ['Good morning. Here you are.', 'Buenos días. Aquí tiene.', 'why', 2, '“Here you are” es la frase para entregar algo.'],
      ['Take it.', 'Tómelo.', 'why', 1, 'Suena brusco. Usa “Here you are”.'],
      ['Sorry, can you repeat, please?', 'Perdón, ¿puede repetir, por favor?', 'repeat', 2, 'Muy útil cuando no entiendes.']] },
    repeat: { en: 'Of course. Your passport, please.', es: 'Claro. Su pasaporte, por favor.', o: [
      ['Yes, here you are.', 'Sí, aquí tiene.', 'why', 2, 'Perfecto.']] },
    why: { en: 'Are you here for work?', es: '¿Está aquí por trabajo?', o: [
      ["No, I'm not. I'm on vacation.", 'No. Estoy de vacaciones.', 'where', 2, 'Respuesta corta con am, y un dato.'],
      ["Yes, I am. I'm an engineer.", 'Sí. Soy ingeniero.', 'where', 2, 'Clara y correcta.'],
      ['Is my vacation.', 'Es mi vacación.', 'where', 0, 'Falta el sujeto: I’m on vacation.']] },
    where: { en: 'Where are you staying?', es: '¿Dónde se está quedando?', o: [
      ["I'm staying at a hotel in the city.", 'Me estoy quedando en un hotel en la ciudad.', 'ok', 2, 'Presente continuo. Muy bien.'],
      ["I'm staying at my sister's house.", 'Me estoy quedando en casa de mi hermana.', 'ok', 2, 'Buen uso de ’s.']] },
    ok: { en: 'Thank you. Welcome!', es: 'Gracias. ¡Bienvenido!', o: [
      ['Thank you! Excuse me, where is the bus to the city?', '¡Gracias! Disculpe, ¿dónde está el autobús a la ciudad?', 'bus', 2, 'Aprovechas para preguntar. Muy bien.'],
      ['Thank you. Goodbye!', 'Gracias. ¡Adiós!', 'end', 2, 'Perfecto.']] },
    bus: { en: 'Go straight and turn right. The bus is next to the station.', es: 'Siga derecho y dé vuelta a la derecha. El autobús está junto a la estación.', o: [
      ['Straight and turn right. Thank you!', 'Derecho y a la derecha. ¡Gracias!', 'end', 2, 'Repetir las indicaciones ayuda a confirmar.'],
      ['Turn left?', '¿A la izquierda?', 'left', 0, 'Dijo “turn right”: a la derecha.']] },
    left: { en: 'No, turn right.', es: 'No, a la derecha.', o: [
      ['Turn right. Thank you!', 'A la derecha. ¡Gracias!', 'end', 2, 'Aclarado.']] },
    end: { en: 'Goodbye!', es: '¡Adiós!' },
  },
},
];

// Laboratorio de pronunciación. pairs: [a, español, b, español]
export const PRON = {
  h: { unit: 'p1', title: 'hello, house', sound: 'h', tip: 'La “h” inglesa sí suena: es solo aire, como empañar un vidrio. Más suave que la “j” del español.',
    pairs: [['hat', 'sombrero', 'at', 'en'], ['hear', 'oír', 'ear', 'oreja'], ['hand', 'mano', 'and', 'y'], ['hill', 'colina', 'ill', 'enfermo'], ['heat', 'calor', 'eat', 'comer']],
    phrases: [['Hello, how are you?', 'Hola, ¿cómo estás?'], ['Hi! My name is Ana.', '¡Hola! Me llamo Ana.'], ['Thank you. Goodbye!', 'Gracias. ¡Adiós!']] },
  th: { unit: 'p4', title: 'think, this', sound: 'th', tip: 'Saca un poco la punta de la lengua entre los dientes y sopla. En “three” no vibra la garganta; en “this” sí.',
    pairs: [['think', 'pensar', 'sink', 'lavabo'], ['three', 'tres', 'tree', 'árbol'], ['thank', 'agradecer', 'tank', 'tanque'], ['they', 'ellos', 'day', 'día'], ['mouth', 'boca', 'mouse', 'ratón'], ['thin', 'delgado', 'tin', 'lata']],
    phrases: [['Thank you.', 'Gracias.'], ['Three, thirteen.', 'Tres, trece.'], ["What's this?", '¿Qué es esto?']] },
  sh: { unit: 'p5', title: 'ship o sheep', sound: 'i corta / i larga', tip: 'En “sheep” estira los labios como sonrisa y alarga. En “ship” relaja la boca: es un sonido corto entre “i” y “e”.',
    pairs: [['ship', 'barco', 'sheep', 'oveja'], ['live', 'vivir', 'leave', 'irse'], ['sit', 'sentarse', 'seat', 'asiento'], ['this', 'este', 'these', 'estos'], ['chip', 'papa frita', 'cheap', 'barato'], ['fill', 'llenar', 'feel', 'sentir']],
    phrases: [["It's a green pen.", 'Es una pluma verde.'], ['Please sit down.', 'Siéntate, por favor.'], ['Six big pink books.', 'Seis libros rosas grandes.']] },
  bv: { unit: 'p6', title: 'boat o vote', sound: 'b / v', tip: 'En español suenan igual; en inglés no. Para la “v” pon los dientes de arriba sobre el labio de abajo y haz vibrar.',
    pairs: [['boat', 'barco', 'vote', 'votar'], ['berry', 'baya', 'very', 'muy'], ['best', 'mejor', 'vest', 'chaleco'], ['ban', 'prohibir', 'van', 'camioneta'], ['bet', 'apostar', 'vet', 'veterinario']],
    phrases: [['My book is blue.', 'Mi libro es azul.'], ['Seven, eleven.', 'Siete, once.'], ['We are busy.', 'Estamos ocupados.']] },
  sc: { unit: 'u3', title: 'student, street', sound: 's inicial', tip: 'No digas “estudent”. Empieza directo con una “s” larga: ssstudent. Practica uniendo: this street.',
    pairs: [['state', 'estado', 'estate', 'finca'], ['sleep', 'dormir', 'asleep', 'dormido'], ['steam', 'vapor', 'esteem', 'estima']],
    phrases: [['I am a student.', 'Soy estudiante.'], ['My address is 30 Green Street.', 'Mi dirección es calle Green 30.'], ['How do you spell it?', '¿Cómo se escribe?']] },
  s3: { unit: 'u7', title: 'works, watches', sound: '-s final', tip: 'Pronuncia siempre la -s final: cambia la gramática. Después de ch, sh, s suena como una sílaba extra: watch-iz.',
    pairs: [['work', 'trabajo', 'works', 'trabaja'], ['watch', 'miro', 'watches', 'mira'], ['eat', 'como', 'eats', 'come'], ['live', 'vivo', 'lives', 'vive'], ['need', 'necesito', 'needs', 'necesita']],
    phrases: [['She works and studies.', 'Ella trabaja y estudia.'], ['He watches TV at night.', 'Él ve la tele en la noche.'], ['My brother lives in Canada.', 'Mi hermano vive en Canadá.']] },
  fin: { unit: 'u10', title: 'can o can’t', sound: 'consonantes finales', tip: 'El español casi no termina en consonantes fuertes, así que tendemos a comérnoslas. Ciérralas por completo: work, not, can’t.',
    pairs: [['can', 'puedo', "can't", 'no puedo'], ['card', 'tarjeta', 'car', 'carro'], ['bag', 'bolsa', 'back', 'espalda'], ['send', 'enviar', 'sent', 'enviado'], ['bed', 'cama', 'bet', 'apostar']],
    phrases: [["I can drive, but I can't swim.", 'Sé manejar, pero no sé nadar.'], ["She doesn't eat meat.", 'Ella no come carne.'], ['My bag is on the bed.', 'Mi bolsa está en la cama.']] },
};

// Examen de ubicación: [unidad, pregunta, [correcta, ...]], en el orden del curso.
// Una pregunta por unidad del Inicio absoluto y dos por unidad del A1.
export const PLACEMENT = [
  ['p1', '¿Cómo se dice “Me llamo Ana”?', ['My name is Ana.', 'My name Ana.', 'I name is Ana.']],
  ['p2', '¿Cómo se deletrea “Sam”?', ['S-A-M', 'S-E-M', 'C-A-M']],
  ['p3', '¿Cómo se dice 15?', ['fifteen', 'fifty', 'five']],
  ['p4', 'No entiendes. Dices…', ["Sorry, I don't understand.", 'I no understand.', 'Sorry, I understand not.']],
  ['p5', '¿Cómo se dice “un carro rojo”?', ['a red car', 'a car red', 'a reds car']],
  ['p6', 'They ___ my friends.', ['are', 'is', 'am']],
  ['u1', 'She ___ from Canada. (no es)', ["isn't", "aren't", 'not']],
  ['u1', '___ you Mexican? — Yes, I am.', ['Are', 'Is', 'Do']],
  ['u2', 'Tom is my friend. ___ wife is a nurse.', ['His', 'Her', 'Their']],
  ['u2', '¿Cómo se dice “el hermano de Ana”?', ["Ana's brother", 'brother Ana', "brother's Ana"]],
  ['u3', '¿Cómo se dice 40?', ['forty', 'fourteen', 'fourty']],
  ['u3', 'The class is ___ Monday.', ['on', 'in', 'at']],
  ['u4', '___ are my keys. (aquí)', ['These', 'This', 'That']],
  ['u4', 'The bag is ___ the chair. (debajo)', ['under', 'on', 'next']],
  ['u5', 'There ___ two bathrooms.', ['are', 'is', 'have']],
  ['u5', '___ there a garage?', ['Is', 'Are', 'Does']],
  ['u6', 'I ___ up at seven.', ['get', 'gets', 'getting']],
  ['u6', '7:30', ["It's half past seven.", "It's seven and half.", "It's half seven past."]],
  ['u7', 'She ___ in a hospital.', ['works', 'work', 'is work']],
  ['u7', 'Elige la frase correcta.', ['He is never late.', 'He never is late.', 'He is late never.']],
  ['u8', "He ___ eat meat.", ["doesn't", "don't", "isn't"]],
  ['u8', 'Where ___ you live?', ['do', 'are', 'does']],
  ['u9', 'Forma amable de pedir:', ["I'd like a coffee, please.", 'I like a coffee.', 'I want coffee.']],
  ['u9', '___ she like pizza?', ['Does', 'Do', 'Is']],
  ['u10', 'She can ___ the guitar.', ['play', 'plays', 'to play']],
  ['u10', 'Can you help me? — Yes, I ___.', ['can', 'do', 'am']],
  ['u11', 'How much ___ these shoes?', ['are', 'is', 'do']],
  ['u11', 'This shirt is ___ small for me.', ['too', 'very', 'to']],
  ['u12', 'Look! It ___.', ['is raining', 'rains', 'raining']],
  ['u12', 'What ___ you doing now?', ['are', 'do', 'is']],
];
