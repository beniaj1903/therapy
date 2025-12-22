"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { LearningResourceForm } from "@/components/forms/learning-resource-form";

type Note = {
  id: string;
  content: string;
  createdAt: string;
};

type LearningResource = {
  id: string;
  title: string;
  description?: string;
  content?: string;
  fileUrl?: string;
  fileType?: string;
  category?: string;
  tags?: string;
  notes: Note[];
  createdAt: string;
};

export default function AprendizajePage() {
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [filteredResources, setFilteredResources] = useState<LearningResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] =
    useState<LearningResource | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<LearningResource | undefined>();

  useEffect(() => {
    fetchResources();
  }, []);

  useEffect(() => {
    let filtered = resources;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (res) =>
          res.title.toLowerCase().includes(query) ||
          res.description?.toLowerCase().includes(query) ||
          res.content?.toLowerCase().includes(query) ||
          res.tags?.toLowerCase().includes(query)
      );
    }

    if (categoryFilter !== "ALL") {
      filtered = filtered.filter((res) => res.category === categoryFilter);
    }

    setFilteredResources(filtered);
  }, [searchQuery, categoryFilter, resources]);

  async function fetchResources() {
    try {
      const res = await fetch("/api/learning");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setResources(data);
      setFilteredResources(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleEdit = (resource: LearningResource) => {
    setEditingResource(resource);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este recurso?")) return;

    try {
      const res = await fetch(`/api/learning/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      fetchResources();
    } catch (error) {
      console.error("Error:", error);
      alert("Error al eliminar el recurso");
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingResource(undefined);
  };

  const handleFormSuccess = () => {
    fetchResources();
  };

  const openChatGPT = async (resource?: LearningResource) => {
    let prompt = "Hola, soy terapeuta y necesito ayuda con temas de psicología y terapia.";

    if (resource) {
      prompt = `📚 Recurso de Estudio: "${resource.title}"`;

      if (resource.category) {
        prompt += `\n📁 Categoría: ${resource.category}`;
      }

      if (resource.description) {
        prompt += `\n\n📝 Descripción:\n${resource.description}`;
      }

      if (resource.content) {
        prompt += `\n\n💡 Contenido:\n${resource.content}`;
      }

      if (resource.tags) {
        prompt += `\n\n🏷️ Tags: ${resource.tags}`;
      }

      prompt += "\n\n❓ Pregunta:\nComo terapeuta, me gustaría profundizar en este tema. ¿Puedes ayudarme con explicaciones, ejemplos prácticos y cómo aplicar esto en mi práctica clínica?";
    }

    try {
      // Copiar al clipboard
      await navigator.clipboard.writeText(prompt);

      // Mostrar notificación temporal
      const notification = document.createElement('div');
      notification.textContent = '✓ Contexto copiado al portapapeles';
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(to right, rgb(232, 180, 184), rgba(232, 180, 184, 0.8));
        color: rgb(107, 76, 76);
        padding: 12px 24px;
        border-radius: 8px;
        font-weight: 500;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
      `;

      document.body.appendChild(notification);

      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
      }, 3000);

    } catch (error) {
      console.error('Error al copiar al portapapeles:', error);
    }

    // Abrir ChatGPT en nueva pestaña
    window.open('https://chat.openai.com/', '_blank');
  };

  const getCategoryColor = (category?: string) => {
    const colors: Record<string, string> = {
      teoria: "bg-primary/20 text-primary-foreground border border-primary/30",
      tecnica: "bg-secondary/30 text-secondary-foreground border border-secondary/40",
      caso: "bg-accent/30 text-accent-foreground border border-accent/40",
      articulo: "bg-primary/30 text-primary-foreground border border-primary/40",
      libro: "bg-secondary/20 text-secondary-foreground border border-secondary/30",
      video: "bg-accent/40 text-accent-foreground border border-accent/50",
      podcast: "bg-primary/25 text-primary-foreground border border-primary/35",
    };
    return category
      ? colors[category.toLowerCase()] || "bg-muted/50 text-muted-foreground border border-muted"
      : "bg-muted/50 text-muted-foreground border border-muted";
  };

  const categoryOptions = [
    { value: "ALL", label: "Todas las categorías" },
    { value: "teoria", label: "Teoría" },
    { value: "tecnica", label: "Técnica" },
    { value: "caso", label: "Caso clínico" },
    { value: "articulo", label: "Artículo" },
    { value: "libro", label: "Libro" },
    { value: "video", label: "Video" },
    { value: "podcast", label: "Podcast" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Cargando recursos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="rounded-lg bg-gradient-to-r from-primary to-primary/80 p-6 sm:p-8 text-primary-foreground shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="w-full sm:w-auto">
            <h1 className="text-2xl sm:text-3xl font-bold">Aprendizaje</h1>
            <p className="text-primary-foreground/90 mt-1 text-sm sm:text-base">
              Gestiona tus recursos educativos, notas y materiales de estudio
            </p>
          </div>
          <Button onClick={() => setIsFormOpen(true)} className="w-full sm:w-auto bg-primary-foreground text-primary hover:bg-primary-foreground/90">
            <span className="sm:hidden">+</span>
            <span className="hidden sm:inline">+ Nuevo Recurso</span>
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
        <div className="sm:w-56">
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={categoryOptions}
          />
        </div>
      </div>

      {filteredResources.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-lg">
          <p className="text-muted-foreground">
            {searchQuery || categoryFilter !== "ALL"
              ? "No se encontraron recursos con esos criterios"
              : "No hay recursos de aprendizaje. ¡Crea tu primer recurso!"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredResources.map((resource) => (
            <div
              key={resource.id}
              className="border border-border rounded-lg p-4 sm:p-6 bg-card-custom hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedResource(resource)}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold flex-1 hover:text-primary">
                  {resource.title}
                </h3>
                {resource.category && (
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(
                      resource.category
                    )}`}
                  >
                    {resource.category}
                  </span>
                )}
              </div>

              {resource.description && (
                <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                  {resource.description}
                </p>
              )}

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {new Date(resource.createdAt).toLocaleDateString("es-ES")}
                </span>
                {resource.notes.length > 0 && (
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    {resource.notes.length} notas
                  </span>
                )}
              </div>

              {resource.fileUrl && (
                <div className="mb-3 pb-3 border-b border-border">
                  <a
                    href={resource.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                    Ver archivo adjunto
                  </a>
                </div>
              )}

              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(resource)}
                  className="flex-1"
                >
                  Editar
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(resource.id)}
                  className="flex-1"
                >
                  Eliminar
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedResource && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50"
          onClick={() => setSelectedResource(null)}
        >
          <div
            className="bg-background rounded-lg max-w-3xl w-full max-h-[90vh] sm:max-h-[80vh] overflow-y-auto p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <h2 className="text-xl sm:text-2xl font-bold pr-4">
                {selectedResource.title}
              </h2>
              <button
                onClick={() => setSelectedResource(null)}
                className="text-muted-foreground hover:text-foreground text-2xl flex-shrink-0"
              >
                ✕
              </button>
            </div>

            {selectedResource.description && (
              <p className="text-muted-foreground mb-4">
                {selectedResource.description}
              </p>
            )}

            {selectedResource.content && (
              <div className="prose prose-sm max-w-none mb-6">
                <div className="bg-muted p-4 rounded-lg">
                  {selectedResource.content}
                </div>
              </div>
            )}

            <div className="border-t border-border pt-4">
              <div className="mb-4">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Notas ({selectedResource.notes.length})
                </h3>
                {selectedResource.notes.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No hay notas para este recurso
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedResource.notes.map((note) => (
                      <div
                        key={note.id}
                        className="bg-muted p-3 rounded-lg text-sm"
                      >
                        <p>{note.content}</p>
                        <span className="text-xs text-muted-foreground mt-2 block">
                          {new Date(note.createdAt).toLocaleString("es-ES")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <button
                  onClick={() => openChatGPT(selectedResource)}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg font-medium hover:shadow-lg transition-all hover:scale-[1.02]"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                  </svg>
                  <span>Copiar y Abrir en ChatGPT</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </button>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  📋 El contexto se copiará automáticamente • Pégalo en ChatGPT (Cmd+V / Ctrl+V)
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <LearningResourceForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
        resource={editingResource}
      />

      {/* Botón flotante para abrir ChatGPT */}
      <button
        onClick={() => openChatGPT()}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-6 py-4 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 z-40 flex items-center gap-2"
        aria-label="Consultar con ChatGPT"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <span className="hidden sm:inline font-medium">ChatGPT</span>
      </button>
    </div>
  );
}
