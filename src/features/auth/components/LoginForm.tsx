"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useHydratedAuth } from "../store/useAuthStore";
import { Input } from "@/components/ui/Input";

const loginSchema = z.object({
  email: z.string().trim().email("Ingresa un correo electrónico válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onSwitchToRegister?: () => void;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const router = useRouter();
  const {
    login,
    isAuthenticated,
    role: activeRole,
    user: activeUser,
    isHydrated,
    logout,
  } = useHydratedAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isHydrated && isAuthenticated) {
      if (activeRole === "admin" || activeRole === "teacher") {
        router.replace("/admin");
      } else {
        router.replace("/aula");
      }
    }
  }, [isHydrated, isAuthenticated, activeRole, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    setError(null);
    try {
      const user = await login(data.email.trim().toLowerCase(), data.password);
      if (user.role === "admin" || user.role === "teacher") {
        router.push("/admin");
      } else {
        router.push("/aula");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  if (isHydrated && isAuthenticated) {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-2xl border border-line shadow-xl p-6 sm:p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-navy">
            Sesión Activa
          </h2>
          <p className="text-xs text-ink-soft mt-1">
            Has iniciado sesión como{" "}
            <strong className="text-navy">
              {activeUser?.name ||
                (activeRole === "admin"
                  ? "Administrador"
                  : activeRole === "teacher"
                    ? "Docente"
                    : "Alumno")}
            </strong>
            . Redirigiendo...
          </p>
        </div>
        <div className="pt-2 flex flex-col gap-2">
          <button
            type="button"
            onClick={() =>
              router.push(
                activeRole === "admin" || activeRole === "teacher"
                  ? "/admin"
                  : "/aula",
              )
            }
            className="w-full py-2.5 px-4 rounded-xl bg-navy text-white font-semibold text-xs hover:bg-navyink transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              Continuar a{" "}
              {activeRole === "admin"
                ? "Panel Admin"
                : activeRole === "teacher"
                  ? "Portal Docente"
                  : "Aula Virtual"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="w-full py-2 px-4 rounded-xl border border-line text-ink-soft hover:text-navy text-xs font-medium hover:bg-bg-alt transition-all cursor-pointer"
          >
            Cerrar sesión / Cambiar de cuenta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl border border-line shadow-xl p-6 sm:p-8">
      {/* Header */}
      <div className="text-center space-y-1 pb-6 border-b border-line">
        <h2 className="font-serif text-2xl font-bold text-navy">
          Iniciar Sesión
        </h2>
        <p className="text-xs text-ink-soft">
          Ingresa con tu cuenta de FORMASALUD
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-6" noValidate>
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
            {error}
          </div>
        )}

        <Input
          label="Correo Electrónico"
          type="email"
          placeholder="correo@ejemplo.com"
          autoComplete="email"
          required
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="relative">
          <Input
            label="Contraseña"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            autoComplete="current-password"
            required
            className="pr-10"
            error={errors.password?.message}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-[30px] text-ink-soft hover:text-navy transition-colors cursor-pointer"
            tabIndex={-1}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex justify-end">
          <Link
            href="/restablecer-contrasena"
            className="text-xs font-semibold text-teal hover:text-tealdeep underline"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-2.5 px-4 rounded-xl bg-navy text-white font-semibold text-sm hover:bg-navyink transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-sm"
        >
          {loading ? (
            <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
          ) : (
            <>
              <span>Iniciar sesión</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {onSwitchToRegister && (
          <div className="pt-3 border-t border-line text-center">
            <p className="text-xs text-ink-soft">
              ¿Eres nuevo en FormaSalud?{" "}
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="font-bold text-teal hover:text-tealdeep transition-colors underline cursor-pointer"
              >
                Regístrate gratis como alumno
              </button>
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
