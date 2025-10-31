import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Users, Plus, Edit2, Trash2 } from "lucide-react";
import { CreateEmployeeModal } from "@/components/admin/CreateEmployeeModal";
import { EditEmployeeModal } from "@/components/admin/EditEmployeeModal";
import { formatDate } from "@/lib/utils";
import { employeeRoles } from "@/lib/translations";

const Employees = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await api.getEmployees();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (error) {
      toast({ title: "Erro ao carregar funcionários", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    const variants: Record<string, any> = {
      PILOT: "default",
      COPILOT: "secondary",
      FLIGHT_ATTENDANT: "outline",
      GROUND_STAFF: "outline",
      MANAGER: "default",
    };
    return variants[role] || "outline";
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            ← Voltar ao Painel
          </Button>
          <h1 className="text-xl font-bold">Gerenciar Funcionários</h1>
          <div className="w-20"></div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Funcionários</h2>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Adicionar Funcionário
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Carregando funcionários...</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              Nenhum funcionário cadastrado
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees.map((employee) => (
              <Card
                key={employee.id}
                className="p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-sm">{employee.fullName}</h3>
                    <Badge
                      variant={getRoleBadgeVariant(employee.role)}
                      className="mt-1"
                    >
                      {employeeRoles[
                        employee.role as keyof typeof employeeRoles
                      ] || employee.role}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-muted-foreground mb-3">
                  <p>📧 {employee.email}</p>
                  <p>📱 {employee.mobilePhone}</p>
                  <p>🎂 {formatDate(employee.dateOfBirth)}</p>
                </div>
                <div className="flex gap-2 border-t pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2"
                    onClick={() => {
                      setSelectedEmployee(employee);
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
                      if (!confirm("Tem certeza que deseja deletar?")) return;
                      try {
                        await api.deleteEmployee(employee.id);
                        toast({
                          title: "Funcionário deletado com sucesso!",
                        });
                        fetchEmployees();
                      } catch (error) {
                        toast({
                          title: "Erro ao deletar funcionário",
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
      </div>

      <CreateEmployeeModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={fetchEmployees}
      />

      <EditEmployeeModal
        employee={selectedEmployee}
        isOpen={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSuccess={fetchEmployees}
      />
    </div>
  );
};

export default Employees;
