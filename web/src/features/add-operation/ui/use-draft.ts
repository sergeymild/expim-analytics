import {useState} from 'react'
import type {FormError} from '../model/form-error'
import {focusField} from './focus-field'

export const useDraft = <D>(empty: () => D) => {
  const [draft, setDraft] = useState(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof D, FormError>>>({})

  const change = (field: keyof D) => (value: D[keyof D]) => {
    setDraft((current) => ({...current, [field]: value}))
    setErrors((current) => ({...current, [field]: undefined}))
  }

  const report = (
    form: HTMLFormElement,
    found: Partial<Record<keyof D, FormError>>
  ) => {
    setErrors(found)
    focusField(form, found)
  }

  return {draft, errors, change, report}
}
