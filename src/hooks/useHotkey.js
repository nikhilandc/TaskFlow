import { useEffect } from "react"

export default function useHotkey(key, handler) {
  useEffect(() => {
    const onKey = (e) => {
      const el = e.target
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || el.isContentEditable
      const modalOpen = document.querySelector('[role="dialog"], [role="alertdialog"]')
      if (typing || modalOpen || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === key) {
        e.preventDefault()
        handler()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [key, handler])
}
