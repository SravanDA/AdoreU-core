export const HIMYM_STAFF = [
  {
    fullName: "Ted Mosby",
    email: "ted@adoreu.demo",
    role: "professional",
    specialization: "Architectural Hair Design",
    experienceLevel: "Senior",
    employmentType: "FULL_TIME",
    displayName: "Ted",
  },
  {
    fullName: "Barney Stinson",
    email: "barney@adoreu.demo",
    role: "owner",
    specialization: "Suit & Tie Styling, Executive Grooming",
    experienceLevel: "Master",
    employmentType: "FULL_TIME",
    displayName: "Barney",
  },
  {
    fullName: "Robin Scherbatsky",
    email: "robin@adoreu.demo",
    role: "professional",
    specialization: "News Anchor Blowouts & Color",
    experienceLevel: "Senior",
    employmentType: "FULL_TIME",
    displayName: "Robin",
  },
  {
    fullName: "Lily Aldrin",
    email: "lily@adoreu.demo",
    role: "professional",
    specialization: "Creative Color & Kindergarten Cuts",
    experienceLevel: "Intermediate",
    employmentType: "FULL_TIME",
    displayName: "Lily",
  },
  {
    fullName: "Marshall Eriksen",
    email: "marshall@adoreu.demo",
    role: "receptionist",
    specialization: "Law & Order at the Front Desk",
    experienceLevel: "Junior",
    employmentType: "PART_TIME",
    displayName: "Marshall",
  },
  {
    fullName: "Ranjit Singh",
    email: "ranjit@adoreu.demo",
    role: "receptionist",
    specialization: "Greeting & Valet",
    experienceLevel: "Senior",
    employmentType: "PART_TIME",
    displayName: "Ranjit",
  }
];

export function getRandomHIMYMStaff() {
  return HIMYM_STAFF[Math.floor(Math.random() * HIMYM_STAFF.length)];
}
