"use client"

import { ReactNode, useState, useEffect } from "react"

import { ChevronRight, ChevronLeft, X, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-adu-background/80 backdrop-blur-sm">
      <div
       
       
       
        className="w-full max-w-4xl h-[85vh] bg-[#141414] border border-adu-border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-adu-border shrink-0 bg-adu-surface">
          <div>
            <h2 className="text-xl font-medium text-adu-text">{title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-caption1 text-adu-text-secondary">
                Step {currentStepIndex + 1} of {steps.length}: {currentStep.title}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {saveDraft && (
              <Button variant="ghost" size="sm" onClick={saveDraft} className="/60 hover:"> <Save className="w-4 h-4 mr-2" />
                Save Draft
              </Button>
            )}
            <Button onClick={onCancel} className="/60 transition-colors"> <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Steps */}
          <div className="w-64 border-r border-adu-border bg-adu-surface/50 p-6 shrink-0 hidden md:block">
            <div className="space-y-6">
              {steps.map((step, index) => {
                const isPast = index < currentStepIndex
                const isCurrent = index === currentStepIndex
                
                return (
                  <div key={step.id} className="flex items-start gap-4">
                    <div className="flex flex-col items-center mt-1">
                      <div
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-colors",
                          isCurrent
                            ? "bg-adu-zoom text-adu-text"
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
                            "w-px h-10 mt-2 transition-colors",
                            isPast ? "bg-adu-surface0" : "bg-adu-surface"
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

          {/* Form Content */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#141414]">
            <div className="flex-1 overflow-y-auto p-8">
              <div className="max-w-2xl mx-auto">
                <h3 className="text-2xl font-medium text-adu-text mb-2">{currentStep.title}</h3>
                {currentStep.description && (
                  <p className="text-body2 text-adu-text-secondary mb-8">{currentStep.description}</p>
                )}
                
                <>
                  <div
                    key={currentStep.id}
                   
                   
                   
                   
                  >
                    {currentStep.content}
                  </div>
                </>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-adu-border flex items-center justify-between bg-adu-surface shrink-0">
              <Button
                variant="ghost"
                onClick={handleBack}
                disabled={currentStepIndex === 0 || isSubmitting}
                className="/80 hover:" > <ChevronLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              
              {isLastStep ? (
                <Button
                  variant="default"
                  onClick={onComplete}
                  disabled={!currentStep.isValid || isSubmitting}
                  className="bg-adu-zoom hover:bg-adu-zoom/90" > Complete Creation </Button> ) : ( <Button variant="default" onClick={handleNext} disabled={!currentStep.isValid} className="hover:bg-adu-surface-hover" > Continue <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
