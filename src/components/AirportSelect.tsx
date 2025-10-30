import { useEffect, useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";

interface Airport {
  id: number;
  code: string;
  name: string;
  city: string;
}

interface AirportSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const AirportSelect = ({
  value,
  onChange,
  placeholder = "Ex: GRU, Guarulhos, São Paulo",
}: AirportSelectProps) => {
  const [airports, setAirports] = useState<Airport[]>([]);
  const [filteredAirports, setFilteredAirports] = useState<Airport[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch airports on mount
  useEffect(() => {
    const fetchAirports = async () => {
      try {
        setLoading(true);
        const data = await api.getAllAirports();
        setAirports(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Erro ao carregar aeroportos:", error);
        setAirports([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAirports();
  }, []);

  // Filter airports based on input
  useEffect(() => {
    if (!value) {
      setFilteredAirports([]);
      return;
    }

    const searchTerm = value.toUpperCase();

    // Prioritize matches: code first, then name, then city
    const filtered = airports
      .map((airport) => {
        // Calculate relevance score for better sorting
        let score = 0;
        let isMatch = false;

        // Code match (highest priority)
        if (airport.code.startsWith(searchTerm)) {
          score = 1000 + (airport.code === searchTerm ? 100 : 0);
          isMatch = true;
        } else if (airport.code.includes(searchTerm)) {
          score = 500;
          isMatch = true;
        }

        // Name match (medium priority)
        if (airport.name.toUpperCase().startsWith(searchTerm)) {
          score = Math.max(score, 300);
          isMatch = true;
        } else if (airport.name.toUpperCase().includes(searchTerm)) {
          score = Math.max(score, 200);
          isMatch = true;
        }

        // City match (lower priority but still matches)
        if (airport.city.toUpperCase().startsWith(searchTerm)) {
          score = Math.max(score, 150);
          isMatch = true;
        } else if (airport.city.toUpperCase().includes(searchTerm)) {
          score = Math.max(score, 100);
          isMatch = true;
        }

        return isMatch ? { airport, score } : null;
      })
      .filter((item) => item !== null)
      .sort((a, b) => (b?.score || 0) - (a?.score || 0))
      .map((item) => item!.airport);

    setFilteredAirports(filtered);
  }, [value, airports]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectAirport = (airport: Airport) => {
    onChange(airport.code);
    setIsOpen(false);
    // Clear the filtered results after selection
    setFilteredAirports([]);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <Input
        ref={inputRef}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value.toUpperCase());
          setIsOpen(true);
        }}
        onFocus={() => {
          setIsOpen(true);
        }}
        className="uppercase"
      />

      {!value && isOpen && (
        <Card className="absolute top-full left-0 right-0 mt-1 p-3 z-[9999] shadow-lg bg-muted">
          <div className="text-xs text-muted-foreground">
            <p className="font-semibold mb-2">💡 Dicas de busca:</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Código IATA (ex: GRU, JFK)</li>
              <li>Nome do aeroporto (ex: Guarulhos)</li>
              <li>Nome da cidade (ex: São Paulo)</li>
            </ul>
          </div>
        </Card>
      )}

      {isOpen && filteredAirports.length > 0 && (
        <Card className="absolute top-full left-0 right-0 mt-1 max-h-72 overflow-y-auto z-[9999] shadow-lg">
          <div className="py-2">
            {filteredAirports.slice(0, 10).map((airport) => (
              <button
                key={airport.id}
                onClick={() => handleSelectAirport(airport)}
                className="w-full px-4 py-3 text-left hover:bg-accent transition-colors border-b last:border-b-0"
                type="button"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-base">
                    {airport.code}
                  </span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                    IATA
                  </span>
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {airport.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {airport.city}
                </div>
              </button>
            ))}
            {filteredAirports.length > 10 && (
              <div className="px-4 py-2 text-xs text-muted-foreground text-center">
                +{filteredAirports.length - 10} mais resultados
              </div>
            )}
          </div>
        </Card>
      )}

      {isOpen && value && filteredAirports.length === 0 && !loading && (
        <Card className="absolute top-full left-0 right-0 mt-1 p-4 text-center text-muted-foreground z-[9999]">
          Nenhum aeroporto encontrado
        </Card>
      )}

      {loading && (
        <Card className="absolute top-full left-0 right-0 mt-1 p-4 text-center text-muted-foreground z-[9999]">
          Carregando aeroportos...
        </Card>
      )}
    </div>
  );
};
