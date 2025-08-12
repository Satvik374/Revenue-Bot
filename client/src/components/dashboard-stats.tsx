import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSettings } from "@shared/schema";

interface DashboardStatsProps {
  settings: DashboardSettings;
}

export function DashboardStats({ settings }: DashboardStatsProps) {
  const activeBoxes = settings.boxes.filter(box => box.isActive && !box.isPaused).length;
  const errorBoxes = settings.boxes.filter(box => box.hasError).length;
  const totalBoxes = settings.boxes.length;
  const loadingBoxes = settings.boxes.filter(box => box.isLoading).length;

  const stats = [
    {
      title: "Active Boxes",
      value: activeBoxes,
      color: "text-emerald-400"
    },
    {
      title: "Total Boxes",
      value: totalBoxes,
      color: "text-blue-400"
    },
    {
      title: "Errors",
      value: errorBoxes,
      color: "text-red-400"
    },
    {
      title: "Loading",
      value: loadingBoxes,
      color: "text-amber-400"
    }
  ];

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-white">Dashboard Statistics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div key={stat.title} className="text-center">
              <div className={`text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
              <div className="text-sm text-gray-400">{stat.title}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
