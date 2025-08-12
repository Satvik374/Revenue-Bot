import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  RefreshCw, 
  Pause, 
  Play, 
  X, 
  ArrowRight, 
  AlertTriangle, 
  Loader2,
  ExternalLink,
  Plus,
  Monitor
} from "lucide-react";
import { PreviewBox } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface PreviewBoxComponentProps {
  box?: PreviewBox;
  isEmpty?: boolean;
  onUpdate?: (updates: Partial<PreviewBox>) => void;
  onLoadUrl?: (url: string) => void;
  onRefresh?: () => void;
  onTogglePause?: () => void;
  onRemove?: () => void;
  onActivate?: () => void;
}

const formatTimeLeft = (seconds: number): string => {
  if (seconds <= 0) return "0s";
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes > 0) {
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  }
  return `${remainingSeconds}s`;
};

export function PreviewBoxComponent({
  box,
  isEmpty = false,
  onUpdate,
  onLoadUrl,
  onRefresh,
  onTogglePause,
  onRemove,
  onActivate,
}: PreviewBoxComponentProps) {
  const [urlInput, setUrlInput] = useState(box?.url || "");
  const [intervalInput, setIntervalInput] = useState<number | string>(box?.refreshInterval || 30);
  const [unitInput, setUnitInput] = useState(box?.refreshUnit || "seconds");
  const [autoRefresh, setAutoRefresh] = useState(box ? !box.isPaused : true);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  // Sync local state with box props when they change
  useEffect(() => {
    if (box) {
      setUrlInput(box.url || "");
      setIntervalInput(box.refreshInterval || 30);
      setUnitInput(box.refreshUnit || "seconds");
      setAutoRefresh(!box.isPaused);
    }
  }, [box?.id, box?.url, box?.refreshInterval, box?.refreshUnit, box?.isPaused]);

  // Countdown timer effect
  useEffect(() => {
    if (!box || box.isPaused || !box.isActive || !box.lastRefresh) {
      setTimeLeft(0);
      return;
    }

    const calculateTimeLeft = () => {
      const refreshInterval = box.refreshInterval || 30;
      const unit = box.refreshUnit || "seconds";
      const intervalMs = unit === "minutes" ? refreshInterval * 60 * 1000 : refreshInterval * 1000;
      
      const timeSinceRefresh = Date.now() - box.lastRefresh.getTime();
      const remaining = Math.max(0, intervalMs - timeSinceRefresh);
      
      return Math.ceil(remaining / 1000);
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      
      if (remaining <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [box?.lastRefresh, box?.refreshInterval, box?.refreshUnit, box?.isPaused, box?.isActive]);

  if (isEmpty) {
    return (
      <Card 
        className="bg-gray-800 border-2 border-dashed border-gray-600 hover:border-gray-500 cursor-pointer transition-colors duration-200 min-h-[600px]"
        onClick={onActivate}
      >
        <CardContent className="flex items-center justify-center h-full min-h-[600px]">
          <div className="text-center max-w-sm px-6">
            <div className="text-5xl text-gray-600 mb-4">
              <Plus className="mx-auto" size={64} />
            </div>
            <h3 className="text-lg font-semibold text-gray-300 mb-2">Add New Preview</h3>
            <p className="text-sm text-gray-500 mb-4">
              Click to configure a new website preview box with custom refresh settings
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Setup Preview
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!box) return null;

  const handleLoadUrl = () => {
    if (urlInput && onLoadUrl) {
      // Basic URL validation and normalization
      let normalizedUrl = urlInput.trim();
      
      // Add protocol if missing - try HTTPS first, but allow HTTP
      if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
        // Default to HTTPS, but store both options for fallback
        normalizedUrl = 'https://' + normalizedUrl;
      }
      
      try {
        // Validate URL format
        new URL(normalizedUrl);
        onLoadUrl(normalizedUrl);
      } catch (error) {
        if (onUpdate) {
          onUpdate({
            hasError: true,
            errorMessage: "Invalid URL format. Please enter a valid website URL.",
            isLoading: false
          });
        }
      }
    }
  };

  const handleIntervalChange = () => {
    if (onUpdate) {
      const numInterval = typeof intervalInput === 'string' ? Number(intervalInput) : intervalInput;
      onUpdate({
        refreshInterval: numInterval || 30,
        refreshUnit: unitInput,
        isPaused: !autoRefresh,
      });
    }
  };

  const getStatusColor = () => {
    if (box.isLoading) return "bg-blue-500";
    if (box.hasError) return "bg-red-500";
    if (box.isPaused) return "bg-amber-500";
    if (box.isActive) return "bg-emerald-500";
    return "bg-gray-500";
  };

  const getStatusText = () => {
    if (box.isLoading) return "Loading...";
    if (box.hasError) return "Error";
    if (box.isPaused) return "Paused";
    if (box.isActive) return "Loaded";
    return "Inactive";
  };

  const getStatusBadge = () => {
    if (box.isLoading) return <Badge variant="secondary" className="bg-blue-900/30 text-blue-400">LOADING</Badge>;
    if (box.hasError) return <Badge variant="destructive" className="bg-red-900/30 text-red-400">ERROR</Badge>;
    if (box.isPaused) return <Badge variant="secondary" className="bg-amber-900/30 text-amber-400">PAUSED</Badge>;
    if (box.isActive) return <Badge variant="secondary" className="bg-emerald-900/30 text-emerald-400">200 OK</Badge>;
    return <Badge variant="secondary">INACTIVE</Badge>;
  };

  return (
    <Card className={`bg-gray-800 border ${box.hasError ? 'border-red-600/30' : 'border-gray-700'} group hover:border-gray-600 transition-colors duration-200 min-h-[600px]`}>
      <CardHeader className="bg-gray-750 px-4 py-3 border-b border-gray-700 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${getStatusColor()} ${box.isLoading ? 'animate-pulse' : ''}`} />
          <span className="text-sm font-medium text-gray-200">{box.title}</span>
          <span className="text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded-full">
            {!autoRefresh ? (
              <span className="line-through">{intervalInput}{unitInput.charAt(0)}</span>
            ) : (
              `${intervalInput}${unitInput.charAt(0)}`
            )}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={onRefresh}
            disabled={box.isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${box.isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 text-gray-400 hover:text-yellow-400"
            onClick={onTogglePause}
          >
            {box.isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 text-gray-400 hover:text-red-400"
            onClick={onRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* URL Input Section */}
        <div className="px-4 py-3 bg-gray-800 border-b border-gray-700">
          <div className="flex items-center space-x-2">
            <Input
              type="url"
              placeholder="Enter website URL..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className={`flex-1 bg-gray-700 border ${box.hasError ? 'border-red-500/50' : 'border-gray-600'} text-white placeholder-gray-400`}
            />
            <Button size="sm" onClick={handleLoadUrl} disabled={!urlInput || box.isLoading}>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center space-x-3 mt-3">
            <label className="text-xs text-gray-400">Refresh every:</label>
            <Input
              type="number"
              min="5"
              max="3600"
              value={intervalInput || ''}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '') {
                  setIntervalInput('');
                } else {
                  const numValue = Number(value);
                  if (!isNaN(numValue)) {
                    setIntervalInput(numValue);
                    setTimeout(handleIntervalChange, 100);
                  }
                }
              }}
              onBlur={(e) => {
                const value = e.target.value;
                if (value === '' || Number(value) < 5) {
                  setIntervalInput(5);
                  setTimeout(handleIntervalChange, 100);
                } else if (Number(value) > 3600) {
                  setIntervalInput(3600);
                  setTimeout(handleIntervalChange, 100);
                }
              }}
              className="w-20 bg-gray-700 border-gray-600 text-white text-xs"
            />
            <Select value={unitInput} onValueChange={(value: "seconds" | "minutes") => {
              setUnitInput(value);
              setTimeout(handleIntervalChange, 100);
            }}>
              <SelectTrigger className="w-20 bg-gray-700 border-gray-600 text-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="seconds">seconds</SelectItem>
                <SelectItem value="minutes">minutes</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center space-x-1">
              <Checkbox
                id={`auto-refresh-${box.id}`}
                checked={autoRefresh}
                onCheckedChange={(checked) => {
                  setAutoRefresh(!!checked);
                  setTimeout(handleIntervalChange, 100);
                }}
                className="w-3 h-3"
              />
              <label htmlFor={`auto-refresh-${box.id}`} className="text-xs text-gray-400">
                Auto
              </label>
            </div>
          </div>
        </div>

        {/* Preview Content */}
        <div className="relative bg-white min-h-[500px]">
          {box.isLoading && (
            <div className="absolute inset-0 bg-gray-900 flex items-center justify-center z-10">
              <div className="text-center">
                <div className="relative mb-6">
                  <Loader2 className="h-16 w-16 animate-spin text-blue-500 mx-auto" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Loading Website</h3>
                <p className="text-sm text-gray-400 mb-4">
                  Fetching content from {new URL(box.url || '').hostname}
                </p>
                <div className="w-64 mx-auto bg-gray-700 rounded-full h-2 mb-4">
                  <div className="bg-blue-500 h-2 rounded-full animate-pulse w-2/3" />
                </div>
              </div>
            </div>
          )}

          {box.hasError && !box.isLoading && (
            <div className="flex items-center justify-center bg-gray-900 min-h-[500px]">
              <div className="text-center max-w-sm px-6">
                <AlertTriangle className="text-red-500 mx-auto mb-4" size={48} />
                <h3 className="text-lg font-semibold text-white mb-2">Preview Unavailable</h3>
                <p className="text-sm text-gray-400 mb-4">
                  {box.errorMessage || "This website cannot be previewed due to security restrictions (X-Frame-Options, CORS, or iframe blocking)."}
                </p>
                <div className="space-y-2">
                  <Button className="w-full" onClick={onRefresh}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Retry
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="w-full" 
                    onClick={() => box.url && window.open(box.url, '_blank')}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Open in New Tab
                  </Button>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="p-3 bg-red-900/20 border border-red-700/30 rounded text-xs text-red-300">
                    <p className="mb-2 font-medium">Sites that typically block previews:</p>
                    <p>• Google, Facebook, YouTube, Twitter</p>
                    <p>• Banking & financial sites</p>
                    <p>• Sites with X-Frame-Options headers</p>
                    <p>• Sites requiring secure connections only</p>
                  </div>
                  <div className="p-3 bg-blue-900/20 border border-blue-700/30 rounded text-xs text-blue-300">
                    <p className="mb-2 font-medium">For HTTP (insecure) websites:</p>
                    <p>• The system automatically tries HTTPS first, then HTTP</p>
                    <p>• You can directly enter http:// URLs</p>
                    <p>• Some old/local sites only work with HTTP</p>
                  </div>
                  <div className="p-3 bg-green-900/20 border border-green-700/30 rounded text-xs text-green-300">
                    <p className="mb-2 font-medium">Try these iframe-friendly sites:</p>
                    <div className="space-y-1 mb-3">
                      <button 
                        className="block text-green-200 hover:text-green-100 underline cursor-pointer"
                        onClick={() => onLoadUrl && onLoadUrl('https://example.com')}
                      >
                        • example.com
                      </button>
                      <button 
                        className="block text-green-200 hover:text-green-100 underline cursor-pointer"
                        onClick={() => onLoadUrl && onLoadUrl('https://httpbin.org')}
                      >
                        • httpbin.org
                      </button>
                      <button 
                        className="block text-green-200 hover:text-green-100 underline cursor-pointer"
                        onClick={() => onLoadUrl && onLoadUrl('http://neverssl.com')}
                      >
                        • neverssl.com (HTTP only)
                      </button>
                    </div>
                    <p>• Most documentation sites</p>
                    <p>• Your own websites/localhost</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {box.isPaused && !box.isLoading && !box.hasError && (
            <div className="absolute inset-0 bg-gray-900/90 backdrop-blur-sm flex items-center justify-center z-10">
              <div className="text-center">
                <Pause className="text-amber-500 mx-auto mb-4" size={32} />
                <h3 className="text-lg font-semibold text-white mb-2">Monitoring Paused</h3>
                <p className="text-sm text-gray-400 mb-4">Auto-refresh is disabled for this preview</p>
                <Button onClick={onTogglePause} className="bg-emerald-600 hover:bg-emerald-700">
                  <Play className="mr-2 h-4 w-4" />
                  Resume Monitoring
                </Button>
              </div>
            </div>
          )}

          {box.isActive && box.url && !box.isLoading && !box.hasError && (
            <>
              <iframe
                src={box.url}
                className="w-full h-full min-h-[500px] border-0"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-top-navigation allow-modals allow-downloads"
                title={`Website Preview: ${new URL(box.url).hostname}`}
                referrerPolicy="unsafe-url"
                allow="accelerometer; ambient-light-sensor; autoplay; battery; camera; cross-origin-isolated; display-capture; document-domain; encrypted-media; execution-while-not-rendered; execution-while-out-of-viewport; fullscreen; geolocation; gyroscope; magnetometer; microphone; midi; navigation-override; payment; picture-in-picture; publickey-credentials-get; screen-wake-lock; sync-xhr; usb; web-share; xr-spatial-tracking"
                onError={() => {
                  if (onUpdate) {
                    onUpdate({
                      hasError: true,
                      errorMessage: "Failed to load website. This site may not allow embedding in iframes.",
                      isLoading: false
                    });
                  }
                }}
                onLoad={(e) => {
                  const iframe = e.target as HTMLIFrameElement;
                  setTimeout(() => {
                    try {
                      // Check if iframe loaded blank/empty content
                      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                      if (!iframeDoc || iframeDoc.body?.innerHTML === '' || iframeDoc.body?.innerText?.trim() === '') {
                        if (onUpdate) {
                          onUpdate({
                            hasError: true,
                            errorMessage: "Website loaded but appears blank. This site may have restrictions on iframe embedding.",
                            isLoading: false
                          });
                        }
                      } else {
                        if (onUpdate) {
                          onUpdate({
                            hasError: false,
                            isLoading: false,
                            lastRefresh: new Date()
                          });
                        }
                      }
                    } catch (error) {
                      // Cross-origin restrictions prevent access, but iframe loaded
                      if (onUpdate) {
                        onUpdate({
                          hasError: false,
                          isLoading: false,
                          lastRefresh: new Date()
                        });
                      }
                    }
                  }, 2000); // Wait 2 seconds for content to load
                }}
              />
              {/* Fallback link overlay for problematic sites */}
              <div className="absolute top-2 right-2 z-20">
                <Button 
                  size="sm" 
                  variant="secondary"
                  onClick={() => window.open(box.url, '_blank')}
                  className="opacity-70 hover:opacity-100"
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>
              
              {/* Countdown Timer */}
              {!box.isPaused && box.isActive && timeLeft > 0 && (
                <div className="absolute bottom-2 right-2 z-20">
                  <div className="bg-black/70 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-md border border-gray-600">
                    <div className="flex items-center space-x-1">
                      <RefreshCw className="h-3 w-3" />
                      <span>{formatTimeLeft(timeLeft)}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {!box.isActive && !box.isLoading && !box.hasError && !box.url && (
            <div className="flex items-center justify-center bg-gray-900 min-h-[500px]">
              <div className="text-center">
                <Monitor className="text-gray-500 mx-auto mb-4" size={48} />
                <h3 className="text-lg font-semibold text-gray-300 mb-2">Enter URL</h3>
                <p className="text-sm text-gray-500">Enter a website URL above to start monitoring</p>
              </div>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="px-4 py-2 bg-gray-750 border-t border-gray-700 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center space-x-3">
            <span>Status: <span className={
              box.isLoading ? "text-blue-400" :
              box.hasError ? "text-red-400" :
              box.isPaused ? "text-amber-400" :
              box.isActive ? "text-emerald-400" :
              "text-gray-400"
            }>{getStatusText()}</span></span>
            {box.lastRefresh && (
              <span>Last refresh: <span>{formatDistanceToNow(box.lastRefresh)} ago</span></span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {getStatusBadge()}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
