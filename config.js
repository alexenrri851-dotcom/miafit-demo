/* MIA FIT · demo. TODOS los datos editables viven aquí.
   Lo que no está confirmado por el cliente lleva PENDIENTE o una marca «confirmar». */
export const PENDIENTE = 'Pendiente de MIA FIT';

export const BRAND = { name: 'MIA FIT', city: 'Tavernes Blanques, Valencia', lema: ['Fuerza con ', 'clase', '. Alma de ', 'familia', '.'] };

export const CONTACT = {
  phoneText: '961 85 19 94',
  phoneTel: 'tel:+34961851994',
  address: 'Av. de les Corts Valencianes, 128, 46016 Tavernes Blanques, Valencia',
  addressShort: 'Av. de les Corts Valencianes, 128',
  addressCity: '46016 Tavernes Blanques, Valencia',
  instagramUrl: 'https://www.instagram.com/miafit___/',
  instagramHandle: '@miafit___',
  mapsUrl: 'https://maps.app.goo.gl/DrfVSzpwc5DnV9Fb8',   // el enlace que dio Alex; sirve para «Cómo llegar» y «Ver reseñas»
  email: PENDIENTE,
};

// La lógica existe; el botón queda oculto hasta que el cliente confirme el número.
export const WHATSAPP = { enabled: false, number: PENDIENTE, text: 'Hola, quiero información de MIA FIT.' };

export const HOURS = {
  rows: [['Lunes a viernes', '7:00 a 22:00'], ['Sábados', '8:00 a 14:00'], ['Domingos y festivos', PENDIENTE]],
  note: 'Horario del cartel de septiembre de 2026. Pendiente de confirmar.',
};

export const BOOKING_TODAY = 'Hoy se reserva por mensaje privado en Instagram, por teléfono o en recepción.';

export const TARIFAS_NOTE = 'Tarifas publicadas en Instagram en septiembre de 2026. Confirmar antes de publicar.';
export const TARIFAS = {
  gym: [
    { name: 'Gym', rows: [['1 mes', '30 €'], ['3 meses', '85 €'], ['Anual', '300 €']], foot: '¹' },
    { name: 'Gym + clases', rows: [['1 mes', '35 €'], ['3 meses', '100 €'], ['Anual', '300 €']], foot: '¹' },
  ],
  disciplinas: [
    { name: 'Boxeo', price: '40 €/mes', foot: '*' },
    { name: 'Boxeo Junior (12 a 18 años)', price: '35 €/mes' },
    { name: 'MMA', price: '45 €/mes', foot: '*' },
  ],
  kids: { name: 'Kids (Boxeo, MMA y Dance, de 4 a 12 años)', rows: [['1 día a la semana', '20 €/mes'], ['2 días a la semana', '25 €/mes']] },
  premium: [['Dieta y rutina con seguimiento semanal', '20 €/mes'], ['Entrenamiento personal de musculación', '20 €/sesión'], ['Clases privadas de boxeo', '20 €/sesión']],
  notes: ['¹ Incluye clases, excepto Boxeo y MMA.', '* Boxeo y MMA incluyen la sala de musculación.'],
};

