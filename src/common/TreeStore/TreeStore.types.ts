export interface Item {
  id: ItemId
  parent: ItemId | null
  label: string
}

export type ItemId = number | string
