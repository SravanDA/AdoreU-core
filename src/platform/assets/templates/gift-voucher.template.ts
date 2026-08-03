import { AssetTemplateConfig } from "../types/asset.types"

// Lavender Heart Template for Gift Vouchers
export const giftVoucherTemplate: AssetTemplateConfig = {
  artworkUrl: "/assets/templates/heart-lavender.png",
  aspectRatio: 1.586,
  zones: [
    {
      key: "TITLE",
      x: "8%",
      y: "10%",
      align: "left",
      fontSize: "14px",
      fontWeight: "600",
      letterSpacing: "0.15em",
      textTransform: "uppercase",
      color: "rgba(255, 255, 255, 0.7)",
    },
    {
      key: "VALUE",
      x: "8%",
      y: "18%",
      align: "left",
      fontSize: "28px",
      fontWeight: "600",
      color: "#ffffff",
    },
    {
      key: "OWNER_NAME",
      x: "8%",
      y: "72%",
      align: "left",
      fontSize: "16px",
      fontWeight: "500",
      color: "#ffffff",
    },
    {
      key: "VALIDITY",
      x: "8%",
      y: "80%",
      align: "left",
      fontSize: "12px",
      fontWeight: "400",
      color: "rgba(255, 255, 255, 0.6)",
    },
    {
      key: "REFERENCE",
      x: "8%",
      y: "88%",
      align: "left",
      fontSize: "10px",
      fontWeight: "400",
      letterSpacing: "0.1em",
      color: "rgba(255, 255, 255, 0.4)",
    },
  ],
  qrZone: {
    x: "80%",
    y: "65%",
    size: "64px",
    color: "#ffffff",
    background: "transparent",
  },
}
