// Contenido de ejemplo del Gran Show de Jesi. Todo se puede cambiar desde el celu, en "Preparar".

export const GAMES = [
  ['equipos', 'Los equipos', 'Sorteo de los equipos'],
  ['jesi', '¿Cuánto conocés a Jesi?', 'Preguntas sobre la cumpleañera'],
  ['gral', 'La gran trivia', 'Mendoza, Argentina y cultura general'],
  ['feud', 'Cien mendocinos dijeron', 'Adivinen lo que respondió la mayoría'],
  ['mim', 'Dígalo con mímica', 'Uno actúa, su equipo adivina'],
  ['ref', 'Completá el refrán', 'El primero que lo termina, gana'],
  ['wheel', 'La ruleta de regalitos', 'Para el final, todos giran'],
  ['podio', 'El podio', 'Quién ganó la tarde']
];

// Terracota, olivo, cerámica azul, vino, ocre, lavanda
export const TEAM_NAMES = ['Los Olivos', 'Los Viñedos', 'Los Cipreses', 'Los Girasoles', 'Los Limoneros', 'Las Lavandas'];
export const TIME = 30; // segundos por pregunta

export const TEAM_COL = ['#b24a2a', '#5f7a2a', '#2f5d8a', '#7a1f3a', '#c4881c', '#6f5a9a'];

