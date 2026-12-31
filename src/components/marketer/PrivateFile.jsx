import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ImageViewer from "../freelance/ImageViewer";
import { readPrivateFile } from "../../utils/privateFile.utils";

/** A button that opens a private photo or PDF. path: the API address, e.g. /marketer/documents/5/file */
export default function PrivateFile({ path, label, className = "" }) {
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);
  useEffect(() => () => { if (file) URL.revokeObjectURL(file.url); }, [file]);

  const open = async () => {
    setBusy(true);
    try {
      const blob = await readPrivateFile(path);
      setFile({ url: URL.createObjectURL(blob), pdf: blob.type === "application/pdf" });
    } catch {
      toast.error("Could not open the file.");
    } finally {
      setBusy(false);
    }
  };
  const close = () => setFile(null);

  return (
    <>
      <button type="button" onClick={open} disabled={busy}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 ${className}`}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}{label}
      </button>
      {file && !file.pdf && <ImageViewer src={file.url} alt={label} onClose={close} />}
      {file?.pdf && createPortal(
        <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[1000] flex flex-col bg-black/80 p-2 sm:p-6">
          <div className="flex items-center justify-end gap-2 pb-2">
            <a href={file.url} target="_blank" rel="noreferrer" className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-gray-900">Open in a new tab</a>
            <button type="button" autoFocus onClick={close} className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-gray-900">Close</button>
          </div>
          <iframe src={file.url} title={label} className="min-h-0 w-full flex-1 rounded-lg bg-white" />
        </div>,
        document.body,
      )}
    </>
  );
}
PrivateFile.propTypes = { path: PropTypes.string.isRequired, label: PropTypes.string.isRequired, className: PropTypes.string };
