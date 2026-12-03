// Eventos aleatorios. Cada opción es una lista de operaciones que interpreta src/run/run.js:
//   { gold: n }                 suma (o resta) oro
//   { addCard: id }             añade una carta al mazo
//   { addRandomCard: rareza }   añade una carta aleatoria de esa rareza
//   { relic: id | 'random' }    da una reliquia
//   { upgradeRandom: n }        mejora n cartas al azar
//   { upgradeChosen: true }     el jugador elige una carta a mejorar
//   { removeChosen: true }      el jugador elige una carta a quitar
//   { healInjuries: n }         quita n Lesiones (99 = todas)
//   { nextHeat: n }             Heat extra al empezar el próximo combate
//   { chance: p, success: [...], fail: [...] }
// `requires: { gold: n }` desactiva la opción si no llegas.

export const EVENTS = Object.freeze([
  {
    id: 'promoter', title: 'El Promotor Sin Escrúpulos', art: '💼',
    text: 'Un promotor de mirada sospechosa te ofrece una bolsa extra a cambio de pelear esta noche en un show de pueblo, sin colchonetas.',
    choices: [
      { label: 'Aceptar el dinero', detail: '+75 oro. Recibes 1 Lesión.', ops: [{ gold: 75 }, { addCard: 'injury' }] },
      { label: 'Rechazar', detail: 'No pasa nada.', ops: [] },
    ],
  },
  {
    id: 'fan', title: 'Un Fan Entregado', art: '📸',
    text: 'Un chaval con tu camiseta te espera a la salida del pabellón. Te mira como si fueras el campeón del mundo.',
    choices: [
      { label: 'Entrenar con él un rato', detail: 'Mejora 1 carta al azar.', ops: [{ upgradeRandom: 1 }] },
      { label: 'Venderle merchandising', detail: '+35 oro.', ops: [{ gold: 35 }] },
    ],
  },
  {
    id: 'locker_chair', title: 'La Taquilla de Butcher', art: '🪑',
    text: 'La taquilla de Butcher Bones está abierta. Dentro hay de todo… y él no anda lejos.',
    choices: [
      { label: 'Rebuscar en su taquilla', detail: 'Consigues una reliquia al azar. Recibes 1 Lesión si te pilla.', ops: [{ relic: 'random' }, { addCard: 'injury' }] },
      { label: 'Dejarla donde está', detail: 'Mejor no enfadar a nadie.', ops: [] },
    ],
  },
  {
    id: 'old_coach', title: 'El Viejo Entrenador', art: '🧓',
    text: 'Un entrenador legendario, ya retirado, se ofrece a pasar una tarde contigo en el gimnasio.',
    choices: [
      { label: 'Clase técnica', detail: 'Mejora 1 carta a tu elección.', ops: [{ upgradeChosen: true }] },
      { label: 'Fisioterapia', detail: 'Cura todas tus Lesiones.', ops: [{ healInjuries: 99 }] },
    ],
  },
  {
    id: 'backstage_bet', title: 'Apuesta en Backstage', art: '🎲',
    text: 'Los técnicos de luces apuestan sobre el combate estelar. Te dejan entrar en la porra.',
    choices: [
      { label: 'Apostar 40 oro', detail: '50 %: ganas 100 oro.', requires: { gold: 40 },
        ops: [{ gold: -40 }, { chance: 0.5, success: [{ gold: 100 }], fail: [] }] },
      { label: 'Pasar', detail: 'No pasa nada.', ops: [] },
    ],
  },
  {
    id: 'crowd_chant', title: 'El Público Corea Tu Nombre', art: '📣',
    text: 'Al pasar por el pasillo de entrada, el pabellón entero empieza a corear tu nombre.',
    choices: [
      { label: 'Venirte arriba', detail: 'Empiezas el próximo combate con +20 Heat.', ops: [{ nextHeat: 20 }] },
      { label: 'Saludar con humildad', detail: 'Añade un Kick Out a tu mazo.', ops: [{ addCard: 'kick_out' }] },
    ],
  },
  {
    id: 'shady_doctor', title: 'Un Médico Poco Fiable', art: '💉',
    text: 'Un tipo con bata y gafas de sol jura que puede quitarte cualquier dolor «con un pinchacito».',
    choices: [
      { label: 'Dejarte pinchar (30 oro)', detail: 'Quita 1 carta a tu elección.', requires: { gold: 30 }, ops: [{ gold: -30 }, { removeChosen: true }] },
      { label: 'Salir corriendo', detail: 'No pasa nada.', ops: [] },
    ],
  },
  {
    id: 'interview', title: 'Entrevista en Backstage', art: '🎙️',
    text: 'Una reportera te pone el micro delante justo antes de salir al ring. Todo el pabellón lo ve en la pantalla gigante.',
    choices: [
      { label: 'Provocar al rival', detail: 'Empiezas el próximo combate con +25 Heat. Recibes 1 Lesión del cabreo que te llevas.', ops: [{ nextHeat: 25 }, { addCard: 'injury' }] },
      { label: 'Hablar de tu entrenamiento', detail: 'Mejora 1 carta al azar.', ops: [{ upgradeRandom: 1 }] },
    ],
  },
  {
    id: 'gym', title: 'Gimnasio 24 Horas', art: '🏋️',
    text: 'Un gimnasio de barrio abierto toda la noche. El dueño te reconoce y te ofrece una sesión… previo pago.',
    choices: [
      { label: 'Sesión completa (50 oro)', detail: 'Mejora 2 cartas al azar.', requires: { gold: 50 }, ops: [{ gold: -50 }, { upgradeRandom: 2 }] },
      { label: 'Solo estiramientos', detail: 'Cura 1 Lesión.', ops: [{ healInjuries: 1 }] },
    ],
  },
  {
    id: 'autographs', title: 'Firma de Autógrafos', art: '✍️',
    text: 'La cola de fans da la vuelta a la manzana. Podrías quedarte toda la tarde… o escaparte a descansar.',
    choices: [
      { label: 'Firmar toda la tarde', detail: '+60 oro. Recibes 1 Lesión (la muñeca no perdona).', ops: [{ gold: 60 }, { addCard: 'injury' }] },
      { label: 'Firmar un rato', detail: '+25 oro.', ops: [{ gold: 25 }] },
    ],
  },
]);
