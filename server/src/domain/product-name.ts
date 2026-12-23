const HIDDEN = /(?![\t\n\r])[\p{Cc}\p{Cf}]/u

export function hasHiddenCharacters(name: string) {
  return HIDDEN.test(name)
}

export function cleanProductName(name: string) {
  return name.normalize('NFC').trim().replace(/\s+/g, ' ')
}

export function productKey(name: string) {
  return name.toLocaleLowerCase('en-US').normalize('NFC')
}
