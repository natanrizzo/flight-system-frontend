import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { authStorage } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Plane, User } from "lucide-react";

const FlightDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [flight, setFlight] = useState<any>(null);
  const [seatMap, setSeatMap] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengers, setPassengers] = useState<string[]>([""]);
  const [loading, setLoading] = useState(true);

  // Recarregar mapa de assentos a cada 30 segundos para manter dados atualizados
  useEffect(() => {
    if (!id) return;

    const interval = setInterval(async () => {
      try {
        const seatMapData = await api.getSeatMap(Number(id));
        setSeatMap(seatMapData);
      } catch (error) {
        console.error("Erro ao atualizar mapa de assentos:", error);
      }
    }, 30000); // 30 segundos

    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    // Verificar autenticação ao montar o componente
    if (!authStorage.isAuthenticated()) {
      toast({
        title: "Acesso negado",
        description:
          "Você precisa estar logado para visualizar detalhes do voo",
        variant: "destructive",
      });
      navigate("/auth?mode=register");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [flightData, seatMapData] = await Promise.all([
          api.getFlight(Number(id)),
          api.getSeatMap(Number(id)),
        ]);
        setFlight(flightData);
        setSeatMap(seatMapData);
      } catch (error) {
        toast({
          title: "Erro ao carregar dados do voo",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const handleSeatClick = (seatNumber: string, isAvailable: boolean) => {
    if (!isAvailable) return;

    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNumber));
    } else if (selectedSeats.length < passengers.length) {
      setSelectedSeats([...selectedSeats, seatNumber]);
    } else {
      toast({ title: "Você já selecionou o número máximo de assentos" });
    }
  };

  const handleAddPassenger = () => {
    const newPassengers = [...passengers, ""];
    setPassengers(newPassengers);
    toast({ title: `Passageiro ${newPassengers.length} adicionado` });
  };

  const handleRemovePassenger = (index: number) => {
    if (passengers.length > 1) {
      const newPassengers = passengers.filter((_, i) => i !== index);
      setPassengers(newPassengers);
      // Remove assentos selecionados que excedem o novo número de passageiros
      if (selectedSeats.length > newPassengers.length) {
        setSelectedSeats(selectedSeats.slice(0, newPassengers.length));
      }
      toast({ title: `Passageiro removido` });
    }
  };

  const handleContinue = () => {
    if (!authStorage.isAuthenticated()) {
      toast({
        title: "Faça login para continuar",
        description: "Você será redirecionado",
      });
      navigate("/auth");
      return;
    }

    if (selectedSeats.length !== passengers.length) {
      toast({
        title: "Selecione um assento para cada passageiro",
        variant: "destructive",
      });
      return;
    }

    if (passengers.some((p) => !p.trim())) {
      toast({
        title: "Preencha o nome de todos os passageiros",
        variant: "destructive",
      });
      return;
    }

    navigate("/checkout", {
      state: {
        flightId: id,
        selectedSeats,
        passengers,
        flight,
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Carregando...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            ← Voltar
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Flight Info */}
          <div>
            <Card className="p-6 mb-6">
              <h2 className="text-2xl font-bold mb-4">Detalhes do Voo</h2>
              <div className="space-y-2">
                <p>
                  <strong>Voo:</strong> {flight?.flightNumber}
                </p>
                <p>
                  <strong>Origem:</strong> {flight?.originAirport?.name}
                </p>
                <p>
                  <strong>Destino:</strong> {flight?.destinationAirport?.name}
                </p>
                <p>
                  <strong>Partida:</strong>{" "}
                  {new Date(flight?.departureDateTime).toLocaleString("pt-BR")}
                </p>
                <p>
                  <strong>Chegada:</strong>{" "}
                  {new Date(flight?.arrivalDateTime).toLocaleString("pt-BR")}
                </p>
                <p>
                  <strong>Aeronave:</strong>{" "}
                  {flight?.aircraft?.aircraftType?.model}
                </p>
              </div>
            </Card>

            {/* Passenger Info */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Passageiros</h2>
              <div className="space-y-4">
                {passengers.map((passenger, index) => (
                  <div key={index} className="flex gap-2">
                    <div className="flex-1">
                      <Label htmlFor={`passenger-${index}`}>
                        Passageiro {index + 1}
                      </Label>
                      <Input
                        id={`passenger-${index}`}
                        value={passenger}
                        onChange={(e) => {
                          const newPassengers = [...passengers];
                          newPassengers[index] = e.target.value;
                          setPassengers(newPassengers);
                        }}
                        placeholder="Nome completo"
                      />
                    </div>
                    {passengers.length > 1 && (
                      <Button
                        variant="destructive"
                        onClick={() => handleRemovePassenger(index)}
                        className="mt-6"
                      >
                        Remover
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" onClick={handleAddPassenger}>
                  <User className="w-4 h-4 mr-2" />
                  Adicionar Passageiro
                </Button>
              </div>
            </Card>
          </div>

          {/* Seat Map */}
          <div>
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Mapa de Assentos</h2>
              <p className="text-sm font-medium mb-4">
                {selectedSeats.length === passengers.length ? (
                  <span className="text-green-600">
                    ✓ Assentos selecionados: {selectedSeats.length} de{" "}
                    {passengers.length}
                  </span>
                ) : (
                  <span className="text-amber-600">
                    Selecione {passengers.length - selectedSeats.length} assento
                    {passengers.length - selectedSeats.length !== 1
                      ? "s"
                      : ""}{" "}
                    ({selectedSeats.length}/{passengers.length})
                  </span>
                )}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    const seatMapData = await api.getSeatMap(Number(id));
                    setSeatMap(seatMapData);
                    toast({
                      title: "Mapa de assentos atualizado",
                      description: "Verifique a disponibilidade de assentos",
                    });
                  } catch (error) {
                    toast({
                      title: "Erro ao atualizar mapa",
                      variant: "destructive",
                    });
                  }
                }}
                className="mb-4"
              >
                🔄 Atualizar Disponibilidade
              </Button>
              {seatMap && (
                <div className="bg-muted/30 p-6 rounded-lg">
                  <div className="flex justify-center mb-6">
                    <Plane className="w-8 h-8 text-primary" />
                  </div>
                  <div className="max-h-96 overflow-y-auto pr-2">
                    <div className="space-y-2">
                      {Array.isArray(seatMap.seats) &&
                        (() => {
                          // Agrupar assentos por número de linha (ex: 10, 12, 14...)
                          const seatsByRow = seatMap.seats.reduce(
                            (acc: any, seat: any) => {
                              const rowNum = seat.seatNumber.replace(
                                /[A-Z]/g,
                                ""
                              );
                              if (!acc[rowNum]) acc[rowNum] = [];
                              acc[rowNum].push(seat);
                              return acc;
                            },
                            {}
                          );

                          // Ordenar as linhas numericamente
                          const sortedRows = Object.keys(seatsByRow).sort(
                            (a, b) => parseInt(a) - parseInt(b)
                          );

                          return sortedRows.map((rowNum) => (
                            <div
                              key={rowNum}
                              className="flex items-center gap-2"
                            >
                              <span className="w-8 text-xs font-semibold text-muted-foreground text-center">
                                {rowNum}
                              </span>
                              <div className="flex gap-2">
                                {seatsByRow[rowNum]
                                  .sort((a: any, b: any) =>
                                    a.seatNumber.localeCompare(b.seatNumber)
                                  )
                                  .map((seat: any) => {
                                    const isSelected = selectedSeats.includes(
                                      seat.seatNumber
                                    );
                                    return (
                                      <button
                                        key={seat.id}
                                        onClick={() =>
                                          handleSeatClick(
                                            seat.seatNumber,
                                            seat.isAvailable
                                          )
                                        }
                                        disabled={
                                          !seat.isAvailable && !isSelected
                                        }
                                        className={`w-10 h-10 rounded text-xs font-semibold transition-all flex items-center justify-center ${
                                          isSelected
                                            ? "bg-primary text-primary-foreground shadow-md"
                                            : seat.isAvailable
                                            ? "bg-accent hover:bg-accent-foreground/10 border-2 border-accent-foreground/20 cursor-pointer"
                                            : "bg-red-500 text-white cursor-not-allowed opacity-70"
                                        }`}
                                        title={seat.seatNumber}
                                      >
                                        {seat.seatNumber}
                                      </button>
                                    );
                                  })}
                              </div>
                            </div>
                          ));
                        })()}
                    </div>
                  </div>
                  <div className="mt-6 flex gap-4 text-xs flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-accent rounded border-2 border-accent-foreground/20"></div>
                      <span>Disponível</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-primary rounded"></div>
                      <span>Selecionado</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-red-500 rounded"></div>
                      <span>Ocupado/Reservado</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">
                    💡 Se um assento aparecer disponível mas dar erro ao
                    confirmar, pode ter sido reservado por outro usuário neste
                    momento. Tente outro assento.
                  </p>
                </div>
              )}
            </Card>
            <Button onClick={handleContinue} className="w-full mt-6" size="lg">
              Continuar para Pagamento
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightDetails;
