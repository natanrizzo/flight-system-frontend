# SkyReserve - Sistema de Reserva de Voos ✈️

Um sistema completo de reserva de passagens aéreas desenvolvido com React, TypeScript, Vite e Tailwind CSS.

## 🌟 Funcionalidades

### Para Passageiros
- ✅ **Cadastro e Autenticação**: Sistema completo de registro e login de usuários
- ✅ **Busca de Voos**: Pesquisa por origem, destino e data
- ✅ **Seleção de Assentos**: Mapa interativo de assentos para escolha personalizada
- ✅ **Múltiplos Passageiros**: Compra de passagens para várias pessoas
- ✅ **Pagamento**: Suporte para cartão de crédito e boleto bancário
- ✅ **Gerenciamento de Reservas**: Visualização e cancelamento de reservas (até 24h antes do voo)
- ✅ **Interface Responsiva**: Design otimizado para desktop e mobile

### Para Administradores
- ✅ **Gestão de Aeroportos**: CRUD completo (criar, ler, atualizar, deletar)
- ✅ **Gestão de Aeronaves**: Gerenciamento de tipos e aeronaves
- ✅ **Gestão de Funcionários**: Cadastro de tripulação e funcionários
- ✅ **Gestão de Voos**: Criação e gerenciamento de voos com escalas
- ✅ **Painel Administrativo**: Dashboard intuitivo para todas as operações

## 🚀 Tecnologias

- **React 18** - Framework UI
- **TypeScript** - Tipagem estática
- **Vite** - Build tool e dev server
- **Tailwind CSS** - Framework CSS
- **shadcn/ui** - Componentes UI
- **React Router** - Roteamento
- **React Query** - Gerenciamento de estado
- **Lucide React** - Ícones

## 📋 Pré-requisitos

- Node.js (v18 ou superior)
- npm ou yarn
- Backend API em execução (veja instruções abaixo)

## 🛠️ Instalação

1. Clone o repositório:
```bash
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` e configure a URL da sua API:
```env
VITE_API_BASE_URL=http://localhost:3000
```

4. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:8080`

## 🔗 Integração com a API

Este frontend foi desenvolvido para consumir a API REST de voos. Certifique-se de que sua API backend está rodando e acessível.

### Endpoints Principais Utilizados:

**Autenticação:**
- `POST /auth/register` - Registro de usuário
- `POST /auth/login` - Login de usuário

**Voos:**
- `GET /flights?originAirportCode={}&destinationAirportCode={}&departureDate={}` - Buscar voos
- `GET /flights/{id}` - Detalhes do voo
- `GET /flights/{id}/seat-map` - Mapa de assentos

**Reservas:**
- `POST /reservations` - Criar reserva
- `GET /reservations` - Listar reservas do usuário
- `POST /reservations/{id}/cancel` - Cancelar reserva

**Admin:**
- `GET/POST/PUT/DELETE /admin/airport` - Gerenciar aeroportos
- `GET /admin/aircraft` - Listar aeronaves
- `GET /admin/employees` - Listar funcionários
- `GET/POST /admin/flights` - Gerenciar voos

## 🎨 Design System

O projeto utiliza um design system customizado com:
- Paleta de cores sky-blue para transmitir confiança e profissionalismo
- Gradientes suaves para CTAs e elementos destacados
- Transições e animações para melhor UX
- Design responsivo mobile-first
- Tokens semânticos para fácil customização

## 📱 Páginas

1. **Home (`/`)** - Página inicial com busca de voos
2. **Auth (`/auth`)** - Login e registro
3. **Flights (`/flights`)** - Resultados da busca
4. **Flight Details (`/flight/:id`)** - Detalhes e seleção de assentos
5. **Checkout (`/checkout`)** - Finalização da compra
6. **Reservations (`/reservations`)** - Minhas reservas
7. **Admin (`/admin`)** - Dashboard administrativo
8. **Admin Airports** - Gestão de aeroportos
9. **Admin Aircraft** - Gestão de aeronaves
10. **Admin Employees** - Gestão de funcionários
11. **Admin Flights** - Gestão de voos

## 🔐 Autenticação

O sistema utiliza JWT (JSON Web Tokens) para autenticação. O token é armazenado no localStorage e enviado em todas as requisições autenticadas via header `Authorization: Bearer {token}`.

## 📦 Build para Produção

```bash
npm run build
```

Os arquivos otimizados serão gerados na pasta `dist/`.

## 🚀 Deploy

Este projeto pode ser facilmente deployado em:
- Vercel
- Netlify
- GitHub Pages
- Lovable (recomendado)

Para deploy no Lovable:
1. Acesse [Lovable](https://lovable.dev/projects/3c530535-56d4-4fed-8f7b-47a48c07a1fe)
2. Clique em "Share" → "Publish"

## 🤝 Requisitos Atendidos

Este sistema atende todos os requisitos funcionais (F1-F16) especificados no documento de requisitos:

- ✅ F1: Cadastro completo de passageiros
- ✅ F2: Interfaces diferenciadas (passageiro/admin)
- ✅ F3-F8: CRUDs administrativos completos
- ✅ F9: Compra com seleção de assentos
- ✅ F10: Pagamento (cartão/boleto) e número de reserva
- ✅ F11: Validação de prazos para boleto
- ✅ F12-F13: Sistema de confirmação de pagamento
- ✅ F14: Cancelamento de reservas (24h antes)
- ✅ F15: Base para relatórios administrativos
- ✅ F16: Busca de voos por data e aeroporto

## 🎯 Próximos Passos

Para conectar este frontend ao seu backend:

1. Certifique-se de que a API está rodando
2. Configure a variável `VITE_API_BASE_URL` no arquivo `.env`
3. Ajuste as respostas da API conforme necessário no arquivo `src/lib/api.ts`
4. Teste todas as funcionalidades

## 📝 Licença

Este projeto foi desenvolvido para fins acadêmicos.

## 👨‍💻 Desenvolvimento

Desenvolvido com ❤️ usando Lovable

---

Para mais informações sobre o Lovable, visite: https://lovable.dev
