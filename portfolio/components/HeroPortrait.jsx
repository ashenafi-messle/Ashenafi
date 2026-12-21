"use client";

import { useState } from "react";
import { siteConfig } from "@/data/portfolio";

export default function HeroPortrait() {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="hero-portrait-ring">
      <div className="hero-portrait-inner">
        {!imageError ? (
          <img
            src={siteConfig.portraitPath}
            alt={siteConfig.fullName}
            onError={() => setImageError(true)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <div
            className="w-100 h-100 d-flex flex-column align-items-center justify-content-center text-center"
            style={{
              background:
                "linear-gradient(145deg, #2D221D 0%, #171513 100%)",
              color: "#FFF8ED",
            }}
          >
            <span
              className="font-heading fw-bold"
              style={{ fontSize: "clamp(2.2rem, 4vw, 3rem)", letterSpacing: "-0.04em" }}
            >
              AM
            </span>
            <span
              className="font-mono-label"
              style={{ fontSize: "0.62rem", color: "#FFD0A3", opacity: 0.9 }}
            >
              Add portrait.jpg
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
