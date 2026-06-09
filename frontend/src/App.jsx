import { Routes, Route } from "react-router-dom";
import { AssessmentProvider } from "./context/AssessmentContext.jsx";
import { DatasetProvider } from "./context/DatasetContext.jsx";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import DatasetUpload from "./pages/DatasetUpload.jsx";
import TrivyScan from "./pages/TrivyScan.jsx";
import MLPrediction from "./pages/MLPrediction.jsx";
import Reports from "./pages/Reports.jsx";

export default function App() {
  return (
    <AssessmentProvider>
      <DatasetProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="dataset" element={<DatasetUpload />} />
            <Route path="trivy" element={<TrivyScan />} />
            <Route path="ml" element={<MLPrediction />} />
            <Route path="reports" element={<Reports />} />
          </Route>
        </Routes>
      </DatasetProvider>
    </AssessmentProvider>
  );
}
