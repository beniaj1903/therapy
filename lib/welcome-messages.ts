const welcomeMessages = [
  "Cada sesión es una oportunidad para crecer y sanar. ¡Bienvenido!",
  "Tu dedicación al bienestar personal inspira transformación. ¡Adelante!",
  "Hoy es un nuevo día para hacer la diferencia en la vida de tus pacientes.",
  "La terapia es un viaje compartido hacia el bienestar. ¡Sigamos adelante!",
  "Tu trabajo transforma vidas. ¡Gracias por tu compromiso!",
  "Cada conversación tiene el poder de sanar. ¡Empieza con confianza!",
  "El cambio comienza con una escucha empática. ¡Hoy es tu día!",
  "Tu presencia marca la diferencia. ¡Bienvenido a un nuevo día de crecimiento!",
  "La empatía y el conocimiento se encuentran aquí. ¡Excelente día para ti!",
  "Cada paciente es una historia única. ¡Prepárate para escuchar con el corazón!",
  "Tu espacio es un refugio de sanación. ¡Que tengas un día productivo!",
  "El aprendizaje continuo te hace mejor terapeuta. ¡Sigue creciendo!",
  "Hoy tienes la oportunidad de impactar vidas positivamente. ¡Adelante!",
  "La paciencia y la comprensión son tus mejores herramientas. ¡Úsalas sabiamente!",
  "Cada sesión es un paso hacia el bienestar. ¡Disfruta el proceso!",
];

export function getDailyWelcomeMessage(): string {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) /
      1000 /
      60 /
      60 /
      24
  );

  return welcomeMessages[dayOfYear % welcomeMessages.length];
}

export function getGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) return "Buenos días";
  if (hour < 18) return "Buenas tardes";
  return "Buenas noches";
}
