"use client"
import React from "react"
import { AlertTriangle } from "lucide-react"

interface Props {
  children: React.ReactNode
  fallback?: React.ReactNode
  title?: string
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="flex flex-col items-center justify-center p-6 border border-rose-500/20 bg-rose-500/5 rounded-xl gap-2 text-center h-full w-full min-h-[150px]">
          <AlertTriangle className="w-8 h-8 text-rose-500 mb-2" />
          <h3 className="font-medium text-rose-100">{this.props.title || "Component Error"}</h3>
          <p className="text-sm text-rose-200/70">{this.state.error?.message || "Failed to render this section"}</p>
          <button 
            onClick={() => this.setState({ hasError: false, error: undefined })}
            className="text-xs font-medium text-rose-400 hover:text-rose-300 underline mt-4 transition-colors"
          >
            Retry Component
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
