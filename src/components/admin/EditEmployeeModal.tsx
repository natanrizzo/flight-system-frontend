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
import { employeeRoles } from "@/lib/translations";

interface EditEmployeeModalProps {
  employee: any | null;
  onSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditEmployeeModal = ({
  employee,
  onSuccess,
  isOpen,
  onOpenChange,
}: EditEmployeeModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobilePhone: "",
    dateOfBirth: "",
    role: "PILOT",
  });

  useEffect(() => {
    if (employee && isOpen) {
      setFormData({
        fullName: employee.fullName || "",
        email: employee.email || "",
        mobilePhone: employee.mobilePhone || "",
        dateOfBirth: employee.dateOfBirth
          ? employee.dateOfBirth.split("T")[0]
          : "",
        role: employee.role || "PILOT",
      });
    }
  }, [employee, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!employee) return;

    if (!formData.fullName.trim()) {
      toast({ title: "Nome completo é obrigatório", variant: "destructive" });
      return;
    }

    if (!formData.email.trim()) {
      toast({ title: "E-mail é obrigatório", variant: "destructive" });
      return;
    }

    if (!formData.mobilePhone.trim()) {
      toast({ title: "Telefone é obrigatório", variant: "destructive" });
      return;
    }

    if (!formData.dateOfBirth) {
      toast({
        title: "Data de nascimento é obrigatória",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await api.updateEmployee(employee.id, {
        fullName: formData.fullName,
        email: formData.email,
        mobilePhone: formData.mobilePhone,
        dateOfBirth: formData.dateOfBirth,
        role: formData.role,
      });

      toast({
        title: "Funcionário atualizado com sucesso!",
      });

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao atualizar funcionário",
        description: "Verifique os dados e tente novamente",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-96 overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Funcionário</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ValidatedInput
            label="Nome Completo"
            value={formData.fullName}
            onChange={(value) => setFormData({ ...formData, fullName: value })}
            placeholder="Nome do funcionário"
            required
          />

          <ValidatedInput
            label="E-mail"
            type="email"
            validationType="email"
            value={formData.email}
            onChange={(value) => setFormData({ ...formData, email: value })}
            placeholder="seu.email@example.com"
            required
          />

          <ValidatedInput
            label="Telefone/Celular"
            maskType="phone"
            validationType="phone"
            value={formData.mobilePhone}
            onChange={(value) =>
              setFormData({ ...formData, mobilePhone: value })
            }
            placeholder="(11) 9 1234-5678"
            required
          />

          <ValidatedInput
            label="Data de Nascimento"
            type="date"
            validationType="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={(value) =>
              setFormData({ ...formData, dateOfBirth: value })
            }
            required
          />

          <div className="space-y-2">
            <label className="text-sm font-medium">Cargo *</label>
            <Select
              value={formData.role}
              onValueChange={(value) =>
                setFormData({ ...formData, role: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(employeeRoles).map(([key, value]) => (
                  <SelectItem key={key} value={key}>
                    {value}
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
