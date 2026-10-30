import { onBeforeUnmount, ref, watch } from 'vue'

let scrollLocks = 0
let bodyOverflow = ''

/** Gérer le dialogue natif et libérer le défilement de la page même s'il est démonté ouvert. */
export function useModalDialog(isOpen: () => boolean) {
  const dialog = ref<HTMLDialogElement>()
  let scrollLocked = false

  function unlockScroll() {
    if (!scrollLocked) return
    scrollLocks--
    if (scrollLocks === 0) document.body.style.overflow = bodyOverflow
    scrollLocked = false
  }

  watch([isOpen, dialog], ([open, element]) => {
    if (!element) return
    if (open) {
      if (!scrollLocked) {
        if (scrollLocks === 0) bodyOverflow = document.body.style.overflow
        scrollLocks++
        document.body.style.overflow = 'hidden'
        scrollLocked = true
      }
      if (!element.open) element.showModal()
    } else {
      if (element.open) element.close()
      unlockScroll()
    }
  }, { flush: 'post' })

  function containFocus(event: KeyboardEvent) {
    const candidates = dialog.value?.querySelectorAll<HTMLElement>(
      'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
    )
    const targets = Array.from(candidates ?? []).filter(element => {
      if (element.tabIndex < 0 || element.closest('[hidden], [inert]') || element.matches('input[type="hidden"]')) return false
      for (let ancestor: HTMLElement | null = element; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor)
        if (style.display === 'none' || style.visibility === 'hidden') return false
      }
      return true
    })
    if (!targets.length) return
    const first = targets[0]
    const last = targets[targets.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  onBeforeUnmount(unlockScroll)
  return { dialog, containFocus }
}
