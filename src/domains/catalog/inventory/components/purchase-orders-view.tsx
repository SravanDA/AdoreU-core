"use client"

import { useEffect, useState, useCallback } from "react"
import { listPurchaseOrdersAction, submitPurchaseOrderAction, receivePurchaseOrderAction, createPurchaseOrderAction } from "../actions/purchase-order.actions"
import { listProductsAction } from "../actions/inventory.actions"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2, Plus, Edit, PackageCheck, Send } from "lucide-react"
import { cn } from "@/lib/utils"

export function PurchaseOrdersView() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await listPurchaseOrdersAction()
    if (result.success) setOrders(result.data)
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const handleSubmit = async (id: string) => {
    setProcessingId(id)
    await submitPurchaseOrderAction(id)
    await loadData()
    setProcessingId(null)
  }

  const handleReceive = async (id: string) => {
    setProcessingId(id)
    await receivePurchaseOrderAction(id)
    await loadData()
    setProcessingId(null)
  }

  const columns: DataTableColumn<any>[] = [
    {
      id: "orderNumber",
      header: "PO Number",
      accessorKey: "orderNumber",
      cell: (row) => <span className="font-medium">{row.orderNumber}</span>
    },
    {
      id: "supplierName",
      header: "Supplier",
      accessorKey: "supplierName",
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      cell: (row) => (
        <span className={cn(
          "text-micro font-medium px-2 py-0.5 rounded border",
          row.status === "draft" && "text-gray-400 bg-gray-400/10 border-gray-400/20",
          row.status === "ordered" && "text-amber-400 bg-amber-400/10 border-amber-400/20",
          row.status === "received" && "text-green-400 bg-green-400/10 border-green-400/20"
        )}>
          {row.status.toUpperCase()}
        </span>
      )
    },
    {
      id: "totalAmount",
      header: "Total",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => <CurrencyDisplay amount={Number(row.totalAmount)} className="text-sm font-semibold" />
    },
    {
      id: "actions",
      header: "",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => {
        const isProcessing = processingId === row.id
        return (
          <div className="flex justify-end gap-2">
            {row.status === "draft" && (
              <Button size="sm" variant="outline" disabled={isProcessing} onClick={() => handleSubmit(row.id)}>
                {isProcessing ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Send className="w-3 h-3 mr-1" /> Submit</>}
              </Button>
            )}
            {row.status === "ordered" && (
              <Button size="sm" variant="outline" disabled={isProcessing} onClick={() => handleReceive(row.id)}>
                {isProcessing ? <Loader2 className="w-3 h-3 animate-spin" /> : <><PackageCheck className="w-3 h-3 mr-1" /> Receive</>}
              </Button>
            )}
          </div>
        )
      }
    }
  ]

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-adu-text-muted" /></div>

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-body1 font-medium">Purchase Orders</h2>
        {/* Simplified PO creation button for MVP/demo */}
        <Button onClick={async () => {
          // Just an MVP stub to quickly create a draft PO 
          const prods = await listProductsAction()
          if (prods.success && prods.data && (prods.data as any[]).length > 0) {
            const p = (prods.data as any[])[0]
            await createPurchaseOrderAction("Acme Supplier", [{ productId: p.id, quantityOrdered: 10, unitCost: 15.00 }])
            loadData()
          }
        }}>
          <Plus className="w-4 h-4 mr-2" />
          Create Test PO
        </Button>
      </div>

      <div className="border border-adu-border bg-adu-surface rounded-[16px] overflow-hidden">
        <DataTable columns={columns} data={orders} keyAccessor={(row) => row.id} />
      </div>
    </div>
  )
}
