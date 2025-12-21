"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { AppointmentForm } from "@/components/forms/appointment-form";

type Appointment = {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  type: string;
  status: string;
  patient?: {
    id: string;
    name: string;
  };
};

export default function AgendamientoPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | undefined>();

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    let filtered = appointments;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (apt) =>
          apt.title.toLowerCase().includes(query) ||
          apt.description?.toLowerCase().includes(query) ||
          apt.patient?.name.toLowerCase().includes(query)
      );
    }

    if (typeFilter !== "ALL") {
      filtered = filtered.filter((apt) => apt.type === typeFilter);
    }

    if (statusFilter !== "ALL") {
      filtered = filtered.filter((apt) => apt.status === statusFilter);
    }

    setFilteredAppointments(filtered);
  }, [searchQuery, typeFilter, statusFilter, appointments]);

  async function fetchAppointments() {
    try {
      const res = await fetch("/api/appointments");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setAppointments(data);
      setFilteredAppointments(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta cita?")) return;

    try {
      const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      fetchAppointments();
    } catch (error) {
      console.error("Error:", error);
      alert("Error al eliminar la cita");
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingAppointment(undefined);
  };

  const handleFormSuccess = () => {
    fetchAppointments();
  };

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      SESSION: "Sesión",
      CLASS: "Clase",
      EVENT: "Evento",
      CONSULTATION: "Consulta",
    };
    return types[type] || type;
  };

  const getStatusLabel = (status: string) => {
    const statuses: Record<string, string> = {
      SCHEDULED: "Programada",
      CONFIRMED: "Confirmada",
      COMPLETED: "Completada",
      CANCELLED: "Cancelada",
      NO_SHOW: "No asistió",
    };
    return statuses[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      SCHEDULED: "bg-primary/20 text-primary-foreground border border-primary/30",
      CONFIRMED: "bg-secondary/30 text-secondary-foreground border border-secondary/40",
      COMPLETED: "bg-muted/40 text-muted-foreground border border-muted",
      CANCELLED: "bg-destructive/10 text-destructive border border-destructive/30",
      NO_SHOW: "bg-accent/30 text-accent-foreground border border-accent/40",
    };
    return colors[status] || "bg-muted/50 text-muted-foreground border border-muted";
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      SESSION: "bg-primary/15 text-primary-foreground border border-primary/25",
      CLASS: "bg-secondary/25 text-secondary-foreground border border-secondary/35",
      EVENT: "bg-accent/25 text-accent-foreground border border-accent/35",
      CONSULTATION: "bg-primary/25 text-primary-foreground border border-primary/35",
    };
    return colors[type] || "bg-muted/50 text-muted-foreground border border-muted";
  };

  const typeOptions = [
    { value: "ALL", label: "Todos los tipos" },
    { value: "SESSION", label: "Sesión" },
    { value: "CLASS", label: "Clase" },
    { value: "EVENT", label: "Evento" },
    { value: "CONSULTATION", label: "Consulta" },
  ];

  const statusOptions = [
    { value: "ALL", label: "Todos los estados" },
    { value: "SCHEDULED", label: "Programada" },
    { value: "CONFIRMED", label: "Confirmada" },
    { value: "COMPLETED", label: "Completada" },
    { value: "CANCELLED", label: "Cancelada" },
    { value: "NO_SHOW", label: "No asistió" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Cargando citas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="rounded-lg bg-gradient-to-r from-primary to-primary/80 p-6 sm:p-8 text-primary-foreground shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="w-full sm:w-auto">
            <h1 className="text-2xl sm:text-3xl font-bold">Agendamiento</h1>
            <p className="text-primary-foreground/90 mt-1 text-sm sm:text-base">
              Gestiona tus citas, sesiones, clases y eventos
            </p>
          </div>
          <Button onClick={() => setIsFormOpen(true)} className="w-full sm:w-auto bg-primary-foreground text-primary hover:bg-primary-foreground/90">
            <span className="sm:hidden">+</span>
            <span className="hidden sm:inline">+ Nueva Cita</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 min-w-0 sm:min-w-[300px]">
          <Input
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:w-48">
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={typeOptions}
          />
        </div>
        <div className="sm:w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={statusOptions}
          />
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-lg">
          <p className="text-muted-foreground">
            {searchQuery || typeFilter !== "ALL" || statusFilter !== "ALL"
              ? "No se encontraron citas con esos criterios"
              : "No hay citas programadas. ¡Crea tu primera cita!"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="border border-border rounded-lg p-4 sm:p-6 bg-card-custom hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3 className="text-base sm:text-lg font-semibold">
                      {appointment.title}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getStatusColor(
                        appointment.status
                      )}`}
                    >
                      {getStatusLabel(appointment.status)}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getTypeColor(
                        appointment.type
                      )}`}
                    >
                      {getTypeLabel(appointment.type)}
                    </span>
                  </div>
                  {appointment.description && (
                    <p className="text-muted-foreground text-sm mb-3">
                      {appointment.description}
                    </p>
                  )}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="break-words">
                        {new Date(appointment.startTime).toLocaleDateString(
                          "es-ES",
                          {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {new Date(appointment.startTime).toLocaleTimeString(
                        "es-ES",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}{" "}
                      -{" "}
                      {new Date(appointment.endTime).toLocaleTimeString(
                        "es-ES",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </span>
                    {appointment.patient && (
                      <span className="flex items-center gap-1.5">
                        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        {appointment.patient.name}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 sm:ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(appointment)}
                    className="flex-1 sm:flex-initial"
                  >
                    Editar
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(appointment.id)}
                    className="flex-1 sm:flex-initial"
                  >
                    Eliminar
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AppointmentForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
        appointment={editingAppointment}
      />
    </div>
  );
}
