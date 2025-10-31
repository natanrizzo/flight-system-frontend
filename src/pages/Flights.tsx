import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plane, Clock, ArrowRight, Search } from "lucide-react";
import { api } from "@/lib/api";
import { authStorage } from "@/lib/auth";
import { AirportSelect } from "@/components/AirportSelect";
import { formatDate, formatDateShort } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const Flights = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchFormOpen, setSearchFormOpen] = useState(false);
  const [newSearch, setNewSearch] = useState({
    origin: searchParams.get("origin") || "",
    destination: searchParams.get("destination") || "",
    date: searchParams.get("date") || "",
    month: searchParams.get("month") || "",
    searchType: searchParams.get("month") ? "month" : "date",
  });

  const origin = searchParams.get("origin") || "";
  const destination = searchParams.get("destination") || "";
  const date = searchParams.get("date") || "";
  const month = searchParams.get("month") || "";
  const isMonthSearch = !!month;

  useEffect(() => {
    const fetchFlights = async () => {
      try {
        setLoading(true);
        let data;

        if (isMonthSearch && month) {
          // Get first and last day of month
          const [year, monthStr] = month.split("-");
          const startDate = `${year}-${monthStr}-01`;
          const lastDay = new Date(
            parseInt(year),
            parseInt(monthStr),
            0
          ).getDate();
          const endDate = `${year}-${monthStr}-${lastDay}`;

          data = await api.searchFlightsByDateRange(
            origin,
            destination,
            startDate,
            endDate
          );
        } else if (date) {
          data = await api.searchFlights(origin, destination, date);
        }

        setFlights(Array.isArray(data) ? data : []);
      } catch (error) {
        toast({ title: "Erro ao buscar voos", variant: "destructive" });
        setFlights([]);
      } finally {
        setLoading(false);
      }
    };

    if (origin && destination && (date || month)) {
      fetchFlights();
    }
  }, [origin, destination, date, month, isMonthSearch]);

  const handleNewSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSearch.searchType === "month") {
      setSearchParams({
        origin: newSearch.origin,
        destination: newSearch.destination,
        month: newSearch.month,
        date: "", // Calculate and set first day of month
      });
    } else {
      setSearchParams({
        origin: newSearch.origin,
        destination: newSearch.destination,
        date: newSearch.date,
        month: "",
      });
    }
    setSearchFormOpen(false);
  };

  const formatTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/")}>
            ← Voltar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSearchFormOpen(!searchFormOpen)}
          >
            <Search className="w-4 h-4 mr-2" />
            Nova Busca
          </Button>
        </div>
      </header>

      {/* Search Form - Hidden by default */}
      {searchFormOpen && (
        <div className="border-b border-border bg-card/50">
          <div className="container mx-auto px-4 py-4">
            <Card className="p-4">
              <form onSubmit={handleNewSearch} className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm">Origem</Label>
                    <AirportSelect
                      value={newSearch.origin}
                      onChange={(value) =>
                        setNewSearch({ ...newSearch, origin: value })
                      }
                      placeholder="Buscar origem..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm">Destino</Label>
                    <AirportSelect
                      value={newSearch.destination}
                      onChange={(value) =>
                        setNewSearch({ ...newSearch, destination: value })
                      }
                      placeholder="Buscar destino..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm">Tipo de Busca</Label>
                    <select
                      value={newSearch.searchType}
                      onChange={(e) =>
                        setNewSearch({
                          ...newSearch,
                          searchType: e.target.value as "date" | "month",
                        })
                      }
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="date">Data Específica</option>
                      <option value="month">Por Mês</option>
                    </select>
                  </div>
                </div>

                {newSearch.searchType === "date" ? (
                  <div className="space-y-2">
                    <Label className="text-sm">Data</Label>
                    <Input
                      type="date"
                      value={newSearch.date}
                      onChange={(e) =>
                        setNewSearch({ ...newSearch, date: e.target.value })
                      }
                      required
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label className="text-sm">Mês</Label>
                    <Input
                      type="month"
                      value={newSearch.month}
                      onChange={(e) =>
                        setNewSearch({ ...newSearch, month: e.target.value })
                      }
                      required
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <Button type="submit" size="sm" className="flex-1">
                    Buscar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSearchFormOpen(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Voos Disponíveis</h1>
          {isMonthSearch ? (
            <p className="text-muted-foreground">
              {origin} → {destination} •{" "}
              {month
                ? new Date(`${month}-01`).toLocaleDateString("pt-BR", {
                    month: "long",
                    year: "numeric",
                  })
                : ""}
            </p>
          ) : (
            <p className="text-muted-foreground">
              {origin} → {destination} • {formatDate(date)}
            </p>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Buscando voos...</p>
          </div>
        ) : flights.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              Nenhum voo encontrado para esta rota
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {flights.map((flight) => (
              <Card
                key={flight.id}
                className="p-6 hover:shadow-hover transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-8 mb-4">
                      <div>
                        <div className="text-3xl font-bold">
                          {formatTime(flight.departureDateTime)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {flight.originAirport?.code}
                        </div>
                        {isMonthSearch && (
                          <div className="text-xs text-muted-foreground mt-1">
                            {formatDateShort(flight.departureDateTime)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 flex flex-col items-center">
                        <div className="text-sm text-muted-foreground mb-1">
                          <Clock className="w-4 h-4 inline mr-1" />
                          {formatDuration(flight.estimatedDurationMinutes)}
                        </div>
                        <div className="w-full h-px bg-border relative">
                          <Plane className="w-5 h-5 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background" />
                        </div>
                        {flight.stopovers?.length > 0 && (
                          <div className="text-xs text-muted-foreground mt-1">
                            {flight.stopovers.length} escala(s)
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-3xl font-bold">
                          {formatTime(flight.arrivalDateTime)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {flight.destinationAirport?.code}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Voo {flight.flightNumber}</span>
                      <span>•</span>
                      <span>{flight.aircraft?.aircraftType?.model}</span>
                    </div>
                  </div>
                  <div className="ml-8">
                    <Button
                      onClick={() => {
                        if (!authStorage.isAuthenticated()) {
                          toast({
                            title: "Faça login para continuar",
                            description:
                              "Você será redirecionado para a tela de cadastro",
                          });
                          navigate("/auth?mode=register");
                          return;
                        }
                        navigate(`/flight/${flight.id}`);
                      }}
                    >
                      Selecionar
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Flights;