export const DEF = {
  teams: ['Los Olivos', 'Los Viñedos', 'Los Cipreses'],

  // Pregunta, correcta, incorrecta, incorrecta, incorrecta
  jesi: [
    ['¿Cuál es la comida favorita de Jesi?', 'Bife con lechuga o fideos blancos', 'Milanesa con puré', 'Ravioles con tuco', 'Pizza con fainá'],
    ['¿Qué es lo primero que hace Jesi a la mañana?', 'Correr para llegar a trabajar', 'Tomar mate tranquila', 'Mirar el celular en la cama', 'Desayunar café con tostadas'],
    ['Si Jesi tiene un día libre sorpresa, ¿qué hace?', 'Dormir', 'Salir de compras', 'Limpiar toda la casa', 'Visitar a la familia'],
    ['¿Qué postre no rechaza nunca?', 'Flan', 'Helado', 'Torta de chocolate', 'Panqueques con dulce de leche'],
    ['¿Adónde fue la primera salida de Jesi y Rober?', 'Al cine', 'A cenar', 'A tomar algo', 'A pasear al parque'],
    ['¿Qué es lo que más miedo le da a Jesi?', 'Que les pase algo a las personas que ama', 'Las arañas', 'Las tormentas', 'Las alturas'],
    ['¿Qué música pone Jesi para limpiar?', 'La Barra', 'Los Palmeras', 'Rodrigo', 'Abel Pintos'],
    ['¿A qué hora se duerme Jesi un día de semana?', 'A las 00', 'A las 22', 'A las 23', 'A la 1 o más tarde'],
    ['¿Qué es lo que más le molesta a Jesi?', 'Que la gente se pelee', 'Que lleguen tarde', 'Los platos sucios', 'Que la interrumpan'],
    ['Si Jesi pudiera viajar adonde quiera, ¿adónde iría?', 'A Europa', 'Al Caribe', 'A Bariloche', 'A Brasil'],
    ['¿Qué apodo le decían a Jesi de chica?', 'Flaca', 'Negrita', 'Chiqui', 'Colorada'],
    ['¿Qué quería ser Jesi cuando era chica?', 'Veterinaria', 'Maestra', 'Doctora', 'Peluquera'],
    ['¿Cuál fue el primer trabajo de Jesi?', 'Armado de bicicletas', 'Cajera de supermercado', 'Niñera', 'Moza en un bar'],
    ['¿Qué manía de Jesi conocen todos?', 'Ser controladora', 'Ordenar todo por colores', 'Revisar diez veces si cerró la puerta', 'Llegar siempre antes'],
    ['¿Cuál es el color preferido de Jesi?', 'Rojo', 'Azul', 'Violeta', 'Verde'],
    ['¿Cuál es el hobby secreto de Jesi?', 'Matar plantas', 'Tejer', 'Cocinar', 'Ver series']
  ],

  gral: [
    ['¿Cuál es la montaña más alta de América?', 'El Aconcagua', 'El Tupungato', 'El Mercedario', 'El Ojos del Salado'],
    ['¿Quién fundó la ciudad de Mendoza en 1561?', 'Pedro del Castillo', 'Pedro de Mendoza', 'Juan de Garay', 'José de San Martín'],
    ['¿Cómo se llama el viento caliente y seco que baja de la cordillera?', 'Zonda', 'Pampero', 'Sudestada', 'Mistral'],
    ['¿Cuál es la uva emblema de Mendoza?', 'Malbec', 'Torrontés', 'Merlot', 'Pinot noir'],
    ['¿Desde qué campamento salió el Ejército de los Andes?', 'El Plumerillo', 'Uspallata', 'Tupungato', 'Luján de Cuyo'],
    ['¿Cuántos departamentos tiene Mendoza?', '18', '12', '15', '24'],
    ['¿Sobre qué río está el dique Potrerillos?', 'Río Mendoza', 'Río Atuel', 'Río Tunuyán', 'Río Diamante'],
    ['¿En qué mes es el acto central de la Fiesta de la Vendimia?', 'Marzo', 'Enero', 'Febrero', 'Abril'],
    ['¿En qué año ganó Argentina su primer Mundial?', '1978', '1986', '1974', '1966'],
    ['¿Qué personaje de historieta creó Quino?', 'Mafalda', 'Patoruzú', 'Isidoro Cañones', 'Clemente'],
    ['¿Qué inventó Ladislao Biro?', 'La birome', 'El colectivo', 'El dulce de leche', 'Las huellas digitales'],
    ['¿Quién compuso el tango "Adiós Nonino"?', 'Astor Piazzolla', 'Carlos Gardel', 'Aníbal Troilo', 'Osvaldo Pugliese'],
    ['¿Cuál es la flor nacional argentina?', 'El ceibo', 'El jacarandá', 'El lapacho', 'La rosa'],
    ['¿Qué grupo grabó "Muchacha ojos de papel"?', 'Almendra', 'Sui Generis', 'Los Gatos', 'Soda Stereo']
  ],

  // Pregunta, [respuesta, puntos]...
  feud: [
    ['Algo que no puede faltar en un asado', [['Carne', 16], ['Vino', 11], ['Chorizo', 8], ['Ensalada', 6], ['Pan', 5], ['Fernet', 4]]],
    ['Algo que se lleva a un picnic al dique', [['Mate', 15], ['Sanguchitos', 11], ['Reposera', 8], ['Pelota', 6], ['Protector solar', 6], ['Sombrilla', 4]]],
    ['Una excusa para llegar tarde a un cumple', [['El tránsito', 15], ['Buscaba el regalo', 10], ['Me quedé dormido en la siesta', 9], ['No pasaba el micro', 7], ['Me perdí', 5], ['Los chicos', 4]]],
    ['Algo que dice siempre una abuela', [['Comé, que estás flaco', 17], ['Abrigate', 12], ['¿Y para cuándo el casamiento?', 8], ['En mi época…', 7], ['Llevate un táper', 6]]],
    ['Algo que se come en un cumple', [['Torta', 17], ['Sanguchitos de miga', 12], ['Papas fritas', 7], ['Empanadas', 6], ['Pizza', 5], ['Chizitos', 3]]],
    ['Algo típico de Mendoza', [['El vino', 15], ['La Vendimia', 11], ['El Aconcagua', 8], ['Las acequias', 6], ['El Zonda', 6], ['El Cerro de la Gloria', 4]]],
    ['Algo que se hace un domingo en familia', [['Asado', 17], ['Siesta', 11], ['Mirar fútbol', 9], ['Tomar mate', 7], ['Visitar a los abuelos', 6]]]
  ],

  mim: [
    'Película: Esperando la carroza', 'Película: Relatos salvajes', 'Película: Titanic', 'Película: Mi pobre angelito', 'Película: Rocky', 'Película: Tiburón', 'Película: Nueve reinas',
    'Oficio: Peluquera', 'Oficio: Bombero', 'Oficio: Dentista', 'Oficio: Cosechador de uva', 'Oficio: Panadero', 'Oficio: Mozo', 'Oficio: Pizzero', 'Oficio: Profesora de gimnasia',
    'Acción: Cebar mate', 'Acción: Cambiar un pañal', 'Acción: Prender el fuego del asado', 'Acción: Bailar cueca', 'Acción: Atrapar una mosca', 'Acción: Sacarse una selfie', 'Acción: Enhebrar una aguja', 'Acción: Estacionar en un lugar chiquito',
    'Acción: Soplar las velitas', 'Acción: Abrir un regalo que no te gustó', 'Oficio: Fotógrafo de casamiento', 'Película: El secreto de sus ojos',
    'Mendoza: Pisar uvas en la Vendimia', 'Mendoza: Subir al Aconcagua', 'Mendoza: Saltar la acequia', 'Mendoza: Llega el viento Zonda', 'Mendoza: Cerrar las ventanas porque cae granizo'
  ],

  ref: [
    ['Al que madruga', 'Dios lo ayuda'], ['No por mucho madrugar', 'amanece más temprano'], ['Más vale pájaro en mano', 'que cien volando'],
    ['En casa de herrero', 'cuchillo de palo'], ['A caballo regalado', 'no se le miran los dientes'], ['Camarón que se duerme', 'se lo lleva la corriente'],
    ['Perro que ladra', 'no muerde'], ['El que se fue a Sevilla', 'perdió su silla'], ['Dime con quién andas', 'y te diré quién eres'],
    ['Ojos que no ven', 'corazón que no siente'], ['Agua que no has de beber', 'déjala correr'], ['Del dicho al hecho', 'hay mucho trecho'],
    ['Quien mucho abarca', 'poco aprieta'], ['No hay mal', 'que por bien no venga'], ['Barriga llena', 'corazón contento'],
    ['Cuando el río suena', 'agua trae'], ['El que nace pa\' martillo', 'del cielo le caen los clavos'], ['Al mal tiempo', 'buena cara']
  ],

  people: ['Chiquita', 'Gaby', 'Gonza', 'Orlando', 'Marcelo', 'Miriam', 'Lucas', 'Mailen', 'Gise', 'Mari', 'Walter', 'Nancy', 'Cristina'],

  prizes: [
    'Lata de vino + prenda: un brindis para Jesi', 'Tableta de chocolate', 'Ferrero Rocher', 'Garrapiñada', 'Alfajorcitos', 'Vela aromática',
    'Lata de vino', 'Bolsa de caramelos', 'Taza + prenda: una anécdota con Jesi', 'Garrapiñada + prenda: imitar a alguien',
    'Rhodesia', 'Frasco de mermelada', 'Lata de vino', 'Bolsa de caramelos', 'Yerba', 'Tableta de chocolate', 'Alfajorcitos',
    'Botellita de agua + prenda: bailar 10 segundos', 'Planta de orégano', 'Planta de albahaca'
  ]
};
