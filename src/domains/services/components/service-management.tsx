"use client"

// AdoreU — Service Management
// CRUD for services and categories within Workspace tab.

import { useState, useEffect, useCallback } from "react"
import {
  listServicesAction,
  createServiceAction,
  deleteServiceAction,
  listCategoriesAction,
  createCategoryAction,
} from "../actions/service.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ServiceOperatingProfile } from "./service-operating-profile"

interface ServiceItem {
  id: string
  name: string
  description: string | null
  durationMinutes: number
  price: unknown
  isActive: boolean
  category: { id: string; name: string } | null
}

interface Category {
  id: string
  name: string
  _count: { services: number }
}

export function ServiceManagement() {
  const [services, setServices] = useState<ServiceItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [addServiceOpen, setAddServiceOpen] = useState(false)
  const [addCategoryOpen, setAddCategoryOpen] = useState(false)
  
  // Operating Profile
  const [profileOpen, setProfileOpen] = useState(false)
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)

  // Service form
  const [sName, setSName] = useState("")
  const [sDuration, setSDuration] = useState("60")
  const [sPrice, setSPrice] = useState("")
  const [sCategory, setSCategory] = useState("none")
  const [sDescription, setSDescription] = useState("")
  const [creating, setCreating] = useState(false)

  // Category form
  const [cName, setCName] = useState("")
  const [creatingCat, setCreatingCat] = useState(false)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    const [svcResult, catResult] = await Promise.all([
      listServicesAction({}),
      listCategoriesAction(),
    ])
    if (svcResult.success) setServices((svcResult.data as { services: ServiceItem[] }).services)
    if (catResult.success) setCategories(catResult.data as Category[])
    setLoading(false)
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  async function handleCreateService() {
    if (!sName || !sPrice) return
    setCreating(true)
    const result = await createServiceAction({
      name: sName,
      durationMinutes: parseInt(sDuration) || 60,
      price: parseFloat(sPrice) || 0,
      description: sDescription || undefined,
      categoryId: sCategory !== "none" ? sCategory : undefined,
    })
    setCreating(false)
    if (result.success) {
      setAddServiceOpen(false)
      setSName("")
      setSDuration("60")
      setSPrice("")
      setSCategory("none")
      setSDescription("")
      fetchAll()
    }
  }

  async function handleCreateCategory() {
    if (!cName) return
    setCreatingCat(true)
    const result = await createCategoryAction({ name: cName })
    setCreatingCat(false)
    if (result.success) {
      setAddCategoryOpen(false)
      setCName("")
      fetchAll()
    }
  }

  async function handleDelete(id: string) {
    await deleteServiceAction(id)
    fetchAll()
  }

  // Group by category
  const grouped = new Map<string, ServiceItem[]>()
  grouped.set("_uncategorized", [])
  categories.forEach((c) => grouped.set(c.id, []))
  services.forEach((s) => {
    const key = s.category?.id || "_uncategorized"
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(s)
  })

  return (
    <div className="w-full flex flex-col h-full">
      <div className="flex items-center justify-between px-8 md:px-12 py-8 border-b border-white/[0.08] bg-white/[0.01]">
        <div>
          <h1 className="text-[28px] text-white font-medium tracking-tight">Services</h1>
          <p className="text-adu-text-secondary text-[12px] uppercase tracking-widest font-bold mt-2">
            {services.length} service{services.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => setAddCategoryOpen(true)}
            variant="outline"
            className="border-white/[0.08] text-white bg-transparent rounded-none h-12 px-6 text-[12px] uppercase tracking-wider font-bold hover:bg-white/[0.04]"
          >
            + Category
          </Button>
          <Button
            onClick={() => setAddServiceOpen(true)}
            className="bg-white text-black hover:bg-gray-200 rounded-none h-12 px-6 text-[12px] uppercase tracking-wider font-bold transition-colors shadow-none"
          >
            + Add Service
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col relative overflow-hidden">
          {[1, 2].map(catIndex => (
            <div key={catIndex}>
              <div className="h-3 w-24 bg-white/[0.05] rounded-none mb-4 ml-8 md:ml-12 mt-8" />
              <div className="flex flex-col">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-6 px-8 md:px-12 py-6 border-b border-white/[0.04]">
                    <div className="w-2 h-2 rounded-none bg-white/[0.05] adu-shimmer" />
                    <div className="flex-1 min-w-0">
                      <div className="h-4 w-40 bg-white/[0.06] rounded-none mb-1 adu-shimmer" />
                      <div className="h-3 w-64 bg-white/[0.04] rounded-none adu-shimmer" />
                    </div>
                    <div className="h-4 w-12 bg-white/[0.05] rounded-none adu-shimmer" />
                    <div className="h-4 w-16 bg-white/[0.06] rounded-none adu-shimmer" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-32 gap-3">
          <p className="text-adu-text-secondary text-[14px]">No services yet</p>
          <Button onClick={() => setAddServiceOpen(true)} variant="outline" className="rounded-none border-white/[0.08] text-[13px]">
            Add your first service
          </Button>
        </div>
      ) : (
        <div className="flex flex-col">
          {Array.from(grouped.entries()).map(([catId, catServices]) => {
            if (catServices.length === 0) return null
            const category = categories.find((c) => c.id === catId)
            return (
              <div key={catId}>
                {catId !== "_uncategorized" && category && (
                  <p className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-4 px-8 md:px-12 mt-8">
                    {category.name}
                  </p>
                )}
                {catId === "_uncategorized" && catServices.length > 0 && categories.length > 0 && (
                  <p className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-4 px-8 md:px-12 mt-8">
                    Uncategorized
                  </p>
                )}
                <div className="flex flex-col">
                  {catServices.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => {
                        setSelectedServiceId(s.id)
                        setProfileOpen(true)
                      }}
                      className="flex items-center gap-6 px-8 md:px-12 py-6 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors cursor-pointer group"
                    >
                      <div className={`w-2 h-2 rounded-none ${s.isActive ? "bg-adu-positive" : "bg-adu-text-muted"}`} />

                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium text-white">{s.name}</p>
                        {s.description && <p className="text-[12px] text-adu-text-muted truncate">{s.description}</p>}
                      </div>

                      <span className="text-[13px] text-adu-text-secondary w-16 text-right">
                        {s.durationMinutes} min
                      </span>

                      <span className="text-[14px] font-medium text-white w-24 text-right">
                        ₹{Number(s.price).toLocaleString("en-IN")}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(s.id)
                        }}
                        className="opacity-0 group-hover:opacity-100 text-[11px] text-adu-critical/60 hover:text-adu-critical transition-opacity font-bold uppercase tracking-widest"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add Service Dialog */}
      <Dialog open={addServiceOpen} onOpenChange={setAddServiceOpen}>
        <DialogContent className="bg-adu-background border-adu-border rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-white">Add Service</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Service Name *</Label>
              <Input value={sName} onChange={(e) => setSName(e.target.value)} placeholder="e.g. Haircut, Facial" className="bg-adu-surface border-0 h-11 text-white rounded-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-[12px] text-adu-text-secondary mb-2 block">Duration (min) *</Label>
                <Input type="number" value={sDuration} onChange={(e) => setSDuration(e.target.value)} className="bg-adu-surface border-0 h-11 text-white rounded-none" />
              </div>
              <div>
                <Label className="text-[12px] text-adu-text-secondary mb-2 block">Price (₹) *</Label>
                <Input type="number" value={sPrice} onChange={(e) => setSPrice(e.target.value)} placeholder="500" className="bg-adu-surface border-0 h-11 text-white rounded-none" />
              </div>
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Category</Label>
              <Select value={sCategory} onValueChange={(v) => v && setSCategory(v)}>
                <SelectTrigger className="bg-adu-surface border-0 h-11 text-white rounded-none"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border rounded-none">
                  <SelectItem value="none">No Category</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Description</Label>
              <Input value={sDescription} onChange={(e) => setSDescription(e.target.value)} placeholder="Optional description" className="bg-adu-surface border-0 h-11 text-white rounded-none" />
            </div>
            <Button
              onClick={handleCreateService}
              disabled={!sName || !sPrice || creating}
              className="w-full bg-adu-lavender/80 text-adu-text-inverse hover:bg-adu-lavender rounded-none h-11 text-[13px] font-semibold"
            >
              {creating ? "Creating…" : "Add Service"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Category Dialog */}
      <Dialog open={addCategoryOpen} onOpenChange={setAddCategoryOpen}>
        <DialogContent className="bg-adu-background border-adu-border rounded-none max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-white">New Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Category Name *</Label>
              <Input value={cName} onChange={(e) => setCName(e.target.value)} placeholder="e.g. Hair, Skin, Nails" className="bg-adu-surface border-0 h-11 text-white rounded-none" />
            </div>
            <Button
              onClick={handleCreateCategory}
              disabled={!cName || creatingCat}
              className="w-full bg-adu-lavender/80 text-adu-text-inverse hover:bg-adu-lavender rounded-none h-11 text-[13px] font-semibold"
            >
              {creatingCat ? "Creating…" : "Create Category"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ServiceOperatingProfile
        open={profileOpen}
        onOpenChange={(open) => {
          setProfileOpen(open)
          if (!open) {
            setSelectedServiceId(null)
            fetchAll()
          }
        }}
        serviceId={selectedServiceId}
      />
    </div>
  )
}
