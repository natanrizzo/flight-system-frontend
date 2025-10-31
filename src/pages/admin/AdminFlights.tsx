import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { authStorage } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import {
  Calendar,
  Plane,
  Clock,
  Plus,
  MapPin,
  Users,
  Zap,
  Edit2,
  Trash2,
} from "lucide-react";
import { CreateFlightModal } from "@/components/admin/CreateFlightModal";
import { EditFlightModal } from "@/components/admin/EditFlightModal";

const AdminFlights = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<any | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  useEffect(() => {
    fetchFlights();
  }, []);

  const fetchFlights = async () => {
    try {
      if (!authStorage.isAuthenticated()) {
        toast({ title: "Faça login para continuar", variant: "destructive" });
        return;
      }
      setLoading(true);
      const data = await api.getAllFlights();
      setFlights(Array.isArray(data) ? data : []);
    } catch (error) {
      toast({ title: "Erro ao carregar voos", variant: "destructive" });
      setFlights([]);
    } finally {
      setLoading(false);
    }
  };

  // Agrupar voos por dia
  const flightsByDay = useMemo(() => {
    const grouped: Record<string, any[]> = {};

    flights.forEach((flight) => {
      const date = new Date(flight.departureDateTime)
        .toISOString()
        .split("T")[0];
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(flight);
    });

    // Ordenar por hora de partida dentro de cada dia
    Object.keys(grouped).forEach((date) => {
      grouped[date].sort(
        (a, b) =>
          new Date(a.departureDateTime).getTime() -
          new Date(b.departureDateTime).getTime()
      );
    });

    return grouped;
  }, [flights]);

  // Obter todas as datas disponíveis ordenadas
  const allAvailableDates = useMemo(() => {
    return Object.keys(flightsByDay).sort().reverse();
  }, [flightsByDay]);

  // Garantir que selectedDate seja válido
  useEffect(() => {
    if (
      allAvailableDates.length > 0 &&
      !allAvailableDates.includes(selectedDate)
    ) {
      setSelectedDate(allAvailableDates[0]);
    }
  }, [allAvailableDates, selectedDate]);

  // Filtrar voos do dia selecionado
  const selectedFlights = flightsByDay[selectedDate] || [];

  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString + "T00:00:00").toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const calculateDuration = (departure: string, arrival: string) => {
    const diff = new Date(arrival).getTime() - new Date(departure).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            ← Voltar ao Painel
          </Button>
          <h1 className="text-xl font-bold">Gerenciar Voos</h1>
          <div className="w-20"></div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Voos Cadastrados</h2>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Criar Novo Voo
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Carregando voos...</p>
          </div>
        ) : flights.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhum voo cadastrado</p>
          </div>
        ) : (
          <>
            {/* Seletor de Data */}
            {allAvailableDates.length > 0 && (
              <div className="mb-8">
                <label className="text-sm font-medium block mb-3">
                  Filtrar por Data
                </label>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {allAvailableDates.map((date) => {
                    const count = flightsByDay[date]?.length || 0;
                    const isSelected = date === selectedDate;
                    return (
                      <Button
                        key={date}
                        onClick={() => setSelectedDate(date)}
                        variant={isSelected ? "default" : "outline"}
                        className="gap-2 whitespace-nowrap"
                      >
                        <Calendar className="w-4 h-4" />
                        {new Date(date + "T00:00:00").toLocaleDateString(
                          "pt-BR",
                          {
                            day: "2-digit",
                            month: "short",
                            weekday: "short",
                          }
                        )}
                        <Badge
                          variant={isSelected ? "secondary" : "outline"}
                          className="ml-1"
                        >
                          {count}
                        </Badge>
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Data Selecionada */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold capitalize">
                {formatDate(selectedDate)}
              </h3>
            </div>

            {/* Lista de Voos */}
            {selectedFlights.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>Nenhum voo neste dia</p>
              </div>
            ) : (
              <div className="space-y-4">
                {selectedFlights.map((flight) => (
                  <Card
                    key={flight.id}
                    className="p-6 hover:shadow-lg transition-all border-l-4 border-l-primary"
                  >
                    {/* Cabeçalho - Número, Aeronave, Origem e Destino */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div>
                            <Badge variant="default" className="mb-1">
                              {flight.flightNumber}
                            </Badge>
                            <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                              <Plane className="w-4 h-4" />
                              {flight.aircraft?.registrationNumber} -{" "}
                              {flight.aircraft?.aircraftType?.model}
                            </p>
                          </div>
                        </div>
                        {/* Origem e Destino */}
                        <div className="bg-accent/30 rounded p-3 mb-3">
                          <p className="text-sm font-semibold flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-primary" />
                            <span className="text-lg font-bold">
                              {flight.originAirport?.code}
                            </span>
                            <span className="text-muted-foreground">→</span>
                            <span className="text-lg font-bold">
                              {flight.destinationAirport?.code}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 ml-6">
                            {flight.originAirport?.name} →{" "}
                            {flight.destinationAirport?.name}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Grade Principal - Horários, Aeroportos, Duração */}
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      {/* Horário de Partida */}
                      <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                        <p className="text-xs font-semibold text-blue-600 dark:text-blue-300 mb-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          PARTIDA
                        </p>
                        <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
                          {formatTime(flight.departureDateTime)}
                        </p>
                        <p className="text-xs text-blue-700 dark:text-blue-300 mt-2 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {flight.originAirport?.code}
                        </p>
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                          {flight.originAirport?.name}
                        </p>
                      </div>

                      {/* Duração e Tipo */}
                      <div className="bg-purple-50 dark:bg-purple-950 rounded-lg p-4 border border-purple-200 dark:border-purple-800 flex flex-col justify-center">
                        <div className="mb-3">
                          <p className="text-xs font-semibold text-purple-600 dark:text-purple-300 mb-1 flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            DURAÇÃO
                          </p>
                          <p className="text-lg font-bold text-purple-900 dark:text-purple-100">
                            {calculateDuration(
                              flight.departureDateTime,
                              flight.arrivalDateTime
                            )}
                          </p>
                        </div>
                        <p className="text-xs text-purple-600 dark:text-purple-400">
                          ({flight.estimatedDurationMinutes} min)
                        </p>
                      </div>

                      {/* Horário de Chegada */}
                      <div className="bg-green-50 dark:bg-green-950 rounded-lg p-4 border border-green-200 dark:border-green-800">
                        <p className="text-xs font-semibold text-green-600 dark:text-green-300 mb-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          CHEGADA
                        </p>
                        <p className="text-lg font-bold text-green-900 dark:text-green-100">
                          {formatTime(flight.arrivalDateTime)}
                        </p>
                        <p className="text-xs text-green-700 dark:text-green-300 mt-2 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {flight.destinationAirport?.code}
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-400">
                          {flight.destinationAirport?.name}
                        </p>
                      </div>
                    </div>

                    {/* Informações Adicionais */}
                    <div className="grid md:grid-cols-1 gap-3 pt-4 border-t">
                      {/* Tipo de Voo */}
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Tipo de Voo
                        </p>
                        <Badge variant="outline">
                          {flight.flightTypeId === 1
                            ? "Doméstico"
                            : "Internacional"}
                        </Badge>
                      </div>
                    </div>

                    {/* Escalas se houver */}
                    {flight.stopovers && flight.stopovers.length > 0 && (
                      <div className="mt-4 pt-4 border-t bg-accent/20 rounded p-3">
                        <p className="text-sm font-semibold mb-2 flex items-center gap-1">
                          ✈ Escalas ({flight.stopovers.length})
                        </p>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          {flight.stopovers.map(
                            (stopover: any, index: number) => (
                              <p key={index} className="ml-4">
                                {index + 1}. {stopover.airport?.code} -{" "}
                                {stopover.airport?.name}
                              </p>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    {/* Ações */}
                    <div className="flex gap-2 pt-4 border-t mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => {
                          setSelectedFlight(flight);
                          setIsEditModalOpen(true);
                        }}
                      >
                        <Edit2 className="w-3 h-3" />
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="gap-2"
                        onClick={async () => {
                          if (!confirm("Tem certeza que deseja deletar?"))
                            return;
                          try {
                            await api.deleteFlight(flight.id);
                            toast({
                              title: "Voo deletado com sucesso!",
                            });
                            fetchFlights();
                          } catch (error) {
                            toast({
                              title: "Erro ao deletar voo",
                              variant: "destructive",
                            });
                          }
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <CreateFlightModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={fetchFlights}
      />

      <EditFlightModal
        flight={selectedFlight}
        isOpen={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSuccess={fetchFlights}
      />
    </div>
  );
};

export default AdminFlights;
