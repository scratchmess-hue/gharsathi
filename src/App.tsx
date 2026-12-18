import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BriefcaseMedical,
  ClipboardCheck,
  Home,
  LayoutGrid,
  ShieldCheck,
  Users,
  Wallet,
  CalendarClock,
} from 'lucide-react';
import {
  AppState,
  CareTask,
  Currency,
  Language,
  ParentProfile,
  ServiceCategory,
  ServiceItem,
  SubscriptionTierId,
  TaskStatus,
  UserRole,
} from './types';
import { storageService } from './services/storageService';
import { convertFromUsd } from './utils/currency';
import { t } from './utils/i18n';
import { TopBar } from './components/TopBar';
import { ToastContainer, ToastMessage } from './components/Toast';
import { BookingModal } from './components/BookingModal';
import { DiasporaDashboard } from './views/DiasporaDashboard';
import { ServicesCatalogView } from './views/ServicesCatalogView';
import { ProofTimelineView } from './views/ProofTimelineView';
import { ParentsVaultView } from './views/ParentsVaultView';
import { CompanionView } from './views/CompanionView';
import { AdminView } from './views/AdminView';

type DiasporaTab = 'home' | 'services' | 'timeline' | 'parents';
type CompanionTab = 'tasks' | 'wallet';
type AdminTab = 'dispatch' | 'vetting' | 'metrics';

