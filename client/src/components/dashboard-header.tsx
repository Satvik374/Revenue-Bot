import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Pause, 
  Play, 
  RefreshCw, 
  Monitor, 
  Plus,
  Download,
  Upload
} from "lucide-react";
import { DashboardSettings } from "@shared/schema";

interface DashboardHeaderProps {
  settings: DashboardSettings;
  onPauseAll: () => void;
  onResumeAll: () => void;
  onRefreshAll: () => void;
  onAddPreview: () => void;
  onExportSettings: () => void;
  onImportSettings: (file: File) => void;
}

export function DashboardHeader({
  settings,
  onPauseAll,
  onResumeAll,
  onRefreshAll,
  onAddPreview,
  onExportSettings,
  onImportSettings,
}: DashboardHeaderProps) {
  const activeCount = settings.boxes.filter(box => box.isActive && !box.isPaused).length;

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportSettings(file);
      e.target.value = ''; // Reset input
    }
  };

  return (
    <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Monitor className="text-blue-500 text-xl" />
            <h1 className="text-xl font-bold text-white">Website Preview Dashboard</h1>
          </div>
          <div className="hidden md:flex items-center space-x-2 bg-gray-700 px-3 py-1 rounded-full">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-sm text-gray-300">{activeCount} Active</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {settings.globalPaused ? (
            <Button onClick={onResumeAll} variant="secondary" size="sm">
              <Play className="mr-2 h-4 w-4" />
              Resume All
            </Button>
          ) : (
            <Button onClick={onPauseAll} className="bg-amber-600 hover:bg-amber-700" size="sm">
              <Pause className="mr-2 h-4 w-4" />
              Pause All
            </Button>
          )}
          <Button onClick={onRefreshAll} size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh All
          </Button>
        </div>
      </div>
    </header>
  );
}
