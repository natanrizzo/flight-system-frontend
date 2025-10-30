import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plane, Building2, Users, Calendar } from "lucide-react";

const Admin = () => {
  const navigate = useNavigate();

  const adminSections = [
    {
      title: "Aeroportos",
      description: "Gerenciar aeroportos atendidos",
      icon: Building2,
      path: "/admin/airports",
      color: "text-blue-600",
    },
    {
      title: "Aeronaves",
      description: "Gerenciar tipos e aeronaves",
      icon: Plane,
      path: "/admin/aircraft",
      color: "text-green-600",
    },
    {
      title: "Funcionários",
      description: "Gerenciar tripulação e funcionários",
      icon: Users,
      path: "/admin/employees",
      color: "text-purple-600",
    },
    {
      title: "Voos",
      description: "Gerenciar voos e horários",
      icon: Calendar,
      path: "/admin/flights",
      color: "text-orange-600",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-sky flex items-center justify-center">
              <Plane className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Painel Administrativo</h1>
              <p className="text-sm text-muted-foreground">SkyReserve</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate("/")}>
            Voltar ao Site
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Bem-vindo ao Painel</h2>
          <p className="text-muted-foreground">
            Gerencie todos os aspectos do sistema de voos
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {adminSections.map((section) => (
            <Card
              key={section.path}
              className="p-6 hover:shadow-hover transition-all cursor-pointer group"
              onClick={() => navigate(section.path)}
            >
              <div className={`w-12 h-12 rounded-lg bg-accent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <section.icon className={`w-6 h-6 ${section.color}`} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{section.title}</h3>
              <p className="text-sm text-muted-foreground">{section.description}</p>
            </Card>
          ))}
        </div>

        <Card className="p-6 mt-8">
          <h3 className="text-lg font-semibold mb-4">Funcionalidades Administrativas</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Criar, editar e remover aeroportos, aeronaves e funcionários</li>
            <li>• Agendar e gerenciar voos com escalas</li>
            <li>• Definir tipos de voo (doméstico, internacional, etc.)</li>
            <li>• Configurar mapas de assentos para diferentes aeronaves</li>
            <li>• Visualizar relatórios e estatísticas de voos</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default Admin;
