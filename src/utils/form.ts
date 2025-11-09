export const stringToList = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

export const listToString = (values: string[] | null | undefined) =>
  values?.join(', ') ?? ''


