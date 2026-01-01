
import { Campaign, CampaignStatus, User, UserRole } from '../types';

export const mockCampaigns: Campaign[] = [
  {
    id: '1',
    title: 'Support for Sarah\'s Medical Expenses',
    category: 'Medical',
    description: 'After a sudden accident, Sarah is facing significant surgery and recovery costs. Help us get her back on her feet.',
    goalAmount: 25000,
    currentAmount: 12400,
    donorsCount: 88,
    daysLeft: 15,
    imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=2070&auto=format&fit=crop',
    status: CampaignStatus.ACTIVE,
    organizer: 'Sarah\'s Family'
  },
  {
    id: '2',
    title: 'Memorial Fund for Coach David',
    category: 'Memorial',
    description: 'David spent his life coaching youth sports. We are raising funds to support his family and dedicate a park bench in his name.',
    goalAmount: 10000,
    currentAmount: 8500,
    donorsCount: 142,
    daysLeft: 5,
    imageUrl: 'https://images.unsplash.com/photo-1444491741275-3747c53c99b4?q=80&w=2070&auto=format&fit=crop',
    status: CampaignStatus.ACTIVE,
    organizer: 'Highlands Soccer Club'
  },
  {
    id: '3',
    title: 'Rebuilding the Johnson Family Home',
    category: 'Emergency',
    description: 'A house fire lost everything for the Johnsons. We are rallying as a community to provide immediate housing and clothing.',
    goalAmount: 50000,
    currentAmount: 32000,
    donorsCount: 210,
    daysLeft: 20,
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop',
    status: CampaignStatus.ACTIVE,
    organizer: 'Community Outreach'
  },
  {
    id: '4',
    title: 'Help Maria Graduate Nursing School',
    category: 'Education',
    description: 'Maria is in her final year and needs support to cover her final tuition payments and state board exams.',
    goalAmount: 5000,
    currentAmount: 1200,
    donorsCount: 24,
    daysLeft: 45,
    imageUrl: 'https://images.unsplash.com/photo-1523050335102-c325095057fb?q=80&w=2071&auto=format&fit=crop',
    status: CampaignStatus.ACTIVE,
    organizer: 'Maria S.'
  }
];

export const mockStats = {
  totalRaised: 845000,
  activeCampaigns: 142,
  totalDonors: 12500,
  countriesReached: 1
};

export const mockUsers: User[] = [
  { id: 'u1', name: 'John', email: 'john@example.com', role: UserRole.SUPER_ADMIN, status: 'active' }
];
