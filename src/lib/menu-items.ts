export function findMenuItem<T extends { id: string }>(items: readonly T[], id?: string) {
  return items.find((item) => item.id === id);
}
