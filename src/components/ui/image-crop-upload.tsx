"use client"

// AdoreU — Image Crop Upload Component
// Design: Minimal. Click-to-upload. Opens a premium modal to pinch/zoom/crop into a perfect circle.
// Requires: react-easy-crop

import { useState, useRef, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Camera, X } from "lucide-react"
import { cn } from "@/lib/utils"
import Cropper from "react-easy-crop"
import { Dialog, DialogContent } from "@/components/ui/dialog"

interface ImageCropUploadProps {
  currentUrl?: string | null
  fallbackText?: string
  onUploaded: (url: string) => void
  storagePath: string
  bucket?: string
  size?: "sm" | "md" | "lg" | "xl"
  editable?: boolean
  className?: string
  onRemove?: () => void
}

const SIZE_MAP = {
  sm: "w-5 h-5 text-[10px]",
  md: "w-6 h-6 text-[12px]",
  lg: "w-5 h-5 text-[16px]",
  xl: "w-24 h-24 text-[20px]",
}

const CAMERA_SIZE_MAP = {
  sm: "w-3 h-3",
  md: "w-3.5 h-3.5",
  lg: "w-4 h-4",
  xl: "w-5 h-5",
}

function getCroppedImg(imageSrc: string, pixelCrop: any): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.src = imageSrc
    image.crossOrigin = "anonymous"
    image.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = pixelCrop.width
      canvas.height = pixelCrop.height
      const ctx = canvas.getContext("2d")
      if (!ctx) return reject("No 2d context")

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      )

      canvas.toBlob((blob) => {
        if (!blob) return reject("Canvas empty")
        resolve(blob)
      }, "image/webp", 0.9)
    }
    image.onerror = (err) => reject(err)
  })
}

export function ImageCropUpload({
  currentUrl,
  fallbackText = "?",
  onUploaded,
  storagePath,
  bucket = "avatars",
  size = "md",
  editable = true,
  className,
  onRemove,
}: ImageCropUploadProps) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Cropper state
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null)

  const displayUrl = currentUrl
  const initials = fallbackText
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      const validTypes = ["image/jpeg", "image/png", "image/webp"]
      if (!validTypes.includes(file.type)) return
      if (file.size > 5 * 1024 * 1024) return

      const reader = new FileReader()
      reader.addEventListener("load", () => {
        setImageSrc(reader.result?.toString() || null)
      })
      reader.readAsDataURL(file)
    }
    // Reset input so the same file can be selected again
    if (inputRef.current) inputRef.current.value = ""
  }

  const onCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const handleSaveCrop = async () => {
    if (!imageSrc || !croppedAreaPixels) return

    try {
      setUploading(true)
      setImageSrc(null) // Close modal immediately to show loader
      const blob = await getCroppedImg(imageSrc, croppedAreaPixels)

      const supabase = createClient()
      const filePath = `${storagePath}.webp`

      const { error } = await supabase.storage
        .from(bucket)
        .upload(filePath, blob, {
          cacheControl: "3600",
          upsert: true,
          contentType: "image/webp"
        })

      if (error) {
        console.error("Upload failed:", error)
        return
      }

      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath)

      if (urlData?.publicUrl) {
        // Force refresh by appending timestamp
        onUploaded(`${urlData.publicUrl}?t=${Date.now()}`)
      }
    } catch (err) {
      console.error("Upload error:", err)
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <div className={cn("relative group", className)}>
        <button
          type="button"
          disabled={!editable || uploading}
          className={cn("rounded-full flex items-center justify-center overflow-hidden transition-all", "border border-adu-border", SIZE_MAP[size], editable && "cursor-pointer hover:border-adu-border", !displayUrl && "bg-adu-background", className )} > {uploading ? ( <Loader2 className="w-4 h-4 text-adu-text-muted animate-spin" />
          ) : displayUrl ? (
            <img
              src={displayUrl}
              alt={fallbackText}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-medium text-adu-text-secondary">{initials}</span>
          )}
        </button>

        {editable && !uploading && (size === "lg" || size === "xl") && (
          <div className="absolute inset-0 rounded-full flex items-center justify-center bg-adu-background/40 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <Camera className={cn("text-adu-text", CAMERA_SIZE_MAP[size])} />
          </div>
        )}

        {editable && displayUrl && onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
            className="absolute top-0 right-0 bg-adu-critical/80 hover:bg-adu-critical text-adu-text rounded-full p-1  z-10 transition-colors"
            title="Remove Photo"
          >
            <X className="w-3 h-3" />
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={!editable || uploading}
          title="Upload Photo"
        />
      </div>

      <Dialog open={!!imageSrc} onOpenChange={(open) => !open && setImageSrc(null)}>
        <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden bg-adu-background border-adu-border rounded-[12px]">
          <div className="p-4 border-b border-adu-border flex items-center justify-between">
            <h3 className="text-[12px] uppercase tracking-tight font-medium text-adu-text">Crop Image</h3>
            <button onClick={() => setImageSrc(null)} className="text-adu-text-muted hover:text-adu-text">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative w-full h-[300px] bg-adu-background">
            {imageSrc && (
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            )}
          </div>
          
          <div className="p-4 flex items-center justify-between gap-4">
            <input
              type="range"
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              aria-labelledby="Zoom"
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full h-1 bg-adu-surface-hover rounded-[16px] appearance-none cursor-pointer"
            />
            <button
              onClick={handleSaveCrop}
              className="h-10 px-4 flex items-center justify-center bg-adu-neon text-white border-transparent text-[11px] font-medium uppercase tracking-tight rounded-[12px] shrink-0 !"
            >
              Save
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
