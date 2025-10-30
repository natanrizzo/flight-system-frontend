import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { authStorage } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Building2, Plus, Pencil, Trash2 } from "lucide-react";

const Airports = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [airports, setAirports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAirport, setEditingAirport] = useState<any>(null);
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    city: "",
    state: "",
    country: "",
  });

  useEffect(() => {
    fetchAirports();
  }, []);

  const fetchAirports = async () => {
    try {
      setLoading(true);
      if (!authStorage.isAuthenticated()) {
        navigate("/auth");
        return;
      }
      const data = await api.getAirports();
      setAirports(Array.isArray(data) ? data : []);
    } catch (error) {
      toast({ title: "Erro ao carregar aeroportos", variant: "destructive" });
      setAirports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!authStorage.isAuthenticated()) {
        toast({ title: "Faça login para continuar", variant: "destructive" });
        return;
      }

      if (editingAirport) {
        await api.updateAirport(editingAirport.id, formData);
        toast({ title: "Aeroporto atualizado com sucesso" });
      } else {
        await api.createAirport(formData);
        toast({ title: "Aeroporto criado com sucesso" });
      }

      setDialogOpen(false);
      setEditingAirport(null);
      setFormData({ code: "", name: "", city: "", state: "", country: "" });
      fetchAirports();
    } catch (error) {
      toast({ title: "Erro ao salvar aeroporto", variant: "destructive" });
    }
  };

  const handleEdit = (airport: any) => {
    setEditingAirport(airport);
    setFormData({
      code: airport.code,
      name: airport.name,
      city: airport.city,
      state: airport.state,
      country: airport.country,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este aeroporto?")) return;

    try {
      await api.deleteAirport(id);
      toast({ title: "Aeroporto excluído com sucesso" });
      fetchAirports();
    } catch (error) {
      toast({ title: "Erro ao excluir aeroporto", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            ← Voltar ao Painel
          </Button>
          <h1 className="text-xl font-bold">Gerenciar Aeroportos</h1>
          <div className="w-20"></div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Aeroportos</h2>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingAirport(null);
                  setFormData({
                    code: "",
                    name: "",
                    city: "",
                    state: "",
                    country: "",
                  });
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Aeroporto
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingAirport ? "Editar Aeroporto" : "Novo Aeroporto"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Código (IATA) *</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    maxLength={3}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Nome *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Cidade *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">Estado *</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) =>
                      setFormData({ ...formData, state: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">País *</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) =>
                      setFormData({ ...formData, country: e.target.value })
                    }
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingAirport ? "Atualizar" : "Criar"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Carregando aeroportos...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {airports.map((airport) => (
              <Card key={airport.id} className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold text-lg">{airport.code}</h3>
                    <p className="text-sm text-muted-foreground">
                      {airport.name}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(airport)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(airport.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm">
                  {airport.city}, {airport.state}
                </p>
                <p className="text-sm text-muted-foreground">
                  {airport.country}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Airports;
