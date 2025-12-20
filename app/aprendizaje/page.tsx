"use client";

import { useEffect, useState } from "react";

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
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] =
    useState<LearningResource | null>(null);

  useEffect(() => {
    fetchResources();
  }, []);

  async function fetchResources() {
    try {
      const res = await fetch("/api/learning");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setResources(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  const getCategoryColor = (category?: string) => {
    const colors: Record<string, string> = {
      teoria: "bg-blue-100 text-blue-800",
      tecnica: "bg-green-100 text-green-800",
      caso: "bg-purple-100 text-purple-800",
      articulo: "bg-yellow-100 text-yellow-800",
      libro: "bg-pink-100 text-pink-800",
    };
    return category
      ? colors[category.toLowerCase()] || "bg-gray-100 text-gray-800"
      : "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Cargando recursos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Aprendizaje</h1>
          <p className="text-muted-foreground mt-1">
            Gestiona tus recursos educativos, notas y materiales de estudio
          </p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          + Nuevo Recurso
        </button>
      </div>

      {resources.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-lg">
          <p className="text-muted-foreground">
            No hay recursos de aprendizaje. ¡Crea tu primer recurso!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((resource) => (
            <div
              key={resource.id}
              className="border border-border rounded-lg p-6 bg-card hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedResource(resource)}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold flex-1">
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

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>
                  📅{" "}
                  {new Date(resource.createdAt).toLocaleDateString("es-ES")}
                </span>
                {resource.notes.length > 0 && (
                  <span>📝 {resource.notes.length} notas</span>
                )}
              </div>

              {resource.fileUrl && (
                <div className="mt-3 pt-3 border-t border-border">
                  <a
                    href={resource.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    📎 Ver archivo adjunto
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {selectedResource && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedResource(null)}
        >
          <div
            className="bg-background rounded-lg max-w-3xl w-full max-h-[80vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <h2 className="text-2xl font-bold">
                {selectedResource.title}
              </h2>
              <button
                onClick={() => setSelectedResource(null)}
                className="text-muted-foreground hover:text-foreground"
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
              <h3 className="font-semibold mb-3">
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
          </div>
        </div>
      )}
    </div>
  );
}
