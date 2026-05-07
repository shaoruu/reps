import { useCallback, useEffect, useState } from "react";
import type { Config } from "../types";
import { cloneConfig, loadConfig, saveConfig } from "../lib/config";
import { applyConfigToUrl, parseConfigFromQuery } from "../lib/url";

export interface UseConfigResult {
  config: Config;
  setConfig: (next: Config) => void;
  patchConfig: (patch: (draft: Config) => void) => void;
}

function loadInitialConfig(): Config {
  if (typeof window === "undefined") return loadConfig();
  const fromUrl = parseConfigFromQuery(window.location.search);
  if (fromUrl) return fromUrl;
  return loadConfig();
}

export function useConfig(): UseConfigResult {
  const [config, setConfigState] = useState<Config>(() => loadInitialConfig());

  useEffect(() => {
    saveConfig(config);
    applyConfigToUrl(config);
  }, [config]);

  const setConfig = useCallback((next: Config) => {
    setConfigState(cloneConfig(next));
  }, []);

  const patchConfig = useCallback((patch: (draft: Config) => void) => {
    setConfigState((prev) => {
      const draft = cloneConfig(prev);
      patch(draft);
      return draft;
    });
  }, []);

  return { config, setConfig, patchConfig };
}
