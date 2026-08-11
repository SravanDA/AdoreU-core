// AdoreU — Sellable Asset Engine Types
// Paradigm: This is a Template Overlay Engine. The code only positions business data over static artwork.

export type SellableAssetType = "membership" | "package" | "prepaid_wallet" | "gift_voucher"

export type AssetStatus = "active" | "expired" | "redeemed" | "paused" | "cancelled"

// Free-form placeholder map. Each sellable type produces its own keys via a resolver.
export type AssetPlaceholders = Record<string, string | number | undefined>

// A zone defines where a single piece of text is positioned on the artwork
export interface TextZone {
  key: string            // placeholder key this zone renders (e.g., "TITLE", "OWNER_NAME")
  x: string              // CSS position (e.g., "5%", "24px")
  y: string
  align: "left" | "center" | "right"
  fontSize: string       // e.g., "1.4rem"
  fontWeight: string     // e.g., "700"
  letterSpacing?: string  // e.g., "0.2em"
  textTransform?: "uppercase" | "none" | "capitalize"
  color: string          // e.g., "var(--surface)"
  maxWidth?: string      // text wrap constraint
}

// A QR zone defines where the QR code is positioned
export interface QrZone {
  x: string
  y: string
  size: string           // e.g., "64px"
  color: string          // QR foreground (e.g., "var(--adu-tint)")
  background: string     // QR background (usually "transparent" or 'var(--foreground)')
}

// Template metadata — lightweight descriptor mapping zones onto an artwork URL
export interface AssetTemplateConfig {
  artworkUrl: string     // path or URL to the static artwork image
  aspectRatio: number    // e.g., 1.586 (credit card ratio)
  zones: TextZone[]
  qrZone: QrZone
}

// Snapshot captured at issuance — permanently stable
export interface AssetSnapshot {
  template: AssetTemplateConfig
  placeholders: AssetPlaceholders
}

// Props for the pure presentational overlay component
export interface AssetCardProps {
  snapshot: AssetSnapshot
  qrValue: string        // URL or reference code the QR encodes
}

// Interface for type-specific placeholder resolvers
export interface PlaceholderResolver {
  type: SellableAssetType
  resolve(entityData: any, ownerName: string, salonName: string, reference: string): AssetPlaceholders
}
