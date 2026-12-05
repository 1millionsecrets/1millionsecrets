export const LAUNCH = {
  appearEnd: 0.5,
  rollEnd: 1.7,
  insertEnd: 2.4,
  closeEnd: 2.9,
  ignite: 3.4,
  arrive: 5.6,
} as const

export const LAUNCH_CAPTIONS: { at: number; label: (id: string) => string }[] = [
  { at: 0, label: () => 'Encrypting your secret' },
  { at: LAUNCH.rollEnd, label: (id) => `Sealing capsule ${id}` },
  { at: LAUNCH.closeEnd, label: () => 'Locked until Jan 1, 2035' },
  { at: LAUNCH.ignite, label: () => 'Ignition' },
  { at: LAUNCH.ignite + 0.9, label: () => 'Entering orbit' },
]
