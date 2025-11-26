import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import MainLayout from "./components/layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import Attendance from "./pages/Attendance";
import Exams from "./pages/Exams";
import Assignments from "./pages/Assignments";
import Students from "./pages/Students";
import Announcements from "./pages/Announcements";
import CourseMaterials from "./pages/CourseMaterials";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/exams" element={<Exams />} />
            <Route path="/assignments" element={<Assignments />} />
            <Route path="/students" element={<Students />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/materials" element={<CourseMaterials />} />
            <Route path="/timetable" element={<div className="p-6"><h1 className="text-3xl font-bold">Timetable</h1><p className="text-muted-foreground mt-2">Coming soon...</p></div>} />
            <Route path="/faculty" element={<div className="p-6"><h1 className="text-3xl font-bold">Faculty</h1><p className="text-muted-foreground mt-2">Coming soon...</p></div>} />
            <Route path="/library" element={<div className="p-6"><h1 className="text-3xl font-bold">Library</h1><p className="text-muted-foreground mt-2">Coming soon...</p></div>} />
            <Route path="/hostel" element={<div className="p-6"><h1 className="text-3xl font-bold">Hostel</h1><p className="text-muted-foreground mt-2">Coming soon...</p></div>} />
            <Route path="/settings" element={<div className="p-6"><h1 className="text-3xl font-bold">Settings</h1><p className="text-muted-foreground mt-2">Coming soon...</p></div>} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
