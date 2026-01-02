import { Campaign, CampaignStatus } from '../types';

// Transform backend campaign to frontend format
export const transformCampaign = (backendCampaign: any): Campaign => {
  // Safety check - return empty campaign if null/undefined
  if (!backendCampaign) {
    console.warn('transformCampaign received null/undefined campaign');
    return {
      id: '',
      title: '',
      category: '',
      description: '',
      goalAmount: 0,
      currentAmount: 0,
      donorsCount: 0,
      daysLeft: 0,
      imageUrl: '',
      status: 'active' as CampaignStatus,
      organizer: 'Unknown',
    };
  }

  const endDate = backendCampaign.endDate ? new Date(backendCampaign.endDate) : null;
  const now = new Date();
  const daysLeft = endDate ? Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : 0;

  // Get donors count from donations (we'll need to fetch this separately or add it to campaign)
  const donorsCount = backendCampaign.donorsCount || 0;

  // Safely extract category name
  let categoryName = '';
  if (backendCampaign.category) {
    if (typeof backendCampaign.category === 'object' && backendCampaign.category !== null) {
      categoryName = backendCampaign.category.name || backendCampaign.category.nameAr || '';
    } else if (typeof backendCampaign.category === 'string') {
      categoryName = backendCampaign.category;
    }
  }

  // Safely extract organizer name
  let organizerName = 'Unknown';
  if (backendCampaign.createdBy) {
    if (typeof backendCampaign.createdBy === 'object' && backendCampaign.createdBy !== null) {
      organizerName = backendCampaign.createdBy.name || backendCampaign.createdBy.email || 'Unknown';
    } else if (typeof backendCampaign.createdBy === 'string') {
      organizerName = backendCampaign.createdBy;
    }
  }

  return {
    id: backendCampaign._id || backendCampaign.id || '',
    title: backendCampaign.title || backendCampaign.titleAr || '',
    category: categoryName,
    description: backendCampaign.description || backendCampaign.descriptionAr || '',
    goalAmount: backendCampaign.goalAmount || 0,
    currentAmount: backendCampaign.currentAmount || 0,
    donorsCount: donorsCount,
    daysLeft: daysLeft,
    imageUrl: backendCampaign.image || backendCampaign.images?.[0] || '',
    status: mapStatusToFrontend(backendCampaign.status),
    organizer: organizerName,
  };
};

// Transform frontend campaign to backend format
export const transformCampaignToBackend = (frontendCampaign: Partial<Campaign>, categoryId?: string): any => {
  if (!categoryId || categoryId === 'undefined' || categoryId === '') {
    throw new Error('Category ID is required. Please select a category.');
  }
  
  // Validate MongoDB ObjectId format
  if (!categoryId.match(/^[0-9a-fA-F]{24}$/)) {
    throw new Error('Invalid category ID format. Please select a valid category.');
  }
  
  return {
    title: frontendCampaign.title || '',
    titleAr: frontendCampaign.title || '',
    description: frontendCampaign.description || '',
    descriptionAr: frontendCampaign.description || '',
    category: categoryId, // Must be a valid MongoDB ObjectId
    goalAmount: frontendCampaign.goalAmount || 0,
    currentAmount: frontendCampaign.currentAmount || 0,
    image: frontendCampaign.imageUrl || '',
    status: mapStatusToBackend(frontendCampaign.status),
    endDate: frontendCampaign.daysLeft 
      ? new Date(Date.now() + frontendCampaign.daysLeft * 24 * 60 * 60 * 1000).toISOString()
      : undefined,
  };
};

// Map backend status to frontend status
const mapStatusToFrontend = (backendStatus: string): CampaignStatus => {
  const statusMap: Record<string, CampaignStatus> = {
    'active': CampaignStatus.ACTIVE,
    'completed': CampaignStatus.COMPLETED,
    'paused': CampaignStatus.PAUSED,
    'cancelled': CampaignStatus.PAUSED,
  };
  return statusMap[backendStatus] || CampaignStatus.ACTIVE;
};

