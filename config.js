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
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=MIA+FIT+Av.+de+les+Corts+Valencianes+128+Tavernes+Blanques',   // abre la ruta en Google Maps
  email: PENDIENTE,
};

// PENDIENTE: número de WhatsApp de MIA FIT (formato 34XXXXXXXXX)
// Un solo sitio para toda la web. Con el número vacío no se crea ningún enlace falso: el botón sale desactivado.
export const WHATSAPP = { number: '', message: 'Hola, quería información sobre MIA FIT y la primera clase.' };

// Portada: fotogramas del vídeo en img/escena/f001.webp… (ver README). impact = parte del recorrido donde cae el golpe. Si falla, 3D y después la foto (placeholder).
export const ESCENA = { mode: 'frames', frames: 121, impact: .15, ready: true, placeholder: 'img/reel-2026-10-06.webp' };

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
// Borradores de una IA gratuita (copy-ia.json), revisados y recortados.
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

// Equipamiento: solo zonas que SE VEN en las fotos (sin marcas, modelos ni cantidades). Fuentes en img/FUENTES.md.
const ph = (src, w, h, alt) => ({ src: 'img/' + src + '.webp', w, h, alt });
export const ZONAS = [
  { id: 'musculacion', name: 'Sala de musculación', text: 'Máquinas de placas y de discos, en una sala amplia con suelo de parqué y de goma.',
    photos: [ph('sala-maquina-placas', 720, 1280, 'Máquinas guiadas de placas en la sala de musculación de MIA FIT.'), ph('sala-maquinas-discos', 720, 1280, 'Máquinas de discos con respaldos y asideros en la sala de musculación.'), ph('sala-fila-maquinas', 720, 1280, 'Fila de máquinas de musculación junto a un banco, sin nadie entrenando.'), ph('sala-maquinas-parquet', 720, 1280, 'Máquinas de placas y bicicletas estáticas sobre suelo de parqué.')] },
  { id: 'libre', name: 'Peso libre', text: 'Mancuernas, bancos, racks y discos para el trabajo de fuerza con peso libre.',
    photos: [ph('sala-mancuernas', 1200, 1698, 'Estante de mancuernas y bancos en la zona de peso libre.'), ph('sala-bancos', 720, 1280, 'Fila de bancos ajustables sobre suelo de goma.'), ph('sala-racks', 720, 1280, 'Rack con discos y poleas en la zona de peso libre.'), ph('sala-discos', 720, 1280, 'Barra, discos y estructura de rack en primer plano.')] },
  { id: 'funcional', name: 'Funcional y cross training', text: 'Una estructura amarilla y negra con barras y anillas, sobre suelo de goma.',
    photos: [ph('zona-funcional', 1080, 1080, 'Estructura de funcional y cross training, amarilla y negra.'), ph('sala-funcional', 720, 1280, 'Estructura de funcional con discos apilados a un lado.')] },
  { id: 'cardio', name: 'Cardio y spinning', text: 'Bicicletas de spinning en la propia sala, junto a las máquinas.',
    photos: [ph('sala-spinning', 720, 1280, 'Bicicletas de spinning en primer plano y máquinas al fondo.')] },
  { id: 'ring', name: 'Ring y boxeo', text: 'Un ring en la propia sala, con suelo de tatami alrededor.',
    photos: [ph('reel-2026-10-06', 361, 640, 'Un chico boxea con vendas rojas junto al ring de la sala de MIA FIT.'), ph('reel-2026-10-08', 360, 640, 'Bicicleta de aire junto al ring, con fotos enmarcadas al fondo.')] },
];
// Galería de «El gimnasio» y fachada de «Cómo llegar»
export const GALERIA = [ph('fachada', 1600, 720, 'Fachada de MIA FIT con el rótulo y la puerta de entrada.'), ph('sala-sala-amplia', 720, 1280, 'La sala amplia de MIA FIT, con mancuernas al fondo y luz cálida.')];
// Nota pública de Google Maps (ficha del enlace de Maps). Sin citas: las reseñas que se enseñen las elige MIA FIT.
export const RESENAS = { nota: '4,6', total: 56, fecha: '5 de diciembre de 2026' };
// Fragmentos literales de reseñas públicas de Google Maps (4 y 5 estrellas), consultadas el 5-12-2026. Nombre con inicial.
// Pendiente de que MIA FIT confirme que quiere mostrarlas. Es una selección: la nota media incluye también las negativas.
export const CITAS = [
  ['Raul S.', 5, 'hace 4 días', 'Gimnasio clásico de barrio dónde la gente saluda y se respira buen ambiente.'],
  ['Jordi L.', 5, 'hace 11 meses', 'Se nota mucho la diferencia en cuanto al personal y la comunidad respecto de un gimnasio comercial.'],
  ['Medina K.', 5, 'hace 5 meses', 'Gimnasio top, completo, infinidad de actividades y máquinas, Jose un crack con el boxeo'],
  ['Daniela', 4, 'hace un año', 'Las instalaciones están siempre limpias y el personal es amable y dispuesto a ayudar en todo momento.'],
  ['Iván B.', 5, 'hace un año', 'Gimnasio bastante grande y acogedor, lo que lo hace más familiar. Monitores agradables y atentos'],
  ['Juan M.', 5, 'hace un año', 'Un lugar donde te tratan como tu familia... y muy buen ambiente'],
  ['Esther N.', 5, 'hace 4 años', 'Super limpios y súper buen trato, las clases son una caña'],
  ['Idoia S.', 5, 'hace 4 años', 'Gimnasio bien ubicado, a un paso de Valencia, con muchas actividades'],
  ['Aarón B.', 5, 'hace 4 años', 'Increíble el buen rollo del equipo de entrenadores.'],
  ['Mariano E.', 5, 'hace 4 años', 'Atención espectacular, atentos y amables al 100%. Todo muy limpio.'],
  ['MrCoolFunk', 5, 'hace 4 años', 'destacar las clases de boxeo dirigidas de un modo tecnico y personalizado'],
  ['Jose R.', 5, 'hace 2 años', 'Gimnasio de toda la vida, hierros y ambiente sano.'],
];
export const CERCA = ['Alboraya', 'Almàssera', 'Orriols', 'Torrefiel'];     // zonas cercanas (geografía pública)

