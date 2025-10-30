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
import { Plus } from "lucide-react";

interface CreateAircraftTypeModalProps {
  onSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateAircraftTypeModal = ({
  onSuccess,
  isOpen,
  onOpenChange,
}: CreateAircraftTypeModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    model: "",
    description: "",
    seatCapacity: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.model.trim()) {
      toast({ title: "Modelo é obrigatório", variant: "destructive" });
      return;
    }

    if (!formData.seatCapacity || parseInt(formData.seatCapacity) <= 0) {
      toast({
        title: "Capacidade deve ser maior que 0",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await api.createAircraftType({
        model: formData.model,
        description: formData.description || undefined,
        seatCapacity: parseInt(formData.seatCapacity),
        seatMap: {
          rows: Math.ceil(parseInt(formData.seatCapacity) / 6),
          columns: 6,
        },
      });

      toast({
        title: "Modelo de aeronave criado com sucesso!",
      });

      setFormData({ model: "", description: "", seatCapacity: "" });
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao criar modelo",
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
          <DialogTitle>Novo Modelo de Aeronave</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ValidatedInput
            label="Modelo"
            value={formData.model}
            onChange={(value) => setFormData({ ...formData, model: value })}
            placeholder="Ex: Boeing 737, Airbus A320"
            required
          />

          <ValidatedInput
            label="Descrição"
            value={formData.description}
            onChange={(value) =>
              setFormData({ ...formData, description: value })
            }
            placeholder="Descrição do modelo"
          />

          <ValidatedInput
            label="Capacidade de Assentos"
            type="number"
            value={formData.seatCapacity}
            onChange={(value) =>
              setFormData({ ...formData, seatCapacity: value })
            }
            placeholder="Ex: 180"
            required
          />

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
              {loading ? "Criando..." : "Criar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
