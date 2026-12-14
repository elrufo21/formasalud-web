"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Save, UserCheck } from "lucide-react";
import { api, TeacherProfile } from "@/lib/api";
import { AdminHeader } from "@/features/admin/components/AdminHeader";

export default function TeacherOwnProfilePage() {
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [profession, setProfession] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [biography, setBiography] = useState("");

  useEffect(() => {
    let active = true;
    api
      .getMyTeacherProfile()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setName(data.name ?? "");
        setLastName(data.last_name ?? "");
        setPhone(data.phone ?? "");
        setProfession(data.profession ?? "");
        setSpecialty(data.specialty ?? "");
        setBiography(data.biography ?? "");
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar tu perfil docente.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await api.updateMyTeacherProfile({
        name: name.trim(),
        last_name: lastName.trim(),
        phone: phone.trim() || undefined,
        profession: profession.trim() || undefined,
        specialty: specialty.trim() || undefined,
        biography: biography.trim() || undefined,
      });
      setProfile(updated);
      setSuccess("Tu perfil profesional se actualizó correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar los cambios.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Mi Perfil Profesional"
        subtitle="Información visible en el catálogo de cursos y fichas docentes"
      />

      <main className="p-4 sm:p-6 max-w-3xl w-full mx-auto space-y-5">
        {loading ? (
          <div className="rounded-2xl border border-line bg-white p-10 text-center text-xs text-ink-soft">
            Cargando perfil...
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-line bg-white p-6 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-line">
              <div className="w-11 h-11 rounded-xl bg-tealtint text-tealdeep flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-navy">
                  {profile?.name} {profile?.last_name}
                </h2>
                <p className="text-xs text-ink-soft">{profile?.email}</p>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-navy">
                  Nombres
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-navy">
                  Apellidos
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-navy">
                  Teléfono
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="999 999 999"
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-navy">
                  Profesión / Grado
                </label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  placeholder="Ej: Lic. en Enfermería / Médico Cirujano"
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-semibold text-navy">
                  Especialidad
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Ej: Cuidados Intensivos / Salud Ocupacional"
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-semibold text-navy">
                  Biografía / Trayectoria
                </label>
                <textarea
                  rows={4}
                  value={biography}
                  onChange={(e) => setBiography(e.target.value)}
                  placeholder="Describe brevemente tu experiencia profesional..."
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-teal hover:bg-tealdeep text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Guardando..." : "Guardar Perfil"}</span>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
