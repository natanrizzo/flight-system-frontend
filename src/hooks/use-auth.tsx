import { useEffect, useState } from "react";
import { authStorage } from "@/lib/auth";

export interface UserPayload {
  username: string;
  sub: number;
  role: "MAINTAINER" | "PASSENGER";
  iat: number;
  exp: number;
}

/**
 * Decodifica um JWT sem verificar a assinatura
 * ⚠️ Use apenas para ler dados do token armazenado localmente
 * Nunca confie em dados críticos sem validação do servidor
 */
const decodeToken = (token: string): UserPayload | null => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const decoded = JSON.parse(atob(parts[1]));
    return decoded as UserPayload;
  } catch (error) {
    console.error("Erro ao decodificar token:", error);
    return null;
  }
};

export const useAuth = () => {
  const [user, setUser] = useState<UserPayload | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = authStorage.getToken();
    if (token) {
      const decoded = decodeToken(token);
      if (decoded) {
        // Verificar se o token não expirou
        if (decoded.exp * 1000 > Date.now()) {
          setUser(decoded);
          setIsAuthenticated(true);
        } else {
          // Token expirou, limpar storage
          authStorage.removeToken();
          authStorage.removeUser();
        }
      }
    }
    setIsLoading(false);
  }, []);

  const isAdmin = user?.role === "MAINTAINER";
  const isPassenger = user?.role === "PASSENGER";

  return {
    user,
    isAuthenticated,
    isLoading,
    isAdmin,
    isPassenger,
  };
};
