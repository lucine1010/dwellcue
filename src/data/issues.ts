import { slowDrainPath } from '../features/slow-drain/guideContent'
import type { CategoryId } from './categories'

export type Issue = {
  id: string
  category: CategoryId
  title: string
  description: string
  keywords: string
  guidePath?: string
}

export const slowSinkDrain: Issue = {
  id: 'slow-sink-drain',
  category: 'plumbing',
  title: 'Slow sink drain',
  description: 'Water pools in the basin or takes longer than usual to go down.',
  keywords: 'clog blocked kitchen bathroom drainage',
  guidePath: slowDrainPath,
}

export const issues: readonly Issue[] = [
  slowSinkDrain,
  {
    id: 'dripping-faucet',
    category: 'plumbing',
    title: 'Dripping faucet',
    description: 'Drops keep falling from the spout after you turn the tap off.',
    keywords: 'leak sink plumbing water',
  },
  {
    id: 'outlet-not-working',
    category: 'electrical',
    title: 'Outlet stopped working',
    description: 'A plug-in device works elsewhere but gets no power from this outlet.',
    keywords: 'socket electrical power plug',
  },
  {
    id: 'fridge-not-cold',
    category: 'appliances',
    title: 'Fridge isn’t cold enough',
    description: 'The fridge feels warmer than usual when you open the door.',
    keywords: 'refrigerator temperature cooling kitchen appliance',
  },
  {
    id: 'washer-not-spinning',
    category: 'appliances',
    title: 'Washer leaves clothes very wet',
    description: 'Clothes come out dripping even after the spin cycle is finished.',
    keywords: 'washing machine laundry wet clothes spin',
  },
  {
    id: 'drafty-window',
    category: 'doors-windows',
    title: 'Drafty window',
    description: 'You feel air coming in around a window even when it’s closed.',
    keywords: 'draught cold air door seal insulation',
  },
]
