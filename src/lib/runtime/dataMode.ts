export type RpillDataMode = "production";

/**
 * Production-clean build: runtime data always comes from API/indexer-backed adapters.
 * Fixture/prototype fallback has been removed so missing integrations fail closed.
 */
export function getRpillDataMode(): RpillDataMode {
  return "production";
}

export function useProductionDataAdapters(): boolean {
  return true;
}
