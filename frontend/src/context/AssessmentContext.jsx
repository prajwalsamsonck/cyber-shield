import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { fetchDashboardSummary } from "../api/api.js";

const AssessmentContext = createContext(null);

export function AssessmentProvider({ children }) {
  const [summary, setSummary] = useState(null);

  const hydrate = useCallback(async () => {
    const data = await fetchDashboardSummary();
    setSummary((previous) => previous ?? data);
  }, []);

  const recordScan = useCallback((scan) => {
    setSummary((previous) => {
      const history = previous?.scanHistory ? previous.scanHistory.slice(-9) : [];
      history.push({
        id: scan.id ?? `run-${Date.now()}`,
        label: scan.image,
        critical: scan.critical,
        high: scan.high,
        medium: scan.medium,
      });
      return {
        critical: scan.critical,
        high: scan.high,
        medium: scan.medium,
        low: scan.low,
        secrets: scan.secrets,
        misconfigs: scan.misconfigs,
        predictedRisk: scan.predictedRisk,
        riskScore: scan.riskScore,
        assessedImage: scan.image,
        scanHistory: history,
        lastUpdated: scan.createdAt ?? new Date().toISOString(),
      };
    });
  }, []);

  const value = useMemo(
    () => ({ summary, hydrate, recordScan }),
    [summary, hydrate, recordScan]
  );

  return <AssessmentContext.Provider value={value}>{children}</AssessmentContext.Provider>;
}

export function useAssessment() {
  const context = useContext(AssessmentContext);
  if (!context) throw new Error("useAssessment must be used inside AssessmentProvider");
  return context;
}
