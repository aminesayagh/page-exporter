import { defineStore } from 'pinia'
export const useSession = defineStore('session', { state: () => ({ role: 'guest', locale: 'en', ab: 'a' }) })
