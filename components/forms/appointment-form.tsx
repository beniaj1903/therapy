"use client";

import { useState, FormEvent, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface AppointmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  appointment?: {
    id: string;
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    type: string;
    status: string;
    patientId?: string;
  };
}

type Patient = {
  id: string;
  name: string;
};

const appointmentTypes = [
  { value: "SESSION", label: "Sesión" },
  { value: "CLASS", label: "Clase" },
  { value: "EVENT", label: "Evento" },
  { value: "CONSULTATION", label: "Consulta" },
];

const appointmentStatuses = [
  { value: "SCHEDULED", label: "Programada" },
  { value: "CONFIRMED", label: "Confirmada" },
  { value: "COMPLETED", label: "Completada" },
  { value: "CANCELLED", label: "Cancelada" },
  { value: "NO_SHOW", label: "No asistió" },
];

export function AppointmentForm({
  isOpen,
  onClose,
  onSuccess,
  appointment,
}: AppointmentFormProps) {
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [formData, setFormData] = useState({
    title: appointment?.title || "",
    description: appointment?.description || "",
    startTime: appointment?.startTime
      ? new Date(appointment.startTime).toISOString().slice(0, 16)
      : "",
    endTime: appointment?.endTime
      ? new Date(appointment.endTime).toISOString().slice(0, 16)
      : "",
    type: appointment?.type || "SESSION",
    status: appointment?.status || "SCHEDULED",
    patientId: appointment?.patientId || "",
  });

  useEffect(() => {
    if (isOpen) {
      fetchPatients();
    }
  }, [isOpen]);

  async function fetchPatients() {
    try {
      const res = await fetch("/api/patients");
      if (!res.ok) throw new Error("Failed to fetch patients");
      const data = await res.json();
      setPatients(data);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = appointment
        ? `/api/appointments/${appointment.id}`
        : "/api/appointments";
      const method = appointment ? "PUT" : "POST";

      const payload = {
        ...formData,
        patientId: formData.patientId || null,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save appointment");

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving appointment:", error);
      alert("Error al guardar la cita");
    } finally {
      setLoading(false);
    }
  };

  const patientOptions = [
    { value: "", label: "Sin paciente asignado" },
    ...patients.map((p) => ({ value: p.id, label: p.name })),
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={appointment ? "Editar Cita" : "Nueva Cita"}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Título"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Título de la cita"
        />

        <Textarea
          label="Descripción"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="Descripción de la cita..."
          rows={3}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Fecha y hora de inicio"
            type="datetime-local"
            required
            value={formData.startTime}
            onChange={(e) =>
              setFormData({ ...formData, startTime: e.target.value })
            }
          />

          <Input
            label="Fecha y hora de fin"
            type="datetime-local"
            required
            value={formData.endTime}
            onChange={(e) =>
              setFormData({ ...formData, endTime: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Tipo"
            required
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            options={appointmentTypes}
          />

          <Select
            label="Estado"
            required
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
            options={appointmentStatuses}
          />

          <Select
            label="Paciente"
            value={formData.patientId}
            onChange={(e) =>
              setFormData({ ...formData, patientId: e.target.value })
            }
            options={patientOptions}
          />
        </div>

        <div className="flex gap-3 justify-end pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading
              ? "Guardando..."
              : appointment
              ? "Actualizar"
              : "Crear"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