export function App() {
  const [state, setState] = useState<AppState>(() => storageService.loadState());
  const [role, setRole] = useState<UserRole>('diaspora');
  const [lang, setLang] = useState<Language>('en');
  const [currency, setCurrency] = useState<Currency>('AUD');

  const [diasporaTab, setDiasporaTab] = useState<DiasporaTab>('home');
  const [companionTab, setCompanionTab] = useState<CompanionTab>('tasks');
  const [adminTab, setAdminTab] = useState<AdminTab>('dispatch');

  const [serviceCategoryFilter, setServiceCategoryFilter] = useState<ServiceCategory | 'all'>('all');
  const [selectedTaskId, setSelectedTaskId] = useState<string>(() => state.tasks[0]?.id || '');

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingServiceId, setBookingServiceId] = useState<string | undefined>(undefined);
  const [bookingParentId, setBookingParentId] = useState<string | undefined>(undefined);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    storageService.saveState(state);
  }, [state]);

  const notify = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  };

  const openBooking = (serviceId?: string, parentId?: string) => {
    setBookingServiceId(serviceId);
    setBookingParentId(parentId);
    setBookingOpen(true);
  };

  const handleConfirmBooking = (payload: {
    parentId: string;
    service: ServiceItem;
    scheduledDateIso: string;
    timeSlot: string;
    specialInstructions: string;
    paymentMethod: string;
  }) => {
    const parent = state.parents.find((p) => p.id === payload.parentId);
    const matchingCompanion = state.companions.find(
      (c) =>
        c.activeStatus === 'approved' &&
        parent &&
        c.serviceAreas.some((area) => area.includes(parent.city.split(' ')[0]))
    );

    const nowIso = new Date().toISOString();
    const newId = `TSK-2083-${104 + state.tasks.length}`;
    const newTask: CareTask = {
      id: newId,
      parentId: payload.parentId,
      serviceId: payload.service.id,
      serviceTitle: payload.service.title,
      serviceTitleNe: payload.service.titleNe,
      category: payload.service.category,
      companionId: matchingCompanion ? matchingCompanion.id : null,
      scheduledDateIso: payload.scheduledDateIso,
      timeSlot: payload.timeSlot,
      status: matchingCompanion ? 'assigned' : 'booked',
      specialInstructions: payload.specialInstructions,
      priceUsd: payload.service.basePriceUsd + 2,
      checklist: payload.service.checklistTemplate.map((text, idx) => ({
        id: `c-${idx + 1}`,
        text,
        done: false,
      })),
      milestones: [
        {
          status: 'booked',
          timestampIso: nowIso,
          note: `Booked by ${state.diasporaUser.name} via ${payload.paymentMethod}`,
        },
        ...(matchingCompanion
          ? [
              {
                status: 'assigned' as TaskStatus,
                timestampIso: nowIso,
                note: `Auto-assigned to ${matchingCompanion.name}`,
              },
            ]
          : []),
      ],
      proofPhotos: [],
      expenses: [],
      paymentMethod: payload.paymentMethod,
      createdAtIso: nowIso,
    };

    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    setSelectedTaskId(newId);
    setDiasporaTab('timeline');
    notify(`Booking ${newId} confirmed! Live in Companion & Admin views.`);
  };

  const handleSelectPlan = (planId: SubscriptionTierId) => {
    setState((prev) => ({
      ...prev,
      diasporaUser: { ...prev.diasporaUser, activePlanId: planId },
    }));
    notify('Monthly care subscription plan updated!');
  };

  const handleSaveParent = (parent: ParentProfile) => {
    setState((prev) => {
      const exists = prev.parents.some((p) => p.id === parent.id);
      return {
        ...prev,
        parents: exists
          ? prev.parents.map((p) => (p.id === parent.id ? parent : p))
          : [...prev.parents, parent],
      };
    });
    notify(`Saved profile for ${parent.name}.`);
  };

  const handleAdvanceStatus = (taskId: string, nextStatus: TaskStatus, milestoneNote: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) =>
        tk.id === taskId
          ? {
              ...tk,
              status: nextStatus,
              milestones: [
                ...tk.milestones.filter((m) => m.status !== nextStatus),
                { status: nextStatus, timestampIso: nowIso, note: milestoneNote },
              ],
            }
          : tk
      ),
    }));
  };

  const handleToggleChecklist = (taskId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) =>
        tk.id === taskId
          ? {
              ...tk,
              checklist: tk.checklist.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item
              ),
            }
          : tk
      ),
    }));
  };

  const handleAddProofPhoto = (
    taskId: string,
    label: string,
    imageUrl: string,
    caption: string
  ) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) =>
        tk.id === taskId
          ? {
              ...tk,
              proofPhotos: [
                ...tk.proofPhotos,
                {
                  id: `ph-${Date.now()}`,
                  label,
                  labelNe: label,
                  timestampIso: nowIso,
                  imageUrl,
                  caption,
                },
              ],
            }
          : tk
      ),
    }));
  };

  const handleAddExpense = (taskId: string, description: string, amountNpr: number) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) =>
        tk.id === taskId
          ? {
              ...tk,
              expenses: [
                ...tk.expenses,
                {
                  id: `exp-${Date.now()}`,
                  description,
                  amountNpr,
                  receiptAttached: true,
                },
              ],
            }
          : tk
      ),
    }));
  };

  const handleCompleteWithSummary = (taskId: string, summaryNote: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const target = prev.tasks.find((tk) => tk.id === taskId);
      const earnedNpr = target ? Math.round(convertFromUsd(target.priceUsd, 'NPR') * 0.75) : 1500;
      return {
        ...prev,
        tasks: prev.tasks.map((tk) =>
          tk.id === taskId
            ? {
                ...tk,
                status: 'completed',
                summaryNote,
                checklist: tk.checklist.map((c) => ({ ...c, done: true })),
                milestones: [
                  ...tk.milestones.filter((m) => m.status !== 'completed'),
                  {
                    status: 'completed',
                    timestampIso: nowIso,
                    note: 'Proof-of-Care submitted & verified',
                  },
                ],
              }
            : tk
        ),
        companions: prev.companions.map((c) =>
          target && c.id === target.companionId
            ? {
                ...c,
                completedVisits: c.completedVisits + 1,
                pendingPayoutNpr: c.pendingPayoutNpr + earnedNpr,
              }
            : c
        ),
      };
    });
  };

  const handleRequestPayout = (companionId: string) => {
    const comp = state.companions.find((c) => c.id === companionId);
    if (!comp || comp.pendingPayoutNpr <= 0) return;
    const amount = comp.pendingPayoutNpr;
    const refPrefix = comp.payoutMethod === 'eSewa' ? 'ESW' : comp.payoutMethod === 'Khalti' ? 'KHL' : 'BNK';
    setState((prev) => ({
      ...prev,
      companions: prev.companions.map((c) =>
        c.id === companionId
          ? { ...c, pendingPayoutNpr: 0, paidOutNpr: c.paidOutNpr + amount }
          : c
      ),
      payouts: [
        {
          id: `PAY-${Date.now().toString().slice(-4)}`,
          companionId,
          amountNpr: amount,
          method: comp.payoutMethod,
          dateIso: '2026-12-19',
          reference: `${refPrefix}-${Math.floor(1000000 + Math.random() * 9000000)}`,
          status: 'paid',
        },
        ...prev.payouts,
      ],
    }));
    notify(`NPR ${amount.toLocaleString()} settled via ${comp.payoutMethod}!`);
  };

  const handleAssignCompanion = (taskId: string, companionId: string) => {
    const comp = state.companions.find((c) => c.id === companionId);
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) =>
        tk.id === taskId
          ? {
              ...tk,
              companionId,
              status: tk.status === 'booked' ? 'assigned' : tk.status,
              milestones: [
                ...tk.milestones.filter((m) => m.status !== 'assigned'),
                {
                  status: 'assigned',
                  timestampIso: nowIso,
                  note: `Assigned by Ops to ${comp?.name || 'Companion'}`,
                },
              ],
            }
          : tk
      ),
    }));
    notify(`Assigned ${comp?.name} to ${taskId}.`);
  };

  const handleToggleCompanionStatus = (companionId: string) => {
    setState((prev) => ({
      ...prev,
      companions: prev.companions.map((c) =>
        c.id === companionId
          ? { ...c, activeStatus: c.activeStatus === 'approved' ? 'suspended' : 'approved' }
          : c
      ),
    }));
    notify('Companion vetting status updated.');
  };

  const handleRateTask = (taskId: string, rating: number) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) => (tk.id === taskId ? { ...tk, rating } : tk)),
    }));
    notify(`Rated ${rating} ★ — thank you!`);
  };

  const handleResetDemo = () => {
    const fresh = storageService.resetState();
    setState(fresh);
    setSelectedTaskId(fresh.tasks[0]?.id || '');
    notify('Demo data reset to initial Nepal seed.');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      <TopBar
        role={role}
        onRoleChange={setRole}
        lang={lang}
        onLangChange={setLang}
        currency={currency}
        onCurrencyChange={setCurrency}
        onResetDemo={handleResetDemo}
      />

      <main className="mx-auto max-w-5xl px-3 pt-4 pb-24 sm:px-6">
        {role === 'diaspora' && (
          <>
            {diasporaTab === 'home' && (
              <DiasporaDashboard
                user={state.diasporaUser}
                parents={state.parents}
                tasks={state.tasks}
                companions={state.companions}
                currency={currency}
                lang={lang}
                onBookService={openBooking}
                onOpenTimeline={(taskId) => {
                  setSelectedTaskId(taskId);
                  setDiasporaTab('timeline');
                }}
                onOpenServices={(cat) => {
                  setServiceCategoryFilter(cat || 'all');
                  setDiasporaTab('services');
                }}
                onOpenParents={() => setDiasporaTab('parents')}
              />
            )}
            {diasporaTab === 'services' && (
              <ServicesCatalogView
                currency={currency}
                lang={lang}
                activePlanId={state.diasporaUser.activePlanId}
                initialCategory={serviceCategoryFilter}
                onBookService={(srvId) => openBooking(srvId)}
                onSelectPlan={handleSelectPlan}
              />
            )}
            {diasporaTab === 'timeline' && (
              <ProofTimelineView
                tasks={state.tasks}
                selectedTaskId={selectedTaskId}
                onSelectTask={setSelectedTaskId}
                parents={state.parents}
                companions={state.companions}
                currency={currency}
                lang={lang}
                onRateTask={handleRateTask}
                onNotify={(m) => notify(m)}
              />
            )}
            {diasporaTab === 'parents' && (
              <ParentsVaultView
                parents={state.parents}
                lang={lang}
                onSaveParent={handleSaveParent}
                onBookRefill={(parentId) => openBooking('srv-rx-refill', parentId)}
              />
            )}
          </>
        )}

        {role === 'companion' && (
          <CompanionView
            companions={state.companions}
            activeCompanionId={state.activeCompanionId}
            onSelectCompanion={(id) =>
              setState((prev) => ({ ...prev, activeCompanionId: id }))
            }
            tasks={state.tasks}
            parents={state.parents}
            payouts={state.payouts}
            lang={lang}
            subTab={companionTab}
            onAdvanceStatus={handleAdvanceStatus}
            onToggleChecklist={handleToggleChecklist}
            onAddProofPhoto={handleAddProofPhoto}
            onAddExpense={handleAddExpense}
            onCompleteWithSummary={handleCompleteWithSummary}
            onRequestPayout={handleRequestPayout}
            onNotify={(m) => notify(m)}
          />
        )}

        {role === 'admin' && (
          <AdminView
            tasks={state.tasks}
            companions={state.companions}
            parents={state.parents}
            currency={currency}
            lang={lang}
            subTab={adminTab}
            onAssignCompanion={handleAssignCompanion}
            onToggleCompanionStatus={handleToggleCompanionStatus}
          />
        )}
      </main>

      {/* Bottom Mobile-First Navigation */}
      <nav
        aria-label="Primary Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E7E5E4] bg-white/95 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-around px-2 py-1.5">
          {role === 'diaspora' && (
            <>
              <NavButton
                active={diasporaTab === 'home'}
                onClick={() => setDiasporaTab('home')}
                icon={<Home className="h-5 w-5" />}
                label={t(lang, 'navHome')}
              />
              <NavButton
                active={diasporaTab === 'services'}
                onClick={() => setDiasporaTab('services')}
                icon={<LayoutGrid className="h-5 w-5" />}
                label={t(lang, 'navServices')}
              />
              <NavButton
                active={diasporaTab === 'timeline'}
                onClick={() => setDiasporaTab('timeline')}
                icon={<ClipboardCheck className="h-5 w-5" />}
                label={t(lang, 'navTimeline')}
              />
              <NavButton
                active={diasporaTab === 'parents'}
                onClick={() => setDiasporaTab('parents')}
                icon={<BriefcaseMedical className="h-5 w-5" />}
                label={t(lang, 'navParents')}
              />
            </>
          )}

          {role === 'companion' && (
            <>
              <NavButton
                active={companionTab === 'tasks'}
                onClick={() => setCompanionTab('tasks')}
                icon={<CalendarClock className="h-5 w-5" />}
                label={t(lang, 'navTasks')}
              />
              <NavButton
                active={companionTab === 'wallet'}
                onClick={() => setCompanionTab('wallet')}
                icon={<Wallet className="h-5 w-5" />}
                label={t(lang, 'navWallet')}
              />
            </>
          )}

          {role === 'admin' && (
            <>
              <NavButton
                active={adminTab === 'dispatch'}
                onClick={() => setAdminTab('dispatch')}
                icon={<Users className="h-5 w-5" />}
                label={t(lang, 'navDispatch')}
              />
              <NavButton
                active={adminTab === 'vetting'}
                onClick={() => setAdminTab('vetting')}
                icon={<ShieldCheck className="h-5 w-5" />}
                label={t(lang, 'navCompanions')}
              />
              <NavButton
                active={adminTab === 'metrics'}
                onClick={() => setAdminTab('metrics')}
                icon={<BarChart3 className="h-5 w-5" />}
                label={t(lang, 'navMetrics')}
              />
            </>
          )}
        </div>
      </nav>

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        parents={state.parents}
        initialServiceId={bookingServiceId}
        initialParentId={bookingParentId}
        currency={currency}
        lang={lang}
        onConfirmBooking={handleConfirmBooking}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
      />
    </div>
  );
}

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex min-w-[68px] flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
      active ? 'text-[#0F766E] bg-[#0F766E]/8' : 'text-stone-500 hover:text-[#1C1917]'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default App;
