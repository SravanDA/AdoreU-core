"use client"

import { useWorkspace } from "@/lib/workspace-context"
import { type ReactNode, useState, isValidElement, cloneElement, Children } from "react"
import { ApprovalModal } from "@/platform/identity/components/approval-modal"

interface CapabilityGateProps {
  code: string
  children: ReactNode
  fallback?: ReactNode
  requestApproval?: boolean
  onApprovalGranted?: (token: string) => void
}

export function CapabilityGate({ code, children, fallback = null, requestApproval, onApprovalGranted }: CapabilityGateProps) {
  const { membership } = useWorkspace()
  const [approvalOpen, setApprovalOpen] = useState(false)

  if (membership.isPrimaryOwner) {
    return <>{children}</>
  }

  const hasCapability = membership.capabilities?.includes(code)

  if (!hasCapability) {
    if (requestApproval) {
      // Render children but intercept onClick
      const childArray = Children.toArray(children)
      if (childArray.length === 1 && isValidElement(childArray[0])) {
        const child = childArray[0] as React.ReactElement<any>
        return (
          <>
            {cloneElement(child, {
              onClick: (e: any) => {
                e.preventDefault()
                e.stopPropagation()
                setApprovalOpen(true)
              }
            })}
            <ApprovalModal 
              action={code} 
              open={approvalOpen} 
              onOpenChange={setApprovalOpen} 
              onApproved={(token) => {
                if (onApprovalGranted) onApprovalGranted(token)
                // Optionally execute the original onClick here, but it's safer 
                // if the parent provides an onApprovalGranted callback.
              }}
            />
          </>
        )
      }

      // If multiple children or non-element, wrap in a div
      return (
        <>
          <div onClickCapture={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setApprovalOpen(true)
          }}>
            <div className="opacity-50 pointer-events-none">
              {children}
            </div>
          </div>
          <ApprovalModal 
            action={code} 
            open={approvalOpen} 
            onOpenChange={setApprovalOpen} 
            onApproved={(token) => {
              if (onApprovalGranted) onApprovalGranted(token)
            }}
          />
        </>
      )
    }

    return <>{fallback}</>
  }

  return <>{children}</>
}
