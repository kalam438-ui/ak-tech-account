export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  code: string;
  balance: number;
}

export type JournalEntryType = 'regular' | 'adjusting' | 'closing';

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  reference?: string;
  type: JournalEntryType;
  lines: JournalEntryLine[];
}

export interface JournalEntryLine {
  accountId: string;
  debit: number;
  credit: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  clientName: string;
  items: InvoiceItem[];
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  subtotal: number;
  gstAmount: number;
  total: number;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Staff {
  id: string;
  name: string;
  position: string;
  baseSalary: number;
  bonuses: Bonus[];
}

export interface Bonus {
  id: string;
  date: string;
  amount: number;
  reason: string;
}

export interface BusinessProfile {
  name: string;
  address: string;
  email: string;
  phone: string;
  gstin: string;
  currency: string;
  logo?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  date: string;
  read: boolean;
}

export type UserRole = 'admin' | 'accountant' | 'read-only';
export type Language = 'en' | 'ar' | 'bn';

export interface BusinessData {
  accounts: Account[];
  journalEntries: JournalEntry[];
  invoices: Invoice[];
  staff: Staff[];
  themeColor?: string;
  gstRate: number;
  businessProfile: BusinessProfile;
  notifications: Notification[];
  currentUserRole: UserRole;
  currentUserName: string;
  language: Language;
}
