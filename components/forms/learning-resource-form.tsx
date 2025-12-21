"use client";

import { useState, FormEvent, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface LearningResourceFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  resource?: {
    id: string;
    title: string;
    description?: string;
    content?: string;
    fileUrl?: string;
    fileType?: string;
    category?: string;
    tags?: string;
  };
}

const categoryOptions = [
  { value: "", label: "Sin categoría" },
  { value: "teoria", label: "Teoría" },
  { value: "tecnica", label: "Técnica" },
  { value: "caso", label: "Caso clínico" },
  { value: "articulo", label: "Artículo" },
  { value: "libro", label: "Libro" },
  { value: "video", label: "Video" },
  { value: "podcast", label: "Podcast" },
];

export function LearningResourceForm({
  isOpen,
  onClose,
  onSuccess,
  resource,
}: LearningResourceFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: resource?.title || "",
    description: resource?.description || "",
    content: resource?.content || "",
    fileUrl: resource?.fileUrl || "",
    category: resource?.category || "",
    tags: resource?.tags || "",
  });

  useEffect(() => {
    if (resource) {
      setFormData({
        title: resource.title || "",
        description: resource.description || "",
        content: resource.content || "",
        fileUrl: resource.fileUrl || "",
        category: resource.category || "",
        tags: resource.tags || "",
      });
    } else {
      setFormData({
        title: "",
        description: "",
        content: "",
        fileUrl: "",
        category: "",
        tags: "",
      });
    }
  }, [resource, isOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = resource
        ? `/api/learning/${resource.id}`
        : "/api/learning";
      const method = resource ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to save learning resource");

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving learning resource:", error);
      alert("Error al guardar el recurso de aprendizaje");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={resource ? "Editar Recurso" : "Nuevo Recurso de Aprendizaje"}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Título"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Título del recurso"
        />

        <Textarea
          label="Descripción"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="Breve descripción del recurso..."
          rows={3}
        />

        <Textarea
          label="Contenido"
          value={formData.content}
          onChange={(e) =>
            setFormData({ ...formData, content: e.target.value })
          }
          placeholder="Contenido completo del recurso (notas, resumen, transcripción, etc.)"
          rows={6}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Categoría"
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            options={categoryOptions}
          />

          <Input
            label="Etiquetas"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            placeholder="terapia, psicología, niños"
          />
        </div>

        <Input
          label="URL del archivo"
          type="url"
          value={formData.fileUrl}
          onChange={(e) =>
            setFormData({ ...formData, fileUrl: e.target.value })
          }
          placeholder="https://ejemplo.com/archivo.pdf"
        />

        <div className="bg-primary border border-primary rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#6B4C4C' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <p className="text-sm" style={{ color: '#6B4C4C' }}>
                <strong className="font-semibold">Tip:</strong> Puedes subir archivos a servicios como Google Drive, Dropbox o OneDrive,
                y pegar el enlace de descarga directa aquí. Próximamente agregaremos soporte de carga directa.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading
              ? "Guardando..."
              : resource
              ? "Actualizar"
              : "Crear"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
