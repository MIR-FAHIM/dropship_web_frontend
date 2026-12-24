import { useEffect } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { X } from "lucide-react";

/** One picture, as large as the screen allows. Click anywhere or press Esc to close. */
export default function ImageViewer({ src, alt = "", onClose }) {
  useEffect(() => {
    // Capture: Esc closes only the picture, not the panel behind it.
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={alt || "Image"} onClick={(e) => { e.stopPropagation(); onClose(); }}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 p-2 sm:p-6">
      <img src={src} alt={alt} className="max-h-full max-w-full object-contain" />
      <button type="button" autoFocus aria-label="Close" className="absolute right-3 top-3 rounded-full bg-black/60 p-2.5 text-white ring-1 ring-white/30 hover:bg-black">
        <X className="h-5 w-5" />
      </button>
    </div>,
    document.body,
  );
}
ImageViewer.propTypes = { src: PropTypes.string.isRequired, alt: PropTypes.string, onClose: PropTypes.func.isRequired };
