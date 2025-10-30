import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Flights from "./pages/Flights";
import FlightDetails from "./pages/FlightDetails";
import Checkout from "./pages/Checkout";
import Reservations from "./pages/Reservations";
import Admin from "./pages/Admin";
import Airports from "./pages/admin/Airports";
import Aircraft from "./pages/admin/Aircraft";
import Employees from "./pages/admin/Employees";
import AdminFlights from "./pages/admin/AdminFlights";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/flights" element={<Flights />} />
          <Route path="/flight/:id" element={<FlightDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/reservations" element={<Reservations />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="MAINTAINER">
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/airports"
            element={
              <ProtectedRoute requiredRole="MAINTAINER">
                <Airports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/aircraft"
            element={
              <ProtectedRoute requiredRole="MAINTAINER">
                <Aircraft />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/employees"
            element={
              <ProtectedRoute requiredRole="MAINTAINER">
                <Employees />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/flights"
            element={
              <ProtectedRoute requiredRole="MAINTAINER">
                <AdminFlights />
              </ProtectedRoute>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
