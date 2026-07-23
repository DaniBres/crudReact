import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Check, X, Loader2, PackageOpen } from "lucide-react";

const API_URL = "https://pruebaapi.somee.com/api/productos"; // Cambia por la URL de tu API

export default function CrudProductos() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal "agregar"
  const [modalOpen, setModalOpen] = useState(false);
  const [newDescripcion, setNewDescripcion] = useState("");
  const [newPrecio, setNewPrecio] = useState("");
  const [saving, setSaving] = useState(false);

  // Edición inline (solo se puede editar el precio, la API no permite cambiar la descripción)
  const [editingId, setEditingId] = useState(null);
  const [editPrecio, setEditPrecio] = useState("");
  const [rowBusyId, setRowBusyId] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setItems(data);
    } catch (err) {
      console.error("Error al obtener los datos:", err);
      setError("No se pudieron cargar los datos. Verifica la API o la conexión.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function openModal() {
    setNewDescripcion("");
    setNewPrecio("");
    setModalOpen(true);
  }

  async function handleAdd() {
    const descripcion = newDescripcion.trim();
    const precio = newPrecio.trim();
    if (!descripcion || !precio) {
      alert("Por favor, complete ambos campos.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ descripcion, precio }),
      });

      if (response.ok) {
        setModalOpen(false);
        await fetchData();
      } else {
        alert("Error al agregar la fila");
      }
    } catch (err) {
      console.error("Error al agregar una nueva fila:", err);
      alert("Error al agregar la fila");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setEditPrecio(item.precio);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  async function handleSaveEdit(id) {
    const precio = editPrecio.trim();
    if (!precio) {
      alert("Por favor, ingrese un precio.");
      return;
    }

    // La descripción no se puede editar (la API no lo permite), se manda tal cual estaba.
    const original = items.find((it) => it.id === id);
    const descripcion = original?.descripcion ?? "";

    setRowBusyId(id);
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ descripcion, precio }),
      });

      if (response.ok) {
        setItems((prev) =>
          prev.map((it) => (it.id === id ? { ...it, precio } : it))
        );
        setEditingId(null);
      } else {
        alert("Error al actualizar la fila");
      }
    } catch (err) {
      console.error("Error al modificar la fila:", err);
      alert("Error al actualizar la fila");
    } finally {
      setRowBusyId(null);
    }
  }

  async function handleDelete(id) {
    if (!confirm("¿Estás seguro de que deseas eliminar esta fila?")) return;

    setRowBusyId(id);
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (response.ok) {
        setItems((prev) => prev.filter((it) => it.id !== id));
      } else {
        alert("Error al eliminar la fila");
      }
    } catch (err) {
      console.error("Error al eliminar la fila:", err);
      alert("Error al eliminar la fila");
    } finally {
      setRowBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Productos
          </h1>
          <button
            onClick={openModal}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <Plus size={16} />
            Agregar nuevo item
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center text-slate-400 shadow-sm">
            <Loader2 className="mx-auto mb-2 animate-spin" size={20} />
            Cargando datos...
          </div>
        )}

        {!loading && items.length === 0 && !error && (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center text-slate-400 shadow-sm">
            <PackageOpen className="mx-auto mb-2" size={22} />
            No hay productos todavía.
          </div>
        )}

        {!loading && items.length > 0 && (
          <>
            {/* Vista de tabla: solo en pantallas medianas en adelante */}
            <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Descripción</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => {
                    const isEditing = editingId === item.id;
                    const isBusy = rowBusyId === item.id;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-500">{item.id}</td>
                        <td className="px-4 py-3">{item.descripcion}</td>
                        <td className="px-4 py-3">
                          {isEditing ? (
                            <input
                              value={editPrecio}
                              onChange={(e) => setEditPrecio(e.target.value)}
                              className="w-full rounded-md border border-slate-300 px-2 py-1 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          ) : (
                            item.precio
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            {isEditing ? (
                              <>
                                <button
                                  onClick={() => handleSaveEdit(item.id)}
                                  disabled={isBusy}
                                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                                >
                                  {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                                  Guardar
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  disabled={isBusy}
                                  className="inline-flex items-center gap-1 rounded-md bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-300 disabled:opacity-60"
                                >
                                  <X size={14} />
                                  Cancelar
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => startEdit(item)}
                                  className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                                >
                                  <Pencil size={14} />
                                  Modificar
                                </button>
                                <button
                                  onClick={() => handleDelete(item.id)}
                                  disabled={isBusy}
                                  className="inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                                >
                                  {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                  Borrar
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Vista de tarjetas: solo en pantallas chicas (celular) */}
            <div className="space-y-3 md:hidden">
              {items.map((item) => {
                const isEditing = editingId === item.id;
                const isBusy = rowBusyId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        ID {item.id}
                      </span>
                    </div>

                    <div className="mb-3 space-y-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
                          Descripción
                        </label>
                        <p className="text-sm text-slate-900">{item.descripcion}</p>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
                          Precio
                        </label>
                        {isEditing ? (
                          <input
                            value={editPrecio}
                            onChange={(e) => setEditPrecio(e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        ) : (
                          <p className="text-sm text-slate-900">{item.precio}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => handleSaveEdit(item.id)}
                            disabled={isBusy}
                            className="flex flex-1 items-center justify-center gap-1 rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                          >
                            {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                            Guardar
                          </button>
                          <button
                            onClick={cancelEdit}
                            disabled={isBusy}
                            className="flex flex-1 items-center justify-center gap-1 rounded-md bg-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-300 disabled:opacity-60"
                          >
                            <X size={14} />
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(item)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-md bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700"
                          >
                            <Pencil size={14} />
                            Modificar
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={isBusy}
                            className="flex flex-1 items-center justify-center gap-1 rounded-md bg-red-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                          >
                            {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                            Borrar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Modal agregar */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Agregar item</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Descripción"
                value={newDescripcion}
                onChange={(e) => setNewDescripcion(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <input
                type="text"
                placeholder="Precio"
                value={newPrecio}
                onChange={(e) => setNewPrecio(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={handleAdd}
                disabled={saving}
                className="flex-1 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {saving ? "Guardando..." : "Aceptar"}
              </button>
              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
