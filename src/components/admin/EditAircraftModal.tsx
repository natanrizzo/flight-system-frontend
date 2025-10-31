import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ValidatedInput } from "@/components/ValidatedInput";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditAircraftModalProps {
  aircraft: any | null;
  aircraftTypes: any[];
  onSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditAircraftModal = ({
  aircraft,
  aircraftTypes,
  onSuccess,
  isOpen,
  onOpenChange,
}: EditAircraftModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    registrationNumber: "",
    aircraftTypeId: "",
  });

  useEffect(() => {
    if (aircraft && isOpen) {
      setFormData({
        registrationNumber: aircraft.registrationNumber || "",
        aircraftTypeId: aircraft.aircraftTypeId?.toString() || "",
      });
    }
  }, [aircraft, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!aircraft) return;

    if (!formData.registrationNumber.trim()) {
      toast({
        title: "Número de Registro é obrigatório",
        variant: "destructive",
      });
      return;
    }

    if (!formData.aircraftTypeId) {
      toast({ title: "Selecione um tipo de aeronave", variant: "destructive" });
      return;
    }

    try {
      setLoading(true);
      await api.updateAircraft(aircraft.id, {
        registrationNumber: formData.registrationNumber,
        aircraftTypeId: parseInt(formData.aircraftTypeId),
      });

      toast({
        title: "Aeronave atualizada com sucesso!",
      });

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao atualizar aeronave",
        description: "Verifique os dados e tente novamente",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Aeronave</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ValidatedInput
            label="Número de Registro"
            value={formData.registrationNumber}
            onChange={(value) =>
              setFormData({ ...formData, registrationNumber: value })
            }
            placeholder="Ex: PT-XYZ"
            required
          />

          <div className="space-y-2">
            <label className="text-sm font-medium">Tipo de Aeronave *</label>
            <Select
              value={formData.aircraftTypeId}
              onValueChange={(value) =>
                setFormData({ ...formData, aircraftTypeId: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo de aeronave" />
              </SelectTrigger>
              <SelectContent>
                {aircraftTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id.toString()}>
                    {type.model} - {type.seatCapacity} assentos
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              {loading ? "Atualizando..." : "Atualizar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
