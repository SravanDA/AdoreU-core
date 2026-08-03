"use client"

import { logger } from "@/lib/logger"

import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from "react"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { listResourcesAction } from "@/domains/scheduling/actions/resource.actions"
import { listProductsAction } from "@/domains/catalog/inventory/actions/inventory.actions"
import { listEntitlementBlueprintsAction } from "@/domains/revenue/entitlements/actions/entitlement.actions"
import { toast } from "sonner"

export interface CatalogContextValue {
  customers: any[]
  services: any[]
  staff: any[]
  resources: any[]
  products: any[]
  blueprints: any[]
  loading: boolean
  hasLoaded: boolean
  reloadCatalog: () => Promise<void>
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [staff, setStaff] = useState<any[]>([])
  const [resources, setResources] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [blueprints, setBlueprints] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  
  const hasLoadedRef = useRef(false)

  const reloadCatalog = useCallback(async () => {
    // Prevent double fetch in React Strict Mode
    if (hasLoadedRef.current || loading === true) return;
    
    logger.info("CatalogProvider: Starting reloadCatalog fetch...");
    setLoading(true)
    try {
      // ponytail: Run sequentially to avoid exhausting the DB connection pool in dev
      logger.info("CatalogProvider: Fetching customers...");
      const cRes = await listCustomersAction()
      logger.info("CatalogProvider: Fetching services...");
      const sRes = await listServicesAction({ includeRelations: true, isActive: true })
      logger.info("CatalogProvider: Fetching team members...");
      const tRes = await listTeamMembersAction({ status: "active" })
      logger.info("CatalogProvider: Fetching resources...");
      const rRes = await listResourcesAction()
      logger.info("CatalogProvider: Fetching products...");
      const pRes = await listProductsAction("retail")
      logger.info("CatalogProvider: Fetching blueprints...");
      const eRes = await listEntitlementBlueprintsAction()
      logger.info("CatalogProvider: Fetches completed.");

      if (cRes.success) {
        const cData = (cRes.data as any).customers || []
        setCustomers(cData.map((c: any) => ({
          id: c.id,
          fullName: c.fullName,
          email: c.email,
          phone: c.phone
        })))
      }

      if (sRes.success) {
        const sData = (sRes.data as any).services || []
        setServices(sData.map((s: any) => ({
          id: s.id,
          name: s.name,
          durationMinutes: s.durationMinutes || 60,
          price: Number(s.price || 0),
          category: s.category?.name || "Uncategorized",
          extraTimeType: s.extraTimeType,
          extraTimeMinutes: s.extraTimeMinutes,
          onlineBookingEnabled: s.onlineBookingEnabled,
          commissionEnabled: s.commissionEnabled,
          luxuryTier: s.luxuryTier,
          consultationRequirement: s.consultationRequirement,
          requiresPatchTest: s.requiresPatchTest,
          liabilityWaiverRequired: s.liabilityWaiverRequired,
          taxRate: s.taxRate,
          serviceResources: s.serviceResources,
          serviceProducts: s.serviceProducts,
          staffServices: s.staffServices,
          depositRequired: s.depositRequired,
          depositAmount: Number(s.depositAmount || 0),
        })))
      }

      if (tRes.success) {
        const staffArr = Array.isArray(tRes.data) ? tRes.data : ((tRes.data as any).members || (tRes.data as any).items || [])
        setStaff(staffArr.filter((m: any) => m.roleLegacy === "professional" || m.roleLegacy === "owner" || m.roleLegacy === "admin" || m.roleLegacy === "front_desk"))
      }

      if (rRes.success && rRes.data) {
        setResources(Array.isArray(rRes.data) ? rRes.data : [])
      }

      if (pRes.success) {
        setProducts((pRes.data as any).products || [])
      }

      if (eRes.success) {
        setBlueprints(eRes.data as any[])
      }

    } catch (e) {
      console.error("Failed to load catalog cache", e)
      toast.error("Failed to load catalog data in background")
    } finally {
      setLoading(false)
      hasLoadedRef.current = true
    }
  }, [loading])

  return (
    <CatalogContext.Provider
      value={{
        customers,
        services,
        staff,
        resources,
        products,
        blueprints,
        loading,
        hasLoaded: hasLoadedRef.current,
        reloadCatalog
      }}
    >
      {children}
    </CatalogContext.Provider>
  )
}

export function useCatalog() {
  const context = useContext(CatalogContext)
  if (context === undefined) {
    throw new Error("useCatalog must be used within a CatalogProvider")
  }
  return context
}
