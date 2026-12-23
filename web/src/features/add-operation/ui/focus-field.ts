export const focusField = (form: HTMLFormElement, errors: object) => {
  const field = Array.from(form.elements).find(
    (element) => (element.getAttribute('name') ?? '') in errors
  )
  if (field instanceof HTMLElement) field.focus()
}