// Map frontend status to backend status
const mapStatusToBackend = (frontendStatus?: CampaignStatus): string => {
  const statusMap: Record<CampaignStatus, string> = {
    [CampaignStatus.ACTIVE]: 'active',
    [CampaignStatus.COMPLETED]: 'completed',
    [CampaignStatus.PAUSED]: 'paused',
    [CampaignStatus.DRAFT]: 'paused',
    [CampaignStatus.PENDING]: 'active',
  };
  return statusMap[frontendStatus || CampaignStatus.ACTIVE] || 'active';
};

// Transform donation
export const transformDonation = (backendDonation: any): any => {
  return {
    id: backendDonation._id || backendDonation.id,
    campaignId: typeof backendDonation.campaign === 'object' 
      ? backendDonation.campaign._id 
      : backendDonation.campaign,
    campaignTitle: typeof backendDonation.campaign === 'object'
      ? (backendDonation.campaign.title || backendDonation.campaign.titleAr || '')
      : '',
    donorName: backendDonation.donorName || 'Anonymous',
    email: backendDonation.donorEmail || '',
    phone: backendDonation.donorPhone || '',
    amount: backendDonation.amount || 0,
    date: backendDonation.createdAt || new Date().toISOString(),
    status: mapDonationStatus(backendDonation.paymentStatus),
    referenceId: backendDonation.transactionId || backendDonation._id || '',
  };
};

// Map donation status
const mapDonationStatus = (backendStatus: string): 'Success' | 'Processing' | 'Failed' => {
  const statusMap: Record<string, 'Success' | 'Processing' | 'Failed'> = {
    'completed': 'Success',
    'pending': 'Processing',
    'failed': 'Failed',
    'refunded': 'Failed',
  };
  return statusMap[backendStatus] || 'Processing';
};

// Transform category
export const transformCategory = (backendCategory: any): any => {
  return {
    id: backendCategory._id || backendCategory.id,
    name: backendCategory.name || backendCategory.nameAr || '',
    nameAr: backendCategory.nameAr || backendCategory.name || '',
    description: backendCategory.description || backendCategory.descriptionAr || '',
    descriptionAr: backendCategory.descriptionAr || backendCategory.description || '',
    icon: backendCategory.icon || '',
    isActive: backendCategory.isActive !== undefined ? backendCategory.isActive : true,
  };
};

// Transform blog
export const transformBlog = (backendBlog: any): any => {
  return {
    id: backendBlog._id || backendBlog.id,
    title: backendBlog.title || backendBlog.titleAr || '',
    titleAr: backendBlog.titleAr || backendBlog.title || '',
    content: backendBlog.content || backendBlog.contentAr || '',
    contentAr: backendBlog.contentAr || backendBlog.content || '',
    excerpt: backendBlog.excerpt || backendBlog.excerptAr || '',
    excerptAr: backendBlog.excerptAr || backendBlog.excerpt || '',
    imageUrl: backendBlog.image || '',
    author: typeof backendBlog.author === 'object'
      ? backendBlog.author.name
      : 'Admin',
    authorId: typeof backendBlog.author === 'object'
      ? backendBlog.author._id
      : '',
    isPublished: backendBlog.isPublished || false,
    publishedDate: backendBlog.publishedAt || backendBlog.createdAt || new Date().toISOString(),
    views: backendBlog.views || 0,
    tags: backendBlog.tags || [],
    status: backendBlog.isPublished ? 'Published' : 'Draft',
  };
};

// Transform user
export const transformUser = (backendUser: any): any => {
  return {
    id: backendUser._id || backendUser.id,
    name: backendUser.name || '',
    email: backendUser.email || '',
    role: backendUser.role || 'viewer',
    status: backendUser.isActive ? 'active' : 'locked',
  };
};

