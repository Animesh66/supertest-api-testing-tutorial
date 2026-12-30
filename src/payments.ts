import { setTimeout as wait } from 'node:timers/promises'

export type Pay = (amount: number) => Promise<boolean>

// Our training bank: needs a moment and always says yes
export const trainingBank: Pay = async () => {
  await wait(50)
  return true
}
