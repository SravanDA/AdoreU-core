import { useState, useEffect, useCallback, useRef } from "react"

interface DraftConfig<T> {
  key: string
  ttlMs?: number
  version?: number
}

interface StoredDraft<T> {
  data: T
  savedAt: number
  version: number
}

import { getPremiumFeaturesAction } from "@/platform/workspace/actions/premium.actions"

export function useDraft<T>(config: DraftConfig<T>) {
  const { key, ttlMs = 7_200_000, version = 1 } = config
  
  const [draft, setDraft] = useState<T | null>(null)
  const [hasDraft, setHasDraft] = useState(false)
  const [continuityEnabled, setContinuityEnabled] = useState(true) // assume true until loaded, to avoid flickering if it is enabled
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    getPremiumFeaturesAction().then(res => {
      if (res.success && res.data) {
        setContinuityEnabled(res.data.advancedDraftEnabled)
      } else {
        setContinuityEnabled(false)
      }
    })
  }, [])

  const getDraft = useCallback(() => {
    if (typeof window === 'undefined') return null
    try {
      const stored = sessionStorage.getItem(key)
      if (stored) {
        const parsed = JSON.parse(stored) as StoredDraft<T>
        const isExpired = Date.now() - parsed.savedAt > ttlMs
        const isWrongVersion = parsed.version !== version
        if (isExpired || isWrongVersion) {
          sessionStorage.removeItem(key)
          return null
        }
        return parsed.data
      }
    } catch (e) {
      console.warn("Failed to read draft from sessionStorage", e)
    }
    return null
  }, [key, ttlMs, version])

  // Load draft safely after mount to avoid Next.js hydration mismatch
  useEffect(() => {
    const draft = getDraft()
    if (draft) {
      setDraft(draft)
      setHasDraft(true)
    } else {
      setDraft(null)
      setHasDraft(false)
    }
  }, [getDraft])

  const saveDraft = useCallback((data: T) => {
    // If continuity is disabled, don't save
    if (!continuityEnabled) return;

    // If it's already restored and we're just syncing active state, that's fine.
    // We debounce the save to avoid thrashing storage.
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      try {
        const payload: StoredDraft<T> = {
          data,
          savedAt: Date.now(),
          version
        }
        sessionStorage.setItem(key, JSON.stringify(payload))
        setDraft(data)
        setHasDraft(true)
      } catch (e) {
        console.warn("Failed to save draft to sessionStorage", e)
      }
    }, 500)
  }, [key, version, continuityEnabled])

  const clearDraft = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }
    try {
      sessionStorage.removeItem(key)
      setDraft(null)
      setHasDraft(false)
    } catch (e) {
      console.warn("Failed to clear draft from sessionStorage", e)
    }
  }, [key])

  return {
    draft,
    getDraft,
    saveDraft,
    clearDraft,
    hasDraft
  }
}
