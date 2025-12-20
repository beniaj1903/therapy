import { db } from "../lib/db";

async function main() {
  console.log("🌱 Starting database seed...");

  // Create patients
  const patient1 = await db.patient.create({
    data: {
      name: "María García",
      email: "maria.garcia@example.com",
      phone: "+34 612 345 678",
      notes: "Paciente regular, sesiones semanales",
    },
  });

  const patient2 = await db.patient.create({
    data: {
      name: "Juan Pérez",
      email: "juan.perez@example.com",
      phone: "+34 623 456 789",
      notes: "Sesiones quincenales",
    },
  });

  console.log("✅ Created 2 patients");

  // Create appointments
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(15, 0, 0, 0);

  await db.appointment.create({
    data: {
      title: "Sesión Terapéutica - María",
      description: "Sesión de seguimiento semanal",
      startTime: tomorrow,
      endTime: new Date(tomorrow.getTime() + 60 * 60 * 1000),
      type: "SESSION",
      status: "CONFIRMED",
      patientId: patient1.id,
    },
  });

  await db.appointment.create({
    data: {
      title: "Consulta Inicial - Juan",
      description: "Primera consulta",
      startTime: nextWeek,
      endTime: new Date(nextWeek.getTime() + 90 * 60 * 1000),
      type: "CONSULTATION",
      status: "SCHEDULED",
      patientId: patient2.id,
    },
  });

  await db.appointment.create({
    data: {
      title: "Taller de Mindfulness",
      description: "Taller grupal de técnicas de mindfulness",
      startTime: new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
      endTime: new Date(
        nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000 + 120 * 60 * 1000
      ),
      type: "CLASS",
      status: "SCHEDULED",
    },
  });

  console.log("✅ Created 3 appointments");

  // Create learning resources
  await db.learningResource.create({
    data: {
      title: "Técnicas de Terapia Cognitivo-Conductual",
      description:
        "Guía completa sobre las principales técnicas de TCC aplicadas en terapia",
      content:
        "La Terapia Cognitivo-Conductual (TCC) es un enfoque terapéutico que se centra en modificar patrones de pensamiento y comportamiento que causan malestar...",
      category: "Técnica",
      tags: "TCC, Terapia, Psicología",
    },
  });

  await db.learningResource.create({
    data: {
      title: "Mindfulness en la Práctica Clínica",
      description:
        "Aplicación práctica de técnicas de mindfulness en sesiones terapéuticas",
      content:
        "El mindfulness o atención plena es una herramienta poderosa que puede integrarse en diversos enfoques terapéuticos...",
      category: "Teoría",
      tags: "Mindfulness, Meditación, Atención Plena",
    },
  });

  await db.learningResource.create({
    data: {
      title: "Caso Clínico: Ansiedad Generalizada",
      description: "Estudio de caso sobre tratamiento de ansiedad generalizada",
      content:
        "Paciente de 35 años con diagnóstico de TAG. Plan de tratamiento combinando TCC y técnicas de relajación...",
      category: "Caso",
      tags: "Ansiedad, Caso Clínico, TAG",
    },
  });

  console.log("✅ Created 3 learning resources");

  console.log("🎉 Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
