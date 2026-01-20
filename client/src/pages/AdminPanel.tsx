import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Save, X, Edit2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const SHIFT_TYPES = ["Late", "Opening", "Mid", "OFF"];

const SHIFT_COLORS: Record<string, string> = {
  Late: "bg-yellow-100 text-yellow-800",
  Opening: "bg-green-100 text-green-800",
  Mid: "bg-purple-100 text-purple-800",
  OFF: "bg-gray-100 text-gray-800",
};

export default function AdminPanel() {
  const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(null);
  const [editingShifts, setEditingShifts] = useState<Record<string, string>>({});
  const [autoRefresh, setAutoRefresh] = useState(true);

  const shiftsQuery = trpc.shifts.getAll.useQuery();
  const submitShiftMutation = trpc.shifts.submit.useMutation();

  // Auto-refresh data every 5 seconds if enabled
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      shiftsQuery.refetch();
    }, 5000);

    return () => clearInterval(interval);
  }, [autoRefresh, shiftsQuery]);

  const handleEditClick = (employeeId: number, shift: any) => {
    setEditingEmployeeId(employeeId);
    setEditingShifts({
      Saturday: shift?.saturday || "OFF",
      Sunday: shift?.sunday || "OFF",
      Monday: shift?.monday || "OFF",
      Tuesday: shift?.tuesday || "OFF",
      Wednesday: shift?.wednesday || "OFF",
      Thursday: shift?.thursday || "OFF",
      Friday: shift?.friday || "OFF",
    });
  };

  const handleShiftChange = (day: string, value: string) => {
    setEditingShifts(prev => ({
      ...prev,
      [day]: value,
    }));
  };

  const handleSave = async (employeeId: number) => {
    try {
      await submitShiftMutation.mutateAsync({
        employeeId,
        saturday: editingShifts.Saturday,
        sunday: editingShifts.Sunday,
        monday: editingShifts.Monday,
        tuesday: editingShifts.Tuesday,
        wednesday: editingShifts.Wednesday,
        thursday: editingShifts.Thursday,
        friday: editingShifts.Friday,
      });
      setEditingEmployeeId(null);
      shiftsQuery.refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = () => {
    setEditingEmployeeId(null);
    setEditingShifts({});
  };

  if (shiftsQuery.isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const employeesWithShifts = shiftsQuery.data || [];

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Admin Panel</CardTitle>
              <CardDescription>Manage all employee shifts</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Auto-refresh:</label>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-xs text-gray-500">
                {autoRefresh ? "On (5s)" : "Off"}
              </span>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Employees Table */}
      <Card>
        <CardHeader>
          <CardTitle>Employee Shifts</CardTitle>
          <CardDescription>
            Click Edit to modify shifts for any employee
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300 bg-gray-50">
                  <th className="text-left p-3 font-semibold">IBS ID</th>
                  <th className="text-left p-3 font-semibold">Name</th>
                  {DAYS.map(day => (
                    <th key={day} className="text-center p-3 font-semibold text-xs">
                      {day.slice(0, 3)}
                    </th>
                  ))}
                  <th className="text-center p-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employeesWithShifts.map(({ employee, shift }) => (
                  <tr key={employee.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{employee.ibsId}</td>
                    <td className="p-3 font-medium">{employee.name}</td>

                    {editingEmployeeId === employee.id ? (
                      // Edit Mode
                      <>
                        {DAYS.map(day => (
                          <td key={day} className="text-center p-2">
                            <Select
                              value={editingShifts[day]}
                              onValueChange={(value) => handleShiftChange(day, value)}
                            >
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {SHIFT_TYPES.map(shiftType => (
                                  <SelectItem key={shiftType} value={shiftType}>
                                    {shiftType}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>
                        ))}
                        <td className="text-center p-3 space-x-2">
                          <Button
                            size="sm"
                            onClick={() => handleSave(employee.id)}
                            disabled={submitShiftMutation.isPending}
                            className="gap-1"
                          >
                            <Save className="h-3 w-3" />
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancel}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </td>
                      </>
                    ) : (
                      // View Mode
                      <>
                        {DAYS.map(day => {
                          const dayKey = day.toLowerCase() as keyof typeof shift;
                          const shiftValue = shift?.[dayKey] || "OFF";
                          return (
                            <td key={day} className="text-center p-3">
                              <Badge className={SHIFT_COLORS[shiftValue]}>
                                {shiftValue}
                              </Badge>
                            </td>
                          );
                        })}
                        <td className="text-center p-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(employee.id, shift)}
                            className="gap-1"
                          >
                            <Edit2 className="h-3 w-3" />
                            Edit
                          </Button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded">
              <p className="text-sm text-gray-600">Total Employees</p>
              <p className="text-2xl font-bold text-blue-600">
                {employeesWithShifts.length}
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded">
              <p className="text-sm text-gray-600">With Shifts</p>
              <p className="text-2xl font-bold text-green-600">
                {employeesWithShifts.filter(d => d.shift).length}
              </p>
            </div>
            <div className="bg-yellow-50 p-4 rounded">
              <p className="text-sm text-gray-600">Without Shifts</p>
              <p className="text-2xl font-bold text-yellow-600">
                {employeesWithShifts.filter(d => !d.shift).length}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded">
              <p className="text-sm text-gray-600">Auto-refresh</p>
              <p className="text-2xl font-bold text-purple-600">
                {autoRefresh ? "Active" : "Off"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
