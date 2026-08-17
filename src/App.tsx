import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { NotificationProvider } from './context/NotificationContext.tsx';
import { WhatsAppProvider } from './context/WhatsAppContext.tsx';
import { PrintProvider } from './context/PrintContext.tsx';
import { Sidebar } from './components/layout/Sidebar.tsx';
import { Header } from './components/layout/Header.tsx';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal.tsx';
import { NotificationDrawer } from './components/layout/NotificationDrawer.tsx';
import { WhatsAppFloatingWidget } from './components/common/WhatsAppFloatingWidget.tsx';

// Views
import { DashboardView } from './components/modules/DashboardView.tsx';
import { CustomersView } from './components/modules/CustomersView.tsx';
import { BookingsView } from './components/modules/BookingsView.tsx';
import { FlightsView } from './components/modules/FlightsView.tsx';
import { UmrahView } from './components/modules/UmrahView.tsx';
import { HajjView } from './components/modules/HajjView.tsx';
import { HotelsView } from './components/modules/HotelsView.tsx';
import { VisasView } from './components/modules/VisasView.tsx';
import { TransportView } from './components/modules/TransportView.tsx';
import { PackagesView } from './components/modules/PackagesView.tsx';
import { AccountsView } from './components/modules/AccountsView.tsx';
import { RecoveryView } from './components/modules/RecoveryView.tsx';
import { ExpensesView } from './components/modules/ExpensesView.tsx';
import { InvoicesView } from './components/modules/InvoicesView.tsx';
import { ReceiptsView } from './components/modules/ReceiptsView.tsx';
import { VouchersView } from './components/modules/VouchersView.tsx';
import { PayrollView } from './components/modules/PayrollView.tsx';
import { ReportsView } from './components/modules/ReportsView.tsx';
import { TasksView } from './components/modules/TasksView.tsx';
import { PortalView } from './components/modules/PortalView.tsx';
import { SettingsView } from './components/modules/SettingsView.tsx';
import { BrandingView } from './components/modules/BrandingView.tsx';
import { UsersView } from './components/modules/UsersView.tsx';

// Modals
import { NewBookingModal } from './components/modules/NewBookingModal.tsx';
import { NewCustomerModal } from './components/modules/NewCustomerModal.tsx';
import { NewPaymentModal } from './components/modules/NewPaymentModal.tsx';
import { BookingDetailModal } from './components/modules/BookingDetailModal.tsx';
import { CustomerDetailModal } from './components/modules/CustomerDetailModal.tsx';
import { UserProfileModal } from './components/modules/UserProfileModal.tsx';

