type PluralKey = `${string}_one` | `${string}_other`

type RussianPlurals<T> = {
  [
    K in keyof T as K extends `${infer Base}_one`
      ? `${Base}_${'one' | 'few' | 'many'}`
      : never
  ]: string
}

export type Translation<T> = {
  [K in Exclude<keyof T, PluralKey>]: T[K] extends string
    ? string
    : Translation<T[K]>
} & RussianPlurals<T>