// Familias y disciplinas. Las descripciones son genéricas («qué es»), sin promesas ni cifras.
export const FAMILIES = [
  { id: 'musculacion', name: 'Musculación', line: 'La sala de pesas y las sesiones guiadas de Fit-Muscle.', members: ['Fit-Muscle'] },
  { id: 'dirigidas', name: 'Clases dirigidas', line: 'Sesiones en grupo con monitor, de ritmo suave a intenso.', members: ['Spinning', 'Cubbá', 'Pilates', 'Pilates Fit', 'Mantenimiento', 'Funcional', 'Cross Training', 'Team Running'] },
  { id: 'combate', name: 'Boxeo y MMA', line: 'Técnica de golpeo y de suelo, con el ring de la sala.', members: ['Boxeo', 'MMA', 'Close Combat'] },
  { id: 'junior', name: 'Junior y kids', line: 'Clases por edades: kids de 4 a 12 años y junior de 12 a 18.', members: ['Boxeo Kids', 'MMA Kids', 'Dance Style Kids', 'Boxeo Junior'] },
];
// Descripciones de disciplinas.
export const DISCIPLINES = {
  'Fit-Muscle': 'Sesión guiada de pesas y trabajo muscular.',
  'Mantenimiento': 'Sesión suave para moverte con regularidad.',
  'Spinning': 'Ciclismo indoor en grupo, con música.',
  'Cubbá': 'Baile en grupo con ritmos latinos.',
  'Pilates': 'Ejercicio de bajo impacto: control, respiración y postura.',
  'Pilates Fit': 'Pilates con un ritmo más dinámico.',
  'Funcional': 'Circuitos de ejercicios variados que usan todo el cuerpo.',
  'Cross Training': 'Entrenamiento variado que mezcla fuerza y cardio.',
  'Team Running': 'Salir a correr en grupo.',
  'Boxeo': 'Técnica de golpeo con guantes, en el ring y con sacos.',
  'MMA': 'Artes marciales mixtas: golpeo, agarres y suelo.',
  'Close Combat': 'Defensa y combate cuerpo a cuerpo.',
  'Boxeo Kids': 'Boxeo adaptado a niños, con juego y respeto.',
  'MMA Kids': 'Artes marciales para niños, con ejercicios lúdicos.',
  'Dance Style Kids': 'Baile para niños con distintos estilos.',
  'Boxeo Junior': 'Boxeo para jóvenes de 12 a 18 años.',
};
export const AGES = { kids: 'De 4 a 12 años', junior: 'De 12 a 18 años' };

export function familyOf(cls) { return FAMILIES.find(f => f.members.includes(cls)); }

// Parrilla del cartel de septiembre de 2026. Cada día lleva la lista de clases de esa franja
// (en el cartel, «A / B» son dos clases en la misma franja). Días: L M X J V.
export const SCHEDULE_NOTE = 'Horario publicado en septiembre de 2026. Confirmar la temporada.';
export const DAYS = [['L', 'Lunes'], ['M', 'Martes'], ['X', 'Miércoles'], ['J', 'Jueves'], ['V', 'Viernes']];
export const SCHEDULE = [
  { t: '8:00-9:00', d: { L: ['Fit-Muscle'], X: ['Fit-Muscle'] } },
  { t: '8:30-9:30', d: { M: ['Mantenimiento'], V: ['Mantenimiento'] } },
  { t: '9:30-10:30', d: { L: ['Fit-Muscle'], M: ['Spinning', 'Cubbá'], X: ['Fit-Muscle'], J: ['Spinning', 'Cubbá'], V: ['Fit-Muscle'] } },
  { t: '11:00-12:00', d: { L: ['Pilates'], M: ['Boxeo'], X: ['Pilates'], J: ['Boxeo'], V: ['Pilates Fit'] } },
  { t: '14:15-15:15', d: { L: ['Spinning'], M: ['Fit-Muscle'], X: ['Spinning'], J: ['Fit-Muscle'], V: ['Spinning'] } },
  { t: '17:00-18:00', d: { L: ['Cubbá', 'MMA'], M: ['MMA'], X: ['Cubbá', 'MMA'], J: ['MMA'], V: ['MMA'] } },
  { t: '18:00-19:00', d: { L: ['Dance Style Kids', 'Boxeo Kids'], M: ['Pilates Fit', 'MMA Kids'], X: ['Dance Style Kids', 'Boxeo Kids'], J: ['Pilates Fit', 'MMA Kids'] } },
  { t: '19:00-20:00', d: { L: ['Funcional', 'Boxeo Junior'], M: ['Spinning', 'Cross Training'], X: ['Funcional', 'Boxeo Junior'], J: ['Spinning', 'Cross Training'], V: ['Fit-Muscle'] } },
  { t: '20:00-21:00', d: { L: ['Boxeo'], M: ['Spinning', 'Close Combat'], X: ['Boxeo'], J: ['Spinning', 'Close Combat'] } },
  { t: '20:15-21:15', d: { M: ['Team Running'], J: ['Team Running'] } },
];

