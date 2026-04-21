export const ASSET_CATEGORIES = [
  { code: '2.01', name: 'Maquinaria y Otros Equipos de Construcción' },
  { code: '2.02', name: 'Mobiliario y Equipos de Oficina' },
  { code: '2.03', name: 'Equipos de Computación' },
  { code: '2.04', name: 'Equipos Médicos y de Laboratorio' },
  { code: '2.05', name: 'Vehículos y Equipos de Transporte' },
  { code: '2.06', name: 'Equipos de Comunicación' },
  { code: '2.07', name: 'Equipos Agrícolas' },
  { code: '2.08', name: 'Otras Maquinarias y Equipos' },
];

export const ASSET_STATUSES = ['Bueno', 'Regular', 'Malo'];

// Estructura según Pub 21, vida útil estimada en años para la depreciación de línea recta
export const USEFUL_LIFE_YEARS = {
  '2.01': 10,
  '2.02': 10,
  '2.03': 4,
  '2.04': 8,
  '2.05': 5,
  '2.06': 5,
  '2.07': 10,
  '2.08': 8,
};
