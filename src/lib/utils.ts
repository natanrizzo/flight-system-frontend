import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateTime(
  dateString: string | undefined | null,
  locale: string = "pt-BR"
): string {
  if (!dateString) {
    return "Data indisponível";
  }

  try {
    // Parse a data ISO string
    const date = new Date(dateString);

    // Verificar se a data é válida
    if (isNaN(date.getTime())) {
      return "Data inválida";
    }

    return date.toLocaleString(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch (error) {
    return "Data indisponível";
  }
}

export function formatDate(
  dateString: string | undefined | null,
  locale: string = "pt-BR"
): string {
  if (!dateString) {
    return "Data indisponível";
  }

  try {
    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      return "Data inválida";
    }

    return date.toLocaleDateString(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch (error) {
    return "Data indisponível";
  }
}

export function formatDateShort(
  dateString: string | undefined | null,
  locale: string = "pt-BR"
): string {
  if (!dateString) {
    return "Data indisponível";
  }

  try {
    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      return "Data inválida";
    }

    return date.toLocaleDateString(locale, {
      day: "2-digit",
      month: "short",
    });
  } catch (error) {
    return "Data indisponível";
  }
}
