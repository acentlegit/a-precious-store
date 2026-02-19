import React from "react";
import "@google/model-viewer";
import type { Product } from "./types";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": any;
    }
  }
}

export function Product3D({ product, variantLabel }: { product: Product; variantLabel: string }) {
  return (
    <div className="viewerWrap">
      <model-viewer
        class="viewer"
        src={product.threeD.modelUrl}
        poster={product.threeD.posterUrl || undefined}
        environment-image={product.threeD.envImage || undefined}
        ar
        ar-modes="webxr scene-viewer quick-look"
        camera-controls
        auto-rotate
        shadow-intensity="1"
        exposure="1.1"
        alt={product.name}
      ></model-viewer>

      <div className="badgeRow">
        <div className="badge">{variantLabel}</div>
        <div className="badge ghost">Tap AR to place</div>
      </div>
    </div>
  );
}