export const FORM_DEMO_NOTE = 'Demo: este formulario no envía nada.';

// --- Acceso y portal (SOLO DEMOSTRACIÓN) ---
export const DEMO_USER = { email: 'socio.demo@miafit.example', password: 'MIAFIT-Demo-2026!', name: 'Socio Demo' };
export const PLAN_DEMO = { name: 'Gym + clases', since: 'Alta de ejemplo', renewal: 'Renovación ficticia: 1 de enero', price: '35 €/mes (tarifa publicada)' };
// Rutina de ejemplo: claves de EJERCICIOS (ver más abajo). «Restaurar ejemplo» vuelve a esta.
export const ROUTINE_EXAMPLE = { id: 'ejemplo', name: 'Rutina de ejemplo', items: [['sentadilla', '3 × 10'], ['press_banca', '3 × 10'], ['remo_mancuerna', '3 × 12'], ['press_militar', '3 × 10'], ['plancha', '3 × 40 s']] };
export const ROUTINE_NOTE = 'Rutinas de ejemplo, editables. No sustituyen la indicación de un monitor.';
export const EJERCICIOS_AVISO = 'Ejemplos orientativos. Consulta la técnica con un entrenador. No es consejo médico ni un plan personalizado.';
export const ACCESS_TEXT = 'Hoy se entra con la tarjeta física. El acceso con el móvil dependerá del lector y del proveedor que tenga el gimnasio; por ejemplo, Google Wallet o HID Mobile Access necesitan un lector compatible y el alta del proveedor.';
// Borrador de IA gratuita revisado: se quitó lo que inventaba (guantes del gimnasio, botones, políticas).
export const FAQ = [
  { p: '¿Cómo veo los horarios?', r: 'En «Horarios y clases» tienes la parrilla por días. El horario de apertura y la temporada se confirman en recepción.' },
  { p: '¿Cómo me apunto a una clase?', r: 'En esta demo pulsas «Reservar plaza» y se muestra una confirmación local. Hoy las reservas reales van por Instagram, teléfono o recepción.' },
  { p: '¿Qué es una clase dirigida?', r: 'Una sesión en grupo guiada por un monitor, que marca los ejercicios y el ritmo.' },
  { p: '¿Cómo entro al gimnasio?', r: 'Hoy se entra con la tarjeta física. El acceso con el móvil depende de lo que decida el gimnasio.' },
  { p: '¿Cómo cambio mis datos?', r: 'En «Perfil». En esta demo los datos son de ejemplo y se quedan en este navegador.' },
  { p: '¿Cómo contacto con el gimnasio?', r: 'Llamando al ' + CONTACT.phoneText + ', por mensaje privado en Instagram o en recepción.' },
];

// «Antes de venir»: solo datos ya confirmados en esta web; nada de políticas inventadas.
export const ANTES = [
  { p: '¿Cómo se reserva?', r: BOOKING_TODAY },
  { p: '¿Cuándo abren?', r: 'Lunes a viernes de 7:00 a 22:00 y sábados de 8:00 a 14:00, según el cartel de septiembre de 2026. Domingos y festivos: pendiente de confirmar.' },
  { p: '¿Hay clases para niños y jóvenes?', r: 'Sí: kids de 4 a 12 años (Boxeo, MMA y Dance Style) y Boxeo Junior de 12 a 18 años. Mira los días en el horario.' },
  { p: '¿Cuánto cuesta?', r: 'Las tarifas publicadas están en esta web. Confirma las de la temporada actual con el gimnasio.' },
];
