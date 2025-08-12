import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardHeader } from "@/components/dashboard-header";
import { DashboardStats } from "@/components/dashboard-stats";
import { PreviewBoxComponent } from "@/components/preview-box";
import { usePreviewBoxes } from "@/hooks/use-preview-boxes";
import { Plus, Download, Upload } from "lucide-react";

export default function Dashboard() {
  const {
    settings,
    setSettings,
    addPreviewBox,
    updatePreviewBox,
    removePreviewBox,
    loadUrl,
    refreshBox,
    toggleBoxPause,
    pauseAll,
    refreshAll,
    resumeAll,
    exportSettings,
    importSettings,
  } = usePreviewBoxes();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importSettings(file);
    }
  };

  const getGridCols = () => {
    switch (settings.gridLayout) {
      case "2x2": return "md:grid-cols-2";
      case "3x3": return "md:grid-cols-3";
      case "2x5": return "md:grid-cols-2 xl:grid-cols-5";
      default: return "grid-cols-1 lg:grid-cols-3"; // Always 3 columns on larger screens
    }
  };

  // Fill remaining slots based on settings
  const totalSlots = settings.maxSlots;
  const filledSlots = settings.boxes.length;
  const emptySlots = Math.max(0, totalSlots - filledSlots);

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <DashboardHeader
        settings={settings}
        onPauseAll={settings.globalPaused ? resumeAll : pauseAll}
        onResumeAll={resumeAll}
        onRefreshAll={refreshAll}
        onAddPreview={addPreviewBox}
        onExportSettings={exportSettings}
        onImportSettings={importSettings}
      />

      <main className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Dashboard Controls */}
          <Card className="mb-6 bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <label className="text-sm font-medium text-gray-300">Grid Layout:</label>
                  <Select 
                    value={settings.gridLayout} 
                    onValueChange={(value: "auto" | "2x2" | "3x3" | "2x5") =>
                      setSettings(prev => ({ ...prev, gridLayout: value }))
                    }
                  >
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto</SelectItem>
                      <SelectItem value="2x2">2x2</SelectItem>
                      <SelectItem value="3x3">3x3</SelectItem>
                      <SelectItem value="2x5">2x5</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <label className="text-sm font-medium text-gray-300">Max Slots:</label>
                  <Input
                    type="number"
                    min="1"
                    max="50"
                    value={settings.maxSlots || 20}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (value >= 1 && value <= 50) {
                        setSettings(prev => ({ ...prev, maxSlots: value }));
                      }
                    }}
                    className="bg-gray-700 border-gray-600 text-white w-20"
                  />
                </div>
                
                <div className="flex items-center space-x-4">
                  <Button 
                    onClick={addPreviewBox} 
                    className="bg-emerald-600 hover:bg-emerald-700"
                    disabled={settings.boxes.length >= settings.maxSlots}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Preview
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={handleImportClick}
                    className="bg-gray-600 hover:bg-gray-700"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Import
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={exportSettings}
                    className="bg-gray-600 hover:bg-gray-700"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview Boxes Grid */}
          <div className={`grid grid-cols-1 ${getGridCols()} gap-6 auto-rows-fr mb-8`}>
            {settings.boxes.map((box) => (
              <PreviewBoxComponent
                key={box.id}
                box={box}
                onUpdate={(updates) => updatePreviewBox(box.id, updates)}
                onLoadUrl={(url) => loadUrl(box.id, url)}
                onRefresh={() => refreshBox(box.id)}
                onTogglePause={() => toggleBoxPause(box.id)}
                onRemove={() => removePreviewBox(box.id)}
              />
            ))}
            
            {/* Empty slots */}
            {emptySlots > 0 && filledSlots < settings.maxSlots && (
              <PreviewBoxComponent
                isEmpty
                onActivate={addPreviewBox}
              />
            )}
            
            {/* Remaining placeholder slots */}
            {Array.from({ length: Math.max(0, emptySlots - 1) }).map((_, index) => (
              <Card 
                key={`empty-${index}`} 
                className="bg-gray-800/30 border-2 border-dashed border-gray-700/50 opacity-50 min-h-[600px]"
              >
                <CardContent className="flex items-center justify-center h-full min-h-[600px]">
                  <div className="text-center">
                    <div className="text-3xl text-gray-700 mb-2">
                      <div className="w-8 h-8 border-2 border-gray-700 mx-auto" />
                    </div>
                    <span className="text-sm text-gray-600">Slot {filledSlots + index + 2}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Statistics Panel */}
          <DashboardStats settings={settings} />
        </div>
      </main>
    </div>
  );
}
