// src/components/ImagePreview.jsx
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useState } from "react";

const ImagePreview = ({ images, currentIndex, setCurrentIndex, onClose }) => {
  const [zoom, setZoom] = useState(false);
  const total = images.length;

  const prev = () => {
    setZoom(false);
    setCurrentIndex((currentIndex - 1 + total) % total);
  };
  const next = () => {
    setZoom(false);
    setCurrentIndex((currentIndex + 1) % total);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [currentIndex]);

  return (
    <div className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center" onClick={onClose}>
      {/* Close button */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        aria-label="Close image preview"
        className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition z-10 cursor-pointer"
      >
        <X size={22} />
      </button>

      {/* Navigation arrows */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); prev(); }}
        aria-label="Previous image"
        className="absolute left-3 md:left-8 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition z-10 cursor-pointer"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); next(); }}
        aria-label="Next image"
        className="absolute right-3 md:right-8 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition z-10 cursor-pointer"
      >
        <ChevronRight size={24} />
      </button>

      {/* Image container with zoom toggle */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`transition-all duration-300 ${
          zoom ? "w-[95vw] h-[90vh]" : "w-auto max-w-[85vw] max-h-[85vh]"
        }`}
      >
        <img
          src={images[currentIndex]}
          alt="Preview"
          className="w-full h-full object-contain rounded-lg"
        />
      </div>

      {/* Zoom toggle + counter */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full text-white text-sm">
        <button onClick={() => setZoom(!zoom)} className="flex items-center gap-1 hover:text-indigo-300 transition">
          {zoom ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
          {zoom ? "Normal" : "Zoom"}
        </button>
        <span className="border-l border-white/30 mx-1"></span>
        <span>
          {currentIndex + 1} / {total}
        </span>
      </div>
    </div>
  );
};

export default ImagePreview;
