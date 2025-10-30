import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plane } from "lucide-react";
import { api } from "@/lib/api";
import { authStorage } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { ValidatedInput } from "@/components/ValidatedInput";
import { validations } from "@/lib/validators";
import { UserPayload } from "@/hooks/use-auth";

/**
 * Decodifica um JWT sem verificar a assinatura
 * ⚠️ Use apenas para ler dados do token armazenado localmente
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

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const defaultTab =
    searchParams.get("mode") === "register" ? "register" : "login";

  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({
    name: "",
    fullAddress: "",
    phoneNumbers: "",
    email: "",
    workplace: "",
    workAddress: "",
    dateOfBirth: "",
    cpf: "",
    rg: "",
    rgIssuanceDate: "",
    rgIssuingAgency: "",
    username: "",
    password: "",
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.login(loginData.username, loginData.password);
      if (response.access_token) {
        // Decodificar o token para extrair informações do usuário
        const userPayload = decodeToken(response.access_token);

        authStorage.setToken(response.access_token);
        authStorage.setUser({
          username: loginData.username,
          role: userPayload?.role || "PASSENGER",
        });

        toast({ title: "Login realizado com sucesso!" });
        navigate("/");
      } else {
        toast({
          title: "Erro ao fazer login",
          description: "Verifique suas credenciais",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Erro ao fazer login",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.register(registerData);
      toast({
        title: "Cadastro realizado com sucesso!",
        description: "Faça login para continuar",
      });
      setLoginData({
        username: registerData.username,
        password: registerData.password,
      });
    } catch (error) {
      toast({
        title: "Erro ao cadastrar",
        description: "Verifique os dados e tente novamente",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-sky flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-hover">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-sky flex items-center justify-center">
              <Plane className="w-7 h-7 text-primary-foreground" />
            </div>
            <span className="text-3xl font-bold bg-gradient-sky bg-clip-text text-transparent">
              SkyReserve
            </span>
          </div>
          <CardTitle>Bem-vindo!</CardTitle>
          <CardDescription>Entre ou cadastre-se para continuar</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={defaultTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="register">Cadastrar</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <ValidatedInput
                  id="login-username"
                  label="Nome de Usuário"
                  value={loginData.username}
                  onChange={(value) =>
                    setLoginData({ ...loginData, username: value })
                  }
                  required
                />
                <ValidatedInput
                  id="login-password"
                  label="Senha"
                  type="password"
                  value={loginData.password}
                  onChange={(value) =>
                    setLoginData({ ...loginData, password: value })
                  }
                  required
                />
                <Button type="submit" className="w-full">
                  Entrar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate("/")}
                >
                  Voltar para Home
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <ValidatedInput
                    id="name"
                    label="Nome Completo"
                    validationType="name"
                    value={registerData.name}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, name: value })
                    }
                    required
                  />
                  <ValidatedInput
                    id="email"
                    label="E-mail"
                    type="email"
                    validationType="email"
                    value={registerData.email}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, email: value })
                    }
                    required
                  />
                  <ValidatedInput
                    id="cpf"
                    label="CPF"
                    maskType="cpf"
                    validationType="cpf"
                    value={registerData.cpf}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, cpf: value })
                    }
                    required
                  />
                  <ValidatedInput
                    id="rg"
                    label="RG"
                    maskType="rg"
                    validationType="rg"
                    value={registerData.rg}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, rg: value })
                    }
                    required
                  />
                  <ValidatedInput
                    id="rgIssuanceDate"
                    label="Data de Emissão RG"
                    type="date"
                    value={registerData.rgIssuanceDate}
                    onChange={(value) =>
                      setRegisterData({
                        ...registerData,
                        rgIssuanceDate: value,
                      })
                    }
                    required
                  />
                  <ValidatedInput
                    id="rgIssuingAgency"
                    label="Órgão Emissor"
                    value={registerData.rgIssuingAgency}
                    onChange={(value) =>
                      setRegisterData({
                        ...registerData,
                        rgIssuingAgency: value,
                      })
                    }
                    required
                  />
                  <ValidatedInput
                    id="dateOfBirth"
                    label="Data de Nascimento"
                    type="date"
                    validationType="dateOfBirth"
                    value={registerData.dateOfBirth}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, dateOfBirth: value })
                    }
                    required
                  />
                  <ValidatedInput
                    id="phoneNumbers"
                    label="Telefone"
                    maskType="phone"
                    validationType="phone"
                    value={registerData.phoneNumbers}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, phoneNumbers: value })
                    }
                    required
                  />
                  <div className="md:col-span-2">
                    <ValidatedInput
                      id="fullAddress"
                      label="Endereço Completo"
                      validationType="address"
                      value={registerData.fullAddress}
                      onChange={(value) =>
                        setRegisterData({ ...registerData, fullAddress: value })
                      }
                      required
                    />
                  </div>
                  <ValidatedInput
                    id="workplace"
                    label="Local de Trabalho"
                    value={registerData.workplace}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, workplace: value })
                    }
                  />
                  <ValidatedInput
                    id="workAddress"
                    label="Endereço Comercial"
                    value={registerData.workAddress}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, workAddress: value })
                    }
                  />
                  <ValidatedInput
                    id="username"
                    label="Nome de Usuário"
                    value={registerData.username}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, username: value })
                    }
                    required
                  />
                  <ValidatedInput
                    id="password"
                    label="Senha"
                    type="password"
                    value={registerData.password}
                    onChange={(value) =>
                      setRegisterData({ ...registerData, password: value })
                    }
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Cadastrar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate("/")}
                >
                  Voltar para Home
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
