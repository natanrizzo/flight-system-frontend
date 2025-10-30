import { useState } from "react";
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

interface CreateAircraftModalProps {
  aircraftTypes: any[];
  onSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateAircraftModal = ({
  aircraftTypes,
  onSuccess,
  isOpen,
  onOpenChange,
}: CreateAircraftModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    registrationNumber: "",
    aircraftTypeId: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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
      await api.createAircraft({
        registrationNumber: formData.registrationNumber,
        aircraftTypeId: parseInt(formData.aircraftTypeId),
      });

      toast({
        title: "Aeronave criada com sucesso!",
      });

      setFormData({ registrationNumber: "", aircraftTypeId: "" });
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao criar aeronave",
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
          <DialogTitle>Registrar Nova Aeronave</DialogTitle>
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
              {loading ? "Registrando..." : "Registrar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
