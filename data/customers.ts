export type CustomerStatus = "Active" | "Inactive" | "Pending";

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  createdAt: string;
  lastContacted: string;
  notes: string;
}

export const customers: Customer[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    phone: "+1 555-0101",
    company: "Acme Inc.",
    status: "Active",
    createdAt: "2026-07-01",
    lastContacted: "2026-08-05",
    notes: "Interested in our premium services. Follow up next week.",
  },
  {
    id: 2,
    name: "Sarah Wilson",
    email: "sarah@example.com",
    phone: "+1 555-0102",
    company: "NovaTech",
    status: "Pending",
    createdAt: "2026-07-03",
    lastContacted: "2026-08-04",
    notes: "Waiting for confirmation from the client.",
  },
  {
    id: 3,
    name: "Michael Brown",
    email: "michael@example.com",
    phone: "+1 555-0103",
    company: "Bright Solutions",
    status: "Active",
    createdAt: "2026-07-08",
    lastContacted: "2026-08-06",
    notes: "Requested a product demonstration.",
  },
  {
    id: 4,
    name: "Emily Davis",
    email: "emily@example.com",
    phone: "+1 555-0104",
    company: "CloudWorks",
    status: "Inactive",
    createdAt: "2026-07-12",
    lastContacted: "2026-07-28",
    notes: "No recent activity. Consider following up.",
  },
];