const AppContent: React.FC = () => {
  const { isProfileModalOpen, closeProfileModal, profileModalTargetUser } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Global Modals State
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [isNewCustomerOpen, setIsNewCustomerOpen] = useState(false);
  const [isNewPaymentOpen, setIsNewPaymentOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Keyboard shortcut Ctrl+K for Global Search
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleInspectBooking = (id: string) => {
    setSelectedBookingId(id);
  };

  const handleInspectCustomer = (id: string) => {
    setSelectedCustomerId(id);
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            onNavigateTab={setActiveTab}
            onOpenNewBooking={() => setIsNewBookingOpen(true)}
            onOpenNewPayment={() => setIsNewPaymentOpen(true)}
            onInspectBooking={handleInspectBooking}
            onInspectCustomer={handleInspectCustomer}
          />
        );
      case 'customers':
        return <CustomersView onSelectCustomer={handleInspectCustomer} onNewCustomer={() => setIsNewCustomerOpen(true)} />;
      case 'bookings':
        return <BookingsView onSelectBooking={handleInspectBooking} onNewBooking={() => setIsNewBookingOpen(true)} />;
      case 'flights':
        return <FlightsView onSelectBooking={handleInspectBooking} onNewFlightBooking={() => setIsNewBookingOpen(true)} />;
      case 'umrah':
        return <UmrahView onSelectBooking={handleInspectBooking} onNewUmrahBooking={() => setIsNewBookingOpen(true)} />;
      case 'hajj':
        return <HajjView onSelectBooking={handleInspectBooking} onNewHajjBooking={() => setIsNewBookingOpen(true)} />;
      case 'hotels':
        return <HotelsView onSelectBooking={handleInspectBooking} onNewHotelBooking={() => setIsNewBookingOpen(true)} />;
      case 'visas':
        return <VisasView onSelectBooking={handleInspectBooking} onNewVisaBooking={() => setIsNewBookingOpen(true)} />;
      case 'transport':
        return <TransportView onSelectBooking={handleInspectBooking} onNewTransportBooking={() => setIsNewBookingOpen(true)} />;
      case 'packages':
        return <PackagesView onSelectBooking={handleInspectBooking} onNewBooking={() => setIsNewBookingOpen(true)} />;
      case 'accounts':
        return <AccountsView />;
      case 'recovery':
        return <RecoveryView />;
      case 'expenses':
        return <ExpensesView />;
      case 'invoices':
        return <InvoicesView />;
      case 'receipts':
        return <ReceiptsView />;
      case 'vouchers':
        return <VouchersView />;
      case 'payroll':
        return <PayrollView />;
      case 'reports':
        return <ReportsView />;
      case 'tasks':
        return <TasksView />;
      case 'portal':
        return <PortalView />;
      case 'branding':
        return <BrandingView />;
      case 'settings':
        return <SettingsView onNavigateTab={setActiveTab} />;
      case 'users':
        return <UsersView />;
      default:
        return (
          <DashboardView
            onNavigateTab={setActiveTab}
            onOpenNewBooking={() => setIsNewBookingOpen(true)}
            onOpenNewPayment={() => setIsNewPaymentOpen(true)}
            onInspectBooking={handleInspectBooking}
            onInspectCustomer={handleInspectCustomer}
          />
        );
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-100 font-sans antialiased text-slate-800">
      {/* Collapsible Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setIsSidebarOpen(false);
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area with Header */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          activeTab={activeTab}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          onOpenNewBooking={() => setIsNewBookingOpen(true)}
          onOpenNewCustomer={() => setIsNewCustomerOpen(true)}
          onOpenNewPayment={() => setIsNewPaymentOpen(true)}
        />

        {/* Dynamic View Scroll Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{renderActiveView()}</div>
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectCustomer={(id) => {
          setIsSearchOpen(false);
          handleInspectCustomer(id);
        }}
        onSelectBooking={(id) => {
          setIsSearchOpen(false);
          handleInspectBooking(id);
        }}
      />

      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onNavigate={(tab) => {
          setActiveTab(tab);
          setIsNotificationsOpen(false);
        }}
      />

      <NewBookingModal
        isOpen={isNewBookingOpen}
        onClose={() => setIsNewBookingOpen(false)}
        onBookingCreated={() => {
          setIsNewBookingOpen(false);
        }}
      />

      <NewCustomerModal
        isOpen={isNewCustomerOpen}
        onClose={() => setIsNewCustomerOpen(false)}
        onCustomerCreated={() => {
          setIsNewCustomerOpen(false);
        }}
      />

      <NewPaymentModal
        isOpen={isNewPaymentOpen}
        onClose={() => setIsNewPaymentOpen(false)}
      />

      {selectedBookingId && (
        <BookingDetailModal
          isOpen={!!selectedBookingId}
          onClose={() => setSelectedBookingId(null)}
          bookingId={selectedBookingId}
          onUpdate={() => {}}
        />
      )}

      {selectedCustomerId && (
        <CustomerDetailModal
          isOpen={!!selectedCustomerId}
          onClose={() => setSelectedCustomerId(null)}
          customerId={selectedCustomerId}
          onUpdate={() => {}}
        />
      )}

      {/* Global User Profile & Avatar Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={closeProfileModal}
        targetUser={profileModalTargetUser}
      />

      {/* Persistent Floating WhatsApp Popup Widget */}
      <WhatsAppFloatingWidget onNavigateTab={setActiveTab} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <WhatsAppProvider>
          <PrintProvider>
            <AppContent />
          </PrintProvider>
        </WhatsAppProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