// Equipamiento: solo lo que se ve en las fotos reales. Lo demás son huecos de foto pendiente.
export const GEAR = [
  { id: 'ring', name: 'Ring de boxeo', text: 'Un ring en la propia sala, con suelo de tatami alrededor.', photo: 'img/reel-2026-10-06.webp', alt: 'Un chico boxea con vendas rojas junto al ring de la sala de MIA FIT.' },
  { id: 'cardio', name: 'Zona cardio', text: 'Bicicleta de aire junto al ring.', photo: 'img/reel-2026-10-08.webp', alt: 'Un socio entrena en una bicicleta de aire, con el ring y fotos enmarcadas al fondo.' },
  { id: 'sala', name: 'Sala de musculación', text: PENDIENTE + ': fotos y descripción.', photo: null },
  { id: 'sacos', name: 'Sacos de boxeo', text: PENDIENTE + ': fotos y descripción.', photo: null },
];
export const GALLERY_SLOTS = 3;

export const FORM_DEMO_NOTE = 'Demo: este formulario no envía nada.';

// --- Acceso y portal (SOLO DEMOSTRACIÓN) ---
export const DEMO_USER = { email: 'socio.demo@miafit.example', password: 'MIAFIT-Demo-2026!', name: 'Socio Demo' };
export const PLAN_DEMO = { name: 'Gym + clases', since: 'Alta de ejemplo', renewal: 'Renovación ficticia: 1 de enero', price: '35 €/mes (tarifa publicada)' };
export const ROUTINES = [
  { id: 'r1', name: 'Rutina A · parte superior', items: [['Press de banca', '4 × 8'], ['Remo con mancuerna', '4 × 10'], ['Press militar', '3 × 10']] },
  { id: 'r2', name: 'Rutina B · parte inferior', items: [['Sentadilla', '4 × 8'], ['Peso muerto rumano', '3 × 10'], ['Zancadas', '3 × 12']] },
  { id: 'r3', name: 'Rutina C · cuerpo completo', items: [['Dominadas asistidas', '3 × 8'], ['Fondos', '3 × 10'], ['Plancha', '3 × 40 s']] },
];
export const ROUTINE_NOTE = 'Rutinas de ejemplo, editables. No sustituyen la indicación de un monitor.';
export const ACCESS_TEXT = 'Hoy se entra con la tarjeta física. El acceso con el móvil dependerá del lector y del proveedor que tenga el gimnasio; por ejemplo, Google Wallet o HID Mobile Access necesitan un lector compatible y el alta del proveedor.';
// Preguntas frecuentes de demostración.
export const FAQ = [
  { p: '¿Cómo veo los horarios?', r: 'En «Horarios y clases» tienes la parrilla por días. El horario de apertura y la temporada se confirman en recepción.' },
  { p: '¿Cómo me apunto a una clase?', r: 'En esta demo pulsas «Reservar plaza» y se muestra una confirmación local. Hoy las reservas reales van por Instagram, teléfono o recepción.' },
  { p: '¿Qué es una clase dirigida?', r: 'Una sesión en grupo guiada por un monitor, que marca los ejercicios y el ritmo.' },
  { p: '¿Cómo entro al gimnasio?', r: 'Hoy se entra con la tarjeta física. El acceso con el móvil depende de lo que decida el gimnasio.' },
  { p: '¿Cómo cambio mis datos?', r: 'En «Perfil». En esta demo los datos son de ejemplo y se quedan en este navegador.' },
  { p: '¿Cómo contacto con el gimnasio?', r: 'Llamando al ' + CONTACT.phoneText + ', por mensaje privado en Instagram o en recepción.' },
];
