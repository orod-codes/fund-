import React, { useState, useEffect } from 'react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, TrendingUp, Users, Target } from 'lucide-react';
import { mockCampaigns } from '../../services/mockData';

const Dashboard: React.FC = () => {
  const [campaigns, setCampaigns] = useState(mockCampaigns);
  const [donations, setDonations] = useState<any[]>([]);

  useEffect(() => {
    // Load campaigns from localStorage if available
    const savedCampaigns = localStorage.getItem('campaigns');
    if (savedCampaigns) {
      try {
        setCampaigns(JSON.parse(savedCampaigns));
      } catch (e) {
        console.error('Error loading campaigns:', e);
      }
    }

    // Load donations from localStorage if available
    const savedDonations = localStorage.getItem('donations');
    if (savedDonations) {
      try {
        setDonations(JSON.parse(savedDonations));
      } catch (e) {
        console.error('Error loading donations:', e);
      }
    }
  }, []);

  // Calculate statistics
  const totalRaised = campaigns.reduce((sum, c) => sum + c.currentAmount, 0);
  const totalGoal = campaigns.reduce((sum, c) => sum + c.goalAmount, 0);
  const activeCampaigns = campaigns.filter(c => c.status === 'Active').length;
  const totalDonors = campaigns.reduce((sum, c) => sum + c.donorsCount, 0);

  // Revenue trend data (last 6 months)
  const revenueTrendData = [
    { month: 'Jul', revenue: 120000 },
    { month: 'Aug', revenue: 145000 },
    { month: 'Sep', revenue: 132000 },
    { month: 'Oct', revenue: 168000 },
    { month: 'Nov', revenue: 185000 },
    { month: 'Dec', revenue: totalRaised }
  ];

  // User growth data
  const userGrowthData = [
    { month: 'Jul', users: 8500 },
    { month: 'Aug', users: 9200 },
    { month: 'Sep', users: 9800 },
    { month: 'Oct', users: 10500 },
    { month: 'Nov', users: 11500 },
    { month: 'Dec', users: totalDonors }
  ];

  // Campaign by category
  const categoryData = campaigns.reduce((acc: any, campaign) => {
    const existing = acc.find((item: any) => item.category === campaign.category);
    if (existing) {
      existing.count += 1;
      existing.amount += campaign.currentAmount;
    } else {
      acc.push({ category: campaign.category, count: 1, amount: campaign.currentAmount });
    }
    return acc;
  }, []);

  // Campaign status data
  const statusData = [
    { name: 'Active', value: campaigns.filter(c => c.status === 'Active').length, color: '#10b981' },
    { name: 'Paused', value: campaigns.filter(c => c.status === 'Paused').length, color: '#f59e0b' },
    { name: 'Completed', value: campaigns.filter(c => c.status === 'Completed').length, color: '#3b82f6' },
    { name: 'Draft', value: campaigns.filter(c => c.status === 'Draft').length, color: '#6b7280' },
    { name: 'Pending', value: campaigns.filter(c => c.status === 'Pending Approval').length, color: '#ef4444' }
  ].filter(item => item.value > 0);

  // Top campaigns by amount
  const topCampaignsData = [...campaigns]
    .sort((a, b) => b.currentAmount - a.currentAmount)
    .slice(0, 5)
    .map(c => ({
      name: c.title.length > 15 ? c.title.substring(0, 15) + '...' : c.title,
      amount: c.currentAmount,
      goal: c.goalAmount
    }));

  // Revenue by category (amount raised)
  const revenueByCategory = categoryData.map(cat => ({
    category: cat.category,
    amount: cat.amount,
    count: cat.count
  }));

  // Donation activity (last 7 days)
  const donationActivityData = [
    { day: 'Mon', donations: 45, amount: 5200 },
    { day: 'Tue', donations: 52, amount: 6800 },
    { day: 'Wed', donations: 48, amount: 6100 },
    { day: 'Thu', donations: 61, amount: 7900 },
    { day: 'Fri', donations: 55, amount: 7200 },
    { day: 'Sat', donations: 38, amount: 4800 },
    { day: 'Sun', donations: 42, amount: 5600 }
  ];

  // Recent campaigns
  const recentCampaigns = [...campaigns].sort((a, b) => {
    const dateA = (localStorage.getItem(`campaign_${a.id}_date`) || '0') as any;
    const dateB = (localStorage.getItem(`campaign_${b.id}_date`) || '0') as any;
    return dateB - dateA;
  }).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Dashboard</h1>
          <p className="text-black/50 text-lg">Welcome back! Here's what's happening with your campaigns.</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <DollarSign className="h-6 w-6 text-[#004685]" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Raised</p>
            <p className="text-3xl font-bold text-black">${totalRaised.toLocaleString()}</p>
            <p className="text-xs text-black/40 mt-1">of ${totalGoal.toLocaleString()} goal</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-green-50 rounded-xl">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Active Campaigns</p>
            <p className="text-3xl font-bold text-black">{activeCampaigns}</p>
            <p className="text-xs text-black/40 mt-1">out of {campaigns.length} total</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-purple-50 rounded-xl">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Donors</p>
            <p className="text-3xl font-bold text-black">{totalDonors.toLocaleString()}</p>
            <p className="text-xs text-black/40 mt-1">across all campaigns</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-orange-50 rounded-xl">
              <TrendingUp className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Avg. Per Campaign</p>
            <p className="text-3xl font-bold text-black">
              ${campaigns.length > 0 ? Math.round(totalRaised / campaigns.length).toLocaleString() : '0'}
            </p>
            <p className="text-xs text-black/40 mt-1">average raised</p>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h3 className="text-lg font-bold text-black mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueTrendData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#004685" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#004685" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#004685" fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* User Growth */}
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h3 className="text-lg font-bold text-black mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={userGrowthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value: any) => [value.toLocaleString(), 'Users']}
              />
              <Line type="monotone" dataKey="users" stroke="#004685" strokeWidth={3} dot={{ fill: '#004685', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Campaigns by Category */}
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h3 className="text-lg font-bold text-black mb-4">Campaigns by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="category" stroke="#6b7280" angle={-45} textAnchor="end" height={80} />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value: any) => [value, 'Campaigns']}
              />
              <Bar dataKey="count" fill="#004685" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Campaign Status */}
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h3 className="text-lg font-bold text-black mb-4">Campaign Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Campaigns by Amount */}
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h3 className="text-lg font-bold text-black mb-4">Top Campaigns by Amount</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topCampaignsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" stroke="#6b7280" />
              <YAxis dataKey="name" type="category" stroke="#6b7280" width={120} />
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Raised']}
              />
              <Bar dataKey="amount" fill="#004685" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by Category */}
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h3 className="text-lg font-bold text-black mb-4">Revenue by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueByCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="category" stroke="#6b7280" angle={-45} textAnchor="end" height={80} />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Raised']}
              />
              <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donation Activity */}
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h3 className="text-lg font-bold text-black mb-4">Donation Activity (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={donationActivityData}>
              <defs>
                <linearGradient id="colorDonations" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="day" stroke="#6b7280" />
              <YAxis yAxisId="left" stroke="#6b7280" />
              <YAxis yAxisId="right" orientation="right" stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Area yAxisId="left" type="monotone" dataKey="donations" stroke="#10b981" fillOpacity={1} fill="url(#colorDonations)" name="Donations" />
              <Line yAxisId="right" type="monotone" dataKey="amount" stroke="#004685" strokeWidth={2} dot={{ fill: '#004685', r: 4 }} name="Amount ($)" />
              <Legend />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Campaign Progress */}
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h3 className="text-lg font-bold text-black mb-4">Campaign Progress Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topCampaignsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" angle={-45} textAnchor="end" height={80} />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Bar dataKey="goal" fill="#e5e7eb" radius={[8, 8, 0, 0]} name="Goal" />
              <Bar dataKey="amount" fill="#004685" radius={[8, 8, 0, 0]} name="Raised" />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Campaigns */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
        <h3 className="text-lg font-bold text-black mb-4">Recent Campaigns</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/10">
                <th className="text-left py-3 px-4 text-sm font-bold text-black/60 uppercase">Campaign</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-black/60 uppercase">Category</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-black/60 uppercase">Raised</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-black/60 uppercase">Donors</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-black/60 uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentCampaigns.map((campaign) => (
                <tr key={campaign.id} className="border-b border-black/5 hover:bg-black/5 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-semibold text-black">{campaign.title}</div>
                    <div className="text-sm text-black/50">{campaign.organizer}</div>
                  </td>
                  <td className="py-4 px-4 text-black/70">{campaign.category}</td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-black">${campaign.currentAmount.toLocaleString()}</div>
                    <div className="text-xs text-black/50">of ${campaign.goalAmount.toLocaleString()}</div>
                  </td>
                  <td className="py-4 px-4 text-black/70">{campaign.donorsCount}</td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${
                      campaign.status === 'Active' ? 'bg-green-100 text-green-700' :
                      campaign.status === 'Paused' ? 'bg-yellow-100 text-yellow-700' :
                      campaign.status === 'Completed' ? 'bg-blue-100 text-blue-700' :
                      campaign.status === 'Draft' ? 'bg-gray-100 text-gray-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {campaign.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
