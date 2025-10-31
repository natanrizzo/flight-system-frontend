import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ValidatedInput } from "@/components/ValidatedInput";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Search } from "lucide-react";

interface EditFlightModalProps {
  flight: any | null;
  onSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditFlightModal = ({
  flight,
  onSuccess,
  isOpen,
  onOpenChange,
}: EditFlightModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [airports, setAirports] = useState<any[]>([]);
  const [aircraft, setAircraft] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedCrew, setSelectedCrew] = useState<number[]>([]);

  // Estados para busca
  const [originAirportSearch, setOriginAirportSearch] = useState("");
  const [destinationAirportSearch, setDestinationAirportSearch] = useState("");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [showAirportOriginDropdown, setShowAirportOriginDropdown] =
    useState(false);
  const [showAirportDestinationDropdown, setShowAirportDestinationDropdown] =
    useState(false);
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);

  const [formData, setFormData] = useState({
    flightNumber: "",
    departureDateTime: "",
    arrivalDateTime: "",
    estimatedDurationMinutes: "",
    originAirportId: "",
    destinationAirportId: "",
    aircraftId: "",
  });

  // Filtros de pesquisa
  const filteredOriginAirports = useMemo(() => {
    return airports.filter((airport) =>
      `${airport.code} ${airport.name}`
        .toLowerCase()
        .includes(originAirportSearch.toLowerCase())
    );
  }, [airports, originAirportSearch]);

  const filteredDestinationAirports = useMemo(() => {
    return airports.filter((airport) =>
      `${airport.code} ${airport.name}`
        .toLowerCase()
        .includes(destinationAirportSearch.toLowerCase())
    );
  }, [airports, destinationAirportSearch]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) =>
      `${employee.fullName} ${employee.role}`
        .toLowerCase()
        .includes(employeeSearch.toLowerCase())
    );
  }, [employees, employeeSearch]);

  // Calcular hora de chegada automaticamente
  const calculateArrivalDateTime = (
    departure: string,
    durationMinutes: string
  ) => {
    if (!departure || !durationMinutes) return "";

    try {
      const departureDate = new Date(departure);
      const duration = parseInt(durationMinutes);
      const arrivalDate = new Date(departureDate.getTime() + duration * 60000);

      return arrivalDate.toISOString().slice(0, 16);
    } catch {
      return "";
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (flight && isOpen) {
      setFormData({
        flightNumber: flight.flightNumber || "",
        departureDateTime: flight.departureDateTime
          ? flight.departureDateTime.slice(0, 16)
          : "",
        arrivalDateTime: flight.arrivalDateTime
          ? flight.arrivalDateTime.slice(0, 16)
          : "",
        estimatedDurationMinutes:
          flight.estimatedDurationMinutes?.toString() || "",
        originAirportId: flight.originAirportId?.toString() || "",
        destinationAirportId: flight.destinationAirportId?.toString() || "",
        aircraftId: flight.aircraftId?.toString() || "",
      });

      // Set crew members if available
      if (flight.flightCrew && Array.isArray(flight.flightCrew)) {
        setSelectedCrew(flight.flightCrew.map((crew: any) => crew.employeeId));
      }

      // Set airport search values
      if (flight.originAirport) {
        setOriginAirportSearch(
          `${flight.originAirport.code} - ${flight.originAirport.name}`
        );
      }
      if (flight.destinationAirport) {
        setDestinationAirportSearch(
          `${flight.destinationAirport.code} - ${flight.destinationAirport.name}`
        );
      }
    }
  }, [flight, isOpen]);

  const loadData = async () => {
    try {
      const [airportsData, aircraftData, employeesData] = await Promise.all([
        api.getAirports(),
        api.getAircraft(),
        api.getEmployees(),
      ]);
      setAirports(Array.isArray(airportsData) ? airportsData : []);
      setAircraft(Array.isArray(aircraftData) ? aircraftData : []);
      setEmployees(Array.isArray(employeesData) ? employeesData : []);
    } catch (error) {
      toast({ title: "Erro ao carregar dados", variant: "destructive" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!flight) return;

    if (!formData.flightNumber.trim()) {
      toast({ title: "Número do voo é obrigatório", variant: "destructive" });
      return;
    }

    if (!formData.departureDateTime) {
      toast({
        title: "Data e hora de partida obrigatória",
        variant: "destructive",
      });
      return;
    }

    if (!formData.arrivalDateTime) {
      toast({
        title: "Data e hora de chegada obrigatória",
        variant: "destructive",
      });
      return;
    }

    if (
      !formData.estimatedDurationMinutes ||
      parseInt(formData.estimatedDurationMinutes) <= 0
    ) {
      toast({
        title: "Duração deve ser maior que 0 minutos",
        variant: "destructive",
      });
      return;
    }

    if (!formData.originAirportId) {
      toast({ title: "Selecione aeroporto de origem", variant: "destructive" });
      return;
    }

    if (!formData.destinationAirportId) {
      toast({
        title: "Selecione aeroporto de destino",
        variant: "destructive",
      });
      return;
    }

    if (formData.originAirportId === formData.destinationAirportId) {
      toast({
        title: "Origem e destino devem ser diferentes",
        variant: "destructive",
      });
      return;
    }

    if (!formData.aircraftId) {
      toast({ title: "Selecione uma aeronave", variant: "destructive" });
      return;
    }

    if (selectedCrew.length === 0) {
      toast({
        title: "Selecione pelo menos um membro da tripulação",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await api.updateFlight(flight.id, {
        flightNumber: formData.flightNumber,
        departureDateTime: formData.departureDateTime,
        arrivalDateTime: formData.arrivalDateTime,
        estimatedDurationMinutes: parseInt(formData.estimatedDurationMinutes),
        originAirportId: parseInt(formData.originAirportId),
        destinationAirportId: parseInt(formData.destinationAirportId),
        aircraftId: parseInt(formData.aircraftId),
        flightTypeId: flight.flightTypeId || 1,
        crewMemberIds: selectedCrew,
        stopovers: flight.stopovers || [],
      });

      toast({
        title: "Voo atualizado com sucesso!",
      });

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao atualizar voo",
        description: "Verifique os dados e tente novamente",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleCrewMember = (memberId: number) => {
    setSelectedCrew((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar Voo</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ValidatedInput
            label="Número do Voo"
            value={formData.flightNumber}
            onChange={(value) =>
              setFormData({ ...formData, flightNumber: value })
            }
            placeholder="Ex: AA-001"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="departure">Data/Hora de Partida</Label>
              <Input
                id="departure"
                type="datetime-local"
                value={formData.departureDateTime}
                onChange={(e) => {
                  const departure = e.target.value;
                  setFormData({
                    ...formData,
                    departureDateTime: departure,
                    arrivalDateTime: calculateArrivalDateTime(
                      departure,
                      formData.estimatedDurationMinutes
                    ),
                  });
                }}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="arrival">Data/Hora de Chegada</Label>
              <Input
                id="arrival"
                type="datetime-local"
                value={formData.arrivalDateTime}
                disabled
                className="bg-muted cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground">
                Calculado automaticamente com base na duração
              </p>
            </div>
          </div>

          <ValidatedInput
            label="Duração Estimada (minutos)"
            type="number"
            value={formData.estimatedDurationMinutes}
            onChange={(value) => {
              setFormData({ ...formData, estimatedDurationMinutes: value });
              // Recalcular hora de chegada quando duração muda
              const newArrival = calculateArrivalDateTime(
                formData.departureDateTime,
                value
              );
              if (newArrival) {
                setFormData((prev) => ({
                  ...prev,
                  estimatedDurationMinutes: value,
                  arrivalDateTime: newArrival,
                }));
              }
            }}
            placeholder="120"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 relative">
              <label className="text-sm font-medium">
                Aeroporto de Origem *
              </label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Buscar aeroporto..."
                  value={originAirportSearch}
                  onChange={(e) => setOriginAirportSearch(e.target.value)}
                  onFocus={() => setShowAirportOriginDropdown(true)}
                  className="pr-8"
                />
                <Search className="absolute right-2 top-2.5 w-4 h-4 text-muted-foreground" />
              </div>
              {showAirportOriginDropdown && (
                <div className="absolute z-50 w-full mt-1 border rounded-lg bg-background shadow-lg max-h-48 overflow-y-auto">
                  {filteredOriginAirports.length === 0 ? (
                    <p className="p-3 text-sm text-muted-foreground">
                      Nenhum aeroporto encontrado
                    </p>
                  ) : (
                    filteredOriginAirports.map((airport) => (
                      <button
                        key={airport.id}
                        type="button"
                        className="w-full text-left px-3 py-2 hover:bg-accent text-sm border-b last:border-b-0"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            originAirportId: airport.id.toString(),
                          });
                          setOriginAirportSearch(
                            `${airport.code} - ${airport.name}`
                          );
                          setShowAirportOriginDropdown(false);
                        }}
                      >
                        <div className="font-semibold">{airport.code}</div>
                        <div className="text-xs text-muted-foreground">
                          {airport.name}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
              {formData.originAirportId && !showAirportOriginDropdown && (
                <div className="text-xs text-green-600 mt-1">
                  ✓ Selecionado:{" "}
                  {
                    airports.find(
                      (a) => a.id.toString() === formData.originAirportId
                    )?.code
                  }
                </div>
              )}
            </div>

            <div className="space-y-2 relative">
              <label className="text-sm font-medium">
                Aeroporto de Destino *
              </label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Buscar aeroporto..."
                  value={destinationAirportSearch}
                  onChange={(e) => setDestinationAirportSearch(e.target.value)}
                  onFocus={() => setShowAirportDestinationDropdown(true)}
                  className="pr-8"
                />
                <Search className="absolute right-2 top-2.5 w-4 h-4 text-muted-foreground" />
              </div>
              {showAirportDestinationDropdown && (
                <div className="absolute z-50 w-full mt-1 border rounded-lg bg-background shadow-lg max-h-48 overflow-y-auto">
                  {filteredDestinationAirports.length === 0 ? (
                    <p className="p-3 text-sm text-muted-foreground">
                      Nenhum aeroporto encontrado
                    </p>
                  ) : (
                    filteredDestinationAirports.map((airport) => (
                      <button
                        key={airport.id}
                        type="button"
                        className="w-full text-left px-3 py-2 hover:bg-accent text-sm border-b last:border-b-0"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            destinationAirportId: airport.id.toString(),
                          });
                          setDestinationAirportSearch(
                            `${airport.code} - ${airport.name}`
                          );
                          setShowAirportDestinationDropdown(false);
                        }}
                      >
                        <div className="font-semibold">{airport.code}</div>
                        <div className="text-xs text-muted-foreground">
                          {airport.name}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
              {formData.destinationAirportId &&
                !showAirportDestinationDropdown && (
                  <div className="text-xs text-green-600 mt-1">
                    ✓ Selecionado:{" "}
                    {
                      airports.find(
                        (a) => a.id.toString() === formData.destinationAirportId
                      )?.code
                    }
                  </div>
                )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Aeronave *</label>
            <Select
              value={formData.aircraftId}
              onValueChange={(value) =>
                setFormData({ ...formData, aircraftId: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione aeronave" />
              </SelectTrigger>
              <SelectContent>
                {aircraft.map((plane) => (
                  <SelectItem key={plane.id} value={plane.id.toString()}>
                    {plane.registrationNumber} - {plane.aircraftType?.model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Tripulação *</label>
            <div className="relative mb-3">
              <Input
                type="text"
                placeholder="Buscar funcionário..."
                value={employeeSearch}
                onChange={(e) => setEmployeeSearch(e.target.value)}
                onFocus={() => setShowEmployeeDropdown(true)}
                className="pr-8"
              />
              <Search className="absolute right-2 top-2.5 w-4 h-4 text-muted-foreground" />
            </div>

            {showEmployeeDropdown && (
              <div className="border rounded-lg p-3 max-h-48 overflow-y-auto bg-background shadow-lg mb-3 z-40 relative">
                {filteredEmployees.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Nenhum funcionário encontrado
                  </p>
                ) : (
                  <div className="space-y-2">
                    {filteredEmployees.map((employee) => (
                      <div
                        key={employee.id}
                        className="flex items-center gap-2"
                      >
                        <Checkbox
                          id={`crew-${employee.id}`}
                          checked={selectedCrew.includes(employee.id)}
                          onCheckedChange={() => toggleCrewMember(employee.id)}
                        />
                        <label
                          htmlFor={`crew-${employee.id}`}
                          className="flex-1 text-sm cursor-pointer"
                        >
                          {employee.fullName} - {employee.role}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedCrew.length > 0 && (
              <div className="border rounded-lg p-3 bg-accent/50">
                <p className="text-sm font-medium mb-2">
                  Tripulação Selecionada:
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedCrew.map((memberId) => {
                    const employee = employees.find((e) => e.id === memberId);
                    return employee ? (
                      <div
                        key={memberId}
                        className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm flex items-center gap-2"
                      >
                        {employee.fullName}
                        <button
                          type="button"
                          onClick={() => toggleCrewMember(memberId)}
                          className="hover:opacity-80"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Atualizando..." : "Atualizar Voo"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
