import { Toaster as Sonner } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ScanDetail from "./pages/ScanDetail";
import ComingSoon from "./pages/ComingSoon";
import { ScansProvider } from "./ScansContext";
import NotFound from "./pages/NotFound";

const App = () => (
  <ScansProvider>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/scans/:id" element={<ScanDetail />} />
            <Route path="/projects" element={<ComingSoon />} />
            <Route path="/scans" element={<Dashboard />} />
            <Route path="/schedule" element={<Dashboard key="schedule" initialStatus="Scheduled" />} />
            <Route path="/notifications" element={<ComingSoon />} />
            <Route path="/settings" element={<ComingSoon />} />
            <Route path="/support" element={<ComingSoon />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </ScansProvider>
);

export default App;
