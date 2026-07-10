export const generateAppointmentTime = (date: Date): { startsAt: Date; endsAt: Date; duration: number } => {
  // Spreads appointments across 9:00 AM to 8:00 PM
  const startHour = 9 + Math.floor(Math.random() * 10); // 9 to 18 (6 PM last appointment slot)
  const startMinute = Math.random() > 0.5 ? 0 : 30; // on the hour or half hour
  
  const startsAt = new Date(date);
  startsAt.setHours(startHour, startMinute, 0, 0);

  // 70% Routine (45 mins), 20% Premium (120 mins), 10% Consultation (30 mins)
  const rand = Math.random();
  let duration = 45;
  if (rand > 0.7 && rand <= 0.9) duration = 120;
  else if (rand > 0.9) duration = 30;

  const endsAt = new Date(startsAt);
  endsAt.setMinutes(startsAt.getMinutes() + duration);

  return { startsAt, endsAt, duration };
};

export const getRandomAppointmentState = (): string => {
  const rand = Math.random();
  if (rand <= 0.4) return 'booked';
  if (rand <= 0.6) return 'confirmed';
  if (rand <= 0.75) return 'checked_in';
  if (rand <= 0.85) return 'in_service';
  if (rand <= 0.95) return 'completed';
  if (rand <= 0.98) return 'cancelled';
  return 'no_show';
};
