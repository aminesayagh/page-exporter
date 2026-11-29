const store = new Map<string, any>()
export const cached = (k: string, make: () => any) => store.get(k) ?? store.set(k, make()).get(k)
