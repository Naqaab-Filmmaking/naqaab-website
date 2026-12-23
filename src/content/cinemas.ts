/** Where someone belongs in cinema. `word` is how its audience writes "cinema"; `films` are search suggestions. */
export type Cinema = { id: string; name: string; language: string; word: string; films: string[] };

export const cinemas: Cinema[] = [
  { id: "bollywood", name: "Bollywood", language: "Hindi", word: "सिनेमा", films: ["3 Idiots", "Dangal", "Lagaan", "Gangs of Wasseypur"] },
  { id: "hollywood", name: "Hollywood", language: "English", word: "Cinema", films: ["Interstellar", "The Godfather", "Pulp Fiction", "Whiplash"] },
  { id: "kollywood", name: "Kollywood", language: "Tamil", word: "சினிமா", films: ["Vikram", "Nayakan", "Super Deluxe", "Vada Chennai"] },
  { id: "tollywood", name: "Tollywood", language: "Telugu", word: "సినిమా", films: ["RRR", "Baahubali", "Arjun Reddy", "Eega"] },
  { id: "mollywood", name: "Mollywood", language: "Malayalam", word: "സിനിമ", films: ["Kumbalangi Nights", "Drishyam", "Premam", "Bangalore Days"] },
  { id: "sandalwood", name: "Sandalwood", language: "Kannada", word: "ಸಿನಿಮಾ", films: ["K.G.F", "Kantara", "Lucia", "777 Charlie"] },
  { id: "bengali", name: "Bengali cinema", language: "Bengali", word: "সিনেমা", films: ["Pather Panchali", "Charulata", "Nayak"] },
  { id: "marathi", name: "Marathi cinema", language: "Marathi", word: "चित्रपट", films: ["Sairat", "Court", "Natsamrat"] },
  { id: "punjabi", name: "Pollywood", language: "Punjabi", word: "ਸਿਨੇਮਾ", films: ["Qismat", "Angrej"] },
  { id: "gujarati", name: "Gujarati cinema", language: "Gujarati", word: "સિનેમા", films: ["Hellaro", "Last Film Show"] },
  { id: "korean", name: "Korean cinema", language: "Korean", word: "영화", films: ["Parasite", "Oldboy", "Train to Busan"] },
  { id: "japanese", name: "Japanese cinema", language: "Japanese", word: "映画", films: ["Spirited Away", "Seven Samurai", "Your Name"] },
  { id: "world", name: "World cinema", language: "Everything else", word: "Cinéma", films: ["Amélie", "City of God", "Cinema Paradiso"] },
];
