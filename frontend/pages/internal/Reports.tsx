import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, FileText, FileSpreadsheet, FileDown, ChevronDown, ChevronUp, Calendar, DollarSign, TrendingUp, Users, X } from 'lucide-react';
import { Campaign, Donation } from '../../types';
import { campaignsAPI, donationsAPI } from '../../services/api';
import { transformCampaign, transformDonation } from '../../services/dataTransformers';

interface ReportData {
  campaignId: string;
  campaignTitle: string;
  category: string;
  organizer: string;
  totalAmount: number;
  donationCount: number;
  donorsCount: number;
  startDate: string;
  endDate: string;
  status: string;
}

const Reports: React.FC = () => {
  const [showFilters, setShowFilters] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [reportData, setReportData] = useState<ReportData[]>([]);

  useEffect(() => {
    const loadReportData = async () => {
      try {
        const [campaignsData, donationsData] = await Promise.all([
          campaignsAPI.getAll(),
          donationsAPI.getAll(),
        ]);
        
        const campaigns = campaignsData.map(transformCampaign);
        const donations = donationsData.map(transformDonation);
        
        const reportData: ReportData[] = campaigns.map(campaign => {
          const campaignDonations = donations.filter(d => d.campaignId === campaign.id);
          return {
            campaignId: campaign.id,
            campaignTitle: campaign.title,
            category: campaign.category,
            organizer: campaign.organizer,
            totalAmount: campaign.currentAmount,
            donationCount: campaignDonations.length,
            donorsCount: new Set(campaignDonations.map(d => d.email || d.donorName)).size,
            startDate: new Date(Date.now() - campaign.daysLeft * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            endDate: new Date(Date.now() + campaign.daysLeft * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            status: campaign.status,
          };
        });
        
        setReportData(reportData);
      } catch (error) {
        console.error('Error loading report data:', error);
      }
    };
    
    loadReportData();
  }, []);

  // Get unique categories
  const categories = ['All', ...Array.from(new Set(reportData.map(r => r.category)))];

  // Filter report data
  const filteredData = reportData.filter(data => {
    const matchesCampaign = selectedCampaign === 'All' || data.campaignId === selectedCampaign;
    const matchesCategory = selectedCategory === 'All' || data.category === selectedCategory;
    const matchesSearch = searchTerm === '' || 
      data.campaignTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      data.organizer.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDateRange = (!startDate || data.startDate >= startDate) && 
                            (!endDate || data.endDate <= endDate);
    
    const matchesAmountRange = (!minAmount || data.totalAmount >= parseFloat(minAmount)) &&
                              (!maxAmount || data.totalAmount <= parseFloat(maxAmount));

    return matchesCampaign && matchesCategory && matchesSearch && matchesDateRange && matchesAmountRange;
  });

  // Calculate summary statistics
  const totalCampaigns = filteredData.length;
  const totalAmount = filteredData.reduce((sum, data) => sum + data.totalAmount, 0);
  const totalDonors = filteredData.reduce((sum, data) => sum + data.donorsCount, 0);
  const avgAmount = totalCampaigns > 0 ? totalAmount / totalCampaigns : 0;

  // Export functions
  const exportToCSV = () => {
    setShowExportMenu(false);
    const headers = ['Campaign', 'Category', 'Organizer', 'Total Amount', 'Donations', 'Donors', 'Start Date', 'End Date', 'Status'];
    const rows = filteredData.map(data => [
      data.campaignTitle,
      data.category,
      data.organizer,
      `$${data.totalAmount.toLocaleString()}`,
      data.donationCount.toString(),
      data.donorsCount.toString(),
      data.startDate,
      data.endDate,
      data.status,
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reports-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToExcel = () => {
    setShowExportMenu(false);
    // For Excel, we'll create a CSV with Excel-compatible format
    exportToCSV();
  };

  const exportToPDF = () => {
    setShowExportMenu(false);
    // Simple PDF export using window.print or a library
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Reports - ${new Date().toISOString().split('T')[0]}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #004685; color: white; }
              h1 { color: #004685; }
            </style>
          </head>
          <body>
            <h1>Campaign Reports</h1>
            <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Total Campaigns:</strong> ${totalCampaigns}</p>
            <p><strong>Total Amount:</strong> $${totalAmount.toLocaleString()}</p>
            <table>
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Category</th>
                  <th>Organizer</th>
                  <th>Total Amount</th>
                  <th>Donations</th>
                  <th>Donors</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${filteredData.map(data => `
                  <tr>
                    <td>${data.campaignTitle}</td>
                    <td>${data.category}</td>
                    <td>${data.organizer}</td>
                    <td>$${data.totalAmount.toLocaleString()}</td>
                    <td>${data.donationCount}</td>
                    <td>${data.donorsCount}</td>
                    <td>${data.status}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleResetFilters = () => {
    setSelectedCampaign('All');
    setSelectedCategory('All');
    setStartDate('');
    setEndDate('');
    setMinAmount('');
    setMaxAmount('');
    setSearchTerm('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Reports</h1>
          <p className="text-black/50 text-lg">View and export campaign reports and analytics</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-white border border-black/10 text-black px-6 py-3 rounded-xl hover:bg-black/5 transition-all shadow-sm flex items-center gap-2 font-medium"
          >
            <Filter className="h-5 w-5" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
            {showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          <button 
            onClick={() => setShowExportMenu(true)}
            className="bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium"
          >
            <Download className="h-5 w-5" />
            Export
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <TrendingUp className="h-6 w-6 text-[#004685]" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Campaigns</p>
            <p className="text-3xl font-bold text-black">{totalCampaigns}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <DollarSign className="h-6 w-6 text-[#004685]" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Amount</p>
            <p className="text-3xl font-bold text-black">${totalAmount.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <Users className="h-6 w-6 text-[#004685]" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Donors</p>
            <p className="text-3xl font-bold text-black">{totalDonors}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <DollarSign className="h-6 w-6 text-[#004685]" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Average Amount</p>
            <p className="text-3xl font-bold text-black">${Math.round(avgAmount).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-black">Filters</h2>
            <button
              onClick={handleResetFilters}
              className="text-sm text-[#004685] hover:underline font-medium"
            >
              Reset All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-semibold text-black mb-2">Campaign</label>
              <select
                value={selectedCampaign}
                onChange={(e) => setSelectedCampaign(e.target.value)}
                className="w-full px-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
              >
                <option value="All">All Campaigns</option>
                {reportData.map(campaign => (
                  <option key={campaign.campaignId} value={campaign.campaignId}>{campaign.campaignTitle}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">Start Date</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black/30" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">End Date</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black/30" />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">Min Amount</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black/30" />
                <input
                  type="number"
                  placeholder="0"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">Max Amount</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black/30" />
                <input
                  type="number"
                  placeholder="No limit"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-5">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black/30" />
          <input
            type="text"
            placeholder="Search campaigns or organizers..."
            className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-50/50 to-white border-b border-black/5">
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Campaign</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Organizer</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Total Amount</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Donations</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Donors</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Start Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">End Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-black/50">
                    No reports found matching your filters
                  </td>
                </tr>
              ) : (
                filteredData.map((data) => (
                  <tr key={data.campaignId} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-5">
                      <div className="font-semibold text-black">{data.campaignTitle}</div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-100 text-[#004685]">
                        {data.category}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-black font-medium">{data.organizer}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-[#004685]" />
                        <span className="font-bold text-black">${data.totalAmount.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-black font-medium">{data.donationCount}</td>
                    <td className="px-6 py-5 text-black font-medium">{data.donorsCount}</td>
                    <td className="px-6 py-5 text-black/70">{data.startDate}</td>
                    <td className="px-6 py-5 text-black/70">{data.endDate}</td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                        data.status === 'Active'
                          ? 'bg-[#004685] text-white'
                          : data.status === 'Completed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-black/10 text-black/60'
                      }`}>
                        {data.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-gradient-to-r from-blue-50/30 to-white px-6 py-4 border-t border-black/5 flex items-center justify-between">
          <div className="text-sm text-black/60">
            Showing <span className="font-semibold text-black">{filteredData.length}</span> of <span className="font-semibold text-black">{reportData.length}</span> campaigns
          </div>
        </div>
      </div>

      {/* Export Options Modal */}
      {showExportMenu && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[110] p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-black/10">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-black">Export Reports</h2>
                  <p className="text-black/60 mt-1">Choose your preferred export format</p>
                </div>
                <button
                  onClick={() => setShowExportMenu(false)}
                  className="text-black/40 hover:text-black transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-3">
              <button
                onClick={exportToCSV}
                className="w-full p-4 bg-white border-2 border-black/10 rounded-xl hover:border-[#004685] hover:bg-blue-50/50 transition-all flex items-center gap-4 text-left group"
              >
                <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-[#004685] transition-colors">
                  <FileText className="h-6 w-6 text-[#004685] group-hover:text-white transition-colors" />
                </div>
                <div className="flex-grow">
                  <div className="font-bold text-black">Export as CSV</div>
                  <div className="text-sm text-black/50">Comma-separated values file</div>
                </div>
              </button>

              <button
                onClick={exportToExcel}
                className="w-full p-4 bg-white border-2 border-black/10 rounded-xl hover:border-[#004685] hover:bg-blue-50/50 transition-all flex items-center gap-4 text-left group"
              >
                <div className="p-3 bg-green-100 rounded-lg group-hover:bg-[#004685] transition-colors">
                  <FileSpreadsheet className="h-6 w-6 text-green-600 group-hover:text-white transition-colors" />
                </div>
                <div className="flex-grow">
                  <div className="font-bold text-black">Export as Excel</div>
                  <div className="text-sm text-black/50">Microsoft Excel compatible format</div>
                </div>
              </button>

              <button
                onClick={exportToPDF}
                className="w-full p-4 bg-white border-2 border-black/10 rounded-xl hover:border-[#004685] hover:bg-blue-50/50 transition-all flex items-center gap-4 text-left group"
              >
                <div className="p-3 bg-red-100 rounded-lg group-hover:bg-[#004685] transition-colors">
                  <FileDown className="h-6 w-6 text-red-600 group-hover:text-white transition-colors" />
                </div>
                <div className="flex-grow">
                  <div className="font-bold text-black">Export as PDF</div>
                  <div className="text-sm text-black/50">Portable Document Format</div>
                </div>
              </button>
            </div>

            <div className="p-6 border-t border-black/10 flex justify-end">
              <button
                onClick={() => setShowExportMenu(false)}
                className="px-6 py-3 bg-white border border-black/10 text-black rounded-xl hover:bg-black/5 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
