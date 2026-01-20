import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const SHIFT_TYPES = ["Late", "Opening", "Mid", "OFF"];

const SHIFT_COLORS: Record<string, string> = {
  Late: "bg-yellow-100 text-yellow-800",
  Opening: "bg-green-100 text-green-800",
  Mid: "bg-purple-100 text-purple-800",
  OFF: "bg-gray-100 text-gray-800",
};

export default function ScheduleView() {
  const [shiftCounts, setShiftCounts] = useState<Record<string, Record<string, number>>>({});

  const shiftsQuery = trpc.shifts.getAll.useQuery();

  useEffect(() => {
    if (shiftsQuery.data) {
      // Calculate shift counts
      const counts: Record<string, Record<string, number>> = {};
      
      DAYS.forEach(day => {
        counts[day] = {
          Late: 0,
          Opening: 0,
          Mid: 0,
          OFF: 0,
        };
      });

      shiftsQuery.data.forEach(({ shift }) => {
        if (shift) {
          counts.Saturday[shift.saturday]++;
          counts.Sunday[shift.sunday]++;
          counts.Monday[shift.monday]++;
          counts.Tuesday[shift.tuesday]++;
          counts.Wednesday[shift.wednesday]++;
          counts.Thursday[shift.thursday]++;
          counts.Friday[shift.friday]++;
        }
      });

      setShiftCounts(counts);
    }
  }, [shiftsQuery.data]);

  const handlePrint = () => {
    window.print();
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
      {/* Print Button */}
      <div className="flex justify-end">
        <Button onClick={handlePrint} variant="outline" size="sm">
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule
        </Button>
      </div>

      {/* Compiled Schedule Table */}
      <Card>
        <CardHeader>
          <CardTitle>Employee Schedule</CardTitle>
          <CardDescription>
            All employees and their weekly shifts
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
                    <th key={day} className="text-center p-3 font-semibold">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {employeesWithShifts.map(({ employee, shift }) => (
                  <tr key={employee.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{employee.ibsId}</td>
                    <td className="p-3">{employee.name}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Shift Summary</CardTitle>
          <CardDescription>
            Number of employees per shift per day
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300 bg-gray-50">
                  <th className="text-left p-3 font-semibold">Shift Type</th>
                  {DAYS.map(day => (
                    <th key={day} className="text-center p-3 font-semibold">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SHIFT_TYPES.map(shiftType => (
                  <tr key={shiftType} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{shiftType}</td>
                    {DAYS.map(day => (
                      <td key={day} className="text-center p-3">
                        <Badge variant="secondary">
                          {shiftCounts[day]?.[shiftType] || 0}
                        </Badge>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-section, .print-section * {
            visibility: visible;
          }
          button, [role="button"] {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
