import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { api } from "@/lib/api";
import { authStorage } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { ValidatedInput } from "@/components/ValidatedInput";
import { formatDateTime, formatDate } from "@/lib/utils";
import { CreditCard, FileText } from "lucide-react";

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    flightId,
    selectedSeats,
    passengers,
    flight,
    reservationId,
    isPaymentOnly,
  } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState<
    "CREDIT_CARD" | "BANK_SLIP"
  >("CREDIT_CARD");
  const [cardData, setCardData] = useState({
    cardType: "VISA",
    cardNumber: "",
    cardHolderName: "",
    cardExpiryDate: "",
    cardCvv: "",
  });
  const [loading, setLoading] = useState(false);

  if (!isPaymentOnly && (!flightId || !selectedSeats || !passengers)) {
    navigate("/");
    return null;
  }

  if (isPaymentOnly && !reservationId) {
    navigate("/reservations");
    return null;
  }

  const validatePaymentData = (): boolean => {
    if (paymentMethod === "CREDIT_CARD") {
      if (!cardData.cardNumber || cardData.cardNumber.length < 16) {
        toast({
          title: "Número do cartão inválido",
          description: "Digite um número de cartão válido",
          variant: "destructive",
        });
        return false;
      }

      if (
        !cardData.cardHolderName ||
        cardData.cardHolderName.trim().length < 3
      ) {
        toast({
          title: "Nome no cartão inválido",
          description: "Digite o nome como aparece no cartão",
          variant: "destructive",
        });
        return false;
      }

      if (!cardData.cardExpiryDate || cardData.cardExpiryDate.length < 5) {
        toast({
          title: "Validade inválida",
          description: "Digite a validade no formato MM/AA",
          variant: "destructive",
        });
        return false;
      }

      if (!cardData.cardCvv || cardData.cardCvv.length < 3) {
        toast({
          title: "CVV inválido",
          description: "Digite um CVV válido",
          variant: "destructive",
        });
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validatePaymentData()) {
      return;
    }

    setLoading(true);

    try {
      if (!authStorage.isAuthenticated()) {
        toast({
          title: "Sessão expirada",
          description: "Faça login novamente",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      // Se é apenas pagamento de uma reserva existente
      if (isPaymentOnly) {
        const paymentData =
          paymentMethod === "CREDIT_CARD"
            ? { method: paymentMethod, ...cardData }
            : { method: paymentMethod };

        await api.processPayment(reservationId, paymentData);

        toast({
          title: "Pagamento processado com sucesso!",
          description: "Sua reserva foi confirmada",
        });
        navigate("/reservations");
      } else {
        // Novo fluxo de reserva + pagamento
        // Create reservation
        const tickets = passengers.map(
          (passengerName: string, index: number) => ({
            passengerName,
            seatNumber: selectedSeats[index],
          })
        );

        const reservation = await api.createReservation({
          flightId: Number(flightId),
          tickets,
        });

        // Process payment
        const paymentData =
          paymentMethod === "CREDIT_CARD"
            ? { method: paymentMethod, ...cardData }
            : { method: paymentMethod };

        await api.processPayment(reservation.id, paymentData);

        toast({
          title: "Reserva confirmada!",
          description: `Número da reserva: ${reservation.reservationNumber}`,
        });
        navigate("/reservations");
      }
    } catch (error: any) {
      const status = error.response?.status;
      const errorData = error.response?.data;

      if (status === 409) {
        // Conflict - assentos já ocupados
        toast({
          title: "Assentos indisponíveis",
          description:
            errorData?.message ||
            "Esses assentos já foram reservados. Volte e selecione outros assentos.",
          variant: "destructive",
        });
        // Voltar para seleção de assentos
        setTimeout(() => {
          navigate(-1);
        }, 2000);
      } else if (status === 400) {
        // Bad request
        toast({
          title: "Dados inválidos",
          description:
            errorData?.message || "Verifique os dados e tente novamente",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erro ao processar pagamento",
          description: errorData?.message || "Tente novamente",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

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
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">
            {isPaymentOnly ? "Confirmar Pagamento" : "Finalizar Compra"}
          </h1>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Summary */}
            <div>
              {!isPaymentOnly && (
                <Card className="p-6 mb-6">
                  <h2 className="text-xl font-bold mb-4">Resumo da Compra</h2>
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>Voo:</strong> {flight?.flightNumber}
                    </p>
                    <p>
                      <strong>Rota:</strong> {flight?.originAirport?.code} →{" "}
                      {flight?.destinationAirport?.code}
                    </p>
                    <p>
                      <strong>Data:</strong>{" "}
                      {formatDate(flight?.departureDateTime)}
                    </p>
                    <p>
                      <strong>Passageiros:</strong> {passengers.length}
                    </p>
                    <p>
                      <strong>Assentos:</strong> {selectedSeats.join(", ")}
                    </p>
                  </div>
                </Card>
              )}

              {!isPaymentOnly && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">Passageiros</h2>
                  <div className="space-y-2">
                    {passengers.map((passenger: string, index: number) => (
                      <div key={index} className="text-sm">
                        <strong>{index + 1}.</strong> {passenger} - Assento{" "}
                        {selectedSeats[index]}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {isPaymentOnly && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">Informações do Voo</h2>
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>Voo:</strong> {flight?.flightNumber}
                    </p>
                    <p>
                      <strong>Rota:</strong> {flight?.originAirport?.code} →{" "}
                      {flight?.destinationAirport?.code}
                    </p>
                    <p>
                      <strong>Data:</strong>{" "}
                      {formatDate(flight?.departureDateTime)}
                    </p>
                    <p>
                      <strong>Horário:</strong>{" "}
                      {flight?.departureDateTime
                        ? new Date(flight.departureDateTime).toLocaleTimeString(
                            "pt-BR",
                            { hour: "2-digit", minute: "2-digit" }
                          )
                        : "Horário indisponível"}
                    </p>
                  </div>
                </Card>
              )}
            </div>

            {/* Payment */}
            <div>
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Pagamento</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <RadioGroup
                    value={paymentMethod}
                    onValueChange={(value) => setPaymentMethod(value as any)}
                  >
                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent/50 cursor-pointer">
                      <RadioGroupItem value="CREDIT_CARD" id="credit-card" />
                      <Label
                        htmlFor="credit-card"
                        className="flex items-center gap-2 cursor-pointer flex-1"
                      >
                        <CreditCard className="w-4 h-4" />
                        Cartão de Crédito
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent/50 cursor-pointer">
                      <RadioGroupItem value="BANK_SLIP" id="bank-slip" />
                      <Label
                        htmlFor="bank-slip"
                        className="flex items-center gap-2 cursor-pointer flex-1"
                      >
                        <FileText className="w-4 h-4" />
                        Boleto Bancário
                      </Label>
                    </div>
                  </RadioGroup>

                  {paymentMethod === "CREDIT_CARD" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="cardType">Bandeira</Label>
                        <select
                          id="cardType"
                          value={cardData.cardType}
                          onChange={(e) =>
                            setCardData({
                              ...cardData,
                              cardType: e.target.value,
                            })
                          }
                          className="w-full rounded-md border border-input bg-background px-3 py-2"
                          required
                        >
                          <option value="VISA">Visa</option>
                          <option value="MASTERCARD">Mastercard</option>
                          <option value="AMEX">American Express</option>
                        </select>
                      </div>
                      <ValidatedInput
                        id="cardNumber"
                        label="Número do Cartão"
                        maskType="creditCard"
                        validationType="creditCard"
                        value={cardData.cardNumber}
                        onChange={(value) =>
                          setCardData({
                            ...cardData,
                            cardNumber: value,
                          })
                        }
                        placeholder="0000 0000 0000 0000"
                        required
                      />
                      <ValidatedInput
                        id="cardHolderName"
                        label="Nome no Cartão"
                        validationType="name"
                        value={cardData.cardHolderName}
                        onChange={(value) =>
                          setCardData({
                            ...cardData,
                            cardHolderName: value,
                          })
                        }
                        required
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <ValidatedInput
                          id="cardExpiryDate"
                          label="Validade (MM/AA)"
                          maskType="creditCardExpiry"
                          validationType="creditCardExpiry"
                          value={cardData.cardExpiryDate}
                          onChange={(value) =>
                            setCardData({
                              ...cardData,
                              cardExpiryDate: value,
                            })
                          }
                          placeholder="12/25"
                          required
                        />
                        <ValidatedInput
                          id="cardCvv"
                          label="CVV"
                          maskType="cvv"
                          validationType="cvv"
                          value={cardData.cardCvv}
                          onChange={(value) =>
                            setCardData({
                              ...cardData,
                              cardCvv: value,
                            })
                          }
                          placeholder="123"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === "BANK_SLIP" && (
                    <div className="p-4 bg-muted rounded-lg text-sm">
                      <p className="mb-2">
                        O boleto será gerado após a confirmação.
                      </p>
                      <p className="text-muted-foreground">
                        Lembre-se: o pagamento deve ser feito pelo menos 1 dia
                        útil antes do voo.
                      </p>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? "Processando..." : "Confirmar Compra"}
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
