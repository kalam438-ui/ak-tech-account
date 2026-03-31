import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Users, 
  Receipt, 
  Plus,
  TrendingUp,
  DollarSign,
  Briefcase,
  Calendar,
  ChevronRight,
  Trash2,
  FileText,
  BookOpen,
  PieChart as PieChartIcon,
  Wallet,
  Printer,
  ChevronLeft,
  Menu,
  RotateCcw,
  AlertTriangle,
  Laptop,
  ShoppingCart,
  Search,
  Download,
  X,
  Settings,
  Bell,
  CheckCircle2,
  Info,
  AlertCircle,
  Building2,
  Mail,
  Phone,
  Globe
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line
} from 'recharts';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { BusinessData, Account, JournalEntry, JournalEntryType, Invoice, Staff, Bonus, AccountType, Language } from './types';
import { translations } from './i18n';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const formatCurrency = (amount: number, currency: string = 'USD') => {
  const lang = typeof document !== 'undefined' ? document.documentElement.lang : 'en';
  const locale = lang === 'ar' ? 'ar-SA' : lang === 'bn' ? 'bn-BD' : 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
    }).format(amount);
  } catch (e) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }
};

const formatDate = (date: string | Date, language: string = 'en', options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }) => {
  const locale = language === 'ar' ? 'ar-SA' : language === 'bn' ? 'bn-BD' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, options).format(new Date(date));
  } catch (e) {
    return new Date(date).toLocaleDateString();
  }
};

const STORAGE_KEY = 'ak_tech_accounting_data';

const INITIAL_DATA: BusinessData = {
  accounts: [
    { id: 'acc_1', name: 'Cash', type: 'asset', code: '1000', balance: 0 },
    { id: 'acc_2', name: 'Accounts Receivable', type: 'asset', code: '1200', balance: 0 },
    { id: 'acc_3', name: 'Accounts Payable', type: 'liability', code: '2000', balance: 0 },
    { id: 'acc_4', name: 'Sales Revenue', type: 'revenue', code: '4000', balance: 0 },
    { id: 'acc_5', name: 'Operating Expenses', type: 'expense', code: '5000', balance: 0 },
    { id: 'acc_6', name: 'Payroll Expense', type: 'expense', code: '5100', balance: 0 },
    { id: 'acc_7', name: 'Equipment', type: 'asset', code: '1500', balance: 0 },
    { id: 'acc_8', name: 'GST Payable', type: 'liability', code: '2100', balance: 0 },
  ],
  journalEntries: [],
  invoices: [],
  staff: [],
  gstRate: 18,
  themeColor: 'blue',
  businessProfile: {
    name: 'AK TECH ACCOUNTING',
    address: '123 Tech Avenue, Silicon Valley, CA 94025',
    email: 'contact@aktech.com',
    phone: '+1 (555) 123-4567',
    gstin: '22AAAAA0000A1Z5',
    currency: 'USD'
  },
  notifications: [
    {
      id: '1',
      title: 'welcomeTitle',
      message: 'welcomeMessage',
      type: 'info',
      date: new Date().toISOString(),
      read: false
    }
  ],
  currentUserRole: 'admin',
  currentUserName: 'Kalam Ahmed',
  language: 'en'
};

const THEMES = [
  { id: 'blue', name: 'Blue', color: '#007AFF', hover: '#0071E3' },
  { id: 'green', name: 'Green', color: '#34C759', hover: '#28A745' },
  { id: 'red', name: 'Red', color: '#FF3B30', hover: '#D70015' },
  { id: 'orange', name: 'Orange', color: '#FF9500', hover: '#E67E00' },
  { id: 'purple', name: 'Purple', color: '#AF52DE', hover: '#8944AB' },
  { id: 'pink', name: 'Pink', color: '#FF2D55', hover: '#D81B60' },
  { id: 'indigo', name: 'Indigo', color: '#5856D6', hover: '#4342B1' },
  { id: 'teal', name: 'Teal', color: '#5AC8FA', hover: '#47A1C9' },
];

