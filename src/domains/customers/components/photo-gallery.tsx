"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Camera, Maximize2, SplitSquareHorizontal, Upload, X } from "lucide-react"

type Photo = {
  id: string
  url: string
  date: string
  tags: string[]
  appointmentId?: string
}

export function PhotoGallery({ customerId }: { customerId: string }) {
  const [photos, setPhotos] = useState<Photo[]>([
    { id: "1", url: "https://images.unsplash.com/photo-1595476108010-b4d1f10d5e43?auto=format&fit=crop&q=80&w=400", date: "2024-03-12", tags: ["Before", "Color"] },
    { id: "2", url: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&q=80&w=400", date: "2024-03-12", tags: ["After", "Color", "Balayage"] },
    { id: "3", url: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&q=80&w=400", date: "2023-11-05", tags: ["Before", "Cut"] },
    { id: "4", url: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&q=80&w=400", date: "2023-11-05", tags: ["After", "Cut"] },
  ])

  const [compareMode, setCompareMode] = useState(false)
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([])

  const toggleCompare = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter(pId => pId !== id))
    } else {
      if (selectedForCompare.length < 2) {
        setSelectedForCompare([...selectedForCompare, id])
      }
    }
  }

  if (compareMode && selectedForCompare.length === 2) {
    const p1 = photos.find(p => p.id === selectedForCompare[0])
    const p2 = photos.find(p => p.id === selectedForCompare[1])
    
    return (
      <div className="bg-white fixed inset-0 z-50 flex flex-col p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-white text-base font-medium">Compare Photos</h2>
          <Button variant="ghost" className="text-white hover:bg-adu-tint/[0.08]" onClick={() => { setCompareMode(false); setSelectedForCompare([]) }}>
            <X className="w-6 h-6" />
          </Button>
        </div>
        <div className="flex-1 flex gap-4 overflow-hidden">
          <div className="flex-1 relative rounded-xl overflow-hidden bg-adu-surface flex flex-col items-center justify-center">
            <img src={p1?.url} alt="Photo 1" className="max-h-full max-w-full object-contain" />
            <div className="absolute bottom-4 left-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
              {p1?.date}
            </div>
          </div>
          <div className="flex-1 relative rounded-xl overflow-hidden bg-adu-surface flex flex-col items-center justify-center">
            <img src={p2?.url} alt="Photo 2" className="max-h-full max-w-full object-contain" />
            <div className="absolute bottom-4 left-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
              {p2?.date}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-adu-text">Client Photos</h3>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className={`border-adu-border text-adu-text ${compareMode ? 'bg-adu-surface-hover' : ''}`}
            onClick={() => setCompareMode(!compareMode)}
          >
            <SplitSquareHorizontal className="w-4 h-4 mr-2" />
            {compareMode ? 'Cancel Compare' : 'Compare'}
          </Button>
          <Button className="bg-white text-white hover:bg-white/80">
            <Camera className="w-4 h-4 mr-2" />
            Add Photo
          </Button>
        </div>
      </div>

      {compareMode && (
        <div className="bg-adu-accent/10 text-adu-accent p-3 rounded-xl text-sm border border-adu-accent flex justify-between items-center">
          <span>Select two photos to compare side-by-side. ({selectedForCompare.length}/2 selected)</span>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {photos.map(photo => (
          <div 
            key={photo.id} 
            className={`relative aspect-[3/4] rounded-xl overflow-hidden group cursor-pointer border transition-all ${selectedForCompare.includes(photo.id) ? 'border-white scale-[0.98]' : 'border-transparent'}`}
            onClick={() => compareMode && toggleCompare(photo.id)}
          >
            <img src={photo.url} alt="Client" className="w-full h-full object-cover" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
              <div className="text-white text-xs font-medium mb-1">{photo.date}</div>
              <div className="flex flex-wrap gap-1">
                {photo.tags.map(tag => (
                  <span key={tag} className="text-[10px] bg-adu-tint/20 text-white px-1.5 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {!compareMode && (
              <button className="absolute top-2 right-2 w-10 h-10 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-black/80 transition-all" aria-label="Action">
                <Maximize2 className="w-4 h-4" />
              </button>
            )}

            {selectedForCompare.includes(photo.id) && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="w-6 h-6 bg-white text-white rounded-full flex items-center justify-center font-medium shadow-subtle-2">
                  {selectedForCompare.indexOf(photo.id) + 1}
                </div>
              </div>
            )}
          </div>
        ))}

        <button className="aspect-[3/4] rounded-full border border-dashed border-adu-border flex flex-col items-center justify-center text-adu-text/40 hover:text-adu-text hover:bg-adu-surface-hover transition-colors">
          <Upload className="w-6 h-6 mb-2" />
          <span className="text-sm font-medium">Upload Photos</span>
        </button>
      </div>
    </div>
  )
}
