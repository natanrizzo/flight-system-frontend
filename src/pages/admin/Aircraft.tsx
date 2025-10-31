import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Plane, Plus, Edit2, Trash2 } from "lucide-react";
import { CreateAircraftTypeModal } from "@/components/admin/CreateAircraftTypeModal";
import { CreateAircraftModal } from "@/components/admin/CreateAircraftModal";
import { EditAircraftModal } from "@/components/admin/EditAircraftModal";

const Aircraft = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [aircraft, setAircraft] = useState<any[]>([]);
  const [aircraftTypes, setAircraftTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [isAircraftModalOpen, setIsAircraftModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedAircraft, setSelectedAircraft] = useState<any | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [aircraftData, typesData] = await Promise.all([
        api.getAircraft(),
        api.getAircraftTypes(),
      ]);
      setAircraft(Array.isArray(aircraftData) ? aircraftData : []);
      setAircraftTypes(Array.isArray(typesData) ? typesData : []);
    } catch (error) {
      toast({ title: "Erro ao carregar aeronaves", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            ← Voltar ao Painel
          </Button>
          <h1 className="text-xl font-bold">Gerenciar Aeronaves</h1>
          <div className="w-20"></div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Plane className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Tipos de Aeronaves</h2>
            </div>
            <Button onClick={() => setIsTypeModalOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Novo Modelo
            </Button>
          </div>
          {loading ? (
            <p className="text-muted-foreground">Carregando...</p>
          ) : aircraftTypes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Nenhum modelo de aeronave cadastrado</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aircraftTypes.map((type) => (
                <Card
                  key={type.id}
                  className="p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold mb-2">{type.model}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {type.description}
                      </p>
                      <p className="text-sm font-medium">
                        <span className="text-primary">✈</span>{" "}
                        {type.seatCapacity} assentos
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 border-t pt-3">
                    <Button
                      size="sm"
                      variant="destructive"
                      className="gap-2 flex-1"
                      onClick={async () => {
                        if (
                          !confirm(
                            "Tem certeza que deseja deletar este modelo?"
                          )
                        )
                          return;
                        try {
                          await api.deleteAircraftType(type.id);
                          toast({
                            title: "Modelo de aeronave deletado com sucesso!",
                          });
                          fetchData();
                        } catch (error) {
                          toast({
                            title: "Erro ao deletar modelo",
                            variant: "destructive",
                          });
                        }
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                      Remover
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Aeronaves Registradas</h2>
            <Button
              onClick={() => setIsAircraftModalOpen(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Registrar Aeronave
            </Button>
          </div>
          {loading ? (
            <p className="text-muted-foreground">Carregando...</p>
          ) : aircraft.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Nenhuma aeronave registrada</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aircraft.map((plane) => (
                <Card
                  key={plane.id}
                  className="p-4 hover:shadow-md transition-shadow"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold">
                          {plane.registrationNumber}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {plane.aircraftType?.model}
                        </p>
                      </div>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                        Ativo
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Capacidade: {plane.aircraftType?.seatCapacity} assentos
                    </p>
                    <div className="flex gap-2 pt-2 border-t mt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => {
                          setSelectedAircraft(plane);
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
                          if (!confirm("Tem certeza que deseja deletar?"))
                            return;
                          try {
                            await api.deleteAircraft(plane.id);
                            toast({
                              title: "Aeronave deletada com sucesso!",
                            });
                            fetchData();
                          } catch (error) {
                            toast({
                              title: "Erro ao deletar aeronave",
                              variant: "destructive",
                            });
                          }
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateAircraftTypeModal
        isOpen={isTypeModalOpen}
        onOpenChange={setIsTypeModalOpen}
        onSuccess={fetchData}
      />

      <CreateAircraftModal
        isOpen={isAircraftModalOpen}
        onOpenChange={setIsAircraftModalOpen}
        aircraftTypes={aircraftTypes}
        onSuccess={fetchData}
      />

      <EditAircraftModal
        aircraft={selectedAircraft}
        aircraftTypes={aircraftTypes}
        isOpen={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSuccess={fetchData}
      />
    </div>
  );
};

export default Aircraft;
