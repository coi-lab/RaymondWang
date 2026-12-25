import { Bot, CircuitBoard, Cpu, LineChart } from 'lucide-react';

// Each category has its own suit, like a deck of cards.
const suits = {
  'PCB Design': CircuitBoard,
  Robotics: Bot,
  'Data & Software': LineChart,
  'Digital Hardware': Cpu,
};

export const suitFor = (category) => suits[category] ?? Cpu;
