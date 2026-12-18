export type UserRole = 'diaspora' | 'companion' | 'admin';
export type Language = 'en' | 'ne';
export type Currency = 'USD' | 'AUD' | 'EUR' | 'NPR';
export type ServiceCategory = 'healthcare' | 'home' | 'errands';
export type TaskStatus = 'booked' | 'assigned' | 'arrived' | 'in_progress' | 'completed';
export type SubscriptionTierId = 'basic' | 'complete' | 'peace_of_mind';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  schedule: string;
  refillDueDate: string; // YYYY-MM-DD
  remainingDays: number;
}

export interface ParentProfile {
  id: string;
  name: string;
  nameNe: string;
  age: number;
  relationship: string;
  city: string;
  tole: string;
  landmark: string;
  bloodGroup: string;
  primaryHospital: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  chronicConditions: string[];
  medications: Medication[];
  quickHealthNotes: string;
  avatarInitials: string;
}

export interface Companion {
  id: string;
  name: string;
  nameNe: string;
  phone: string;
  city: string;
  serviceAreas: string[];
  specialty: string;
  specialtyNe: string;
  rating: number;
  completedVisits: number;
  languages: string[];
  citizenshipVerified: boolean;
  policeClearance: boolean;
  backgroundCheckStatus: 'verified' | 'pending';
  activeStatus: 'approved' | 'suspended';
  avatarColor: string;
  bio: string;
  payoutMethod: 'eSewa' | 'Khalti' | 'Bank Transfer';
  payoutHandle: string;
  pendingPayoutNpr: number;
  paidOutNpr: number;
}

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  title: string;
  titleNe: string;
  description: string;
  descriptionNe: string;
  basePriceUsd: number;
  durationLabel: string;
  durationLabelNe: string;
  checklistTemplate: string[];
  popular?: boolean;
}

export interface ProofPhoto {
  id: string;
  label: string;
  labelNe: string;
  timestampIso: string;
  imageUrl: string;
  caption: string;
}

export interface ExpenseItem {
  id: string;
  description: string;
  amountNpr: number;
  receiptAttached: boolean;
}

export interface MilestoneEvent {
  status: TaskStatus;
  timestampIso: string;
  note: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface CareTask {
  id: string;
  parentId: string;
  serviceId: string;
  serviceTitle: string;
  serviceTitleNe: string;
  category: ServiceCategory;
  companionId: string | null;
  scheduledDateIso: string; // YYYY-MM-DD
  timeSlot: string;
  status: TaskStatus;
  specialInstructions: string;
  priceUsd: number;
  checklist: ChecklistItem[];
  milestones: MilestoneEvent[];
  proofPhotos: ProofPhoto[];
  expenses: ExpenseItem[];
  summaryNote?: string;
  voiceTranscriptNote?: string;
  rating?: number;
  paymentMethod?: string;
  createdAtIso: string;
}

export interface SubscriptionPlan {
  id: SubscriptionTierId;
  name: string;
  nameNe: string;
  priceUsd: number;
  visitsPerMonth: string;
  visitsPerMonthNe: string;
  popular?: boolean;
  features: string[];
  featuresNe: string[];
}

export interface DiasporaUser {
  id: string;
  name: string;
  location: string;
  email: string;
  phone: string;
  activePlanId: SubscriptionTierId;
  memberSinceIso: string;
}

export interface PayoutRecord {
  id: string;
  companionId: string;
  amountNpr: number;
  method: 'eSewa' | 'Khalti' | 'Bank Transfer';
  dateIso: string;
  reference: string;
  status: 'paid' | 'processing';
}

export interface AppState {
  diasporaUser: DiasporaUser;
  parents: ParentProfile[];
  companions: Companion[];
  tasks: CareTask[];
  payouts: PayoutRecord[];
  activeCompanionId: string;
}
