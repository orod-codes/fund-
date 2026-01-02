// Helper to calculate donors count from donations
export const calculateDonorsCount = async (campaignId: string): Promise<number> => {
  try {
    const { donationsAPI } = await import('./api');
    const donations = await donationsAPI.getAll({ campaign: campaignId });
    return donations.length || 0;
  } catch (error) {
    console.error('Error calculating donors count:', error);
    return 0;
  }
};

// Helper to get dashboard statistics
export const getDashboardStats = async () => {
  try {
    const { campaignsAPI, donationsAPI } = await import('./api');
    
    const [campaigns, donations] = await Promise.all([
      campaignsAPI.getAll(),
      donationsAPI.getAll(),
    ]);

    const totalRaised = campaigns.reduce((sum: number, c: any) => sum + (c.currentAmount || 0), 0);
    const totalGoal = campaigns.reduce((sum: number, c: any) => sum + (c.goalAmount || 0), 0);
    const activeCampaigns = campaigns.filter((c: any) => c.status === 'active').length;
    const totalDonors = new Set(donations.map((d: any) => d.donorEmail || d.donorName)).size;

    return {
      totalRaised,
      totalGoal,
      activeCampaigns,
      totalDonors,
      totalDonations: donations.length,
    };
  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    return {
      totalRaised: 0,
      totalGoal: 0,
      activeCampaigns: 0,
      totalDonors: 0,
      totalDonations: 0,
    };
  }
};


