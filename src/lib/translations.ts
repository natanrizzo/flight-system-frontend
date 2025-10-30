/**
 * Mapeamento de Traduções para PT-BR
 */

export const employeeRoles = {
  PILOT: "Piloto",
  COPILOT: "Copiloto",
  FLIGHT_ATTENDANT: "Comissário de Bordo",
  FLIGHT_ENGINEER: "Engenheiro de Voo",
  GROUND_STAFF: "Equipe de Terra",
  MANAGER: "Gerente",
} as const;

export const flightTypes = {
  DOMESTIC: "Doméstico",
  INTERNATIONAL: "Internacional",
  CHARTER: "Fretamento",
  CARGO: "Carga",
} as const;

export const paymentMethods = {
  CREDIT_CARD: "Cartão de Crédito",
  BANK_SLIP: "Boleto Bancário",
  TRANSFER: "Transferência Bancária",
} as const;

export const reservationStatus = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
  COMPLETED: "Concluída",
} as const;

export const errorMessages = {
  required: "Campo obrigatório",
  invalidEmail: "E-mail inválido",
  invalidPhone: "Telefone inválido",
  invalidCPF: "CPF inválido",
  invalidDate: "Data inválida",
  invalidTime: "Hora inválida",
  minLength: "Mínimo de caracteres não atingido",
  maxLength: "Máximo de caracteres excedido",
  networkError: "Erro de conexão. Tente novamente.",
  serverError: "Erro no servidor. Tente novamente.",
};

export const successMessages = {
  created: "Criado com sucesso",
  updated: "Atualizado com sucesso",
  deleted: "Deletado com sucesso",
  saved: "Salvo com sucesso",
  loaded: "Carregado com sucesso",
};

export const formLabels = {
  // Aircraft Types
  model: "Modelo",
  description: "Descrição",
  seatCapacity: "Capacidade de Assentos",
  rows: "Linhas",
  columns: "Colunas",

  // Aircraft
  registrationNumber: "Número de Registro",
  aircraftType: "Tipo de Aeronave",

  // Employees
  fullName: "Nome Completo",
  email: "E-mail",
  phone: "Telefone",
  mobilePhone: "Celular",
  dateOfBirth: "Data de Nascimento",
  role: "Cargo",

  // Flights
  flightNumber: "Número do Voo",
  departureDateTime: "Data e Hora de Partida",
  arrivalDateTime: "Data e Hora de Chegada",
  estimatedDuration: "Duração Estimada (minutos)",
  originAirport: "Aeroporto de Origem",
  destinationAirport: "Aeroporto de Destino",
  flightType: "Tipo de Voo",
  aircraft: "Aeronave",
  crew: "Tripulação",
  stopovers: "Escalas",

  // Airports
  code: "Código IATA",
  name: "Nome",
  city: "Cidade",
  state: "Estado",
  country: "País",

  // Reservation
  passenger: "Passageiro",
  seatNumber: "Número do Assento",
  status: "Status",
};

export const placeholders = {
  model: "Ex: Boeing 737, Airbus A320",
  description: "Descrição do modelo de aeronave",
  registrationNumber: "Ex: PT-XYZ",
  fullName: "Nome completo do funcionário",
  email: "seu.email@example.com",
  phone: "(11) 1234-5678",
  mobilePhone: "(11) 9 1234-5678",
  flightNumber: "Ex: AA-001",
  searchFlight: "Procurar voo...",
};
