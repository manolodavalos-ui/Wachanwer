// Bloques de gramática: la misma frase en afirmación, negación, pregunta y respuesta, para ver qué se mueve.
// Pieza: "tipo:texto". Tipos: s persona, v verbo, a auxiliar, c dato, y sí, w palabra de pregunta, n cantidad, t there.
// Lo que va después de ~ es una terminación y se resalta (are~n't, work~s, book~s).
// Cada lección muestra solo las formas que ya se enseñaron (lo revisa npm test).
const BE = [
  ['You', { af: ['s:You|v:are|c:Mexican.', 'Eres mexicano.'], neg: ["s:You|v:are~n't|c:Mexican.", 'No eres mexicano.'], q: ['v:Are|s:you|c:Mexican?', '¿Eres mexicano?'], yes: ['y:Yes,|s:I|v:am.', 'Sí, sí soy.'] }],
  ['She', { af: ['s:She|v:is|c:married.', 'Ella está casada.'], neg: ["s:She|v:is~n't|c:married.", 'Ella no está casada.'], q: ['v:Is|s:she|c:married?', '¿Ella está casada?'], yes: ['y:Yes,|s:she|v:is.', 'Sí, sí está.'] }],
  ['They', { af: ['s:They|v:are|c:students.', 'Son estudiantes.'], neg: ["s:They|v:are~n't|c:students.", 'No son estudiantes.'], q: ['v:Are|s:they|c:students?', '¿Son estudiantes?'], yes: ['y:Yes,|s:they|v:are.', 'Sí, sí son.'] }],
];
const CAN = [
  ['You', { af: ['s:You|a:can|v:swim.', 'Sabes nadar.'], neg: ["s:You|a:can~'t|v:swim.", 'No sabes nadar.'], q: ['a:Can|s:you|v:swim?', '¿Sabes nadar?'], yes: ['y:Yes,|s:I|a:can.', 'Sí, sí sé.'] }],
  ['She', { af: ['s:She|a:can|v:drive.', 'Ella sabe manejar.'], neg: ["s:She|a:can~'t|v:drive.", 'Ella no sabe manejar.'], q: ['a:Can|s:she|v:drive?', '¿Ella sabe manejar?'], yes: ['y:Yes,|s:she|a:can.', 'Sí, sí sabe.'] }],
  ['They', { af: ['s:They|a:can|v:cook.', 'Ellos saben cocinar.'], neg: ["s:They|a:can~'t|v:cook.", 'Ellos no saben cocinar.'], q: ['a:Can|s:they|v:cook?', '¿Ellos saben cocinar?'], yes: ['y:Yes,|s:they|a:can.', 'Sí, sí saben.'] }],
];
const DO = [
  ['You', { af: ['s:You|v:drink|c:coffee.', 'Tomas café.'], neg: ["s:You|a:do~n't|v:drink|c:coffee.", 'No tomas café.'], q: ['a:Do|s:you|v:drink|c:coffee?', '¿Tomas café?'], yes: ['y:Yes,|s:I|a:do.', 'Sí, sí tomo.'] }],
  ['She', { af: ['s:She|v:drink~s|c:coffee.', 'Ella toma café.'], neg: ["s:She|a:does~n't|v:drink|c:coffee.", 'Ella no toma café.'], q: ['a:Does|s:she|v:drink|c:coffee?', '¿Ella toma café?'], yes: ['y:Yes,|s:she|a:does.', 'Sí, sí toma.'] }],
  ['They', { af: ['s:They|v:drink|c:coffee.', 'Ellos toman café.'], neg: ["s:They|a:do~n't|v:drink|c:coffee.", 'Ellos no toman café.'], q: ['a:Do|s:they|v:drink|c:coffee?', '¿Ellos toman café?'], yes: ['y:Yes,|s:they|a:do.', 'Sí, sí toman.'] }],
];
const LIKE = [
  ['You', { af: ['s:You|v:like|c:pizza.', 'Te gusta la pizza.'], neg: ["s:You|a:do~n't|v:like|c:pizza.", 'No te gusta la pizza.'], q: ['a:Do|s:you|v:like|c:pizza?', '¿Te gusta la pizza?'], yes: ['y:Yes,|s:I|a:do.', 'Sí, sí me gusta.'] }],
  ['He', { af: ['s:He|v:like~s|c:fish.', 'A él le gusta el pescado.'], neg: ["s:He|a:does~n't|v:like|c:fish.", 'A él no le gusta el pescado.'], q: ['a:Does|s:he|v:like|c:fish?', '¿A él le gusta el pescado?'], yes: ['y:Yes,|s:he|a:does.', 'Sí, sí le gusta.'] }],
  ['They', { af: ['s:They|v:like|c:cheese.', 'A ellos les gusta el queso.'], neg: ["s:They|a:do~n't|v:like|c:cheese.", 'A ellos no les gusta el queso.'], q: ['a:Do|s:they|v:like|c:cheese?', '¿A ellos les gusta el queso?'], yes: ['y:Yes,|s:they|a:do.', 'Sí, sí les gusta.'] }],
];
const ING = [
  ['You', { af: ['s:You|v:are|c:work~ing.', 'Estás trabajando.'], neg: ["s:You|v:are~n't|c:work~ing.", 'No estás trabajando.'], q: ['v:Are|s:you|c:work~ing?', '¿Estás trabajando?'], yes: ['y:Yes,|s:I|v:am.', 'Sí, sí estoy.'] }],
  ['She', { af: ['s:She|v:is|c:cook~ing.', 'Ella está cocinando.'], neg: ["s:She|v:is~n't|c:cook~ing.", 'Ella no está cocinando.'], q: ['v:Is|s:she|c:cook~ing?', '¿Ella está cocinando?'], yes: ['y:Yes,|s:she|v:is.', 'Sí, sí está.'] }],
  ['They', { af: ['s:They|v:are|c:study~ing.', 'Ellos están estudiando.'], neg: ["s:They|v:are~n't|c:study~ing.", 'Ellos no están estudiando.'], q: ['v:Are|s:they|c:study~ing?', '¿Ellos están estudiando?'], yes: ['y:Yes,|s:they|v:are.', 'Sí, sí están.'] }],
];
const THERE = [
  ['Uno', { af: ['t:There|v:is|n:a|c:garage.', 'Hay un garaje.'], neg: ["t:There|v:is~n't|n:a|c:garage.", 'No hay garaje.'], q: ['v:Is|t:there|n:a|c:garage?', '¿Hay un garaje?'], yes: ['y:Yes,|t:there|v:is.', 'Sí, sí hay.'] }],
  ['Varios', { af: ['t:There|v:are|n:two|c:plants.', 'Hay dos plantas.'], neg: ["t:There|v:are~n't|n:any|c:plants.", 'No hay plantas.'], q: ['v:Are|t:there|n:any|c:plants?', '¿Hay plantas?'], yes: ['y:Yes,|t:there|v:are.', 'Sí, sí hay.'] }],
];
const ALL = ['af', 'neg', 'q', 'yes'];
const R_BE = { af: 'Primero la persona, después el verbo.', neg: '“Not” se une al verbo en su forma corta: n’t.', q: 'El verbo salta al principio.', yes: 'Yes, la persona y el verbo. Sin forma corta.' };
const R_DO = { af: 'La persona y el verbo. Con she, he o it el verbo lleva -s.', neg: 'Entra don’t o doesn’t y el verbo queda sin -s.', q: 'Do o Does va al principio y el verbo no cambia.', yes: 'Se contesta con do o does, sin repetir el verbo.' };
const R_CAN = { af: 'Can va antes del verbo y es igual para todos.', neg: 'Can’t es la forma corta de “can not”.', q: 'Can salta al principio.', yes: 'Yes, la persona y can.' };

