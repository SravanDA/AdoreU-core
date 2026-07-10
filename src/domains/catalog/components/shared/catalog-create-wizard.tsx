"use client"

import { ReactNode, useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-4xl h-[85vh] bg-[#141414] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-white/10 shrink-0 bg-[#1A1A1A]">
          <div>
            <h2 className="text-xl font-medium text-white">{title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-caption1 text-white/50">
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
          <div className="w-64 border-r border-white/10 bg-[#1A1A1A]/50 p-6 shrink-0 hidden md:block">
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
                            ? "bg-adu-zoom text-white"
                            : isPast
                            ? "bg-white/20 text-white"
                            : "bg-white/5 text-white/40 border border-white/10"
                        )}
                      >
                        {index + 1}
                      </div>
                      {index !== steps.length - 1 && (
                        <div
                          className={cn(
                            "w-px h-10 mt-2 transition-colors",
                            isPast ? "bg-white/20" : "bg-white/5"
                          )}
                        />
                      )}
                    </div>
                    <div className="flex flex-col pt-1.5">
                      <span
                        className={cn(
                          "text-sm font-medium transition-colors",
                          isCurrent ? "text-white" : isPast ? "text-white/80" : "text-white/40"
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
                <h3 className="text-2xl font-medium text-white mb-2">{currentStep.title}</h3>
                {currentStep.description && (
                  <p className="text-body2 text-white/60 mb-8">{currentStep.description}</p>
                )}
                
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {currentStep.content}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-white/10 flex items-center justify-between bg-[#1A1A1A] shrink-0">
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
                  className="bg-adu-zoom hover:bg-adu-zoom/90" > Complete Creation </Button> ) : ( <Button variant="default" onClick={handleNext} disabled={!currentStep.isValid} className="bg-white hover:bg-white/90" > Continue <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