export default function App() {
  const [data, setData] = useState<BusinessData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_DATA;
    try {
      const parsed = JSON.parse(saved);
      return {
        ...INITIAL_DATA,
        ...parsed,
        businessProfile: parsed.businessProfile ? { ...INITIAL_DATA.businessProfile, ...parsed.businessProfile } : INITIAL_DATA.businessProfile,
        notifications: parsed.notifications || INITIAL_DATA.notifications,
        accounts: parsed.accounts || INITIAL_DATA.accounts,
        journalEntries: parsed.journalEntries || INITIAL_DATA.journalEntries,
        invoices: parsed.invoices || INITIAL_DATA.invoices,
        staff: parsed.staff || INITIAL_DATA.staff,
        currentUserRole: parsed.currentUserRole || INITIAL_DATA.currentUserRole,
        currentUserName: parsed.currentUserName || INITIAL_DATA.currentUserName,
        language: parsed.language || INITIAL_DATA.language
      };
    } catch (e) {
      console.error("Failed to parse saved data", e);
      return INITIAL_DATA;
    }
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'accounts' | 'journal' | 'invoices' | 'staff' | 'trial-balance' | 'financial-statements' | 'closing' | 'settings'>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const t = (key: string) => translations[data.language][key] || key;

  useEffect(() => {
    const handleNavigate = (e: any) => {
      setActiveTab(e.detail);
      setIsMobileMenuOpen(false);
    };
    window.addEventListener('navigate', handleNavigate);
    return () => window.removeEventListener('navigate', handleNavigate);
  }, []);

  useEffect(() => {
    document.documentElement.dir = data.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = data.language;
  }, [data.language]);

  // Permission Helpers
  const isReadOnly = data.currentUserRole === 'read-only';
  const isAccountant = data.currentUserRole === 'accountant';
  const isAdmin = data.currentUserRole === 'admin';
  const canEdit = isAdmin || isAccountant;
  const canManageSystem = isAdmin;
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    const theme = THEMES.find(t => t.id === data.themeColor) || THEMES[0];
    document.documentElement.style.setProperty('--primary-color', theme.color);
    document.documentElement.style.setProperty('--primary-hover', theme.hover);
  }, [data.themeColor]);

  const addNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const newNotification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      date: new Date().toISOString(),
      read: false
    };
    setData(prev => ({
      ...prev,
      notifications: [newNotification, ...prev.notifications]
    }));
  };

  const accountsWithBalances = data.accounts.map(account => {
    const balance = data.journalEntries.reduce((acc, entry) => {
      const entryLines = entry.lines.filter(line => line.accountId === account.id);
      const debitSum = entryLines.reduce((sum, line) => sum + line.debit, 0);
      const creditSum = entryLines.reduce((sum, line) => sum + line.credit, 0);
      
      if (account.type === 'asset' || account.type === 'expense') {
        return acc + (debitSum - creditSum);
      } else {
        return acc + (creditSum - debitSum);
      }
    }, 0);
    return { ...account, balance };
  });

  const totalAssets = accountsWithBalances.filter(a => a.type === 'asset').reduce((sum, a) => sum + a.balance, 0);
  const totalLiabilities = accountsWithBalances.filter(a => a.type === 'liability').reduce((sum, a) => sum + a.balance, 0);
  const totalRevenue = accountsWithBalances.filter(a => a.type === 'revenue').reduce((sum, a) => sum + a.balance, 0);
  const totalExpenses = accountsWithBalances.filter(a => a.type === 'expense').reduce((sum, a) => sum + a.balance, 0);
  const netIncome = totalRevenue - totalExpenses;

  const [modal, setModal] = useState<{ show: boolean; title: string; message: string; onConfirm?: () => void; type: 'alert' | 'confirm' }>({
    show: false,
    title: '',
    message: '',
    type: 'alert'
  });

  const showAlert = (title: string, message: string) => {
    setModal({ show: true, title, message, type: 'alert' });
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setModal({ show: true, title, message, onConfirm, type: 'confirm' });
  };

  const handleReset = () => {
    setData(INITIAL_DATA);
    localStorage.removeItem(STORAGE_KEY);
    setShowResetConfirm(false);
    setActiveTab('dashboard');
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Date,Description,Reference,Type,Account,Debit,Credit\n"
      + data.journalEntries.flatMap(entry => 
          entry.lines.map(line => {
            const account = data.accounts.find(a => a.id === line.accountId);
            return `${entry.date},${entry.description},${entry.reference || ''},${entry.type},${account?.name || ''},${line.debit},${line.credit}`;
          })
        ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ak_tech_ledger_${format(new Date(), 'yyyy_MM_dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-apple-bg text-[#1D1D1F] font-sans selection:bg-apple-blue/20">
      {/* Modal */}
      <AnimatePresence>
        {modal.show && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[24px] p-8 max-w-md w-full shadow-2xl border border-black/[0.05]"
            >
              <h3 className="text-xl font-bold mb-2">{modal.title}</h3>
              <p className="text-apple-gray mb-8">{modal.message}</p>
              <div className="flex justify-end gap-3">
                {modal.type === 'confirm' && (
                  <button 
                    onClick={() => setModal(prev => ({ ...prev, show: false }))}
                    className="px-6 py-2.5 rounded-full font-medium text-apple-gray hover:bg-black/[0.03] transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button 
                  onClick={() => {
                    if (modal.onConfirm) modal.onConfirm();
                    setModal(prev => ({ ...prev, show: false }));
                  }}
                  className="apple-button-primary"
                >
                  {modal.type === 'confirm' ? 'Confirm' : 'OK'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] md:hidden animate-in fade-in duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 h-full bg-white/80 backdrop-blur-xl border-r border-black/[0.04] z-[70] transition-all duration-500 ease-in-out md:translate-x-0",
        isSidebarCollapsed ? "w-20" : "w-72",
        isMobileMenuOpen ? "translate-x-0 w-72" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center justify-between mb-10">
            <div className={cn("flex items-center gap-3 overflow-hidden transition-all duration-500", isSidebarCollapsed ? "w-0 opacity-0" : "w-auto opacity-100")}>
              <div className="w-10 h-10 bg-apple-blue rounded-[10px] flex items-center justify-center shrink-0 shadow-lg shadow-apple-blue/20">
                <TrendingUp className="text-white w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold tracking-tight whitespace-nowrap">AK TECH</h1>
            </div>
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-2.5 hover:bg-black/[0.03] rounded-full transition-colors text-apple-gray hover:text-black hidden md:block"
            >
              {isSidebarCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
            </button>
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2.5 hover:bg-black/[0.03] rounded-full transition-colors text-apple-gray hover:text-black md:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="space-y-1.5 flex-1 overflow-y-auto custom-scrollbar pr-2">
            <NavItem 
              active={activeTab === 'dashboard'} 
              onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }}
              icon={<LayoutDashboard size={20} />}
              label={t('dashboard')}
              collapsed={isSidebarCollapsed}
            />
            <NavItem 
              active={activeTab === 'accounts'} 
              onClick={() => { setActiveTab('accounts'); setIsMobileMenuOpen(false); }}
              icon={<Wallet size={20} />}
              label={t('chartOfAccounts')}
              collapsed={isSidebarCollapsed}
            />
            <NavItem 
              active={activeTab === 'journal'} 
              onClick={() => { setActiveTab('journal'); setIsMobileMenuOpen(false); }}
              icon={<BookOpen size={20} />}
              label={t('journalEntries')}
              collapsed={isSidebarCollapsed}
            />
            <NavItem 
              active={activeTab === 'invoices'} 
              onClick={() => { setActiveTab('invoices'); setIsMobileMenuOpen(false); }}
              icon={<FileText size={20} />}
              label={t('invoices')}
              collapsed={isSidebarCollapsed}
            />
            <NavItem 
              active={activeTab === 'staff'} 
              onClick={() => { setActiveTab('staff'); setIsMobileMenuOpen(false); }}
              icon={<Users size={20} />}
              label={t('staffPayroll')}
              collapsed={isSidebarCollapsed}
            />
            
            <div className={cn("pt-4 pb-2 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest overflow-hidden transition-all duration-300", isSidebarCollapsed ? "w-0 opacity-0 h-0 p-0" : "w-auto opacity-100")}>{t('accountingCycle')}</div>
            
            <NavItem 
              active={activeTab === 'trial-balance'} 
              onClick={() => { setActiveTab('trial-balance'); setIsMobileMenuOpen(false); }}
              icon={<Receipt size={20} />}
              label={t('trialBalances')}
              collapsed={isSidebarCollapsed}
            />
            <NavItem 
              active={activeTab === 'financial-statements'} 
              onClick={() => { setActiveTab('financial-statements'); setIsMobileMenuOpen(false); }}
              icon={<PieChartIcon size={20} />}
              label={t('financialStatements')}
              collapsed={isSidebarCollapsed}
            />
            <NavItem 
              active={activeTab === 'closing'} 
              onClick={() => { setActiveTab('closing'); setIsMobileMenuOpen(false); }}
              icon={<Calendar size={20} />}
              label={t('closingTheBooks')}
              collapsed={isSidebarCollapsed}
            />

            <div className={cn("pt-4 pb-2 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest overflow-hidden transition-all duration-300", isSidebarCollapsed ? "w-0 opacity-0 h-0 p-0" : "w-auto opacity-100")}>{t('system')}</div>
            
            <NavItem 
              active={activeTab === 'settings'} 
              onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); }}
              icon={<Settings size={20} />}
              label={t('settings')}
              collapsed={isSidebarCollapsed}
            />
          </nav>

          {/* Theme & GST Selector */}
          {!isSidebarCollapsed && (
            <div className="mt-4 pt-4 border-t border-black/[0.04] space-y-4">
              <div>
                <h3 className="text-[10px] font-black text-apple-gray uppercase tracking-widest mb-2 px-4">{t('colorDesign')}</h3>
                <div className="grid grid-cols-4 gap-2 px-4">
                  {THEMES.map(theme => (
                    <button
                      key={theme.id}
                      onClick={() => setData(prev => ({ ...prev, themeColor: theme.id }))}
                      className={cn(
                        "w-6 h-6 rounded-full transition-all duration-300 border-2",
                        data.themeColor === theme.id || (!data.themeColor && theme.id === 'blue')
                          ? "border-black scale-110 shadow-md" 
                          : "border-transparent hover:scale-110"
                      )}
                      style={{ backgroundColor: theme.color }}
                      title={t(theme.id)}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-black text-apple-gray uppercase tracking-widest mb-2 px-4">{t('gstSettings')}</h3>
                <div className="px-4">
                  <div className="flex items-center gap-3 bg-black/[0.03] p-2 rounded-xl">
                    <span className="text-[10px] font-bold text-apple-gray uppercase tracking-widest">{t('rate')}</span>
                    <input 
                      type="number" 
                      value={data.gstRate}
                      onChange={e => setData(prev => ({ ...prev, gstRate: Number(e.target.value) }))}
                      className="w-full bg-transparent border-none p-0 text-xs font-black focus:ring-0 text-right"
                    />
                    <span className="text-xs font-black">%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 mt-4 border-t border-black/5">
            <button
              onClick={() => { setShowResetConfirm(true); setIsMobileMenuOpen(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-red-500 hover:bg-red-50",
                isSidebarCollapsed && "justify-center px-0"
              )}
              title={isSidebarCollapsed ? t('resetAllData') : undefined}
            >
              <RotateCcw size={20} />
              {!isSidebarCollapsed && <span className="font-medium">{t('resetAllData')}</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "p-4 md:p-8 transition-all duration-300",
        isSidebarCollapsed ? "md:ml-20" : "md:ml-72"
      )}>
        {/* Print Header (Only visible when printing) */}
        <div className="hidden print:block mb-8 border-b-2 border-black pb-4">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{data.businessProfile.name}</h1>
              <p className="text-sm text-gray-500">{t('officialFinancialReport')}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">{formatDate(new Date(), data.language)}</p>
              <p className="text-xs text-gray-400 uppercase tracking-widest">{activeTab.replace('-', ' ')}</p>
            </div>
          </div>
        </div>

        <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2.5 bg-white border border-black/[0.04] rounded-xl text-apple-gray hover:text-black md:hidden shadow-sm"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 className="text-2xl font-black tracking-tight capitalize">
                {t(activeTab === 'trial-balance' ? 'trialBalance' : 
                   activeTab === 'financial-statements' ? 'financialStatements' : 
                   activeTab === 'chart-of-accounts' ? 'chartOfAccounts' : activeTab)}
              </h2>
              <p className="text-sm text-apple-gray font-bold">{t('manageFinancesEfficiently')}</p>
            </div>
          </div>
          
          <div className="flex flex-1 w-full md:max-w-md mx-0 md:mx-8">
            <div className="relative w-full group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-apple-gray group-focus-within:text-apple-blue transition-colors" size={18} />
              <input 
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-black/[0.04] rounded-2xl pl-12 pr-4 py-3 text-sm font-medium focus:ring-2 focus:ring-apple-blue/20 focus:border-apple-blue transition-all shadow-sm"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-apple-gray hover:text-black"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-3 bg-white border border-black/[0.04] rounded-2xl text-apple-gray hover:text-black hover:bg-black/[0.02] transition-all shadow-sm relative"
              >
                <Bell size={20} />
                {data.notifications.some(n => !n.read) && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-4 w-80 bg-white/80 backdrop-blur-xl border border-black/[0.08] rounded-3xl shadow-2xl z-[100] p-6 animate-in fade-in slide-in-from-top-4">
                  <div className="flex justify-between items-center mb-6">
                    <h4 className="font-black text-lg tracking-tight">{t('notifications')}</h4>
                    <button 
                      onClick={() => setData(prev => ({ ...prev, notifications: prev.notifications.map(n => ({ ...n, read: true })) }))}
                      className="text-[10px] font-black uppercase tracking-widest text-apple-blue"
                    >
                      {t('markAllRead')}
                    </button>
                  </div>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {data.notifications.length === 0 ? (
                      <p className="text-center text-apple-gray text-xs font-bold py-8 italic">{t('noNewNotifications')}</p>
                    ) : (
                      data.notifications.map(n => (
                        <div key={n.id} className="p-4 rounded-2xl bg-black/[0.02] border border-black/[0.02] hover:bg-black/[0.04] transition-colors cursor-pointer group">
                          <div className="flex gap-3">
                            <div className={cn(
                              "w-8 h-8 rounded-xl flex items-center justify-center shrink-0",
                              n.type === 'info' ? "bg-blue-50 text-blue-500" :
                              n.type === 'warning' ? "bg-amber-50 text-amber-500" :
                              n.type === 'success' ? "bg-emerald-50 text-emerald-500" :
                              "bg-red-50 text-red-500"
                            )}>
                              {n.type === 'info' ? <Info size={16} /> :
                               n.type === 'warning' ? <AlertTriangle size={16} /> :
                               n.type === 'success' ? <CheckCircle2 size={16} /> :
                               <AlertCircle size={16} />}
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-black tracking-tight">{t(n.title)}</p>
                              <p className="text-xs text-apple-gray font-medium leading-relaxed">{t(n.message)}</p>
                              <p className="text-[9px] text-apple-gray font-bold uppercase tracking-widest pt-1">{formatDate(new Date(n.date), data.language, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative group">
              <button 
                className="p-3 bg-white border border-black/[0.04] rounded-2xl text-apple-gray hover:text-black hover:bg-black/[0.02] transition-all shadow-sm flex items-center gap-2"
                title={t('language')}
              >
                <Globe size={20} />
                <span className="text-[10px] font-black uppercase tracking-widest hidden md:block">{data.language}</span>
              </button>
              <div className="absolute right-0 mt-2 w-32 bg-white border border-black/[0.08] rounded-2xl shadow-xl z-[110] p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                {[
                  { id: 'en', label: t('english') },
                  { id: 'ar', label: t('arabic') },
                  { id: 'bn', label: t('bangla') },
                ].map(lang => (
                  <button
                    key={lang.id}
                    onClick={() => setData(prev => ({ ...prev, language: lang.id as Language }))}
                    className={cn(
                      "w-full text-left px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors",
                      data.language === lang.id ? "bg-black text-white" : "text-apple-gray hover:bg-black/[0.02]"
                    )}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleExport}
              className="p-3 bg-white border border-black/[0.04] rounded-2xl text-apple-gray hover:text-black hover:bg-black/[0.02] transition-all shadow-sm"
              title={t('exportLedger')}
            >
              <Download size={20} />
            </button>
            
            <div className="h-10 w-px bg-black/[0.04] mx-2" />
            
            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black tracking-tight">{data.currentUserName}</p>
                <p className="text-[9px] text-apple-gray font-bold uppercase tracking-widest">{t(data.currentUserRole)}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-apple-blue to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-lg shadow-apple-blue/20">
                {data.currentUserName.split(' ').map(n => n[0]).join('')}
              </div>
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && <DashboardView data={data} accountsWithBalances={accountsWithBalances} stats={{ totalAssets, totalLiabilities, totalRevenue, totalExpenses, netIncome }} setData={setData} showAlert={showAlert} showConfirm={showConfirm} canEdit={canEdit} t={t} />}
        {activeTab === 'accounts' && <AccountsView data={data} accounts={accountsWithBalances} setData={setData} searchQuery={searchQuery} showAlert={showAlert} showConfirm={showConfirm} canEdit={canEdit} t={t} />}
        {activeTab === 'journal' && <JournalView data={data} setData={setData} searchQuery={searchQuery} showConfirm={showConfirm} canEdit={canEdit} t={t} />}
        {activeTab === 'invoices' && <InvoicesView data={data} setData={setData} searchQuery={searchQuery} showAlert={showAlert} showConfirm={showConfirm} canEdit={canEdit} t={t} />}
        {activeTab === 'staff' && <StaffView data={data} setData={setData} searchQuery={searchQuery} showAlert={showAlert} showConfirm={showConfirm} canEdit={canEdit} t={t} />}
        {activeTab === 'trial-balance' && <TrialBalanceView data={data} t={t} />}
        {activeTab === 'financial-statements' && <FinancialStatementsView data={data} t={t} />}
        {activeTab === 'closing' && <ClosingView data={data} setData={setData} showAlert={showAlert} showConfirm={showConfirm} canEdit={canEdit} t={t} />}
        {activeTab === 'settings' && <SettingsView data={data} setData={setData} showAlert={showAlert} canManageSystem={canManageSystem} t={t} />}
      </main>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">{t('resetAllDataConfirm')}</h3>
            <p className="text-gray-500 mb-8">
              {t('resetAllDataDescription')}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-900 rounded-xl font-bold hover:bg-gray-200 transition-all"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleReset}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-200"
              >
                {t('yesResetEverything')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NavItem({ active, onClick, icon, label, collapsed }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, collapsed?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "apple-sidebar-item",
        active && "active",
        collapsed && "justify-center px-0"
      )}
      title={collapsed ? label : undefined}
    >
      <div className={cn("shrink-0 transition-transform duration-300", active && "scale-110")}>{icon}</div>
      {!collapsed && <span className="text-sm truncate">{label}</span>}
    </button>
  );
}

function DashboardView({ data, accountsWithBalances, stats, setData, showAlert, showConfirm, canEdit, t }: { data: BusinessData, accountsWithBalances: Account[], stats: any, setData: React.Dispatch<React.SetStateAction<BusinessData>>, showAlert: (t: string, m: string) => void, showConfirm: (t: string, m: string, c: () => void) => void, canEdit: boolean, t: (key: string) => string }) {
  const locale = data.language === 'ar' ? 'ar-SA' : data.language === 'bn' ? 'bn-BD' : 'en-US';
  const monthFormatter = new Intl.DateTimeFormat(locale, { month: 'short' });
  const trendData = [
    { name: monthFormatter.format(new Date(2024, 0, 1)), revenue: 4000, expenses: 2400 },
    { name: monthFormatter.format(new Date(2024, 1, 1)), revenue: 3000, expenses: 1398 },
    { name: monthFormatter.format(new Date(2024, 2, 1)), revenue: 2000, expenses: 9800 },
    { name: monthFormatter.format(new Date(2024, 3, 1)), revenue: 2780, expenses: 3908 },
    { name: monthFormatter.format(new Date(2024, 4, 1)), revenue: 1890, expenses: 4800 },
    { name: monthFormatter.format(new Date(2024, 5, 1)), revenue: 2390, expenses: 3800 },
    { name: monthFormatter.format(new Date(2024, 6, 1)), revenue: 3490, expenses: 4300 },
  ];

  const recentEntries = [...data.journalEntries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const handleQuickPurchase = (item: string, amount: number) => {
    if (!canEdit) return;
    const cashAccount = data.accounts.find(a => a.id === 'acc_1');
    const equipmentAccount = data.accounts.find(a => a.id === 'acc_7');
    
    if (!cashAccount || !equipmentAccount) {
      showAlert(t('accountsMissing'), t('requiredAccountsNotFound'));
      return;
    }

    const entry: JournalEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      description: `${t('quickPurchase')}: ${item}`,
      reference: t('quickPurchaseRef'),
      type: 'regular',
      lines: [
        { accountId: equipmentAccount.id, debit: amount, credit: 0 },
        { accountId: cashAccount.id, debit: 0, credit: amount }
      ]
    };

    setData(prev => ({
      ...prev,
      journalEntries: [entry, ...prev.journalEntries]
    }));
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard label={t('totalAssets')} value={stats.totalAssets} icon={<Wallet size={24} />} color="blue" trend="+12.5%" currency={data.businessProfile.currency} />
        <StatCard label={t('totalLiabilities')} value={stats.totalLiabilities} icon={<ArrowDownLeft size={24} />} color="amber" trend="-2.4%" currency={data.businessProfile.currency} />
        <StatCard label={t('totalRevenue')} value={stats.totalRevenue} icon={<TrendingUp size={24} />} color="emerald" trend="+18.2%" currency={data.businessProfile.currency} />
        <StatCard label={t('netIncome')} value={stats.netIncome} icon={<DollarSign size={24} />} color={stats.netIncome >= 0 ? "emerald" : "red"} trend="+5.4%" currency={data.businessProfile.currency} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 apple-card p-10">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-black tracking-tight">{t('financialPerformance')}</h3>
              <p className="text-xs text-apple-gray font-bold uppercase tracking-widest mt-1">{t('revenueVsExpensesTrend')}</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-apple-blue" />
                <span className="text-[10px] font-black uppercase tracking-widest text-apple-gray">{t('revenue')}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-apple-gray">{t('expenses')}</span>
              </div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#8E8E93' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#8E8E93' }}
                  tickFormatter={(value) => formatCurrency(value, data.businessProfile.currency)}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.8)', 
                    backdropFilter: 'blur(10px)',
                    borderRadius: '20px', 
                    border: '1px solid rgba(0,0,0,0.05)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                    padding: '12px 16px'
                  }}
                  itemStyle={{ fontSize: '12px', fontWeight: '900' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#007AFF" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#007AFF', strokeWidth: 3, stroke: '#FFF' }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="expenses" 
                  stroke="#FF3B30" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#FF3B30', strokeWidth: 3, stroke: '#FFF' }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="apple-card p-10 flex flex-col">
          <h3 className="text-xl font-black tracking-tight mb-2">{t('assetAllocation')}</h3>
          <p className="text-[10px] text-apple-gray font-bold uppercase tracking-widest mb-10">{t('currentPortfolioDistribution')}</p>
          <div className="h-[300px] w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={accountsWithBalances.filter(a => a.type === 'asset' && a.balance > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={8}
                  dataKey="balance"
                  nameKey="name"
                >
                  {accountsWithBalances.filter(a => a.type === 'asset' && a.balance > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={THEMES[index % THEMES.length].color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.8)', 
                    backdropFilter: 'blur(10px)',
                    borderRadius: '20px', 
                    border: '1px solid rgba(0,0,0,0.05)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-8">
            {accountsWithBalances.filter(a => a.type === 'asset' && a.balance > 0).slice(0, 4).map((acc, idx) => (
              <div key={acc.id} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: THEMES[idx % THEMES.length].color }} />
                <span className="text-[10px] font-black uppercase tracking-widest text-apple-gray truncate">{acc.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      {canEdit && (
        <div className="apple-card p-10">
          <h3 className="text-[10px] font-black text-apple-gray uppercase tracking-widest mb-8">{t('quickBusinessActions')}</h3>
          <div className="flex flex-wrap gap-6">
            <button 
              onClick={() => {
                // Navigate to Journal and show add form
                const navEvent = new CustomEvent('navigate', { detail: 'journal' });
                window.dispatchEvent(navEvent);
              }}
              className="flex items-center gap-4 px-8 py-5 bg-apple-blue text-white rounded-3xl hover:bg-apple-blue/90 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-apple-blue/20"
            >
              <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center">
                <Plus size={20} />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">{t('journal')}</p>
                <p className="text-sm font-black">{t('newEntry')}</p>
              </div>
            </button>

            <button 
              onClick={() => {
                // Navigate to Accounts and show add form
                const navEvent = new CustomEvent('navigate', { detail: 'accounts' });
                window.dispatchEvent(navEvent);
              }}
              className="flex items-center gap-4 px-8 py-5 bg-emerald-500 text-white rounded-3xl hover:bg-emerald-600 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-emerald-500/20"
            >
              <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center">
                <Plus size={20} />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">{t('chartOfAccounts')}</p>
                <p className="text-sm font-black">{t('addAccount')}</p>
              </div>
            </button>
            
            <button 
              onClick={() => handleQuickPurchase(t('macbookProM3'), 2499)}
              className="flex items-center gap-4 px-8 py-5 bg-black text-white rounded-3xl hover:bg-gray-900 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-black/20"
            >
              <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center">
                <Laptop size={20} />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">{t('buyAsset')}</p>
                <p className="text-sm font-black">{t('newLaptop')} ({formatCurrency(2499, data.businessProfile.currency)})</p>
              </div>
            </button>
            
            <button 
              onClick={() => handleQuickPurchase(t('officeDesk'), 500)}
              className="flex items-center gap-4 px-8 py-5 bg-white border border-black/5 rounded-3xl hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm"
            >
              <div className="w-10 h-10 bg-apple-blue/10 rounded-2xl flex items-center justify-center">
                <ShoppingCart size={20} className="text-apple-blue" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest text-apple-gray">{t('buyAsset')}</p>
                <p className="text-sm font-black">{t('officeGear')} ({formatCurrency(500, data.businessProfile.currency)})</p>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color, trend, currency = 'USD' }: { label: string, value: number, icon: React.ReactNode, color: string, trend?: string, currency?: string }) {
  const colors = {
    blue: 'from-blue-50 to-blue-100/50 text-blue-600 border-blue-200/50',
    emerald: 'from-emerald-50 to-emerald-100/50 text-emerald-600 border-emerald-200/50',
    amber: 'from-amber-50 to-amber-100/50 text-amber-600 border-amber-200/50',
    red: 'from-red-50 to-red-100/50 text-red-600 border-red-200/50',
    purple: 'from-purple-50 to-purple-100/50 text-purple-600 border-purple-200/50',
  };

  return (
    <div className={cn(
      "apple-card p-8 bg-gradient-to-br border transition-all hover:scale-[1.02] duration-300",
      colors[color as keyof typeof colors] || colors.blue
    )}>
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 bg-white rounded-2xl shadow-sm">
          {icon}
        </div>
        {trend && (
          <span className={cn(
            "text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest",
            trend.startsWith('+') ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
          )}>
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{label}</p>
        <h4 className="text-2xl font-black tracking-tight text-black">{formatCurrency(value, currency)}</h4>
      </div>
    </div>
  );
}

function AccountsView({ data, accounts, setData, searchQuery, showAlert, showConfirm, canEdit, t }: { data: BusinessData, accounts: Account[], setData: React.Dispatch<React.SetStateAction<BusinessData>>, searchQuery: string, showAlert: (t: string, m: string) => void, showConfirm: (t: string, m: string, c: () => void) => void, canEdit: boolean, t: (key: string) => string }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newAcc, setNewAcc] = useState({ name: '', type: 'asset' as AccountType, code: '' });

  useEffect(() => {
    const handleNavigate = (e: any) => {
      if (e.detail === 'accounts') {
        setShowAdd(true);
      }
    };
    window.addEventListener('navigate', handleNavigate);
    return () => window.removeEventListener('navigate', handleNavigate);
  }, []);

  const filteredAccounts = accounts.filter(acc => 
    acc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    acc.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    acc.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const acc: Account = {
      id: Math.random().toString(36).substr(2, 9),
      name: newAcc.name,
      type: newAcc.type,
      code: newAcc.code,
      balance: 0
    };
    setData(prev => ({ ...prev, accounts: [...prev.accounts, acc] }));
    setShowAdd(false);
    setNewAcc({ name: '', type: 'asset', code: '' });
  };

  const handleDelete = (id: string) => {
    if (!canEdit) return;
    // Check if account is used in any journal entries
    const isUsed = data.journalEntries.some(entry => 
      entry.lines.some(line => line.accountId === id)
    );

    if (isUsed) {
      showAlert(t('cannotDelete'), t('accountReferencedInJournal'));
      return;
    }

    showConfirm(t('deleteAccount'), t('confirmDeleteAccount'), () => {
      setData(prev => ({
        ...prev,
        accounts: prev.accounts.filter(a => a.id !== id)
      }));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h3 className="text-xl font-bold tracking-tight">{t('chartOfAccounts')}</h3>
        {canEdit && (
          <button 
            onClick={() => setShowAdd(true)}
            className="apple-button-primary flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus size={18} /> {t('addAccount')}
          </button>
        )}
      </div>

      {showAdd && (
        <div className="apple-card p-8 mb-8 animate-in fade-in slide-in-from-top-4">
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <label className="block text-[10px] font-bold text-apple-gray mb-2 uppercase tracking-widest">{t('code')}</label>
              <input 
                type="text" 
                required
                value={newAcc.code}
                onChange={e => setNewAcc(prev => ({ ...prev, code: e.target.value }))}
                placeholder={t('egCode')}
                className="w-full bg-black/[0.02] border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-apple-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('name')}</label>
              <input 
                type="text" 
                required
                value={newAcc.name}
                onChange={e => setNewAcc(prev => ({ ...prev, name: e.target.value }))}
                placeholder={t('accountName')}
                className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('type')}</label>
              <select 
                value={newAcc.type}
                onChange={e => setNewAcc(prev => ({ ...prev, type: e.target.value as AccountType }))}
                className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
              >
                <option value="asset">{t('asset')}</option>
                <option value="liability">{t('liability')}</option>
                <option value="equity">{t('equity')}</option>
                <option value="revenue">{t('revenue')}</option>
                <option value="expense">{t('expense')}</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="flex-1 bg-black text-white py-2 rounded-xl text-sm font-medium">{t('save')}</button>
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm text-gray-500">{t('cancel')}</button>
            </div>
          </form>
        </div>
      )}

      <div className="apple-card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/[0.02] border-b border-black/[0.04]">
              <th className="px-8 py-5 text-[10px] font-bold text-apple-gray uppercase tracking-widest">{t('code')}</th>
              <th className="px-8 py-5 text-[10px] font-bold text-apple-gray uppercase tracking-widest">{t('accountName')}</th>
              <th className="px-8 py-5 text-[10px] font-bold text-apple-gray uppercase tracking-widest">{t('type')}</th>
              <th className="px-8 py-5 text-[10px] font-bold text-apple-gray uppercase tracking-widest text-right">{t('balance')}</th>
              <th className="px-8 py-5 text-[10px] font-bold text-apple-gray uppercase tracking-widest text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.02]">
            {filteredAccounts.map(acc => (
              <tr key={acc.id} className="hover:bg-black/[0.01] transition-colors group">
                <td className="px-8 py-5 text-sm font-mono text-apple-gray">{acc.code}</td>
                <td className="px-8 py-5 text-sm font-bold tracking-tight">{acc.name}</td>
                <td className="px-8 py-5">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                    acc.type === 'asset' && "bg-emerald-50 text-emerald-600",
                    acc.type === 'liability' && "bg-amber-50 text-amber-600",
                    acc.type === 'equity' && "bg-blue-50 text-blue-600",
                    acc.type === 'revenue' && "bg-apple-blue/10 text-apple-blue",
                    acc.type === 'expense' && "bg-red-50 text-red-600"
                  )}>
                    {t(acc.type)}
                  </span>
                </td>
                <td className="px-8 py-5 text-sm font-black text-right tracking-tight">
                  {formatCurrency(acc.balance, data.businessProfile.currency)}
                </td>
                <td className="px-8 py-5 text-right">
                  {canEdit && (
                    <button 
                      onClick={() => handleDelete(acc.id)}
                      className="p-2 text-gray-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all duration-300"
                      title={t('deleteAccount')}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function JournalView({ data, setData, searchQuery, showConfirm, canEdit, t }: { data: BusinessData, setData: React.Dispatch<React.SetStateAction<BusinessData>>, searchQuery: string, showConfirm: (t: string, m: string, c: () => void) => void, canEdit: boolean, t: (key: string) => string }) {
  const [showAdd, setShowAdd] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [newEntry, setNewEntry] = useState({ 
    description: '', 
    reference: '', 
    type: 'regular' as JournalEntryType,
    lines: [
      { accountId: data.accounts[0]?.id || '', debit: 0, credit: 0 },
      { accountId: data.accounts[1]?.id || '', debit: 0, credit: 0 }
    ] 
  });

  useEffect(() => {
    const handleNavigate = (e: any) => {
      if (e.detail === 'journal') {
        setShowAdd(true);
      }
    };
    window.addEventListener('navigate', handleNavigate);
    return () => window.removeEventListener('navigate', handleNavigate);
  }, []);

  const filteredEntries = data.journalEntries.filter(entry => 
    entry.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.lines.some(line => {
      const account = data.accounts.find(a => a.id === line.accountId);
      return account?.name.toLowerCase().includes(searchQuery.toLowerCase());
    })
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const entry: JournalEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      description: newEntry.description,
      reference: newEntry.reference,
      type: newEntry.type,
      lines: newEntry.lines.map(l => ({ ...l, debit: Number(l.debit), credit: Number(l.credit) }))
    };
    setData(prev => ({ ...prev, journalEntries: [entry, ...prev.journalEntries] }));
    setShowAdd(false);
    setNewEntry({ 
      description: '', 
      reference: '', 
      type: 'regular',
      lines: [
        { accountId: data.accounts[0]?.id || '', debit: 0, credit: 0 },
        { accountId: data.accounts[1]?.id || '', debit: 0, credit: 0 }
      ] 
    });
  };

  const updateLine = (index: number, field: string, value: any) => {
    const newLines = [...newEntry.lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setNewEntry(prev => ({ ...prev, lines: newLines }));
  };

  const addLine = () => {
    setNewEntry(prev => ({ 
      ...prev, 
      lines: [...prev.lines, { accountId: data.accounts[0]?.id || '', debit: 0, credit: 0 }] 
    }));
  };

  const handleDelete = (id: string) => {
    if (!canEdit) return;
    showConfirm(t('deleteEntry'), t('confirmDeleteEntry'), () => {
      setData(prev => ({
        ...prev,
        journalEntries: prev.journalEntries.filter(e => e.id !== id)
      }));
    });
  };

  const totalDebit = newEntry.lines.reduce((sum, l) => sum + Number(l.debit), 0);
  const totalCredit = newEntry.lines.reduce((sum, l) => sum + Number(l.credit), 0);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h3 className="text-xl font-bold tracking-tight">{t('journalEntries')}</h3>
        {canEdit && (
          <button 
            onClick={() => setShowAdd(true)}
            className="apple-button-primary flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus size={18} /> {t('newEntry')}
          </button>
        )}
      </div>

      {showAdd && (
        <div className="apple-card p-8 mb-8 animate-in fade-in slide-in-from-top-4">
          <form onSubmit={handleAdd} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-[10px] font-bold text-apple-gray mb-2 uppercase tracking-widest">{t('description')}</label>
                <input 
                  type="text" 
                  required
                  value={newEntry.description}
                  onChange={e => setNewEntry(prev => ({ ...prev, description: e.target.value }))}
                  placeholder={t('transactionDescription')}
                  className="w-full bg-black/[0.02] border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-apple-blue"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('reference')}</label>
                <input 
                  type="text" 
                  value={newEntry.reference}
                  onChange={e => setNewEntry(prev => ({ ...prev, reference: e.target.value }))}
                  placeholder={t('refPlaceholder')}
                  className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('entryType')}</label>
                <select 
                  value={newEntry.type}
                  onChange={e => setNewEntry(prev => ({ ...prev, type: e.target.value as JournalEntryType }))}
                  className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
                >
                  <option value="regular">{t('regular')}</option>
                  <option value="adjusting">{t('adjusting')}</option>
                  <option value="closing">{t('closing')}</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-4 px-4 text-[10px] font-bold text-gray-400 uppercase">
                <div className="col-span-6">{t('account')}</div>
                <div className="col-span-3 text-right">{t('debit')}</div>
                <div className="col-span-3 text-right">{t('credit')}</div>
              </div>
              {newEntry.lines.map((line, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-6">
                    <select 
                      value={line.accountId}
                      onChange={e => updateLine(idx, 'accountId', e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
                    >
                      {data.accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.code} - {acc.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-3">
                    <input 
                      type="number" 
                      value={line.debit}
                      onChange={e => updateLine(idx, 'debit', e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm text-right focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div className="col-span-3">
                    <input 
                      type="number" 
                      value={line.credit}
                      onChange={e => updateLine(idx, 'credit', e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm text-right focus:ring-2 focus:ring-black"
                    />
                  </div>
                </div>
              ))}
              <button 
                type="button" 
                onClick={addLine}
                className="text-sm text-apple-blue font-bold hover:text-apple-blue/80"
              >
                + {t('addLine')}
              </button>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <div className="flex gap-8 text-sm">
                <p>{t('totalDebit')}: <span className="font-bold">{formatCurrency(totalDebit, data.businessProfile.currency)}</span></p>
                <p>{t('totalCredit')}: <span className="font-bold">{formatCurrency(totalCredit, data.businessProfile.currency)}</span></p>
                {!isBalanced && totalDebit > 0 && <p className="text-red-500 font-medium">{t('entryNotBalanced')}</p>}
              </div>
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setNewEntry({ 
                    description: '', 
                    reference: '', 
                    type: 'regular',
                    lines: [
                      { accountId: data.accounts[0]?.id || '', debit: 0, credit: 0 },
                      { accountId: data.accounts[1]?.id || '', debit: 0, credit: 0 }
                    ] 
                  })}
                  className="px-6 py-2 text-sm text-apple-gray font-bold hover:text-black transition-colors"
                >
                  {t('clearForm')}
                </button>
                <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-2 text-sm text-gray-500">{t('cancel')}</button>
                <button 
                  type="submit" 
                  disabled={!isBalanced}
                  className={cn(
                    "px-8 py-2 rounded-xl text-sm font-semibold transition-all",
                    isBalanced ? "bg-black text-white hover:bg-gray-800" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  )}
                >
                  {t('postEntry')}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="apple-card overflow-hidden">
        <div className="divide-y divide-black/[0.02]">
          {filteredEntries.length === 0 ? (
            <div className="p-24 text-center text-apple-gray text-sm font-bold italic">{t('noJournalEntries')}</div>
          ) : (
            filteredEntries.map(entry => (
              <div key={entry.id} className="p-8 hover:bg-black/[0.01] transition-colors group">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <p className="text-[10px] text-apple-gray font-black uppercase tracking-widest">{formatDate(new Date(entry.date), data.language)}</p>
                      <span className={cn(
                        "text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest",
                        entry.type === 'regular' ? "bg-blue-50 text-blue-600" :
                        entry.type === 'adjusting' ? "bg-amber-50 text-amber-600" :
                        "bg-purple-50 text-purple-600"
                      )}>
                        {entry.type}
                      </span>
                    </div>
                    <h4 className="font-black text-xl tracking-tight">{entry.description}</h4>
                    <p className="text-xs text-apple-gray font-bold">Ref: {entry.reference || 'N/A'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setSelectedEntry(entry)}
                      className="p-3 text-apple-gray hover:text-apple-blue hover:bg-apple-blue/5 rounded-2xl transition-all duration-300"
                      title={t('printVoucher')}
                    >
                      <Printer size={20} />
                    </button>
                    {canEdit && (
                      <button 
                        onClick={() => handleDelete(entry.id)}
                        className="p-3 text-apple-gray hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all duration-300 opacity-0 group-hover:opacity-100"
                        title={t('deleteEntry')}
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                </div>
                <div className="space-y-3 pt-6 border-t border-black/[0.02]">
                  {entry.lines.map((line, idx) => {
                    const account = data.accounts.find(a => a.id === line.accountId);
                    return (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <div className={cn("flex items-center gap-3", line.credit > 0 && "pl-8")}>
                          <span className="text-[10px] font-mono text-apple-gray bg-black/[0.03] px-1.5 py-0.5 rounded">{account?.code}</span>
                          <span className="font-bold text-gray-700">{account?.name}</span>
                        </div>
                        <div className="flex gap-8 font-mono font-black">
                          {line.debit > 0 && <span className="text-emerald-600 w-20 text-right">{formatCurrency(line.debit, data.businessProfile.currency)}</span>}
                          {line.credit > 0 && <span className="text-red-600 w-20 text-right">{formatCurrency(line.credit, data.businessProfile.currency)}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {selectedEntry && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200 print:p-0 print:bg-white print:static print:z-0">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:rounded-none print:border-none">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center print:hidden">
              <h3 className="font-bold">Journal Voucher</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-all"
                >
                  <Printer size={16} /> {t('printVoucher')}
                </button>
                <button 
                  onClick={() => setSelectedEntry(null)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <Plus size={20} className="rotate-45" />
                </button>
              </div>
            </div>
            
            <div className="p-8 md:p-12 overflow-y-auto custom-scrollbar flex-1 print:overflow-visible print:p-0">
              <div className="text-center mb-12">
                <h1 className="text-2xl font-bold tracking-tight mb-1">{data.businessProfile.name}</h1>
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em] border-t border-b border-gray-100 py-2 inline-block">{t('journalVoucher')}</h2>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('date')}</p>
                  <p className="text-sm font-medium">{formatDate(new Date(selectedEntry.date), data.language)}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Voucher No.</p>
                  <p className="text-sm font-mono font-bold">{selectedEntry.id.toUpperCase()}</p>
                </div>
                <div className="col-span-2 space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Description</p>
                  <p className="text-sm font-medium">{selectedEntry.description}</p>
                </div>
              </div>

              <table className="w-full mb-12">
                <thead>
                  <tr className="border-b-2 border-black">
                    <th className="py-3 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Account</th>
                    <th className="py-3 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Debit</th>
                    <th className="py-3 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Credit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {selectedEntry.lines.map((line, idx) => {
                    const account = data.accounts.find(a => a.id === line.accountId);
                    return (
                      <tr key={idx}>
                        <td className="py-4">
                          <div className={cn("text-sm font-medium", line.credit > 0 && "pl-6")}>
                            <span className="text-gray-400 mr-2 font-mono text-xs">{account?.code}</span>
                            {account?.name}
                          </div>
                        </td>
                        <td className="py-4 text-right text-sm font-mono">
                          {line.debit > 0 ? formatCurrency(line.debit, data.businessProfile.currency) : '-'}
                        </td>
                        <td className="py-4 text-right text-sm font-mono">
                          {line.credit > 0 ? formatCurrency(line.credit, data.businessProfile.currency) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-black font-bold">
                    <td className="py-4 text-sm uppercase tracking-widest">Total</td>
                    <td className="py-4 text-right font-mono">{formatCurrency(selectedEntry.lines.reduce((s, l) => s + l.debit, 0), data.businessProfile.currency)}</td>
                    <td className="py-4 text-right font-mono">{formatCurrency(selectedEntry.lines.reduce((s, l) => s + l.credit, 0), data.businessProfile.currency)}</td>
                  </tr>
                </tfoot>
              </table>

              <div className="grid grid-cols-3 gap-8 mt-24">
                <div className="border-t border-black pt-2 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest">Prepared By</p>
                </div>
                <div className="border-t border-black pt-2 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest">Reviewed By</p>
                </div>
                <div className="border-t border-black pt-2 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest">Approved By</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InvoicesView({ data, setData, searchQuery, showAlert, showConfirm, canEdit, t }: { data: BusinessData, setData: React.Dispatch<React.SetStateAction<BusinessData>>, searchQuery: string, showAlert: (t: string, m: string) => void, showConfirm: (t: string, m: string, c: () => void) => void, canEdit: boolean, t: (key: string) => string }) {
  const [showAdd, setShowAdd] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [newInv, setNewInv] = useState({ 
    clientName: '', 
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    items: [{ description: '', quantity: 1, unitPrice: 0 }]
  });

  const filteredInvoices = data.invoices.filter(inv => 
    inv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.items.some(item => item.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const subtotal = newInv.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const gstAmount = subtotal * (data.gstRate / 100);
    const total = subtotal + gstAmount;
    
    const invoice: Invoice = {
      id: Math.random().toString(36).substr(2, 9),
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      dueDate: new Date(newInv.dueDate).toISOString(),
      clientName: newInv.clientName,
      items: newInv.items.map(item => ({ ...item, id: Math.random().toString(36).substr(2, 9) })),
      status: 'draft',
      subtotal,
      gstAmount,
      total
    };
    setData(prev => ({ ...prev, invoices: [invoice, ...prev.invoices] }));
    setShowAdd(false);
    setNewInv({ clientName: '', dueDate: format(new Date(), 'yyyy-MM-dd'), items: [{ description: '', quantity: 1, unitPrice: 0 }] });
  };

  const addItem = () => {
    setNewInv(prev => ({ ...prev, items: [...prev.items, { description: '', quantity: 1, unitPrice: 0 }] }));
  };

  const postInvoice = (inv: Invoice) => {
    if (!canEdit) return;
    const journalEntry: JournalEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      description: `${t('invoice')}: ${inv.invoiceNumber} - ${inv.clientName}`,
      reference: inv.invoiceNumber,
      type: 'regular',
      lines: [
        { accountId: 'acc_2', debit: inv.total, credit: 0 }, // Accounts Receivable
        { accountId: 'acc_4', debit: 0, credit: inv.subtotal }, // Sales Revenue
        { accountId: 'acc_8', debit: 0, credit: inv.gstAmount } // GST Payable
      ]
    };

    setData(prev => ({
      ...prev,
      invoices: prev.invoices.map(i => i.id === inv.id ? { ...i, status: 'sent' } : i),
      journalEntries: [journalEntry, ...prev.journalEntries]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h3 className="text-xl font-bold tracking-tight">{t('invoices')}</h3>
        {canEdit && (
          <button 
            onClick={() => setShowAdd(true)}
            className="apple-button-primary flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus size={18} /> {t('createInvoice')}
          </button>
        )}
      </div>

      {showAdd && (
        <div className="apple-card p-8 mb-8 animate-in fade-in slide-in-from-top-4">
          <form onSubmit={handleAdd} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-[10px] font-bold text-apple-gray mb-2 uppercase tracking-widest">{t('clientName')}</label>
                <input 
                  type="text" 
                  required
                  value={newInv.clientName}
                  onChange={e => setNewInv(prev => ({ ...prev, clientName: e.target.value }))}
                  placeholder={t('clientName')}
                  className="w-full bg-black/[0.02] border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-apple-blue"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('dueDate')}</label>
                <input 
                  type="date" 
                  required
                  value={newInv.dueDate}
                  onChange={e => setNewInv(prev => ({ ...prev, dueDate: e.target.value }))}
                  className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-apple-gray mb-2 uppercase tracking-widest">{t('gstRate')}</label>
                <input 
                  type="number" 
                  required
                  value={data.gstRate}
                  onChange={e => setData(prev => ({ ...prev, gstRate: Number(e.target.value) }))}
                  className="w-full bg-black/[0.02] border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-apple-blue"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-4 px-4 text-[10px] font-bold text-gray-400 uppercase">
                <div className="col-span-6">{t('description')}</div>
                <div className="col-span-2 text-right">{t('qty')}</div>
                <div className="col-span-2 text-right">{t('price')}</div>
                <div className="col-span-2 text-right">{t('total')}</div>
              </div>
              {newInv.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-6">
                    <input 
                      type="text" 
                      required
                      value={item.description}
                      onChange={e => {
                        const newItems = [...newInv.items];
                        newItems[idx].description = e.target.value;
                        setNewInv(prev => ({ ...prev, items: newItems }));
                      }}
                      placeholder={t('transactionDescription')}
                      className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div className="col-span-2">
                    <input 
                      type="number" 
                      required
                      value={item.quantity}
                      onChange={e => {
                        const newItems = [...newInv.items];
                        newItems[idx].quantity = Number(e.target.value);
                        setNewInv(prev => ({ ...prev, items: newItems }));
                      }}
                      className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm text-right focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div className="col-span-2">
                    <input 
                      type="number" 
                      required
                      value={item.unitPrice}
                      onChange={e => {
                        const newItems = [...newInv.items];
                        newItems[idx].unitPrice = Number(e.target.value);
                        setNewInv(prev => ({ ...prev, items: newItems }));
                      }}
                      className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm text-right focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div className="col-span-2 text-right font-bold text-sm">
                    {formatCurrency(item.quantity * item.unitPrice, data.businessProfile.currency)}
                  </div>
                </div>
              ))}
              <button 
                type="button" 
                onClick={addItem}
                className="text-sm text-apple-blue font-bold hover:text-apple-blue/80"
              >
                + {t('addItem')}
              </button>
            </div>

            <div className="flex flex-col items-end pt-4 border-t border-gray-100 space-y-2">
              <div className="flex justify-between w-full max-w-xs">
                <span className="text-sm text-apple-gray font-bold uppercase tracking-widest">{t('subtotal')}</span>
                <span className="text-sm font-bold">{formatCurrency(newInv.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0), data.businessProfile.currency)}</span>
              </div>
              <div className="flex justify-between w-full max-w-xs">
                <span className="text-sm text-apple-gray font-bold uppercase tracking-widest">{t('gst')} ({data.gstRate}%)</span>
                <span className="text-sm font-bold">{formatCurrency(newInv.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0) * (data.gstRate / 100), data.businessProfile.currency)}</span>
              </div>
              <div className="flex justify-between w-full max-w-xs pt-2 border-t border-gray-100">
                <span className="text-lg font-black tracking-tight">{t('total')}</span>
                <span className="text-lg font-black tracking-tight">{formatCurrency(newInv.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0) * (1 + data.gstRate / 100), data.businessProfile.currency)}</span>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setNewInv({ clientName: '', dueDate: format(new Date(), 'yyyy-MM-dd'), items: [{ description: '', quantity: 1, unitPrice: 0 }] })}
                  className="px-6 py-2 text-sm text-apple-blue font-bold hover:bg-apple-blue/5 rounded-xl transition-all"
                >
                  {t('clearForm')}
                </button>
                <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-2 text-sm text-gray-500 font-bold">{t('cancel')}</button>
                <button type="submit" className="apple-button-primary px-8 py-2">{t('saveInvoice')}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInvoices.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-3xl border border-dashed border-gray-200 text-center">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">{t('noInvoicesMatch')}</p>
          </div>
        ) : (
          filteredInvoices.map(inv => (
            <div key={inv.id} className="apple-card p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-500 group">
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <p className="text-[10px] text-apple-gray font-black uppercase tracking-widest">{inv.invoiceNumber}</p>
                  <h4 className="text-xl font-black tracking-tight">{inv.clientName}</h4>
                </div>
                <span className={cn(
                  "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                  inv.status === 'paid' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                )}>
                  {t(inv.status)}
                </span>
              </div>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-[10px] font-bold text-apple-gray uppercase tracking-widest">
                  <span>{t('date')}: {formatDate(new Date(inv.date), data.language, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span>{t('dueDate')}: {formatDate(new Date(inv.dueDate), data.language, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <div className="flex justify-between items-end pt-4 border-t border-black/[0.02]">
                  <span className="text-xs font-bold text-apple-gray uppercase tracking-widest">{t('totalAmount')}</span>
                  <span className="text-2xl font-black tracking-tighter text-black">{formatCurrency(inv.total, data.businessProfile.currency)}</span>
                </div>
              </div>
              <div className="flex gap-3">
                {inv.status === 'draft' && canEdit && (
                  <button 
                    onClick={() => postInvoice(inv)}
                    className="flex-1 py-3 rounded-2xl bg-apple-blue text-white text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-apple-blue/20"
                  >
                    {t('postToLedger')}
                  </button>
                )}
                <button 
                  onClick={() => setSelectedInvoice(inv)}
                  className="flex-1 py-3 rounded-2xl bg-black/[0.03] text-xs font-black uppercase tracking-widest hover:bg-black/[0.06] transition-all"
                >
                  {t('viewDetails')}
                </button>
                {canEdit && (
                  <button 
                    onClick={() => setData(prev => ({ ...prev, invoices: prev.invoices.filter(i => i.id !== inv.id) }))}
                    className="p-3 rounded-2xl bg-red-50 text-red-500 hover:bg-red-100 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/40 z-[100] flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300 print:p-0 print:bg-white print:static print:z-0">
          <div className="bg-white w-full max-w-3xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:rounded-none print:border-none">
            <div className="p-6 border-b border-black/[0.04] flex justify-between items-center print:hidden">
              <h3 className="font-black tracking-tight">{t('invoiceDetails')}</h3>
              <div className="flex gap-3">
                <button 
                  onClick={() => window.print()}
                  className="apple-button-primary flex items-center gap-2"
                >
                  <Printer size={16} /> {t('print')}
                </button>
                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className="p-2 hover:bg-black/[0.03] rounded-full transition-colors"
                >
                  <Plus size={24} className="rotate-45 text-apple-gray" />
                </button>
              </div>
            </div>
            
            <div className="p-12 md:p-16 overflow-y-auto custom-scrollbar flex-1 print:overflow-visible print:p-0">
              <div className="flex justify-between items-start mb-16">
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center shadow-lg shadow-black/20">
                      <TrendingUp className="text-white w-7 h-7" />
                    </div>
                    <h1 className="text-3xl font-black tracking-tighter">{data.businessProfile.name}</h1>
                  </div>
                  <p className="text-sm font-bold text-apple-gray">{data.businessProfile.address}</p>
                  <p className="text-sm font-bold text-apple-gray">{data.businessProfile.email}</p>
                </div>
                <div className="text-right">
                  <h2 className="text-5xl font-black uppercase tracking-tighter mb-2">{t('invoices')}</h2>
                  <p className="text-sm font-black text-apple-gray uppercase tracking-widest">{selectedInvoice.invoiceNumber}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-16 mb-16">
                <div>
                  <h4 className="text-[10px] font-black text-apple-gray uppercase tracking-widest mb-3">{t('billTo')}</h4>
                  <p className="text-xl font-black tracking-tight">{selectedInvoice.clientName}</p>
                </div>
                <div className="text-right">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('dateIssued')}</p>
                    <p className="text-sm font-bold">
                      {new Intl.DateTimeFormat(data.language === 'ar' ? 'ar-SA' : data.language === 'bn' ? 'bn-BD' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(selectedInvoice.date))}
                    </p>
                  </div>
                  <div className="space-y-2 mt-4">
                    <p className="text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('dueDate')}</p>
                    <p className="text-sm font-bold text-red-500">
                      {new Intl.DateTimeFormat(data.language === 'ar' ? 'ar-SA' : data.language === 'bn' ? 'bn-BD' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(selectedInvoice.dueDate))}
                    </p>
                  </div>
                </div>
              </div>

              <table className="w-full mb-16">
                <thead>
                  <tr className="border-b-2 border-black">
                    <th className="py-4 text-left text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('description')}</th>
                    <th className="py-4 text-right text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('qty')}</th>
                    <th className="py-4 text-right text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('price')}</th>
                    <th className="py-4 text-right text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('total')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04]">
                  {selectedInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-6">
                        <p className="text-sm font-bold tracking-tight">{item.description}</p>
                      </td>
                      <td className="py-6 text-right text-sm font-bold text-apple-gray">{item.quantity}</td>
                      <td className="py-6 text-right text-sm font-bold text-apple-gray">{formatCurrency(item.unitPrice, data.businessProfile.currency)}</td>
                      <td className="py-6 text-right text-sm font-black">{formatCurrency(item.quantity * item.unitPrice, data.businessProfile.currency)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-black">
                    <td colSpan={2}></td>
                    <td className="pt-12 pb-2 text-right text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('subtotal')}</td>
                    <td className="pt-12 pb-2 text-right text-xl font-black tracking-tight">{formatCurrency(selectedInvoice.subtotal || selectedInvoice.total, data.businessProfile.currency)}</td>
                  </tr>
                  <tr>
                    <td colSpan={2}></td>
                    <td className="py-2 text-right text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('gstRate')} ({data.gstRate}%)</td>
                    <td className="py-2 text-right text-xl font-black tracking-tight">{formatCurrency(selectedInvoice.gstAmount || 0, data.businessProfile.currency)}</td>
                  </tr>
                  <tr className="border-t border-black/[0.04]">
                    <td colSpan={2}></td>
                    <td className="py-6 text-right text-[10px] font-black text-apple-gray uppercase tracking-widest">{t('totalAmount')}</td>
                    <td className="py-6 text-right text-4xl font-black tracking-tighter">{formatCurrency(selectedInvoice.total, data.businessProfile.currency)}</td>
                  </tr>
                </tfoot>
              </table>

              <div className="pt-12 border-t border-black/[0.04]">
                <h4 className="text-[10px] font-black text-apple-gray uppercase tracking-widest mb-4">{t('paymentTerms')}</h4>
                <p className="text-xs text-apple-gray font-bold leading-relaxed max-w-md">
                  {t('paymentTermsText')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TrialBalanceView({ data, t }: { data: BusinessData; t: (key: string) => string }) {
  const [type, setType] = useState<'unadjusted' | 'adjusted' | 'post-closing'>('unadjusted');

  const getBalances = (entryTypes: JournalEntryType[]) => {
    return data.accounts.map(account => {
      const balance = data.journalEntries
        .filter(entry => entryTypes.includes(entry.type))
        .reduce((acc, entry) => {
          const entryLines = entry.lines.filter(line => line.accountId === account.id);
          const debitSum = entryLines.reduce((sum, line) => sum + line.debit, 0);
          const creditSum = entryLines.reduce((sum, line) => sum + line.credit, 0);
          
          if (account.type === 'asset' || account.type === 'expense') {
            return acc + (debitSum - creditSum);
          } else {
            return acc + (creditSum - debitSum);
          }
        }, 0);
      return { ...account, balance };
    });
  };

  const entryTypes = type === 'unadjusted' ? ['regular'] as JournalEntryType[] : 
                    type === 'adjusted' ? ['regular', 'adjusting'] as JournalEntryType[] : 
                    ['regular', 'adjusting', 'closing'] as JournalEntryType[];

  const accounts = getBalances(entryTypes);
  const totalDebit = accounts.reduce((sum, a) => {
    if (a.type === 'asset' || a.type === 'expense') return sum + (a.balance > 0 ? a.balance : 0);
    return sum + (a.balance < 0 ? Math.abs(a.balance) : 0);
  }, 0);
  const totalCredit = accounts.reduce((sum, a) => {
    if (a.type === 'asset' || a.type === 'expense') return sum + (a.balance < 0 ? Math.abs(a.balance) : 0);
    return sum + (a.balance > 0 ? a.balance : 0);
  }, 0);

  // Correct Trial Balance logic: 
  // Assets/Expenses usually have Debit balances.
  // Liabilities/Equity/Revenue usually have Credit balances.
  const tbRows = accounts.map(a => {
    let debit = 0;
    let credit = 0;
    if (a.type === 'asset' || a.type === 'expense') {
      if (a.balance >= 0) debit = a.balance;
      else credit = Math.abs(a.balance);
    } else {
      if (a.balance >= 0) credit = a.balance;
      else debit = Math.abs(a.balance);
    }
    return { ...a, debit, credit };
  });

  const totalDebits = tbRows.reduce((sum, r) => sum + r.debit, 0);
  const totalCredits = tbRows.reduce((sum, r) => sum + r.credit, 0);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold tracking-tight">{t('trialBalance')}</h3>
        <div className="flex bg-white/50 backdrop-blur-md rounded-2xl p-1 shadow-sm border border-black/5">
          {(['unadjusted', 'adjusted', 'post-closing'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setType(tab)}
              className={cn(
                "px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                type === tab ? "bg-apple-blue text-white shadow-md" : "text-apple-gray hover:text-black"
              )}
            >
              {t(tab === 'post-closing' ? 'postClosing' : tab)}
            </button>
          ))}
        </div>
      </div>

      <div className="apple-card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/[0.02] border-b border-black/[0.04]">
              <th className="px-8 py-5 text-[10px] font-bold text-apple-gray uppercase tracking-widest">{t('account')}</th>
              <th className="px-8 py-5 text-[10px] font-bold text-apple-gray uppercase tracking-widest text-right">{t('debit')}</th>
              <th className="px-8 py-5 text-[10px] font-bold text-apple-gray uppercase tracking-widest text-right">{t('credit')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.02]">
            {tbRows.filter(r => r.debit !== 0 || r.credit !== 0).map(row => (
              <tr key={row.id} className="hover:bg-black/[0.01] transition-colors">
                <td className="px-8 py-5">
                  <span className="text-xs text-apple-gray font-mono mr-4">{row.code}</span>
                  <span className="font-bold text-sm tracking-tight">{row.name}</span>
                </td>
                <td className="px-8 py-5 text-right font-mono text-sm">
                  {row.debit !== 0 ? formatCurrency(row.debit, data.businessProfile.currency) : '-'}
                </td>
                <td className="px-8 py-5 text-right font-mono text-sm">
                  {row.credit !== 0 ? formatCurrency(row.credit, data.businessProfile.currency) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-black/[0.02] font-black">
              <td className="px-8 py-6 text-sm">{t('total')}</td>
              <td className="px-8 py-6 text-right font-mono text-base">{formatCurrency(totalDebits, data.businessProfile.currency)}</td>
              <td className="px-8 py-6 text-right font-mono text-base">{formatCurrency(totalCredits, data.businessProfile.currency)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      
      {Math.abs(totalDebits - totalCredits) > 0.01 && (
        <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium border border-red-100">
          {t('trialBalanceWarning')} {t('difference')}: {formatCurrency(totalDebits - totalCredits, data.businessProfile.currency)}
        </div>
      )}
    </div>
  );
}
function StaffView({ data, setData, searchQuery, showAlert, showConfirm, canEdit, t }: { data: BusinessData, setData: React.Dispatch<React.SetStateAction<BusinessData>>, searchQuery: string, showAlert: (t: string, m: string) => void, showConfirm: (t: string, m: string, c: () => void) => void, canEdit: boolean, t: (key: string) => string }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', position: '', baseSalary: '' });
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [bonusAmount, setBonusAmount] = useState('');
  const [bonusReason, setBonusReason] = useState('');

  const filteredStaff = data.staff.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const staff: Staff = {
      id: Math.random().toString(36).substr(2, 9),
      name: newStaff.name,
      position: newStaff.position,
      baseSalary: parseFloat(newStaff.baseSalary) || 0,
      bonuses: []
    };
    setData(prev => ({ ...prev, staff: [...prev.staff, staff] }));
    setShowAdd(false);
    setNewStaff({ name: '', position: '', baseSalary: '' });
  };

  const handleAddBonus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (!selectedStaffId) return;

    const amount = parseFloat(bonusAmount);
    const staffMember = data.staff.find(s => s.id === selectedStaffId);
    if (!staffMember) return;

    const bonus: Bonus = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      amount,
      reason: bonusReason
    };

    // Create Journal Entry for Bonus
    const journalEntry: JournalEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      description: `${t('bonus')}: ${staffMember.name} - ${bonusReason}`,
      reference: t('payrollBonus'),
      type: 'regular',
      lines: [
        { accountId: 'acc_6', debit: amount, credit: 0 }, // Payroll Expense
        { accountId: 'acc_1', debit: 0, credit: amount }  // Cash
      ]
    };

    setData(prev => ({
      ...prev,
      staff: prev.staff.map(s => s.id === selectedStaffId ? { ...s, bonuses: [...s.bonuses, bonus] } : s),
      journalEntries: [journalEntry, ...prev.journalEntries]
    }));
    setSelectedStaffId(null);
    setBonusAmount('');
    setBonusReason('');
  };

  const processPayroll = () => {
    if (!canEdit) return;
    const totalSalaries = data.staff.reduce((sum, s) => sum + s.baseSalary, 0);
    if (totalSalaries === 0) {
      showAlert(t('noPayroll'), t('addStaffFirst'));
      return;
    }

    showConfirm(t('processMonthlyPayroll'), t('processPayrollConfirm').replace('{{count}}', data.staff.length.toString()).replace('{{total}}', formatCurrency(totalSalaries, data.businessProfile.currency)), () => {
      const journalEntry: JournalEntry = {
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        description: `${t('monthlyPayroll')} - ${formatDate(new Date(), data.language, { month: 'long', year: 'numeric' })}`,
        reference: t('payrollMonthly'),
        type: 'regular',
        lines: [
          { accountId: 'acc_6', debit: totalSalaries, credit: 0 }, // Payroll Expense (acc_6)
          { accountId: 'acc_1', debit: 0, credit: totalSalaries }  // Cash (acc_1)
        ]
      };

      setData(prev => ({
        ...prev,
        journalEntries: [journalEntry, ...prev.journalEntries]
      }));
      
      showAlert(t('payrollProcessed'), t('payrollSuccess').replace('{{count}}', data.staff.length.toString()));
    });
  };

  const deleteStaff = (id: string) => {
    if (!canEdit) return;
    showConfirm(t('removeStaff'), t('confirmRemoveStaff'), () => {
      setData(prev => ({ ...prev, staff: prev.staff.filter(s => s.id !== id) }));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h3 className="text-lg font-semibold">{t('staffPayroll')}</h3>
        {canEdit && (
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button 
              onClick={processPayroll}
              className="apple-button-primary flex items-center gap-2 justify-center"
            >
              {t('processMonthlyPayroll')}
            </button>
            <button 
              onClick={() => setShowAdd(true)}
              className="apple-button-secondary flex items-center gap-2 justify-center"
            >
              <Plus size={18} /> {t('addStaffMember')}
            </button>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-2xl shadow-md border border-black/5 animate-in fade-in slide-in-from-top-4">
          <form onSubmit={handleAddStaff} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('name')}</label>
              <input 
                type="text" 
                required
                value={newStaff.name}
                onChange={e => setNewStaff(prev => ({ ...prev, name: e.target.value }))}
                placeholder={t('fullName')}
                className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('position')}</label>
              <input 
                type="text" 
                required
                value={newStaff.position}
                onChange={e => setNewStaff(prev => ({ ...prev, position: e.target.value }))}
                placeholder={t('jobTitle')}
                className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('baseSalary')}</label>
              <input 
                type="number" 
                required
                value={newStaff.baseSalary}
                onChange={e => setNewStaff(prev => ({ ...prev, baseSalary: e.target.value }))}
                placeholder={t('zeroPlaceholder')}
                className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black"
              />
            </div>
            <div className="flex items-end gap-2">
              <button 
                type="button" 
                onClick={() => setNewStaff({ name: '', position: '', baseSalary: '' })}
                className="px-4 py-2 text-sm text-apple-gray font-bold hover:text-black transition-colors"
              >
                {t('clear')}
              </button>
              <button type="submit" className="flex-1 bg-black text-white py-2 rounded-xl text-sm font-medium">{t('save')}</button>
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm text-gray-500">{t('cancel')}</button>
            </div>
          </form>
        </div>
      )}

      {selectedStaffId && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full animate-in zoom-in-95">
            <h4 className="text-xl font-bold mb-2">{t('addBonus')}</h4>
            <p className="text-sm text-gray-500 mb-6">{t('rewarding')} {data.staff.find(s => s.id === selectedStaffId)?.name}</p>
            <form onSubmit={handleAddBonus} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('bonusAmount')}</label>
                <input 
                  type="number" 
                  required
                  value={bonusAmount}
                  onChange={e => setBonusAmount(e.target.value)}
                  placeholder={t('zeroPlaceholder')}
                  className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">{t('reason')}</label>
                <input 
                  type="text" 
                  required
                  value={bonusReason}
                  onChange={e => setBonusReason(e.target.value)}
                  placeholder={t('performanceHoliday')}
                  className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-black"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-black text-white py-3 rounded-xl font-semibold">{t('addBonus')}</button>
                <button type="button" onClick={() => setSelectedStaffId(null)} className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-semibold">{t('cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredStaff.length === 0 ? (
          <div className="col-span-full apple-card p-24 border-dashed text-center">
            <Users className="mx-auto text-gray-200 mb-6" size={64} />
            <p className="text-apple-gray font-bold">{t('noStaffMatch')}</p>
          </div>
        ) : (
          filteredStaff.map(s => {
            const bonusTotal = s.bonuses.reduce((sum, b) => sum + b.amount, 0);
            return (
              <div key={s.id} className="apple-card p-8 hover:shadow-xl transition-all duration-300 group">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 bg-apple-blue/10 text-apple-blue rounded-2xl flex items-center justify-center font-black text-2xl">
                    {s.name.charAt(0)}
                  </div>
                  {canEdit && (
                    <button onClick={() => deleteStaff(s.id)} className="text-gray-200 hover:text-red-500 transition-colors p-2">
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
                <h4 className="text-xl font-black tracking-tight mb-1">{s.name}</h4>
                <p className="text-sm text-apple-gray font-bold mb-6">{s.position}</p>
                
                <div className="space-y-4 pt-6 border-t border-black/[0.04]">
                  <div className="flex justify-between text-sm">
                    <span className="text-apple-gray font-bold uppercase tracking-widest text-[10px]">{t('baseSalary')}</span>
                    <span className="font-black">{formatCurrency(s.baseSalary, data.businessProfile.currency)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-apple-gray font-bold uppercase tracking-widest text-[10px]">{t('totalBonuses')}</span>
                    <span className="font-black text-emerald-500">+{formatCurrency(bonusTotal, data.businessProfile.currency)}</span>
                  </div>
                  <div className="flex justify-between text-lg pt-4 border-t border-black/[0.04]">
                    <span className="font-black tracking-tight">{t('totalPayout')}</span>
                    <span className="font-black text-apple-blue">{formatCurrency(s.baseSalary + bonusTotal, data.businessProfile.currency)}</span>
                  </div>
                </div>

                {canEdit && (
                  <button 
                    onClick={() => setSelectedStaffId(s.id)}
                    className="w-full mt-8 py-3 rounded-2xl bg-black/[0.02] border border-black/[0.04] text-xs font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all duration-300"
                  >
                    {t('giveBonus')}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function FinancialStatementsView({ data, t }: { data: BusinessData; t: (key: string) => string }) {
  const [statement, setStatement] = useState<'income' | 'balance-sheet'>('income');

  const getBalances = (entryTypes: JournalEntryType[]) => {
    return data.accounts.map(account => {
      const balance = data.journalEntries
        .filter(entry => entryTypes.includes(entry.type))
        .reduce((acc, entry) => {
          const entryLines = entry.lines.filter(line => line.accountId === account.id);
          const debitSum = entryLines.reduce((sum, line) => sum + line.debit, 0);
          const creditSum = entryLines.reduce((sum, line) => sum + line.credit, 0);
          
          if (account.type === 'asset' || account.type === 'expense') {
            return acc + (debitSum - creditSum);
          } else {
            return acc + (creditSum - debitSum);
          }
        }, 0);
      return { ...account, balance };
    });
  };

  const accounts = getBalances(['regular', 'adjusting']);
  const revenue = accounts.filter(a => a.type === 'revenue');
  const expenses = accounts.filter(a => a.type === 'expense');
  const assets = accounts.filter(a => a.type === 'asset');
  const liabilities = accounts.filter(a => a.type === 'liability');
  const equity = accounts.filter(a => a.type === 'equity');

  const totalRevenue = revenue.reduce((sum, a) => sum + a.balance, 0);
  const totalExpenses = expenses.reduce((sum, a) => sum + a.balance, 0);
  const netIncome = totalRevenue - totalExpenses;

  const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
  const totalLiabilities = liabilities.reduce((sum, a) => sum + a.balance, 0);
  const totalEquity = equity.reduce((sum, a) => sum + a.balance, 0) + netIncome;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold tracking-tight">{t('financialStatements')}</h3>
        <div className="flex bg-white/50 backdrop-blur-md rounded-2xl p-1 shadow-sm border border-black/5">
          {(['income', 'balance-sheet'] as const).map(s => (
            <button
              key={s}
              onClick={() => setStatement(s)}
              className={cn(
                "px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                statement === s ? "bg-apple-blue text-white shadow-md" : "text-apple-gray hover:text-black"
              )}
            >
              {t(s === 'income' ? 'incomeStatement' : 'balanceSheet')}
            </button>
          ))}
        </div>
      </div>

      <div className="apple-card p-12 max-w-2xl mx-auto">
        {statement === 'income' ? (
          <div className="space-y-12">
            <div className="text-center border-b border-black/[0.04] pb-8">
              <h4 className="text-2xl font-black tracking-tighter uppercase">{t('incomeStatement')}</h4>
              <p className="text-sm text-apple-gray mt-2">
                {t('forPeriodEnded')} {new Intl.DateTimeFormat(data.language === 'ar' ? 'ar-SA' : data.language === 'bn' ? 'bn-BD' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())}
              </p>
            </div>
            
            <div className="space-y-4">
              <h5 className="font-bold uppercase text-xs text-gray-400 tracking-widest">{t('revenue')}</h5>
              {revenue.map(a => (
                <div key={a.id} className="flex justify-between text-sm">
                  <span>{a.name}</span>
                  <span className="font-mono">{formatCurrency(a.balance, data.businessProfile.currency)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold border-t pt-2">
                <span>{t('totalRevenue')}</span>
                <span className="font-mono">{formatCurrency(totalRevenue, data.businessProfile.currency)}</span>
              </div>
            </div>

            <div className="space-y-4">
              <h5 className="font-bold uppercase text-xs text-gray-400 tracking-widest">{t('expenses')}</h5>
              {expenses.map(a => (
                <div key={a.id} className="flex justify-between text-sm">
                  <span>{a.name}</span>
                  <span className="font-mono">{formatCurrency(a.balance, data.businessProfile.currency)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold border-t pt-2">
                <span>{t('totalExpenses')}</span>
                <span className="font-mono">({formatCurrency(totalExpenses, data.businessProfile.currency)})</span>
              </div>
            </div>

            <div className="flex justify-between text-lg font-bold bg-gray-50 p-4 rounded-2xl">
              <span>{t('netIncome')}</span>
              <span className={cn("font-mono", netIncome >= 0 ? "text-emerald-600" : "text-red-600")}>
                {formatCurrency(netIncome, data.businessProfile.currency)}
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="text-center border-b pb-6">
              <h4 className="text-xl font-bold uppercase tracking-widest">{t('balanceSheet')}</h4>
              <p className="text-sm text-gray-500">
                {t('asOf')} {new Intl.DateTimeFormat(data.language === 'ar' ? 'ar-SA' : data.language === 'bn' ? 'bn-BD' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h5 className="font-bold uppercase text-xs text-gray-400 tracking-widest">{t('assets')}</h5>
                <div className="space-y-3">
                  {assets.map(a => (
                    <div key={a.id} className="flex justify-between text-sm">
                      <span>{a.name}</span>
                      <span className="font-mono">{formatCurrency(a.balance, data.businessProfile.currency)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between font-bold border-t pt-2 text-apple-blue">
                  <span>{t('totalAssets')}</span>
                  <span className="font-mono">{formatCurrency(totalAssets, data.businessProfile.currency)}</span>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-4">
                  <h5 className="font-bold uppercase text-xs text-gray-400 tracking-widest">{t('liabilities')}</h5>
                  <div className="space-y-3">
                    {liabilities.map(a => (
                      <div key={a.id} className="flex justify-between text-sm">
                        <span>{a.name}</span>
                        <span className="font-mono">{formatCurrency(a.balance, data.businessProfile.currency)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between font-bold border-t pt-2">
                    <span>{t('totalLiabilities')}</span>
                    <span className="font-mono">{formatCurrency(totalLiabilities, data.businessProfile.currency)}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h5 className="font-bold uppercase text-xs text-gray-400 tracking-widest">{t('equity')}</h5>
                  <div className="space-y-3">
                    {equity.map(a => (
                      <div key={a.id} className="flex justify-between text-sm">
                        <span>{a.name}</span>
                        <span className="font-mono">{formatCurrency(a.balance, data.businessProfile.currency)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm italic text-gray-500">
                      <span>{t('netIncomeCurrentPeriod')}</span>
                      <span className="font-mono">{formatCurrency(netIncome, data.businessProfile.currency)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between font-bold border-t pt-2">
                    <span>{t('totalEquity')}</span>
                    <span className="font-mono">{formatCurrency(totalEquity, data.businessProfile.currency)}</span>
                  </div>
                </div>

                <div className="flex justify-between font-bold border-t-2 border-black pt-4 text-apple-blue">
                  <span className="text-xs uppercase">{t('totalLiabilitiesAndEquity')}</span>
                  <span className="font-mono">{formatCurrency(totalLiabilities + totalEquity, data.businessProfile.currency)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ClosingView({ data, setData, showAlert, showConfirm, canEdit, t }: { data: BusinessData, setData: React.Dispatch<React.SetStateAction<BusinessData>>, showAlert: (t: string, m: string) => void, showConfirm: (t: string, m: string, c: () => void) => void, canEdit: boolean, t: (key: string) => string }) {
  const [isClosing, setIsClosing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastNetIncome, setLastNetIncome] = useState(0);

  const getBalances = () => {
    return data.accounts.map(account => {
      const balance = data.journalEntries
        .filter(entry => entry.type !== 'closing') // Don't include existing closing entries
        .reduce((acc, entry) => {
          const entryLines = entry.lines.filter(line => line.accountId === account.id);
          const debitSum = entryLines.reduce((sum, line) => sum + line.debit, 0);
          const creditSum = entryLines.reduce((sum, line) => sum + line.credit, 0);
          
          if (account.type === 'asset' || account.type === 'expense') {
            return acc + (debitSum - creditSum);
          } else {
            return acc + (creditSum - debitSum);
          }
        }, 0);
      return { ...account, balance };
    });
  };

  const accounts = getBalances();
  const revenue = accounts.filter(a => a.type === 'revenue' && a.balance !== 0);
  const expenses = accounts.filter(a => a.type === 'expense' && a.balance !== 0);
  const totalRevenue = revenue.reduce((sum, a) => sum + a.balance, 0);
  const totalExpenses = expenses.reduce((sum, a) => sum + a.balance, 0);
  const netIncome = totalRevenue - totalExpenses;

  const handleCloseBooks = async () => {
    if (!canEdit) return;
    if (revenue.length === 0 && expenses.length === 0) {
      return;
    }

    let equityAccount = data.accounts.find(a => a.type === 'equity');
    if (!equityAccount) {
      showAlert(t('equityAccountMissing'), t('equityAccountMissingDescription'));
      return;
    }

    setIsClosing(true);
    
    // Simulate some processing time for dramatic effect
    await new Promise(resolve => setTimeout(resolve, 1500));

    const closingEntries: JournalEntry[] = [];

    // Entry 1: Close Revenue to Retained Earnings
    if (totalRevenue !== 0) {
      closingEntries.push({
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        description: t('closingEntryRevenue'),
        type: 'closing',
        lines: [
          ...revenue.map(r => ({ accountId: r.id, debit: r.balance, credit: 0 })),
          { accountId: equityAccount.id, debit: 0, credit: totalRevenue }
        ]
      });
    }

    // Entry 2: Close Expenses to Retained Earnings
    if (totalExpenses !== 0) {
      closingEntries.push({
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        description: t('closingEntryExpenses'),
        type: 'closing',
        lines: [
          ...expenses.map(e => ({ accountId: e.id, debit: 0, credit: e.balance })),
          { accountId: equityAccount.id, debit: totalExpenses, credit: 0 }
        ]
      });
    }

    setData(prev => ({
      ...prev,
      journalEntries: [...closingEntries, ...prev.journalEntries]
    }));

    setLastNetIncome(netIncome);
    setIsClosing(false);
    setShowSuccess(true);
  };

  const hasClosingEntries = data.journalEntries.some(e => e.type === 'closing');

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Left Column: Info & Action */}
        <div className="flex-1 space-y-8">
          <div className="apple-card p-10 space-y-8">
            <div className="flex items-center gap-6">
              <div className="w-14 h-14 bg-apple-blue/10 text-apple-blue rounded-2xl flex items-center justify-center">
                <Calendar size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">{t('closingBooks')}</h3>
                <p className="text-sm text-apple-gray font-bold">{t('finalizeTransactions')}</p>
              </div>
            </div>

            <p className="text-sm text-apple-gray leading-relaxed font-medium">
              {t('closingBooksDescription')}
            </p>

            <div className="space-y-6">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-apple-gray">{t('processOverview')}</h4>
              <div className="space-y-4">
                {[
                  { id: 1, text: t('closingStep1') },
                  { id: 2, text: t('closingStep2') },
                  { id: 3, text: t('closingStep3') }
                ].map(step => (
                  <div key={step.id} className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-apple-blue/10 text-apple-blue flex items-center justify-center flex-shrink-0 text-[10px] font-black mt-0.5">
                      {step.id}
                    </div>
                    <span className="text-sm text-apple-gray font-bold">{step.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6">
              {canEdit ? (
                <button 
                  onClick={handleCloseBooks}
                  disabled={isClosing || (revenue.length === 0 && expenses.length === 0)}
                  className={cn(
                    "w-full py-5 rounded-2xl font-black transition-all flex items-center justify-center gap-3 text-sm uppercase tracking-widest",
                    isClosing ? "bg-black/[0.02] text-apple-gray cursor-wait" : 
                    (revenue.length === 0 && expenses.length === 0) ? "bg-black/[0.01] text-apple-gray/50 cursor-not-allowed" :
                    "bg-black text-white hover:bg-gray-900 shadow-xl shadow-black/10 active:scale-[0.98]"
                  )}
                >
                  {isClosing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                      {t('processing')}
                    </>
                  ) : (
                    <>
                      <Calendar size={18} />
                      {t('generateClosingEntries')}
                    </>
                  )}
                </button>
              ) : (
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-center gap-3">
                  <AlertTriangle className="text-amber-500" size={20} />
                  <p className="text-xs text-amber-700 font-bold">{t('noPermissionCloseBooks')}</p>
                </div>
              )}
              
              {hasClosingEntries && (
                <p className="mt-4 text-[10px] text-amber-600 font-medium uppercase tracking-wider text-center">
                  ⚠️ {t('closingEntriesExist')}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Preview */}
        <div className="w-full md:w-80 space-y-6">
          <div className="apple-card p-8 space-y-8">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-apple-gray">{t('closingPreview')}</h4>
            
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-xs text-apple-gray font-bold">{t('totalRevenue')}</span>
                <span className="text-sm font-black text-emerald-500">{formatCurrency(totalRevenue, data.businessProfile.currency)}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-xs text-apple-gray font-bold">{t('totalExpenses')}</span>
                <span className="text-sm font-black text-red-500">({formatCurrency(totalExpenses, data.businessProfile.currency)})</span>
              </div>
              <div className="pt-6 border-t border-black/[0.04] flex justify-between items-end">
                <span className="text-xs font-black uppercase tracking-widest">{t('netIncome')}</span>
                <span className="text-xl font-black tracking-tighter">{formatCurrency(netIncome, data.businessProfile.currency)}</span>
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-black/[0.04]">
              <p className="text-[10px] font-bold text-apple-gray uppercase tracking-widest">{t('affectedAccounts')}</p>
              <div className="max-h-64 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                {[...revenue, ...expenses].map(acc => (
                  <div key={acc.id} className="flex justify-between items-center text-xs">
                    <span className="text-apple-gray font-bold truncate max-w-[120px]">{acc.name}</span>
                    <span className={cn("font-mono font-black", acc.type === 'revenue' ? "text-emerald-500" : "text-red-500")}>
                      {acc.type === 'revenue' ? '-' : '+'}{formatCurrency(acc.balance, data.businessProfile.currency)}
                    </span>
                  </div>
                ))}
                {revenue.length === 0 && expenses.length === 0 && (
                  <p className="text-center py-8 text-apple-gray italic text-xs font-bold">{t('noBalancesToClose')}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6 animate-in fade-in">
          <div className="apple-card p-12 max-w-sm w-full text-center space-y-8 animate-in zoom-in-95 duration-300">
            <div className="w-24 h-24 bg-apple-blue/10 text-apple-blue rounded-full flex items-center justify-center mx-auto">
              <Receipt size={48} />
            </div>
            <div>
              <h3 className="text-2xl font-black tracking-tight mb-2">{t('booksClosed')}</h3>
              <p className="text-apple-gray font-bold">{t('periodFinalizedSuccessfully')}</p>
              <div className="mt-6 p-4 bg-black/[0.02] rounded-2xl">
                <p className="text-[10px] font-black text-apple-gray uppercase tracking-widest mb-1">{t('netIncomeTransferred')}</p>
                <p className="text-2xl font-black tracking-tighter text-apple-blue">{formatCurrency(lastNetIncome, data.businessProfile.currency)}</p>
              </div>
            </div>
            <button 
              onClick={() => setShowSuccess(false)}
              className="apple-button-primary w-full"
            >
              {t('done')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsView({ data, setData, showAlert, canManageSystem, t }: { data: BusinessData, setData: React.Dispatch<React.SetStateAction<BusinessData>>, showAlert: (t: string, m: string) => void, canManageSystem: boolean, t: (key: string) => string }) {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'tax' | 'appearance' | 'access' | 'system'>('profile');
  const [profile, setProfile] = useState(data.businessProfile);
  const [gstRate, setGstRate] = useState(data.gstRate);
  const [themeColor, setThemeColor] = useState(data.themeColor || 'blue');
  const [currentUserRole, setCurrentUserRole] = useState(data.currentUserRole);
  const [language, setLanguage] = useState(data.language);
  const [showSaved, setShowSaved] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setData(prev => ({
      ...prev,
      businessProfile: profile,
      gstRate: gstRate,
      themeColor: themeColor,
      currentUserRole: currentUserRole,
      language: language
    }));
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  const tabs = [
    { id: 'profile', label: t('businessProfile'), icon: <Building2 size={18} /> },
    { id: 'tax', label: t('taxRegional'), icon: <Receipt size={18} /> },
    { id: 'appearance', label: t('appearance'), icon: <Laptop size={18} /> },
    { id: 'access', label: t('userAccess'), icon: <Users size={18} />, restricted: true },
    { id: 'system', label: t('systemStatus'), icon: <AlertCircle size={18} />, restricted: true },
  ].filter(tab => !tab.restricted || canManageSystem);

  return (
    <div className="max-w-5xl mx-auto space-y-12 py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 space-y-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-black text-sm uppercase tracking-widest",
                activeSubTab === tab.id 
                  ? "bg-black text-white shadow-xl shadow-black/10" 
                  : "text-apple-gray hover:bg-black/[0.02]"
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <form onSubmit={handleSaveProfile} className="apple-card p-10 space-y-10">
            {activeSubTab === 'profile' && (
              <div className="space-y-10 animate-in fade-in duration-500">
                <div className="flex items-center gap-6 pb-8 border-b border-black/[0.04]">
                  <div className="w-20 h-20 bg-gradient-to-br from-apple-blue to-indigo-600 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-apple-blue/20">
                    {profile.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tight">{profile.name}</h3>
                    <p className="text-sm text-apple-gray font-bold">{t('manageBusinessIdentity')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('businessName')}</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={e => setProfile({ ...profile, name: e.target.value })}
                      className="apple-input"
                      placeholder={t('businessNamePlaceholder')}
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('gstinTaxId')}</label>
                    <input
                      type="text"
                      value={profile.gstin}
                      onChange={e => setProfile({ ...profile, gstin: e.target.value })}
                      className="apple-input"
                      placeholder={t('taxIdPlaceholder')}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('emailAddress')}</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-apple-gray" size={16} />
                      <input
                        type="email"
                        value={profile.email}
                        onChange={e => setProfile({ ...profile, email: e.target.value })}
                        className="apple-input pl-12"
                        placeholder={t('emailPlaceholder')}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('phoneNumber')}</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-apple-gray" size={16} />
                      <input
                        type="tel"
                        value={profile.phone}
                        onChange={e => setProfile({ ...profile, phone: e.target.value })}
                        className="apple-input pl-12"
                        placeholder={t('phonePlaceholder')}
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('businessAddress')}</label>
                    <textarea
                      value={profile.address}
                      onChange={e => setProfile({ ...profile, address: e.target.value })}
                      className="apple-input min-h-[100px] py-4"
                      placeholder={t('addressPlaceholder')}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'tax' && (
              <div className="space-y-10 animate-in fade-in duration-500">
                <div className="pb-8 border-b border-black/[0.04]">
                  <h3 className="text-2xl font-black tracking-tight">{t('taxRegionalSettings')}</h3>
                  <p className="text-sm text-apple-gray font-bold">{t('configureCurrencyTax')}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('defaultCurrency')}</label>
                    <select
                      value={profile.currency}
                      onChange={e => setProfile({ ...profile, currency: e.target.value })}
                      className="apple-input"
                    >
                      <option value="USD">USD - US Dollar ($)</option>
                      <option value="INR">INR - Indian Rupee (₹)</option>
                      <option value="EUR">EUR - Euro (€)</option>
                      <option value="GBP">GBP - British Pound (£)</option>
                      <option value="OMR">OMR - Omani Rial (﷼)</option>
                      <option value="BDT">BDT - Bangladeshi Taka (৳)</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('gstRate')} (%)</label>
                    <input
                      type="number"
                      value={gstRate}
                      onChange={e => setGstRate(Number(e.target.value))}
                      className="apple-input"
                      min="0"
                      max="100"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('applicationLanguage')}</label>
                    <select
                      value={language}
                      onChange={e => setLanguage(e.target.value as Language)}
                      className="apple-input"
                    >
                      <option value="en">English</option>
                      <option value="ar">Arabic (العربية)</option>
                      <option value="bn">Bangla (বাংলা)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'appearance' && (
              <div className="space-y-10 animate-in fade-in duration-500">
                <div className="pb-8 border-b border-black/[0.04]">
                  <h3 className="text-2xl font-black tracking-tight">{t('appearance')}</h3>
                  <p className="text-sm text-apple-gray font-bold">{t('customizeAppearance')}</p>
                </div>

                <div className="space-y-6">
                  <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('accentColor')}</label>
                  <div className="flex flex-wrap gap-4">
                    {THEMES.map(theme => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setThemeColor(theme.id)}
                        className={cn(
                          "w-14 h-14 rounded-2xl transition-all flex items-center justify-center",
                          theme.color,
                          themeColor === theme.id ? "ring-4 ring-black/5 scale-110 shadow-xl" : "opacity-60 hover:opacity-100"
                        )}
                      >
                        {themeColor === theme.id && <CheckCircle2 className="text-white" size={24} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'access' && (
              <div className="space-y-10 animate-in fade-in duration-500">
                <div className="pb-8 border-b border-black/[0.04]">
                  <h3 className="text-2xl font-black tracking-tight">{t('userAccessPermissions')}</h3>
                  <p className="text-sm text-apple-gray font-bold">{t('controlFeaturesAccess')}</p>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-apple-gray ml-1">{t('currentUserRole')}</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { id: 'admin', label: t('administrator'), desc: t('adminDesc') },
                        { id: 'accountant', label: t('accountant'), desc: t('accountantDesc') },
                        { id: 'read-only', label: t('readOnly'), desc: t('readOnlyDesc') },
                      ].map(role => (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => setCurrentUserRole(role.id as any)}
                          className={cn(
                            "p-6 rounded-3xl text-left transition-all border-2",
                            currentUserRole === role.id 
                              ? "border-black bg-black text-white shadow-xl" 
                              : "border-black/[0.04] hover:border-black/10 bg-white"
                          )}
                        >
                          <p className="font-black text-sm uppercase tracking-wider mb-2">{role.label}</p>
                          <p className={cn("text-xs leading-relaxed", currentUserRole === role.id ? "text-white/70" : "text-apple-gray")}>
                            {role.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-8 bg-amber-50 rounded-3xl border border-amber-100 space-y-4">
                    <div className="flex items-center gap-3 text-amber-800">
                      <AlertTriangle size={20} />
                      <h4 className="font-black text-sm uppercase tracking-wider">{t('permissionSummary')}</h4>
                    </div>
                    <ul className="space-y-2">
                      {currentUserRole === 'admin' && (
                        <li className="text-xs text-amber-900/70 flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-amber-600" /> {t('adminPermission')}
                        </li>
                      )}
                      {currentUserRole === 'accountant' && (
                        <>
                          <li className="text-xs text-amber-900/70 flex items-center gap-2">
                            <CheckCircle2 size={14} className="text-amber-600" /> {t('accountantPermission1')}
                          </li>
                          <li className="text-xs text-amber-900/70 flex items-center gap-2 text-red-600">
                            <X size={14} /> {t('accountantPermission2')}
                          </li>
                        </>
                      )}
                      {currentUserRole === 'read-only' && (
                        <>
                          <li className="text-xs text-amber-900/70 flex items-center gap-2">
                            <CheckCircle2 size={14} className="text-amber-600" /> {t('readOnlyPermission1')}
                          </li>
                          <li className="text-xs text-amber-900/70 flex items-center gap-2 text-red-600">
                            <X size={14} /> {t('readOnlyPermission2')}
                          </li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'system' && (
              <div className="space-y-10 animate-in fade-in duration-500">
                <div className="pb-8 border-b border-black/[0.04]">
                  <h3 className="text-2xl font-black tracking-tight">{t('systemStatus')}</h3>
                  <p className="text-sm text-apple-gray font-bold">{t('systemStatusDescription')}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: t('version'), value: 'v2.4.0-pro', icon: <Info size={16} /> },
                    { label: t('database'), value: t('localStorageEncrypted'), icon: <CheckCircle2 size={16} /> },
                    { label: t('lastBackup'), value: t('automaticRealtime'), icon: <RotateCcw size={16} /> },
                    { label: t('license'), value: t('professionalEdition'), icon: <Briefcase size={16} /> },
                  ].map((item, i) => (
                    <div key={i} className="p-6 bg-black/[0.02] rounded-2xl flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-apple-gray shadow-sm">
                        {item.icon}
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-apple-gray">{item.label}</p>
                        <p className="text-sm font-black">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-10 border-t border-black/[0.04] flex items-center justify-between">
              <div className="flex items-center gap-3">
                {showSaved && (
                  <div className="flex items-center gap-2 text-emerald-500 animate-in fade-in slide-in-from-left-2">
                    <CheckCircle2 size={16} />
                    <span className="text-xs font-black uppercase tracking-widest">{t('settingsSaved')}</span>
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="apple-button-primary px-12"
              >
                {t('saveChanges')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
