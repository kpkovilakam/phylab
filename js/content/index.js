// Chapter list. `load` returns the chapter's lesson module; chapters without one show "Coming soon".
export const CHAPTERS = [
  { n: 1, title: 'Refraction of Light', topics: ['Speed of light in different medium', 'Refraction of light', 'Total internal reflection'], load: () => import('./ch1.js') },
  { n: 2, title: 'Equations of Motion', topics: ['Distance & Displacement', 'Velocity & Time', 'Acceleration'], load: () => import('./ch2.js') },
  { n: 3, title: 'Laws of Motion', topics: ["Newton's first law of motion", "Newton's second law of motion", "Newton's third law of motion"], load: () => import('./ch3.js') },
  { n: 4, title: 'Gravitation', topics: ['Universal law of gravitation', 'Mass and weight', 'Acceleration due to gravity'], load: () => import('./ch4.js') },
  { n: 5, title: 'Buoyant Force', topics: ['Buoyant force', 'Archimedes’ principle', 'Principle of floatation'], load: () => import('./ch5.js') },
  { n: 6, title: 'Work and Energy', topics: ['Potential energy', 'Kinetic energy', 'Power'], load: () => import('./ch6.js') },
  { n: 7, title: 'Electric Current', topics: ['Conductors and insulators', 'Ohm’s law', 'Series and parallel'], load: () => import('./ch7.js') },
  { n: 8, title: 'Sound', topics: ['Propagation of sound', 'Speed of sound', 'Echo'], load: () => import('./ch8.js') },
];
