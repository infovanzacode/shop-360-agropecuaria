"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Loader2,
  Package,
  Settings as SettingsIcon,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { CATEGORIES, type Product } from "@/lib/types";
import { formatARS } from "@/lib/format";

type Draft = {
  id?: number;
  name: string;
  description: string;
  price: string;
  category: string;
  image: string;
  variants: string;
  available: boolean;
  featured: boolean;
};

const EMPTY: Draft = {
  name: "",
  description: "",
  price: "",
  category: CATEGORIES[0],
  image: "",
  variants: "",
  available: true,
  featured: false,
};

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [wa, setWa] = useState("");
  const [storeName, setStoreName] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/products", { cache: "no-store" });
    setProducts(await res.json());
    setLoading(false);
  }, []);

  const loadSettings = useCallback(async () => {
    const res = await fetch("/api/settings", { cache: "no-store" });
    const s = await res.json();
    setWa(s.wa_number || "");
    setStoreName(s.store_name || "");
  }, []);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setAuthed(!!d.authed));
  }, []);

  useEffect(() => {
    if (authed) {
      loadProducts();
      loadSettings();
    }
  }, [authed, loadProducts, loadSettings]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, pass }),
    });
    setBusy(false);
    if (res.ok) {
      setAuthed(true);
      toast.success("Bienvenido al panel");
    } else {
      toast.error("Usuario o contraseña incorrectos");
    }
  }

  async function logout() {
    await fetch("/api/login", { method: "DELETE" });
    setAuthed(false);
    setUser("");
    setPass("");
  }

  function openNew() {
    setDraft(EMPTY);
    setDialogOpen(true);
  }

  function openEdit(p: Product) {
    setDraft({
      id: p.id,
      name: p.name,
      description: p.description,
      price: String(p.price),
      category: p.category || CATEGORIES[0],
      image: p.image,
      variants: p.variants.join(", "),
      available: p.available,
      featured: p.featured,
    });
    setDialogOpen(true);
  }

  async function save() {
    if (!draft.name.trim()) {
      toast.error("El nombre es obligatorio");
      return;
    }
    setBusy(true);
    const payload = {
      name: draft.name,
      description: draft.description,
      price: Number(draft.price) || 0,
      category: draft.category,
      image: draft.image,
      variants: draft.variants
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      available: draft.available,
      featured: draft.featured,
    };
    const res = draft.id
      ? await fetch(`/api/products/${draft.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
    setBusy(false);
    if (res.ok) {
      toast.success(draft.id ? "Producto actualizado" : "Producto creado");
      setDialogOpen(false);
      loadProducts();
    } else {
      const e = await res.json().catch(() => ({}));
      toast.error(e.error || "Error al guardar");
    }
  }

  async function remove(p: Product) {
    if (!confirm(`¿Eliminar "${p.name}"?`)) return;
    const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Producto eliminado");
      loadProducts();
    } else {
      toast.error("Error al eliminar");
    }
  }

  async function saveSettings() {
    setBusy(true);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wa_number: wa, store_name: storeName }),
    });
    setBusy(false);
    if (res.ok) toast.success("Configuración guardada");
    else toast.error("Error al guardar configuración");
  }

  // ---- Login gate ----
  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-brand-600" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <form
          onSubmit={login}
          className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
        >
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Package className="size-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Panel de administración</h1>
            <p className="text-sm text-slate-500">Agropecuaria 360</p>
          </div>
          <div className="space-y-3">
            <div>
              <Label htmlFor="u">Usuario</Label>
              <Input
                id="u"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div>
              <Label htmlFor="p">Contraseña</Label>
              <Input
                id="p"
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <Button
              type="submit"
              disabled={busy}
              className="w-full bg-brand-600 hover:bg-brand-700"
            >
              {busy && <Loader2 className="size-4 animate-spin" />}
              Ingresar
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // ---- Dashboard ----
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Package className="size-5 text-brand-600" />
            <h1 className="font-bold text-slate-900">Panel · Agropecuaria 360</h1>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="size-4" /> Salir
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {/* Settings */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
            <SettingsIcon className="size-4 text-brand-600" /> Configuración
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="wa">WhatsApp (solo números, con código país)</Label>
              <Input
                id="wa"
                value={wa}
                onChange={(e) => setWa(e.target.value)}
                placeholder="5493515929043"
              />
            </div>
            <div>
              <Label htmlFor="sn">Nombre de la tienda</Label>
              <Input
                id="sn"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
            </div>
          </div>
          <Button
            onClick={saveSettings}
            disabled={busy}
            className="mt-4 bg-brand-600 hover:bg-brand-700"
          >
            Guardar configuración
          </Button>
        </section>

        {/* Products */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              Productos ({products.length})
            </h2>
            <Button onClick={openNew} className="bg-brand-600 hover:bg-brand-700">
              <Plus className="size-4" /> Nuevo producto
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="size-6 animate-spin text-brand-600" />
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Producto</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Categoría</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="hidden px-4 py-3 md:table-cell">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 font-medium text-slate-900">
                          {p.featured && (
                            <Star className="size-3.5 fill-gold-500 text-gold-500" />
                          )}
                          <span className="line-clamp-1">{p.name}</span>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">
                        {p.category}
                      </td>
                      <td className="px-4 py-3 font-semibold text-brand-700">
                        {formatARS(p.price)}
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            p.available
                              ? "bg-brand-100 text-brand-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {p.available ? "Disponible" : "Sin stock"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(p)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(p)}
                            className="text-red-500 hover:text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-16 text-center text-slate-400">
                        No hay productos. Creá el primero.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Dialog crear/editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {draft.id ? "Editar producto" : "Nuevo producto"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="n">Nombre</Label>
              <Input
                id="n"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="d">Descripción</Label>
              <Textarea
                id="d"
                value={draft.description}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="pr">Precio (ARS)</Label>
                <Input
                  id="pr"
                  type="number"
                  value={draft.price}
                  onChange={(e) =>
                    setDraft({ ...draft, price: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Categoría</Label>
                <Select
                  value={draft.category}
                  onValueChange={(v) =>
                    setDraft({ ...draft, category: v ?? CATEGORIES[0] })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="img">URL de imagen</Label>
              <Input
                id="img"
                value={draft.image}
                onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                placeholder="/products/p1.jpg o https://..."
              />
            </div>
            <div>
              <Label htmlFor="v">Presentaciones / variantes (separadas por coma)</Label>
              <Input
                id="v"
                value={draft.variants}
                onChange={(e) =>
                  setDraft({ ...draft, variants: e.target.value })
                }
                placeholder="Bolsa 25kg, Bolsa 50kg"
              />
            </div>
            <div className="flex gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.available}
                  onChange={(e) =>
                    setDraft({ ...draft, available: e.target.checked })
                  }
                  className="size-4 accent-brand-600"
                />
                Disponible
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) =>
                    setDraft({ ...draft, featured: e.target.checked })
                  }
                  className="size-4 accent-brand-600"
                />
                Destacado
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={save}
              disabled={busy}
              className="bg-brand-600 hover:bg-brand-700"
            >
              {busy && <Loader2 className="size-4 animate-spin" />}
              {draft.id ? "Guardar cambios" : "Crear producto"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
