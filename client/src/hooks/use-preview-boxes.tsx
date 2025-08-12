import { useState, useEffect, useCallback, useRef } from "react";
import { PreviewBox, DashboardSettings } from "@shared/schema";
import { nanoid } from "nanoid";

export function usePreviewBoxes() {
  const [settings, setSettings] = useState<DashboardSettings>({
    gridLayout: "auto",
    boxes: [],
    globalPaused: false,
  });

  const intervalRefs = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("dashboard-settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Convert date strings back to Date objects
        if (parsed.boxes) {
          parsed.boxes = parsed.boxes.map((box: any) => ({
            ...box,
            lastRefresh: box.lastRefresh ? new Date(box.lastRefresh) : undefined,
          }));
        }
        setSettings(parsed);
      } catch (error) {
        console.error("Failed to load settings from localStorage:", error);
      }
    }
  }, []);

  // Save to localStorage whenever settings change
  useEffect(() => {
    localStorage.setItem("dashboard-settings", JSON.stringify(settings));
  }, [settings]);

  const addPreviewBox = useCallback(() => {
    if (settings.boxes.length >= 10) return;

    const newBox: PreviewBox = {
      id: nanoid(),
      refreshInterval: 30,
      refreshUnit: "seconds",
      isActive: false,
      isPaused: false,
      isLoading: false,
      hasError: false,
      title: `Box ${settings.boxes.length + 1}`,
    };

    setSettings(prev => ({
      ...prev,
      boxes: [...prev.boxes, newBox],
    }));
  }, [settings.boxes.length]);

  const updatePreviewBox = useCallback((id: string, updates: Partial<PreviewBox>) => {
    setSettings(prev => ({
      ...prev,
      boxes: prev.boxes.map(box => 
        box.id === id ? { ...box, ...updates } : box
      ),
    }));
  }, []);

  const removePreviewBox = useCallback((id: string) => {
    // Clear any existing interval
    const interval = intervalRefs.current.get(id);
    if (interval) {
      clearInterval(interval);
      intervalRefs.current.delete(id);
    }

    setSettings(prev => ({
      ...prev,
      boxes: prev.boxes.filter(box => box.id !== id),
    }));
  }, []);

  const loadUrl = useCallback(async (id: string, url: string) => {
    updatePreviewBox(id, { 
      url, 
      isLoading: true, 
      hasError: false, 
      errorMessage: undefined 
    });

    // Simulate loading time and potential CORS issues
    setTimeout(() => {
      const box = settings.boxes.find(b => b.id === id);
      if (!box) return;

      // Simple heuristic to determine if URL might have CORS issues
      const corsProblematic = url.includes('localhost') || 
        url.includes('127.0.0.1') || 
        url.includes('internal') ||
        url.includes('admin');

      if (corsProblematic && Math.random() < 0.7) {
        updatePreviewBox(id, {
          isLoading: false,
          hasError: true,
          errorMessage: "CORS Error: This website cannot be displayed in an iframe",
          lastRefresh: new Date(),
        });
      } else {
        updatePreviewBox(id, {
          isLoading: false,
          isActive: true,
          hasError: false,
          lastRefresh: new Date(),
        });
      }
    }, 1000 + Math.random() * 2000);
  }, [settings.boxes, updatePreviewBox]);

  const refreshBox = useCallback((id: string) => {
    const box = settings.boxes.find(b => b.id === id);
    if (!box || !box.url) return;

    loadUrl(id, box.url);
  }, [settings.boxes, loadUrl]);

  const toggleBoxPause = useCallback((id: string) => {
    const box = settings.boxes.find(b => b.id === id);
    if (!box) return;

    const newPausedState = !box.isPaused;
    updatePreviewBox(id, { isPaused: newPausedState });

    // Handle interval management
    const interval = intervalRefs.current.get(id);
    if (newPausedState && interval) {
      clearInterval(interval);
      intervalRefs.current.delete(id);
    } else if (!newPausedState && box.url && !interval) {
      startAutoRefresh(id);
    }
  }, [settings.boxes, updatePreviewBox]);

  const startAutoRefresh = useCallback((id: string) => {
    const box = settings.boxes.find(b => b.id === id);
    if (!box || box.isPaused || !box.url) return;

    // Clear existing interval if any
    const existingInterval = intervalRefs.current.get(id);
    if (existingInterval) {
      clearInterval(existingInterval);
    }

    const intervalMs = box.refreshUnit === "minutes" 
      ? box.refreshInterval * 60 * 1000 
      : box.refreshInterval * 1000;

    const interval = setInterval(() => {
      refreshBox(id);
    }, intervalMs);

    intervalRefs.current.set(id, interval);
  }, [settings.boxes, refreshBox]);

  const pauseAll = useCallback(() => {
    setSettings(prev => ({
      ...prev,
      globalPaused: true,
      boxes: prev.boxes.map(box => ({ ...box, isPaused: true })),
    }));

    // Clear all intervals
    intervalRefs.current.forEach(interval => clearInterval(interval));
    intervalRefs.current.clear();
  }, []);

  const refreshAll = useCallback(() => {
    settings.boxes.forEach(box => {
      if (box.url && !box.isPaused) {
        refreshBox(box.id);
      }
    });
  }, [settings.boxes, refreshBox]);

  const resumeAll = useCallback(() => {
    setSettings(prev => ({
      ...prev,
      globalPaused: false,
      boxes: prev.boxes.map(box => ({ ...box, isPaused: false })),
    }));

    // Start auto-refresh for all active boxes
    settings.boxes.forEach(box => {
      if (box.url && box.isActive) {
        startAutoRefresh(box.id);
      }
    });
  }, [settings.boxes, startAutoRefresh]);

  // Start auto-refresh when a box becomes active
  useEffect(() => {
    settings.boxes.forEach(box => {
      if (box.isActive && box.url && !box.isPaused && !settings.globalPaused) {
        const hasInterval = intervalRefs.current.has(box.id);
        if (!hasInterval) {
          startAutoRefresh(box.id);
        }
      }
    });
  }, [settings.boxes, startAutoRefresh, settings.globalPaused]);

  // Cleanup intervals on unmount
  useEffect(() => {
    return () => {
      intervalRefs.current.forEach(interval => clearInterval(interval));
      intervalRefs.current.clear();
    };
  }, []);

  const exportSettings = useCallback(() => {
    const dataStr = JSON.stringify(settings, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dashboard-settings.json';
    link.click();
    URL.revokeObjectURL(url);
  }, [settings]);

  const importSettings = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        // Convert date strings back to Date objects
        if (imported.boxes) {
          imported.boxes = imported.boxes.map((box: any) => ({
            ...box,
            lastRefresh: box.lastRefresh ? new Date(box.lastRefresh) : undefined,
          }));
        }
        setSettings(imported);
      } catch (error) {
        console.error("Failed to import settings:", error);
      }
    };
    reader.readAsText(file);
  }, []);

  return {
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
  };
}
