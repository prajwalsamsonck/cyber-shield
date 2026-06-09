import { createContext, useContext, useMemo, useState } from "react";

const DatasetContext = createContext(null);

/** Holds CSV preview from Upload page so Dashboard can show the same rows */
export function DatasetProvider({ children }) {
  const [dataset, setDataset] = useState({
    fileName: null,
    headers: [],
    rows: [],
  });

  const value = useMemo(
    () => ({
      dataset,
      setDataset,
      clearDataset: () => setDataset({ fileName: null, headers: [], rows: [] }),
    }),
    [dataset]
  );

  return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>;
}

export function useDataset() {
  const ctx = useContext(DatasetContext);
  if (!ctx) throw new Error("useDataset must be used inside DatasetProvider");
  return ctx;
}
