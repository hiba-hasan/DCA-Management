export const DCAs = [
  { id: 'dca-1', name: 'Alpha Collections', region: 'North', specialization: 'B2B', performanceScore: 92, activeCases: 145 },
  { id: 'dca-2', name: 'Omega Recovery', region: 'South', specialization: 'High Value', performanceScore: 88, activeCases: 210 },
  { id: 'dca-3', name: 'Global Debt Solns', region: 'West', specialization: 'Small Balance', performanceScore: 75, activeCases: 350 },
  { id: 'dca-4', name: 'Swift Retrieve', region: 'East', specialization: 'B2C', performanceScore: 95, activeCases: 98 },
];

export const CASES = [
  { 
    id: 'CS-2023-001', 
    invoiceId: 'INV-8832', 
    customer: 'TechGlobal Inc', 
    amount: 15400, 
    daysOverdue: 65, 
    priority: 'High', 
    status: 'Assigned', 
    assignedTo: 'dca-1', 
    slaStatus: 'On Track', 
    lastUpdate: '2023-10-24 10:30', 
    region: 'North' 
  },
  { 
    id: 'CS-2023-002', 
    invoiceId: 'INV-8833', 
    customer: 'Retail Express', 
    amount: 2300, 
    daysOverdue: 45, 
    priority: 'Medium', 
    status: 'In Progress', 
    assignedTo: 'dca-4', 
    slaStatus: 'Warning', 
    lastUpdate: '2023-10-22 14:00',
    region: 'East' 
  },
  { 
    id: 'CS-2023-003', 
    invoiceId: 'INV-8834', 
    customer: 'Mom & Pop Store', 
    amount: 500, 
    daysOverdue: 92, 
    priority: 'Low', 
    status: 'Assigned', 
    assignedTo: 'dca-3', 
    slaStatus: 'Breached', 
    lastUpdate: '2023-10-15 09:00',
    region: 'West' 
  },
  { 
    id: 'CS-2023-004', 
    invoiceId: 'INV-8835', 
    customer: 'MegaCorp Logistics', 
    amount: 125000, 
    daysOverdue: 35, 
    priority: 'High', 
    status: 'New', 
    assignedTo: null, 
    slaStatus: 'N/A', 
    lastUpdate: '2023-10-25 08:00',
    region: 'South' 
  },
  {
    id: 'CS-2023-005',
    invoiceId: 'INV-8836',
    customer: 'StartUp Hub',
    amount: 8500,
    daysOverdue: 55,
    priority: 'Medium',
    status: 'Promise to Pay',
    assignedTo: 'dca-2',
    slaStatus: 'On Track',
    lastUpdate: '2023-10-25 11:20',
    region: 'South'
  }
];

export const METRICS = {
  totalOverdue: 4500000,
  casesOpen: 1250,
  recoveryRate: 68.5,
  avgDaysToRecover: 42,
  slaBreaches: 12,
  dcaPerformance: [
    { name: 'Alpha', value: 92 },
    { name: 'Omega', value: 88 },
    { name: 'Global', value: 75 },
    { name: 'Swift', value: 95 },
  ]
};
