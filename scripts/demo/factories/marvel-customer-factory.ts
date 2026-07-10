export const MarvelHeroes = [
  { fullName: "Tony Stark", gender: "male", phone: "555-0101", isVip: true },
  { fullName: "Steve Rogers", gender: "male", phone: "555-0102", isVip: false },
  { fullName: "Natasha Romanoff", gender: "female", phone: "555-0103", isVip: true },
  { fullName: "Peter Parker", gender: "male", phone: "555-0104", isVip: false },
  { fullName: "Bruce Banner", gender: "male", phone: "555-0105", isVip: false },
  { fullName: "Wanda Maximoff", gender: "female", phone: "555-0106", isVip: true },
  { fullName: "Scott Lang", gender: "male", phone: "555-0107", isVip: false },
  { fullName: "Carol Danvers", gender: "female", phone: "555-0108", isVip: true },
  { fullName: "Sam Wilson", gender: "male", phone: "555-0109", isVip: false },
  { fullName: "Bucky Barnes", gender: "male", phone: "555-0110", isVip: false },
  { fullName: "Thor Odinson", gender: "male", phone: "555-0111", isVip: true },
  { fullName: "Loki Laufeyson", gender: "male", phone: "555-0112", isVip: true },
];

export const MarvelVillains = [
  { fullName: "Thanos", gender: "male", phone: "555-0201", isVip: true },
  { fullName: "Ultron", gender: "male", phone: "555-0202", isVip: false },
  { fullName: "Hela", gender: "female", phone: "555-0203", isVip: true },
  { fullName: "Norman Osborn", gender: "male", phone: "555-0204", isVip: true },
  { fullName: "Victor Von Doom", gender: "male", phone: "555-0205", isVip: true },
  { fullName: "Johann Schmidt", gender: "male", phone: "555-0206", isVip: false },
  { fullName: "Wilson Fisk", gender: "male", phone: "555-0207", isVip: true },
  { fullName: "Quentin Beck", gender: "male", phone: "555-0208", isVip: false },
  { fullName: "Erik Lehnsherr", gender: "male", phone: "555-0209", isVip: true },
  { fullName: "Eddie Brock", gender: "male", phone: "555-0210", isVip: false },
  { fullName: "Cletus Kasady", gender: "male", phone: "555-0211", isVip: false },
  { fullName: "En Sabah Nur", gender: "male", phone: "555-0212", isVip: true },
];

export const getAllMarvelCharacters = () => {
  return [...MarvelHeroes, ...MarvelVillains];
};

export const getRandomMarvelCharacter = () => {
  const all = getAllMarvelCharacters();
  return all[Math.floor(Math.random() * all.length)];
};
