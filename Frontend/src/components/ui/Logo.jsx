import React, { useState } from "react";

/**
 * Shared AssetFlow Logo component.
 * Supports two variants:
 * - "full": icon + AssetFlow wordmark (plus optional subtitle)
 * - "compact": icon only (for collapsed sidebar / small spaces)
 */
export const Logo = ({
  variant = "full",
  size = "md",
  showSubtitle = false,
  className = "",
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeMap = {
    sm: { box: "w-8 h-8 rounded-lg", text: "text-base", sub: "text-[10px]" },
    md: { box: "w-9 h-9 rounded-lg", text: "text-base", sub: "text-[10px]" },
    lg: { box: "w-11 h-11 rounded-xl", text: "text-xl", sub: "text-[11px]" },
  };

  const dims = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`${dims.box} bg-emerald-600 flex items-center justify-center overflow-hidden shadow-xs flex-shrink-0 border border-emerald-700/20`}
      >
        {!imgFailed ? (
          <img
            src="/assets/assetflow-logo.jpg"
            alt="AssetFlow"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="w-full h-full"
            aria-hidden="true"
          >
            <rect width="64" height="64" rx="14" fill="#2E7D4F" />
            <rect x="16" y="19" width="18" height="10" rx="3" fill="#FCFCF8" />
            <rect
              x="16"
              y="35"
              width="24"
              height="10"
              rx="3"
              fill="#FCFCF8"
              fillOpacity="0.9"
            />
            <path
              d="M37 24H44L49 29L44 34H37L42 29L37 24Z"
              fill="#F4D35E"
            />
            <circle cx="46" cy="19" r="4" fill="#F4D35E" />
          </svg>
        )}
      </div>

      {variant === "full" && (
        <div className="flex flex-col min-w-0">
          <span
            className={`${dims.text} font-bold tracking-tight text-slate-900 leading-none`}
          >
            Asset<span className="text-emerald-700">Flow</span>
          </span>
          {showSubtitle && (
            <span
              className={`${dims.sub} font-semibold text-slate-400 mt-1 uppercase tracking-wider flex items-center gap-1.5`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Enterprise
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default Logo;
