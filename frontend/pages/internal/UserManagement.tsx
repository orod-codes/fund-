import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, TrendingUp, Users, DollarSign, Calendar, Download, FileText, FileSpreadsheet, FileDown } from 'lucide-react';
import { usersAPI, donationsAPI } from '../../services/api';
import { transformUser, transformDonation } from '../../services/dataTransformers';

interface Donor {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalDonated: number;
  donationCount: number;
  lastDonation: string;
  campaigns: string[];
}

const UserManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [donors, setDonors] = useState<Donor[]>([]);
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [donations, setDonations] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [donationsData, usersData] = await Promise.all([
          donationsAPI.getAll(),
          usersAPI.getAll(),
        ]);
        
        const allDonations = donationsData.map(transformDonation);
        setDonations(allDonations);
        
        // Process donations to create donor list
        const donorMap = new Map<string, Donor>();
        
        allDonations.forEach((donation: any) => {
          const donorId = donation.phone || donation.email || donation.donorName || 'unknown';
          const existing = donorMap.get(donorId);
          
          if (existing) {
            existing.totalDonated += donation.amount;
            existing.donationCount += 1;
            if (!existing.campaigns.includes(donation.campaignTitle)) {
              existing.campaigns.push(donation.campaignTitle);
            }
            // Update last donation if this one is more recent
            if (new Date(donation.date) > new Date(existing.lastDonation)) {
              existing.lastDonation = donation.date;
            }
          } else {
            donorMap.set(donorId, {
              id: donorId,
              name: donation.donorName || 'Anonymous',
              email: donation.email || 'N/A',
              phone: donation.phone || 'N/A',
              totalDonated: donation.amount,
              donationCount: 1,
              lastDonation: donation.date,
              campaigns: [donation.campaignTitle]
            });
          }
        });
        
        const donorList = Array.from(donorMap.values()).sort((a, b) => b.totalDonated - a.totalDonated);
        setDonors(donorList);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    
    loadData();
  }, []);

  // Calculate statistics
  const totalDonors = donors.length;
  const totalDonated = donors.reduce((sum, d) => sum + d.totalDonated, 0);
  const averageDonation = totalDonors > 0 ? totalDonated / totalDonors : 0;
  const topDonors = [...donors].sort((a, b) => b.totalDonated - a.totalDonated).slice(0, 5);

  // Filter donors
  const filteredDonors = donors.filter(donor => 
    donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.phone.includes(searchTerm)
  );

  const handleViewDonor = (donor: Donor) => {
    setSelectedDonor(donor);
    setShowModal(true);
  };

  const getDonorDonations = (donor: Donor) => {
    return donations.filter(d => 
      (d.phone === donor.phone) || (d.donorName === donor.name)
    );
  };

  const exportToCSV = () => {
    setShowExportMenu(false);
    const headers = ['Name', 'Email', 'Phone', 'Total Donated', 'Donations Count', 'Campaigns Count', 'Last Donation'];
    const rows = filteredDonors.map(donor => [
      donor.name,
      donor.email,
      donor.phone,
      `$${donor.totalDonated.toLocaleString()}`,
      donor.donationCount.toString(),
      donor.campaigns.length.toString(),
      new Date(donor.lastDonation).toLocaleDateString(),
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `donors-${new Date().toISOString().split('T')[0]}.csv`;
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
            <title>Donors Report - ${new Date().toISOString().split('T')[0]}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #004685; color: white; }
              h1 { color: #004685; }
            </style>
          </head>
          <body>
            <h1>Donors Report</h1>
            <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Total Donors:</strong> ${filteredDonors.length}</p>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Total Donated</th>
                  <th>Donations</th>
                  <th>Campaigns</th>
                  <th>Last Donation</th>
                </tr>
              </thead>
              <tbody>
                ${filteredDonors.map(donor => `
                  <tr>
                    <td>${donor.name}</td>
                    <td>${donor.email}</td>
                    <td>${donor.phone}</td>
                    <td>$${donor.totalDonated.toLocaleString()}</td>
                    <td>${donor.donationCount}</td>
                    <td>${donor.campaigns.length}</td>
                    <td>${new Date(donor.lastDonation).toLocaleDateString()}</td>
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Donor Management</h1>
          <p className="text-black/50 text-lg">Manage and view all donors and their contributions</p>
        </div>
        <div className="relative">
          <button 
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium"
          >
            <Download className="h-5 w-5" />
            Export
          </button>
          {showExportMenu && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowExportMenu(false)}
              />
              <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-black/10 py-2 min-w-[180px] z-20">
                <button
                  onClick={exportToCSV}
                  className="w-full px-4 py-2 text-left hover:bg-black/5 flex items-center gap-2 text-black transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  Export as CSV
                </button>
                <button
                  onClick={exportToExcel}
                  className="w-full px-4 py-2 text-left hover:bg-black/5 flex items-center gap-2 text-black transition-colors"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Export as Excel
                </button>
                <button
                  onClick={exportToPDF}
                  className="w-full px-4 py-2 text-left hover:bg-black/5 flex items-center gap-2 text-black transition-colors"
                >
                  <FileDown className="h-4 w-4" />
                  Export as PDF
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
            <div className="p-3 bg-green-50 rounded-xl">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Donated</p>
            <p className="text-3xl font-bold text-black">${totalDonated.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-purple-50 rounded-xl">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Avg. Donation</p>
            <p className="text-3xl font-bold text-black">${Math.round(averageDonation).toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-orange-50 rounded-xl">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Donations</p>
            <p className="text-3xl font-bold text-black">{donations.length}</p>
          </div>
        </div>
      </div>

      {/* Top Donors */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-black">Top Donors</h3>
          <span className="text-sm text-black/50">Top 5 by total donated</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {topDonors.length > 0 ? (
            topDonors.map((donor, index) => (
              <div key={donor.id} className="text-center p-4 bg-gradient-to-br from-blue-50/50 to-white rounded-xl border border-black/5 hover:shadow-md transition-all">
                <div className="text-3xl font-bold text-black/30 mb-2">#{index + 1}</div>
                <div className="font-bold text-black truncate mb-2">{donor.name}</div>
                <div className="text-lg text-[#004685] font-bold mt-2">
                  ${donor.totalDonated.toLocaleString()}
                </div>
                <div className="text-xs text-black/50 mt-1">{donor.donationCount} {donor.donationCount === 1 ? 'donation' : 'donations'}</div>
                <div className="text-xs text-black/40 mt-1">{donor.campaigns.length} {donor.campaigns.length === 1 ? 'campaign' : 'campaigns'}</div>
              </div>
            ))
          ) : (
            <div className="col-span-5 text-center py-8 text-black/50">
              No donors yet. Donations will appear here once campaigns receive contributions.
            </div>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-black/40" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center space-x-2 px-6 py-3 bg-white border border-black/10 rounded-xl text-black/70 font-semibold hover:bg-black/5 transition-all">
            <Filter size={18} />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Donors Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-50/50 to-white border-b border-black/5">
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Phone</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Total Donated</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Donations</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Campaigns</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Last Donation</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filteredDonors.length > 0 ? (
                filteredDonors.map((donor) => (
                  <tr key={donor.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-5">
                      <div className="font-semibold text-black">{donor.name}</div>
                    </td>
                    <td className="px-6 py-5 text-black font-medium">{donor.email}</td>
                    <td className="px-6 py-5 text-black/70">{donor.phone}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-[#004685]" />
                        <span className="font-bold text-black">${donor.totalDonated.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-black font-medium">{donor.donationCount}</td>
                    <td className="px-6 py-5 text-black font-medium">{donor.campaigns.length}</td>
                    <td className="px-6 py-5 text-black/70">{new Date(donor.lastDonation).toLocaleDateString()}</td>
                    <td className="px-6 py-5">
                      <button
                        onClick={() => handleViewDonor(donor)}
                        className="flex items-center space-x-2 px-4 py-2 bg-[#004685] text-white rounded-lg hover:bg-[#003366] transition-colors text-sm font-semibold"
                      >
                        <Eye size={16} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-black/50">
                    {searchTerm ? 'No donors found matching your search.' : 'No donors yet. Donations will appear here once campaigns receive contributions.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-gradient-to-r from-blue-50/30 to-white px-6 py-4 border-t border-black/5 flex items-center justify-between">
          <div className="text-sm text-black/60">
            Showing <span className="font-semibold text-black">{filteredDonors.length}</span> of <span className="font-semibold text-black">{donors.length}</span> donors
          </div>
        </div>
      </div>

      {/* View Donor Modal */}
      {showModal && selectedDonor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[110] p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-black/10">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-black">{selectedDonor.name}</h2>
                  <p className="text-black/60 mt-1">Donor Details</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-black/40 hover:text-black transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Donor Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider">Email</label>
                  <p className="text-black mt-1">{selectedDonor.email}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider">Phone</label>
                  <p className="text-black mt-1">{selectedDonor.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider">Total Donated</label>
                  <p className="text-2xl font-bold text-[#004685] mt-1">${selectedDonor.totalDonated.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider">Total Donations</label>
                  <p className="text-2xl font-bold text-black mt-1">{selectedDonor.donationCount}</p>
                </div>
              </div>

              {/* Campaigns Supported */}
              <div>
                <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-3">
                  Campaigns Supported ({selectedDonor.campaigns.length})
                </label>
                <div className="space-y-2">
                  {selectedDonor.campaigns.map((campaign, index) => (
                    <div key={index} className="p-3 bg-black/5 rounded-lg text-black">
                      {campaign}
                    </div>
                  ))}
                </div>
              </div>

              {/* Donation History */}
              <div>
                <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-3">
                  Donation History
                </label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {getDonorDonations(selectedDonor).map((donation, index) => (
                    <div key={index} className="p-4 bg-black/5 rounded-lg flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-black">{donation.campaignTitle}</div>
                        <div className="text-sm text-black/60">
                          {new Date(donation.date).toLocaleDateString()} at {new Date(donation.date).toLocaleTimeString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-[#004685]">${donation.amount.toLocaleString()}</div>
                        <div className="text-xs text-black/50">Ref: {donation.referenceId}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-black/10 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-6 py-3 bg-black text-white rounded-xl hover:bg-black/80 transition-colors font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
