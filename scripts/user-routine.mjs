const kg = (weight, reps = null) => ({ weight, unit: 'kg', reps })
const lb = (weight, reps = null) => ({ weight, unit: 'lb', reps })
const plates = (weight, reps = null) => ({ weight, unit: 'plates', reps })

export const routines = [
  {
    id: 'push',
    name: 'Push',
    description: 'Pecho, triceps y hombros',
    blocks: [
      {
        label: 'Press inclinado principal',
        muscle: 'chest',
        options: [
          { name: 'Press inclinado', search: 'incline bench press', defaultSets: 3, sets: [kg(110, 12), kg(110, 8)] },
          { name: 'Press inclinado con mancuernas', search: 'incline dumbbell press', sets: [kg(50, 10), kg(50, 8)] },
          { name: 'Press inclinado en maquina', search: 'leverage incline chest press', sets: [plates(3, 12), plates(3, 8), plates(2.5, null)] },
          { name: 'Press inclinado en Smith', search: 'smith machine incline bench press', sets: [kg(110, 12), kg(110, 8), kg(100, 10)] },
        ],
      },
      {
        label: 'Press de pecho secundario',
        muscle: 'chest',
        options: [
          { name: 'Chest press en maquina', search: 'machine bench press', sets: [lb(55, 10), kg(40, 14)] },
          { name: 'Press banca', search: 'barbell bench press', sets: [kg(160, 6), kg(150, 6), kg(140, 12)] },
          { name: 'Chest press maquina declinada', search: 'decline chest press', sets: [lb(220, 12), lb(220, null)] },
        ],
      },
      { label: 'Apertura de pecho', muscle: 'chest', options: [{ name: 'Pec fly', search: 'butterfly', sets: [lb(260, 14), lb(260, null)] }] },
      {
        label: 'Extension de triceps',
        muscle: 'triceps',
        options: [
          { name: 'Extension de triceps de pie', search: 'triceps pushdown', sets: [lb(200, 12), lb(200, 10)] },
          { name: 'Extension de triceps unilateral', search: 'single-arm cable triceps extension', sets: [lb(62.5, 12), lb(62.5, 8)] },
        ],
      },
      {
        label: 'Triceps tras nuca',
        muscle: 'triceps',
        options: [
          { name: 'Extension de triceps tras nuca', search: 'overhead triceps extension', sets: [lb(92.5, 8), lb(87, 12)] },
          { name: 'Extension unilateral tras nuca', search: 'one arm overhead triceps extension', sets: [lb(37, 6), lb(32, 10)] },
        ],
      },
      {
        label: 'Press JM',
        muscle: 'triceps',
        options: [
          { name: 'Press JM', search: 'jm press', sets: [kg(90, 10), kg(90, 8)] },
          { name: 'Press JM en maquina', search: 'close-grip bench press', sets: [lb(170, 12)] },
        ],
      },
      {
        label: 'Elevacion lateral',
        muscle: 'shoulders',
        options: [
          { name: 'Elevaciones laterales en cable', search: 'cable lateral raise', sets: [lb(32, 8), lb(27, 10)] },
          { name: 'Elevaciones laterales con mancuernas', search: 'side lateral raise', sets: [kg(20, 10), kg(14, null)] },
        ],
      },
      {
        label: 'Press de hombro',
        muscle: 'shoulders',
        options: [
          { name: 'Shoulder press en maquina', search: 'machine shoulder press', sets: [kg(90, 8), kg(80, 12)] },
          { name: 'Press de hombro con mancuernas', search: 'dumbbell shoulder press', sets: [kg(40, 12), kg(40, 10)] },
        ],
      },
    ],
  },
  {
    id: 'pull',
    name: 'Pull',
    description: 'Espalda, biceps y antebrazos',
    blocks: [
      { label: 'Jalon vertical', muscle: 'lats', options: [{ name: 'Jalon al pecho agarre neutro', search: 'close-grip front lat pulldown', notes: 'Usar straps. Intentar un mayor peso.', sets: [lb(205, 10), lb(190, 10), lb(190, 8)] }] },
      {
        label: 'Remo principal',
        muscle: 'back',
        options: [
          { name: 'Remo con barra', search: 'bent over barbell row', notes: 'Usar straps.', sets: [kg(110, 12), kg(110, 8), kg(100, 12)] },
          { name: 'Remo en maquina', search: 'seated cable rows', sets: [lb(190, 10), lb(199, 8)] },
        ],
      },
      { label: 'Espalda alta', muscle: 'back', options: [{ name: 'Remo en maquina espalda alta', search: 'lever high row', sets: [lb(200, 10), lb(200, 8), lb(190, 10)] }] },
      { label: 'Aislamiento dorsal', muscle: 'lats', options: [{ name: 'Pull over en polea', search: 'straight-arm pulldown', sets: [lb(60, 12), lb(60, 10)] }] },
      {
        label: 'Deltoide posterior',
        muscle: 'shoulders',
        options: [
          { name: 'Posteriores en pec fly', search: 'reverse machine flyes', sets: [lb(140, 10), lb(140, null)] },
          { name: 'Posteriores en cable', search: 'cable rear delt fly', sets: [lb(null, null), lb(null, null)] },
        ],
      },
      {
        label: 'Curl de biceps inicial',
        muscle: 'biceps',
        options: [
          { name: 'Curl Bayesian', search: 'cable curl', sets: [lb(50, 7), lb(45, 10)] },
          { name: 'Maquina de biceps', search: 'preacher curl machine', sets: [lb(140, 10), lb(140, 8)] },
        ],
      },
      { label: 'Predicador', muscle: 'biceps', options: [{ name: 'Predicador con barra Z', search: 'ez-bar preacher curl', sets: [kg(42, 10), kg(42, 8), kg(30, null)], notes: 'Ultima serie al fallo.' }] },
      {
        label: 'Curl con barra',
        muscle: 'biceps',
        options: [
          { name: 'Curl con barra en polea', search: 'standing biceps cable curl', sets: [lb(95, 12), lb(95, 8)] },
          { name: 'Curl con barra Z', search: 'ez-bar curl', sets: [kg(60, 6), kg(50, 10)] },
        ],
      },
      { label: 'Flexion de antebrazo', muscle: 'forearms', options: [{ name: 'Curl de antebrazo en polea', search: 'cable wrist curl', sets: [lb(62, 12), kg(62, 8)] }] },
      {
        label: 'Curl prono',
        muscle: 'forearms',
        options: [
          { name: 'Curl prono con mancuernas', search: 'hammer curls', sets: [kg(32, 12), kg(32, 8)] },
          { name: 'Curl prono unilateral en polea', search: 'one arm cable curl', sets: [lb(52.5, 14), lb(52.5, 10)] },
        ],
      },
      {
        label: 'Curl inverso de antebrazo',
        muscle: 'forearms',
        options: [
          { name: 'Curl inverso de antebrazo', search: 'reverse barbell curl', sets: [lb(47.5, 12), lb(47.5, 8)] },
          { name: 'Curl inverso unilateral en polea', search: 'reverse grip cable curl', sets: [lb(27, 8), kg(23, null)] },
        ],
      },
    ],
  },
  {
    id: 'legs',
    name: 'Legs',
    description: 'Piernas, gluteos, gemelos y abdomen',
    blocks: [
      {
        label: 'Curl femoral',
        muscle: 'hamstrings',
        options: [
          { name: 'Curl femoral acostado', search: 'lying leg curls', defaultSets: 3, sets: [lb(170, 8), lb(160, 10)] },
          { name: 'Curl femoral sentado', search: 'seated leg curl', sets: [lb(130, 8), lb(120, 8)] },
        ],
      },
      {
        label: 'Movimiento principal de cuadriceps',
        muscle: 'quadriceps',
        options: [
          { name: 'Sentadilla en Smith', search: 'smith machine squat', sets: [kg(130, 2), kg(125, 8)] },
          { name: 'Hack squat', search: 'hack squat', sets: [kg(120, 10), kg(120, 8), kg(100, 12)] },
          { name: 'Prensa de piernas', search: 'leg press', sets: [plates(6, 14), plates(6, 10)] },
        ],
      },
      { label: 'Gluteo', muscle: 'glutes', options: [{ name: 'Hip thrust', search: 'barbell hip thrust', sets: [plates(2, 12), plates(2, 10)] }] },
      { label: 'Cadena posterior', muscle: 'hamstrings', options: [{ name: 'Peso muerto', search: 'barbell deadlift', sets: [kg(130, 6), kg(120, 10), kg(100, 14)] }] },
      { label: 'Extension de cuadriceps', muscle: 'quadriceps', options: [{ name: 'Extension de cuadriceps', search: 'leg extensions', sets: [lb(200, 12), lb(200, 10)] }] },
      { label: 'Abductores', muscle: 'abductors', options: [{ name: 'Abductores en maquina', search: 'thigh abductor', sets: [lb(170, 10)] }] },
      { label: 'Aductores', muscle: 'adductors', options: [{ name: 'Aductores en maquina', search: 'thigh adductor', sets: [lb(160, 12)] }] },
      { label: 'Gemelos', muscle: 'calves', options: [{ name: 'Gemelo en maquina', search: 'standing calf raises', sets: [lb(240, 12), lb(120, 8), lb(120, null)] }] },
      { label: 'Abdomen', muscle: 'abdominals', options: [{ name: 'Abs crunch en maquina', search: 'cable crunch', defaultSets: 2, sets: [lb(160, 12), lb(140, 8), lb(140, 8)] }] },
    ],
  },
]
