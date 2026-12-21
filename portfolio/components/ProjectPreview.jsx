"use client";

import { useState } from "react";
import Image from "next/image";

export default function ProjectPreview({
  src,
  alt,
  number,
  isCustomPreview = false,
  priority = false,
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="project-preview-frame">
      {!hasError ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 66vw"
          className="project-preview-img"
          priority={priority}
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="project-preview-fallback">
          <span className="font-mono-label" style={{ color: "#FFD0A3" }}>
            PROJECT {number}
          </span>
          <span className="font-heading fw-bold text-white fs-4 mt-1">
            {alt}
          </span>
        </div>
      )}

      <span className="project-number-badge" aria-hidden="true">
        {number}
      </span>

      {isCustomPreview && (
        <span className="project-preview-tag">Interface Preview</span>
      )}
    </div>
  );
}
