const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  student: "Alumno",
  teacher: "Docente",
};

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  dni: "DNI",
  ce: "CE",
  passport: "Pasaporte",
  other: "Otro",
};

const USER_STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  inactive: "Inactivo",
  suspended: "Suspendido",
  pending: "Pendiente",
};

const COURSE_STATUS_LABELS: Record<string, string> = {
  draft: "Borrador",
  published: "Publicado",
  archived: "Archivado",
};

const CERTIFICATE_STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  issued: "Emitido",
  revoked: "Revocado",
  pending: "Pendiente",
};

const DELIVERY_MODE_LABELS: Record<string, string> = {
  in_person: "Presencial",
  virtual_sync: "Virtual en vivo",
  virtual_async: "Virtual asincrónico",
  hybrid: "Semipresencial",
};

export function getRoleLabel(role?: string | null): string {
  if (!role) return "Alumno";
  return ROLE_LABELS[role.toLowerCase()] ?? role;
}

export function getRolesLabel(roles?: string[] | null): string {
  if (!roles || roles.length === 0) return "Alumno";
  return roles.map((role) => getRoleLabel(role)).join(" · ");
}

export function getDocumentTypeLabel(documentType?: string | null): string {
  if (!documentType) return "DNI";
  return DOCUMENT_TYPE_LABELS[documentType.toLowerCase()] ?? documentType.toUpperCase();
}

export function getUserStatusLabel(status?: string | null): string {
  if (!status) return "Activo";
  return USER_STATUS_LABELS[status.toLowerCase()] ?? status;
}

export function getCourseStatusLabel(status?: string | null): string {
  if (!status) return "Borrador";
  return COURSE_STATUS_LABELS[status.toLowerCase()] ?? status;
}

export function getCertificateStatusLabel(status?: string | null): string {
  if (!status) return "Activo";
  return CERTIFICATE_STATUS_LABELS[status.toLowerCase()] ?? status;
}

export function getDeliveryModeLabel(deliveryMode?: string | null): string {
  if (!deliveryMode) return "Virtual";
  return DELIVERY_MODE_LABELS[deliveryMode.toLowerCase()] ?? deliveryMode;
}
