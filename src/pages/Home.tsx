import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plane, Calendar, MapPin, Users } from "lucide-react";
import { AirportSelect } from "@/components/AirportSelect";
import { useAuth } from "@/hooks/use-auth";
import { authStorage } from "@/lib/auth";

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const [searchType, setSearchType] = useState<"date" | "month">("date");
  const [searchData, setSearchData] = useState({
    origin: "",
    destination: "",
    date: "",
    month: "",
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if (searchType === "date") {
      navigate(
        `/flights?origin=${searchData.origin}&destination=${searchData.destination}&date=${searchData.date}`
      );
    } else {
      // For month search, use the first day of the month
      const [year, month] = searchData.month.split("-");
      const firstDay = `${year}-${month}-01`;
      navigate(
        `/flights?origin=${searchData.origin}&destination=${searchData.destination}&date=${firstDay}&month=${searchData.month}`
      );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-sky flex items-center justify-center">
              <Plane className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold bg-gradient-sky bg-clip-text text-transparent">
              SkyReserve
            </span>
          </div>
          <nav className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Button
                  variant="ghost"
                  onClick={() => navigate("/reservations")}
                >
                  Minhas Reservas
                </Button>
                {isAdmin && (
                  <Button variant="outline" onClick={() => navigate("/admin")}>
                    Admin
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={() => {
                    authStorage.removeToken();
                    authStorage.removeUser();
                    window.location.reload();
                  }}
                >
                  Sair
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate("/auth")}>
                  Entrar
                </Button>
                <Button onClick={() => navigate("/auth?mode=register")}>
                  Cadastrar
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-sky text-primary-foreground py-20">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h1 className="text-5xl font-bold mb-4">
              Voe para o destino dos seus sonhos
            </h1>
            <p className="text-xl text-primary-foreground/90">
              Reserve suas passagens aéreas com segurança e praticidade
            </p>
          </div>

          {/* Search Form */}
          <Card className="max-w-4xl mx-auto p-8 shadow-hover">
            <form onSubmit={handleSearch} className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="origin" className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Origem
                  </Label>
                  <AirportSelect
                    value={searchData.origin}
                    onChange={(value) =>
                      setSearchData({ ...searchData, origin: value })
                    }
                    placeholder="Buscar origem..."
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="destination"
                    className="flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    Destino
                  </Label>
                  <AirportSelect
                    value={searchData.destination}
                    onChange={(value) =>
                      setSearchData({ ...searchData, destination: value })
                    }
                    placeholder="Buscar destino..."
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Tipo de Busca
                  </Label>
                  <select
                    value={searchType}
                    onChange={(e) =>
                      setSearchType(e.target.value as "date" | "month")
                    }
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                  >
                    <option value="date">Data Específica</option>
                    <option value="month">Por Mês</option>
                  </select>
                </div>
              </div>

              {searchType === "date" ? (
                <div className="space-y-2">
                  <Label htmlFor="date" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Data
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={searchData.date}
                    onChange={(e) =>
                      setSearchData({ ...searchData, date: e.target.value })
                    }
                    required
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="month" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Mês
                  </Label>
                  <Input
                    id="month"
                    type="month"
                    value={searchData.month}
                    onChange={(e) =>
                      setSearchData({ ...searchData, month: e.target.value })
                    }
                    required
                  />
                </div>
              )}

              <Button type="submit" size="lg" className="w-full">
                Buscar Voos
              </Button>
            </form>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Por que escolher a SkyReserve?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 hover:shadow-hover transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center mb-4">
                <Plane className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Fácil e Rápido</h3>
              <p className="text-muted-foreground">
                Reserve suas passagens em poucos cliques com nossa interface
                intuitiva
              </p>
            </Card>
            <Card className="p-6 hover:shadow-hover transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Escolha seus Assentos
              </h3>
              <p className="text-muted-foreground">
                Selecione os melhores assentos com nosso mapa interativo
              </p>
            </Card>
            <Card className="p-6 hover:shadow-hover transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Gestão Completa</h3>
              <p className="text-muted-foreground">
                Gerencie suas reservas e cancele quando necessário
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
