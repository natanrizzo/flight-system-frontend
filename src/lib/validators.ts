/**
 * Validadores e Máscaras para Inputs
 */

// ====== MASKS ======

export const masks = {
  // CPF: 123.456.789-00
  cpf: (value: string): string => {
    const clean = value.replace(/\D/g, "");
    const limited = clean.slice(0, 11);
    return limited
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
  },

  // Phone: (11) 9 8765-4321
  phone: (value: string): string => {
    const clean = value.replace(/\D/g, "");
    const limited = clean.slice(0, 11);
    if (limited.length <= 2) return `(${limited}`;
    if (limited.length <= 7)
      return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
    if (limited.length <= 10)
      return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(
        7
      )}`;
    return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(
      7,
      11
    )}`;
  },

  // Credit Card: 1234 5678 9012 3456
  creditCard: (value: string): string => {
    const clean = value.replace(/\D/g, "");
    const limited = clean.slice(0, 16);
    return limited.replace(/(\d{4})/g, "$1 ").trim();
  },

  // Credit Card Expiry: MM/YY
  creditCardExpiry: (value: string): string => {
    const clean = value.replace(/\D/g, "");
    const limited = clean.slice(0, 4);
    if (limited.length <= 2) return limited;
    return `${limited.slice(0, 2)}/${limited.slice(2)}`;
  },

  // CVV: 3 ou 4 dígitos
  cvv: (value: string): string => {
    return value.replace(/\D/g, "").slice(0, 4);
  },

  // RG: Variedades de formato
  rg: (value: string): string => {
    return value.replace(/[^\d\-./]/g, "").slice(0, 20);
  },

  // Date: YYYY-MM-DD (já suportado nativamente pelo type="date")
  date: (value: string): string => {
    return value;
  },
};

// ====== VALIDATIONS ======

export const validations = {
  // Validar CPF
  cpf: (cpf: string): boolean => {
    const clean = cpf.replace(/\D/g, "");
    if (clean.length !== 11) return false;

    // Rejeita sequências de números iguais
    if (/^(\d)\1{10}$/.test(clean)) return false;

    // Valida primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(clean[i]) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10) remainder = 0;
    if (remainder !== parseInt(clean[9])) return false;

    // Valida segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(clean[i]) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10) remainder = 0;
    if (remainder !== parseInt(clean[10])) return false;

    return true;
  },

  // Validar Phone
  phone: (phone: string): boolean => {
    const clean = phone.replace(/\D/g, "");
    return clean.length === 11 && /^[1-9]\d{10}$/.test(clean);
  },

  // Validar Email
  email: (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  // Validar Cartão de Crédito (Luhn Algorithm)
  creditCard: (cardNumber: string): boolean => {
    const clean = cardNumber.replace(/\D/g, "");
    if (clean.length < 13 || clean.length > 19) return false;

    let sum = 0;
    let isEven = false;

    for (let i = clean.length - 1; i >= 0; i--) {
      let digit = parseInt(clean[i]);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  },

  // Validar Expiração do Cartão
  creditCardExpiry: (expiryDate: string): boolean => {
    const clean = expiryDate.replace(/\D/g, "");
    if (clean.length !== 4) return false;

    const month = parseInt(clean.slice(0, 2));
    const year = parseInt(clean.slice(2));

    if (month < 1 || month > 12) return false;

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;

    if (year < currentYear) return false;
    if (year === currentYear && month < currentMonth) return false;

    return true;
  },

  // Validar CVV
  cvv: (cvv: string): boolean => {
    const clean = cvv.replace(/\D/g, "");
    return clean.length === 3 || clean.length === 4;
  },

  // Validar Data de Nascimento
  dateOfBirth: (date: string): boolean => {
    const birthDate = new Date(date);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      return age - 1 >= 18;
    }

    return age >= 18 && age <= 120;
  },

  // Validar RG (apenas verifica se tem caracteres)
  rg: (rg: string): boolean => {
    return rg.replace(/\D/g, "").length >= 8;
  },

  // Validar Endereço (mínimo de caracteres)
  address: (address: string): boolean => {
    return address.trim().length >= 10;
  },

  // Validar Nome
  name: (name: string): boolean => {
    return name.trim().length >= 3 && /^[a-zA-ZÀ-ÿ\s]+$/.test(name);
  },
};

// ====== ERROR MESSAGES ======

export const errorMessages = {
  cpf: "CPF inválido",
  phone: "Telefone inválido. Use (11) 9 8765-4321",
  email: "E-mail inválido",
  creditCard: "Número do cartão inválido",
  creditCardExpiry: "Data de validade inválida ou expirada",
  cvv: "CVV deve ter 3 ou 4 dígitos",
  dateOfBirth: "Você deve ter 18+ anos",
  rg: "RG inválido",
  address: "Endereço deve ter no mínimo 10 caracteres",
  name: "Nome deve ter no mínimo 3 caracteres",
  required: "Campo obrigatório",
};
