// AdoreU — DataTable Component (Fresha 2.0)
// Design: Dark-themed data table matching Fresha's clean table style.
// Features: Sortable columns, checkbox selection, pagination, loading states.

"use client"

import { useState, useMemo } from "react"
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface DataTableColumn<T> {
  id: string
  header: string
  accessorKey?: keyof T
  cell?: (row: T) => React.ReactNode
  sortable?: boolean
  className?: string
  headerClassName?: string
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  keyAccessor: (row: T) => string
  selectable?: boolean
  selectedIds?: Set<string>
  onSelectionChange?: (ids: Set<string>) => void
  onRowClick?: (row: T) => void
  loading?: boolean
  emptyMessage?: string
  emptyState?: React.ReactNode
  pageSize?: number
  className?: string
}

export function DataTable<T>({
  columns,
  data,
  keyAccessor,
  selectable = false,
  selectedIds,
  onSelectionChange,
  onRowClick,
  loading = false,
  emptyMessage = "No data",
  emptyState,
  pageSize = 25,
  className,
}: DataTableProps<T>) {
  const [sortColumn, setSortColumn] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [currentPage, setCurrentPage] = useState(0)

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortColumn) return data
    const col = columns.find((c) => c.id === sortColumn)
    if (!col?.accessorKey) return data

    return [...data].sort((a, b) => {
      const aVal = a[col.accessorKey!]
      const bVal = b[col.accessorKey!]
      if (aVal == null && bVal == null) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1
      return 0
    })
  }, [data, sortColumn, sortDir, columns])

  // Paginate
  const totalPages = Math.ceil(sortedData.length / pageSize)
  const paginatedData = sortedData.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize
  )

  function handleSort(colId: string) {
    if (sortColumn === colId) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortColumn(colId)
      setSortDir("asc")
    }
  }

  function handleSelectAll() {
    if (!onSelectionChange) return
    const allIds = new Set(paginatedData.map(keyAccessor))
    const allSelected = paginatedData.every((row) => selectedIds?.has(keyAccessor(row)))
    if (allSelected) {
      onSelectionChange(new Set())
    } else {
      onSelectionChange(allIds)
    }
  }

  function handleSelectRow(id: string) {
    if (!onSelectionChange || !selectedIds) return
    const next = new Set(selectedIds)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    onSelectionChange(next)
  }

  return (
    <div className={cn("w-full border border-adu-border bg-adu-surface rounded-[24px] overflow-hidden", className)}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-adu-border bg-adu-surface">
              {selectable && (
                <th className="w-10 px-6 py-5">
                  <input
                    type="checkbox"
                    checked={paginatedData.length > 0 && paginatedData.every((row) => selectedIds?.has(keyAccessor(row)))}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-adu-border bg-transparent accent-white"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={cn(
                    "text-left text-[11px] font-semibold uppercase tracking-wider text-adu-text-muted px-6 py-5",
                    col.sortable && "cursor-pointer select-none hover:text-adu-text transition-colors",
                    col.headerClassName
                  )}
                  onClick={() => col.sortable && handleSort(col.id)}
                >
                  <div className="flex items-center gap-1">
                    {col.header}
                    {col.sortable && (
                      <span className="inline-flex">
                        {sortColumn === col.id ? (
                          sortDir === "asc" ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )
                        ) : (
                          <ChevronsUpDown className="w-3 h-3 opacity-30" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              // Skeleton rows
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`skel-${i}`} className="border-b border-adu-border last:border-b-0">
                  {selectable && (
                    <td className="px-6 py-5">
                      <div className="w-4 h-4 adu-shimmer rounded" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.id} className="px-6 py-5">
                      <div className="h-4 adu-shimmer rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginatedData.length === 0 ? (
              emptyState ? (
                <tr>
                  <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-12">
                    {emptyState}
                  </td>
                </tr>
              ) : (
                <tr>
                  <td
                    colSpan={columns.length + (selectable ? 1 : 0)}
                    className="text-center text-sm text-adu-text-muted py-12"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              )
            ) : (
              paginatedData.map((row) => {
                const id = keyAccessor(row)
                const isSelected = selectedIds?.has(id)

                return (
                  <tr
                    key={id}
                    onClick={() => onRowClick?.(row)}
                    className={cn(
                      "border-b border-adu-border transition-all duration-200 last:border-b-0",
                      onRowClick && "cursor-pointer hover:bg-adu-surface-hover",
                      isSelected && "bg-adu-surface"
                    )}
                  >
                    {selectable && (
                      <td className="w-10 px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectRow(id)}
                          className="w-4 h-4 rounded border-adu-border bg-transparent accent-white"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.id}
                        className={cn(
                          "px-6 py-4 text-sm text-adu-text",
                          col.className
                        )}
                      >
                        {col.cell
                          ? col.cell(row)
                          : col.accessorKey
                          ? String(row[col.accessorKey] ?? "")
                          : null}
                      </td>
                    ))}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-4 border-t border-adu-border bg-adu-surface">
          <p className="text-xs text-adu-text-muted">
            Showing {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, sortedData.length)} of {sortedData.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="w-8 h-8 flex items-center justify-center rounded-[20px] text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-adu-text-secondary px-2">
              {currentPage + 1} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage >= totalPages - 1}
              className="w-8 h-8 flex items-center justify-center rounded-[20px] text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
