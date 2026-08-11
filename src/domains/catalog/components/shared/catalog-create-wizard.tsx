"use client"

import { ReactNode, useState, useEffect } from "react"

import { ChevronRight, ChevronLeft, X, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

export interface WizardStep {
  id: string
  title: string
  description?: string
  content: ReactNode
  isValid: boolean
}

export interface CatalogCreateWizardProps {
  title: string
  steps: WizardStep[]
  onComplete: () => Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  saveDraft?: () => void
}

export function CatalogCreateWizard({
  title,
  steps,
  onComplete,
  onCancel,
  isSubmitting = false,
  saveDraft,
}: CatalogCreateWizardProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const currentStep = steps[currentStepIndex]
  const isLastStep = currentStepIndex === steps.length - 1

  // Autosave draft every 30 seconds if available
  useEffect(() => {
    if (!saveDraft) return
    const timer = setInterval(() => {
      saveDraft()
    }, 30000)
    return () => clearInterval(timer)
  }, [saveDraft])

  const handleNext = () => {
    if (currentStep.isValid && !isLastStep) {
      setCurrentStepIndex((prev) => prev + 1)
    }
  }

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1)
    }
  }

  return (
    <Sheet open={true} onOpenChange={(val) => !val && onCancel()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full"
      >
        <div className="flex h-full bg-adu-background border-l border-adu-border shadow-sm w-full max-w-[900px]">
          
          {/* Sidebar Steps */}
          <div className="w-[280px] border-r border-adu-border bg-adu-background/50 p-8 shrink-0 hidden md:block">
            <h2 className="text-base font-medium text-adu-text mb-8">{title}</h2>
            <div className="space-y-6">
              {steps.map((step, index) => {
                const isPast = index < currentStepIndex
                const isCurrent = index === currentStepIndex
                
                return (
                  <div key={step.id} className="flex items-start gap-4">
                    <div className="flex flex-col items-center mt-1">
                      <div
                        className={cn(
                          "w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-colors",
                          isCurrent
                            ? "bg-adu-zoom text-adu-background"
                            : isPast
                            ? "bg-adu-surface0 text-adu-text"
                            : "bg-adu-surface text-adu-text-muted border border-adu-border"
                        )}
                      >
                        {index + 1}
                      </div>
                      {index !== steps.length - 1 && (
                        <div
                          className={cn(
                            "w-px h-6 mt-2 transition-colors",
                            isPast ? "bg-adu-zoom/50" : "bg-adu-border"
                          )}
                        />
                      )}
                    </div>
                    <div className="flex flex-col pt-1.5">
                      <span
                        className={cn(
                          "text-sm font-medium transition-colors",
                          isCurrent ? "text-adu-text" : isPast ? "text-adu-text" : "text-adu-text-muted"
                        )}
                      >
                        {step.title}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Form Content Area */}
          <div className="flex-1 flex flex-col min-w-0 bg-adu-surface">
            {/* Header / Top actions */}
            <div className="flex items-center justify-between px-8 py-5 border-b border-adu-border shrink-0 bg-adu-surface sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <span className="text-caption1 text-adu-text-secondary uppercase tracking-tight font-medium">
                  Step {currentStepIndex + 1} of {steps.length}
                </span>
              </div>
              <div className="flex items-center gap-4">
                {saveDraft && (
                  <Button variant="ghost" size="sm" onClick={saveDraft} className="text-adu-text-secondary hover:text-adu-text"> 
                    <Save className="w-4 h-4 mr-2" />
                    Save Draft
                  </Button>
                )}
                <button 
                  onClick={onCancel} 
                  className="w-10 h-10 rounded-full border border-adu-border flex items-center justify-center hover:bg-adu-surface-hover transition-colors shrink-0 text-adu-text"
                > 
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10">
              <div className="max-w-2xl mx-auto">
                <h3 className="text-xl tracking-tight font-medium text-adu-text mb-2 tracking-tight">{currentStep.title}</h3>
                {currentStep.description && (
                  <p className="text-lg text-adu-text-secondary mb-10">{currentStep.description}</p>
                )}
                
                <div key={currentStep.id} className="animate-in fade-in slide-in-from-right-4 duration-500">
                  {currentStep.content}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-adu-border flex items-center justify-between bg-adu-surface shrink-0">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStepIndex === 0 || isSubmitting}
                className="h-10 px-6 rounded-full border-adu-border hover:bg-adu-surface-hover text-adu-text" 
              > 
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              
              {isLastStep ? (
                <Button
                  variant="default"
                  onClick={onComplete}
                  disabled={!currentStep.isValid || isSubmitting}
                  className="h-10 px-8 rounded-full bg-adu-zoom hover:bg-adu-zoom/90 text-adu-background font-medium shadow-[0_0_20px_color-mix(in srgb, var(--adu-tint) 15%, transparent)] transition-all hover:scale-[1.02]" 
                > 
                  Complete Setup 
                </Button> 
              ) : ( 
                <Button 
                  variant="default" 
                  onClick={handleNext} 
                  disabled={!currentStep.isValid} 
                  className="h-10 px-8 rounded-full bg-adu-text hover:bg-adu-text/90 text-adu-background font-medium" 
                > 
                  Continue 
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
