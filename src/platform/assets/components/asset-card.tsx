import React from "react"
import QRCode from "react-qr-code"
import { AssetCardProps } from "../types/asset.types"
import { cn } from "@/lib/utils"

export function AssetCard({ snapshot, qrValue }: AssetCardProps) {
  const { template, placeholders } = snapshot

  return (
    <div
      className="relative w-full drop-shadow-[0_8px_20px_var(--surface)]"
      style={{
        aspectRatio: template.aspectRatio || 1.586,
      }}
    >
      {/* Background Artwork */}
      <img
        src={template.artworkUrl}
        alt="Asset Background"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Dynamic Text Zones */}
      {template.zones.map((zone, idx) => {
        const textValue = placeholders[zone.key]
        if (textValue === undefined || textValue === null || textValue === "") {
          return null
        }

        return (
          <span
            key={`${zone.key}-${idx}`}
            className="absolute z-10 leading-none truncate"
            style={{
              left: zone.align !== "right" ? zone.x : undefined,
              right: zone.align === "right" ? zone.x : undefined,
              top: zone.y,
              textAlign: zone.align,
              fontSize: zone.fontSize,
              fontWeight: zone.fontWeight,
              letterSpacing: zone.letterSpacing || "normal",
              textTransform: (zone.textTransform as any) || "none",
              color: zone.color,
              maxWidth: zone.maxWidth || "80%",
            }}
          >
            {textValue}
          </span>
        )
      })}

      {/* QR Code Zone */}
      {template.qrZone && qrValue && (
        <div
          className="absolute z-10 bg-adu-surface p-1.5 rounded-md shadow-subtle"
          style={{
            left: template.qrZone.x,
            top: template.qrZone.y,
            width: template.qrZone.size,
            height: template.qrZone.size,
          }}
        >
          <QRCode
            value={qrValue}
            size={256} // intrinsic resolution
            style={{ height: "100%", width: "100%" }}
            bgColor={template.qrZone.background || "transparent"}
            fgColor={template.qrZone.color || "var(--adu-tint)"}
          />
        </div>
      )}
    </div>
  )
}
