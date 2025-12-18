// https://disk.360.yandex.ru/i/cqqcBtoxczPrCw

// Есть массив объектов, имеющие поля id и parent, через которые их можно связать в
// дерево и некоторые произвольные поля. id может быть как числом, так и строкой.
// Порядок id не гарантируется, они не должны иметь отношения к порядковым номерам,
// изначально отсутствует какой-либо принцип сортировки:

import type { Item, ItemId } from '@/common/TreeStore/TreeStore.types.ts'

export class TreeStore {
  private items: Item[]
  private itemsMap: Map<ItemId, Item>
  private childrenMap: Map<ItemId, Item[]>

  constructor(initialItems: Item[]) {
    this.items = structuredClone(initialItems)
    this.itemsMap = new Map()
    this.childrenMap = new Map()
    this.buildIndexes()
  }

  private buildIndexes() {
    this.itemsMap = new Map(this.items.map((item) => [item.id, item]))

    this.childrenMap.clear()

    this.items.forEach((item) => {
      if (item.parent !== null) {
        const children = this.childrenMap.get(item.parent) ?? []
        children.push(item)
        this.childrenMap.set(item.parent, children)
      }
    })
  }

  getAll() {
    return [...this.items]
  }

  getItem(id: ItemId) {
    return this.itemsMap.get(id)
  }

  getChildren(id: ItemId) {
    return this.childrenMap.get(id) ?? []
  }

  getAllChildren(id: ItemId): Item[] {
    const result: Item[] = []
    const stack = [...this.getChildren(id)]

    while (stack.length > 0) {
      const current = stack.pop()!

      result.push(current)
      stack.push(...this.getChildren(current.id))
    }

    return result
  }

  getAllParents(id: ItemId) {
    const result: Item[] = []
    let currentId: ItemId | null = id

    while (currentId !== null) {
      const item = this.itemsMap.get(currentId)

      if (!item) {
        console.warn(`Элемент с ID ${currentId} не найден`)
        return result
      }

      result.push(item)
      currentId = item.parent
    }

    return result
  }

  addItem(item: Item) {
    this.items.push(item)
    this.itemsMap.set(item.id, item)

    if (item.parent !== null) {
      const parentChildren = this.childrenMap.get(item.parent) ?? []
      parentChildren.push(item)
      this.childrenMap.set(item.parent, parentChildren)
    }
  }

  removeItem(id: ItemId) {
    const toRemoveIds = new Set<ItemId>()
    this.collectChildrenIds(id, toRemoveIds)

    toRemoveIds.forEach((toRemoveId) => {
      this.items = this.items.filter((item) => item.id !== toRemoveId)

      this.itemsMap.delete(toRemoveId)
      this.childrenMap.delete(toRemoveId)

      const removedItem = this.itemsMap.get(toRemoveId)

      if (removedItem?.parent) {
        const parentChildren = this.childrenMap.get(removedItem.parent) ?? []
        this.childrenMap.set(
          removedItem.parent,
          parentChildren.filter((c) => c.id !== toRemoveId),
        )
      }
    })
  }

  private collectChildrenIds(id: ItemId, ids: Set<ItemId>) {
    ids.add(id)

    const children = this.childrenMap.get(id) ?? []

    children.forEach((child) => this.collectChildrenIds(child.id, ids))
  }

  updateItem(updatedItem: Item): void {
    const index = this.items.findIndex((item) => item.id === updatedItem.id)
    if (index === -1) return

    this.items[index] = { ...this.items[index], ...updatedItem }
    this.itemsMap.set(updatedItem.id, this.items[index])
  }
}
