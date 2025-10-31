import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { authStorage } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime, formatDate } from "@/lib/utils";
import { Plane, Calendar, MapPin, Users, CreditCard } from "lucide-react";

const Reservations = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        if (!authStorage.isAuthenticated()) {
          navigate("/auth");
          return;
        }
        setLoading(true);
        const data = await api.getReservations();
        // Garante que data é sempre um array
        setReservations(Array.isArray(data) ? data : []);
      } catch (error) {
        toast({ title: "Erro ao carregar reservas", variant: "destructive" });
        // Define como array vazio em caso de erro
        setReservations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, []);

  const handleCancel = async (reservationId: number) => {
    if (!confirm("Tem certeza que deseja cancelar esta reserva?")) return;

    try {
      await api.cancelReservation(reservationId);
      toast({ title: "Reserva cancelada com sucesso" });
      setReservations((prevReservations) =>
        prevReservations.filter((r) => r.id !== reservationId)
      );
    } catch (error) {
      toast({ title: "Erro ao cancelar reserva", variant: "destructive" });
    }
  };

  const handlePayment = async (reservation: any) => {
    try {
      // Navegar para checkout com os dados da reserva
      navigate("/checkout", {
        state: {
          reservationId: reservation.id,
          flight: reservation.flight,
          isPaymentOnly: true,
        },
      });
    } catch (error) {
      toast({ title: "Erro ao processar pagamento", variant: "destructive" });
    }
  };

  const canCancel = (departureDate: string) => {
    const departure = new Date(departureDate);
    const now = new Date();
    const hoursDiff = (departure.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursDiff >= 24;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/")}>
            ← Voltar
          </Button>
          <h1 className="text-xl font-bold">Minhas Reservas</h1>
          <div className="w-20"></div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Carregando reservas...</p>
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              Você ainda não tem reservas
            </p>
            <Button onClick={() => navigate("/")}>Buscar Voos</Button>
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto">
            {reservations.map((reservation) => (
              <Card
                key={reservation.id}
                className="p-6 hover:shadow-hover transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold">
                        Reserva #{reservation.reservationNumber}
                      </h3>
                      <Badge
                        variant={
                          reservation.status === "CONFIRMED"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {reservation.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Data da reserva: {formatDate(reservation.bookingDate)}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Plane className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-semibold">
                        Voo {reservation.flight?.flightNumber}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {reservation.flight?.originAirport?.code} →{" "}
                        {reservation.flight?.destinationAirport?.code}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm">
                        Partida:{" "}
                        {formatDateTime(reservation.flight?.departureDateTime)}
                      </p>
                      <p className="text-sm">
                        Chegada:{" "}
                        {formatDateTime(reservation.flight?.arrivalDateTime)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm font-semibold">
                        {reservation.tickets?.length} passageiro(s)
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Assentos:{" "}
                        {reservation.tickets
                          ?.map((t: any) => t.seatNumber)
                          .join(", ")}
                      </p>
                    </div>
                  </div>

                  {canCancel(reservation.flight?.departureDateTime) &&
                    reservation.status === "CONFIRMED" && (
                      <Button
                        variant="destructive"
                        onClick={() => handleCancel(reservation.id)}
                        className="mt-4"
                      >
                        Cancelar Reserva
                      </Button>
                    )}

                  {reservation.status === "PENDING" && (
                    <Button
                      variant="default"
                      onClick={() => handlePayment(reservation)}
                      className="mt-4"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Fazer Pagamento
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reservations;
