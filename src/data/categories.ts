export const categories = [
  { id: 'plumbing', title: 'Plumbing', description: 'Drains, faucets & leaks' },
  { id: 'electrical', title: 'Electrical', description: 'Lights, switches & outlets' },
  { id: 'appliances', title: 'Appliances', description: 'Kitchen & laundry' },
  { id: 'doors-windows', title: 'Doors & windows', description: 'Drafts, locks & hinges' },
] as const

export type CategoryId = (typeof categories)[number]['id']
