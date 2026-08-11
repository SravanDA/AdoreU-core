import { useState, useEffect } from "react"

/**
 * Hook to delay rendering heavy components until the CSS animation of the parent popup/sheet completes.
 * 
 * @param isOpen Whether the sheet/dialog is currently open
 * @param delayMs The duration of the slide/fade animation in milliseconds (default 300ms for Radix primitives)
 * @returns boolean True if the content is ready to be fully rendered, false if it should render a skeleton/placeholder.
 */
export function useAnimationMount(isOpen: boolean, delayMs = 300) {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (isOpen) {
      // The sheet is opening. We start as not ready, and set ready after the animation completes.
      setIsReady(false)
      const timer = setTimeout(() => {
        setIsReady(true)
      }, delayMs)
      
      return () => clearTimeout(timer)
    } else {
      // The sheet is closing or closed. Reset state.
      setIsReady(false)
    }
  }, [isOpen, delayMs])

  return isReady
}
