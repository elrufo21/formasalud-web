"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Save, UserCircle } from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { StudentHeader } from "@/features/student/components/StudentHeader";

export default function StudentProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState(user?.name ?? "");
  const [lastName, setLastName] = useState(user?.last_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [documentType, setDocumentType] = useState(user?.document_type ?? "dni");
  const [documentNumber, setDocumentNumber] = useState(
    user?.document_number ?? "",
  );
  const [password, setPassword] = useState("");

  useEffect(() => {
    let active = true;
    api
      .getMyProfile()
      .then((profile) => {
        if (!active || !profile) return;
        setName(profile.name ?? "");
        setLastName(profile.last_name ?? "");
        setEmail(profile.email ?? "");
        setPhone(profile.phone ?? "");
        setDocumentType(profile.document_type ?? "dni");
        setDocumentNumber(profile.document_number ?? "");
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar tu perfil.",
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
      const updated = await api.updateMyProfile({
        name: name.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
        document_type: documentType,
        document_number: documentNumber.trim(),
        ...(password.trim() ? { password: password.trim() } : {}),
      });
      updateUser({
        name: updated?.name ?? name.trim(),
        last_name: updated?.last_name ?? lastName.trim(),
        phone: updated?.phone ?? phone.trim(),
        document_type: updated?.document_type ?? documentType,
        document_number: updated?.document_number ?? documentNumber.trim(),
      });
      setPassword("");
      setSuccess("Tus datos se actualizaron correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron guardar los cambios.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <StudentHeader
        title="Mi Perfil"
        subtitle="Mantén actualizados tus datos personales para tus certificados"
      />

      <main className="p-4 sm:p-6 max-w-3xl w-full mx-auto">
        {loading ? (
          <div className="rounded-2xl border border-line bg-white p-10 text-center text-xs text-ink-soft">
            Cargando tu perfil...
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-line bg-white p-6 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-line">
              <div className="w-11 h-11 rounded-xl bg-tealtint text-tealdeep flex items-center justify-center">
                <UserCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-navy">
                  {name} {lastName}
                </h2>
                <p className="text-xs text-ink-soft">{email}</p>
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
                  Tipo de documento
                </label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                >
                  <option value="dni">DNI</option>
                  <option value="ce">Carné de Extranjería</option>
                  <option value="passport">Pasaporte</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-navy">
                  Número de documento
                </label>
                <input
                  type="text"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-navy">
                  Teléfono / WhatsApp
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
                  Nueva contraseña (opcional)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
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
                <span>{saving ? "Guardando..." : "Guardar Cambios"}</span>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
