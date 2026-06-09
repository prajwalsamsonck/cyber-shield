import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDataset } from "../context/DatasetContext.jsx";
import { parseCsvPreview } from "../utils/csv.js";

export default function DatasetUpload() {
  const { setDataset } = useDataset();
  const [fileName, setFileName] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [previewRows, setPreviewRows] = useState([]);
  const [drag, setDrag] = useState(false);

  const applyFile = useCallback(
    (file) => {
      if (!file || !file.name.toLowerCase().endsWith(".csv")) {
        return;
      }
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || "");
        const { headers: h, rows: r } = parseCsvPreview(text, 5);
        setHeaders(h);
        setPreviewRows(r);
        // Share full first 5 rows with dashboard context
        setDataset({ fileName: file.name, headers: h, rows: r });
      };
      reader.readAsText(file);
    },
    [setDataset]
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files?.[0];
    applyFile(f);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-100">Upload Dataset</h2>
        <p className="text-sm text-slate-500">
          Drag a training CSV here. We preview the first 5 rows only in the browser.
        </p>
      </div>

      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        animate={{ scale: drag ? 1.01 : 1, borderColor: drag ? "rgba(34,211,238,0.45)" : "rgba(255,255,255,0.08)" }}
        className="glass-panel flex cursor-pointer flex-col items-center justify-center border-2 border-dashed px-6 py-16 transition-colors"
      >
        <input
          type="file"
          accept=".csv"
          className="hidden"
          id="csv-input"
          onChange={(e) => applyFile(e.target.files?.[0])}
        />
        <label htmlFor="csv-input" className="cursor-pointer text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Drop CSV file
          </p>
          <p className="mt-2 text-sm text-slate-500">or click to browse</p>
        </label>
      </motion.div>

      <AnimatePresence>
        {fileName && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-panel p-5"
          >
            <p className="text-xs uppercase tracking-wider text-slate-500">Selected file</p>
            <p className="mt-1 font-mono text-cyan-200">{fileName}</p>
            <h3 className="mt-6 font-display text-xs font-semibold uppercase tracking-widest text-slate-400">
              First 5 rows
            </h3>
            <div className="mt-3 overflow-x-auto rounded-lg border border-white/5">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-950/60 text-xs uppercase text-slate-500">
                    {headers.map((h) => (
                      <th key={h} className="px-3 py-2 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, i) => (
                    <tr key={i} className="border-t border-white/5 hover:bg-white/[0.02]">
                      {row.map((c, j) => (
                        <td key={j} className="px-3 py-2 font-mono text-slate-300">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
