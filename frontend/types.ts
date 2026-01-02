
export enum UserRole {
  SUPER_ADMIN = 'Super Admin'
}

export enum CampaignStatus {
  DRAFT = 'Draft',
  PENDING = 'Pending Approval',
  ACTIVE = 'Active',
  PAUSED = 'Paused',
  COMPLETED = 'Completed'
}

export interface Campaign {
  id: string;
  title: string;
  category: string;
  description: string;
  goalAmount: number;
  currentAmount: number;
  donorsCount: number;
  daysLeft: number;
  imageUrl: string;
  status: CampaignStatus;
  organizer: string;
}

export interface Donation {
  id: string;
  campaignId: string;
  campaignTitle: string;
  donorName?: string;
  email?: string;
  phone: string;
  amount: number;
  date: string;
  status: 'Success' | 'Processing' | 'Failed';
  referenceId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'locked';
}
