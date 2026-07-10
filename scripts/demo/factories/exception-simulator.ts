export const generateExceptionPayload = (workspaceId: string) => {
  const isChaos = Math.random() < 0.05; // 5% exception rate
  if (!isChaos) return null;

  const exceptionTypes = ['customer_late', 'no_show', 'walkout', 'staff_sick', 'inventory_shortage', 'service_overtime'];
  const randType = exceptionTypes[Math.floor(Math.random() * exceptionTypes.length)];

  let priorityScore = 50;
  let reason = '';

  switch (randType) {
    case 'walkout':
      priorityScore = 95;
      reason = 'Customer left without paying after 30 minute wait.';
      break;
    case 'staff_sick':
      priorityScore = 90;
      reason = 'Stylist called in sick. 6 appointments impacted.';
      break;
    case 'customer_late':
      priorityScore = 40;
      reason = 'Customer is 15 minutes late. Impacting next booking.';
      break;
    default:
      priorityScore = 60;
      reason = 'Operational delay detected.';
  }

  return {
    workspaceId,
    type: randType,
    priorityScore,
    reason,
    isSimulating: true, // Specific simulation flag in model
    source: 'simulation',
    status: 'raised'
  };
};
