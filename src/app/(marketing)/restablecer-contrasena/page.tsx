"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from "lucide-react";
import { api } from "@/lib/api";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") ?? "";

  const [token, setToken] = useState(initialToken);
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const isResetStep = Boolean(initialToken || token);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    setDevResetUrl(null);
    try {
      const res = await api.forgotPassword(email.trim());
      setSuccess(res.message);
      if (res.dev_reset_url) {
        setDevResetUrl(res.dev_reset_url);
      }
      if (res.dev_reset_token) {
        setToken(res.dev_reset_token);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo procesar la solicitud.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await api.resetPassword(token, newPassword.trim());
      setSuccess(res.message);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la contraseña.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12 bg-bg-alt">
      <div className="w-full max-w-md bg-white rounded-2xl border border-line shadow-xl p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-1 pb-4 border-b border-line">
          <div className="w-11 h-11 rounded-xl bg-tealtint text-tealdeep flex items-center justify-center mx-auto mb-2">
            {isResetStep ? (
              <KeyRound className="w-5 h-5" />
            ) : (
              <Mail className="w-5 h-5" />
            )}
          </div>
          <h1 className="font-serif text-2xl font-bold text-navy">
            {isResetStep ? "Nueva Contraseña" : "Recuperar Contraseña"}
          </h1>
          <p className="text-xs text-ink-soft">
            {isResetStep
              ? "Ingresa tu nueva contraseña para acceder a FormaSalud."
              : "Ingresa tu correo registrado para generar un enlace de recuperación."}
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 space-y-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
            {devResetUrl && (
              <p className="text-[11px] bg-white border border-emerald-200 rounded-lg p-2 font-mono break-all">
                Modo desarrollo (sin SMTP):{" "}
                <Link href={devResetUrl} className="underline font-bold text-tealdeep">
                  Abrir enlace de restablecimiento
                </Link>
              </p>
            )}
          </div>
        )}

        {!isResetStep ? (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-navy">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs text-navy focus:border-teal focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-navy hover:bg-navyink text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {loading ? "Enviando..." : "Enviar enlace de recuperación"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-navy">
                Nueva contraseña
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs text-navy focus:border-teal focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-navy">
                Confirmar contraseña
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la contraseña"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs text-navy focus:border-teal focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-teal hover:bg-tealdeep text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {loading ? "Actualizando..." : "Guardar nueva contraseña"}
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-line text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-navy"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a Iniciar Sesión</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-xs text-ink-soft">
          Cargando...
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
