import type { VisualConfig, VisualTheme } from "../../types/visual";
import { ThemeSelector } from "./ThemeSelector";

interface PresetSelectorProps {
  currentTheme: VisualTheme;
  onPresetSelect: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
}

export function PresetSelector(props: PresetSelectorProps) {
  return <ThemeSelector {...props} />;
}