export default {
  p5c: { title: 'Mira qué cambia al contar', forms: ['one', 'many'], names: { one: 'Uno', many: 'Varios' }, rules: { one: 'Con uno, la palabra queda igual.', many: 'Con dos o más se agrega -s, o -es si termina en x, s, ch o sh.' },
    who: [['pen', { one: ['n:a|c:pen', 'una pluma'], many: ['n:two|c:pen~s', 'dos plumas'] }], ['key', { one: ['n:a|c:key', 'una llave'], many: ['n:three|c:key~s', 'tres llaves'] }], ['box', { one: ['n:a|c:box', 'una caja'], many: ['n:two|c:box~es', 'dos cajas'] }]] },
  p6a: { title: 'Mira cómo se acorta el verbo', forms: ['full', 'short'], names: { full: 'Completa', short: 'Corta' }, rules: { full: 'La persona y el verbo, separados.', short: 'El verbo se pega a la persona. Es lo normal al hablar.' },
    who: [['I', { full: ['s:I|v:am|c:Ana.', 'Soy Ana.'], short: ["s:I~'m|c:Ana.", 'Soy Ana.'] }], ['He', { full: ['s:He|v:is|c:Tom.', 'Él es Tom.'], short: ["s:He~'s|c:Tom.", 'Él es Tom.'] }], ['She', { full: ['s:She|v:is|c:Ana.', 'Ella es Ana.'], short: ["s:She~'s|c:Ana.", 'Ella es Ana.'] }]] },
  u1b: { title: 'Mira cómo se niega', forms: ['af', 'neg'], rules: R_BE, who: BE, ask: [["She isn't married.", 'Ella no está casada.']] },
  u1c: { title: 'Mira cómo se mueve el verbo', forms: ALL, rules: R_BE, who: BE, ask: [['Is she married?', '¿Ella está casada?'], ['Are they students?', '¿Son estudiantes?']] },
  u5b: { title: 'Uno o varios', forms: ['one', 'many'], names: { one: 'Uno', many: 'Varios' }, rules: { one: 'Con una sola cosa: there is.', many: 'Con dos o más: there are, y la palabra lleva -s.' },
    who: [['bed', { one: ['t:There|v:is|n:a|c:bed.', 'Hay una cama.'], many: ['t:There|v:are|n:two|c:bed~s.', 'Hay dos camas.'] }], ['lamp', { one: ['t:There|v:is|n:a|c:lamp.', 'Hay una lámpara.'], many: ['t:There|v:are|n:three|c:lamp~s.', 'Hay tres lámparas.'] }]], ask: [['There are three lamps.', 'Hay tres lámparas.']] },
  u5c: { title: 'Mira cómo se voltea “there is”', forms: ALL, rules: { af: 'There is con uno, there are con varios.', neg: 'Se agrega n’t. Con varios se usa any.', q: 'Is o Are salta antes de there.', yes: 'Yes, there is o there are. Sin forma corta.' }, who: THERE, ask: [['Are there any plants?', '¿Hay plantas?']] },
  u7a: { title: 'Mira cómo cambia el verbo', forms: ['af', 'third'], names: { af: 'I, you, we, they', third: 'he, she' }, rules: { af: 'El verbo queda igual.', third: 'Con he, she o it el verbo lleva -s o -es.' },
    who: [['work', { af: ['s:I|v:work.', 'Yo trabajo.'], third: ['s:He|v:work~s.', 'Él trabaja.'] }], ['live', { af: ['s:They|v:live|c:in Mexico.', 'Ellos viven en México.'], third: ['s:She|v:live~s|c:in Mexico.', 'Ella vive en México.'] }], ['go', { af: ['s:We|v:go|c:home.', 'Vamos a casa.'], third: ['s:She|v:go~es|c:home.', 'Ella va a casa.'] }]], ask: [['She goes home.', 'Ella va a casa.']] },
  u8a: { title: 'Mira cómo entra don’t', forms: ['af', 'neg'], rules: R_DO, who: DO, ask: [["She doesn't drink coffee.", 'Ella no toma café.']] },
  u8b: { title: 'Mira cómo entra Do', forms: ALL, rules: R_DO, who: DO, ask: [['Does she drink coffee?', '¿Ella toma café?'], ['Do they drink coffee?', '¿Ellos toman café?']] },
  u8c: { title: 'La palabra de pregunta va antes', forms: ['q', 'wh'], names: { q: 'Pregunta', wh: 'Con “where”' }, rules: { q: 'Do o Does, la persona y el verbo.', wh: 'Where va primero y lo demás queda igual.' },
    who: [['You', { q: ['a:Do|s:you|v:work?', '¿Trabajas?'], wh: ['w:Where|a:do|s:you|v:work?', '¿Dónde trabajas?'] }], ['She', { q: ['a:Does|s:she|v:study?', '¿Ella estudia?'], wh: ['w:Where|a:does|s:she|v:study?', '¿Dónde estudia ella?'] }], ['They', { q: ['a:Do|s:they|v:eat?', '¿Ellos comen?'], wh: ['w:Where|a:do|s:they|v:eat?', '¿Dónde comen ellos?'] }]], ask: [['Where does she study?', '¿Dónde estudia ella?']] },
  u9b: { title: 'Mira cómo cambia “like”', forms: ALL, rules: R_DO, who: LIKE, ask: [['Does he like fish?', '¿A él le gusta el pescado?']] },
  u10a: { title: 'Mira cómo entra can', forms: ['af', 'neg'], rules: R_CAN, who: CAN, ask: [["She can't drive.", 'Ella no sabe manejar.']] },
  u10b: { title: 'Mira cómo salta can', forms: ALL, rules: R_CAN, who: CAN, ask: [['Can they cook?', '¿Ellos saben cocinar?']] },
  u12a: { title: 'Mira cómo se arma “-ing”', forms: ['af'], rules: { af: 'Am, is o are, y la acción con -ing.' }, who: ING, ask: [['She is cooking.', 'Ella está cocinando.']] },
  u12b: { title: 'Mira cómo se mueve el verbo', forms: ALL, rules: { ...R_BE, neg: 'Se niega am, is o are. La acción sigue con -ing.' }, who: ING, ask: [['Are you working?', '¿Estás trabajando?'], ["They aren't studying.", 'Ellos no están estudiando.']] },
};
export const FORM_NAMES = { af: 'Afirmación', neg: 'Negación', q: 'Pregunta', yes: 'Respuesta' };
// "s:You|v:are~n't" → [['s','You',''],['v','are',"n't"]], y la frase completa para oírla.
export const pieces = (row) => row.split('|').map((p) => { const k = p[0], [t, end = ''] = p.slice(2).split('~'); return [k, t, end]; });
export const phrase = (row) => row.split('|').map((p) => p.slice(2).replace('~', '')).join(' ');
