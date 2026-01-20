import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut, Calendar, RefreshCw } from "lucide-react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Login from "./pages/Login";
import ShiftEntry from "./pages/ShiftEntry";
import ScheduleView from "./pages/ScheduleView";
import AdminPanel from "./pages/AdminPanel";

function EmployeeApp({ employee, onLogout }: { employee: any; onLogout: () => void }) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Calendar className="h-6 w-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Shift Management</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={handleManualRefresh}
              variant="ghost"
              size="sm"
              className="gap-2"
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{employee.name}</p>
              <p className="text-xs text-gray-500">ID: {employee.ibsId}</p>
            </div>
            <Button
              onClick={onLogout}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="my-shifts" className="space-y-4">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="my-shifts">My Shifts</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
          </TabsList>

          <TabsContent value="my-shifts" className="space-y-4">
            <ShiftEntry employee={employee} />
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4">
            <ScheduleView />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function AdminApp({ employee, onLogout }: { employee: any; onLogout: () => void }) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Calendar className="h-6 w-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Shift Management</h1>
            <span className="ml-4 px-3 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded-full">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={handleManualRefresh}
              variant="ghost"
              size="sm"
              className="gap-2"
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{employee.name}</p>
              <p className="text-xs text-gray-500">ID: {employee.ibsId}</p>
            </div>
            <Button
              onClick={onLogout}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="admin" className="space-y-4">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="admin">Admin Panel</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
          </TabsList>

          <TabsContent value="admin" className="space-y-4">
            <AdminPanel />
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4">
            <ScheduleView />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function App() {
  const [currentEmployee, setCurrentEmployee] = useState<any>(null);

  const handleLoginSuccess = (employee: any) => {
    setCurrentEmployee(employee);
  };

  const handleLogout = () => {
    setCurrentEmployee(null);
  };

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          {currentEmployee ? (
            currentEmployee.isAdmin === 1 ? (
              <AdminApp employee={currentEmployee} onLogout={handleLogout} />
            ) : (
              <EmployeeApp employee={currentEmployee} onLogout={handleLogout} />
            )
          ) : (
            <Login onLoginSuccess={handleLoginSuccess} />
          )}
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
