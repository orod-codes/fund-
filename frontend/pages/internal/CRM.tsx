import React, { useState, useEffect } from 'react';
import { Search, Mail, Phone, DollarSign, TrendingUp, UserCheck, X, CheckCircle, XCircle, AlertCircle, Plus, Send, Inbox, FileText, Edit, Trash2, BarChart3, Users, MessageSquare, Calendar, Target, Bell, Filter, TrendingDown, Clock, Star, FileDown, FileSpreadsheet, File } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { donationsAPI, campaignsAPI, emailTemplatesAPI, emailsAPI, donorsAPI } from '../../services/api';
import { transformDonation, transformCampaign } from '../../services/dataTransformers';
import { exportToExcel, exportToWord, exportToPDF, ExportColumn, formatCurrency, formatDate } from '../../services/exportUtils';

interface Donor {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalDonated: number;
  donationCount: number;
  lastDonation: string;
  campaigns: string[];
  status: 'active' | 'inactive' | 'vip';
  isActive: boolean; // Has donated in last 90 days
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  variables: string[];
  isActive: boolean;
}

const CRM: React.FC = () => {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'donors' | 'analytics' | 'templates' | 'send' | 'segmentation' | 'communications'>('donors');
  const [donorFilter, setDonorFilter] = useState<'all' | 'active' | 'vip' | 'inactive'>('all');
  
  // Email template states
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [templateForm, setTemplateForm] = useState({ name: '', subject: '', body: '', isActive: true });
  
  // Email sending states
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedDonorIds, setSelectedDonorIds] = useState<string[]>([]);
  const [sendForm, setSendForm] = useState({ templateId: '', customSubject: '', customBody: '', useTemplate: true });
  const [sending, setSending] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Enhanced donor profile states
  const [donorProfile, setDonorProfile] = useState<any>(null);
  const [donorNotes, setDonorNotes] = useState<any[]>([]);
  const [donorCommunications, setDonorCommunications] = useState<any[]>([]);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showCommModal, setShowCommModal] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [newComm, setNewComm] = useState({ type: 'email' as 'email' | 'call' | 'meeting' | 'promise' | 'other', subject: '', content: '', outcome: '', followUpDate: '' });
  
  // Analytics states
  const [analytics, setAnalytics] = useState<any>(null);
  
  // Segmentation states
  const [segmentFilter, setSegmentFilter] = useState<'all' | 'repeat' | 'one-time' | 'monthly' | 'major' | 'small' | 'first-time'>('all');
  
  // Export states
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    const loadCRMData = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const [donationsData, campaignsData, templatesData] = await Promise.all([
          donationsAPI.getAll().catch(err => {
            console.error('Error loading donations:', err);
            return [];
          }),
          campaignsAPI.getAll().catch(err => {
            console.error('Error loading campaigns:', err);
            return [];
          }),
          emailTemplatesAPI.getAll().catch(err => {
            console.error('Error loading templates:', err);
            return [];
          }),
        ]);

        const donations = Array.isArray(donationsData) ? donationsData : (donationsData?.data || []);
        const campaigns = Array.isArray(campaignsData) ? campaignsData : (campaignsData?.data || []);
        const templatesList = Array.isArray(templatesData) ? templatesData : (templatesData?.data || []);

        const transformedDonations = donations.map(transformDonation);
        const transformedCampaigns = campaigns.map(transformCampaign);

        // Build donor list from donations (only completed donations with email)
        const donorMap = new Map<string, Donor>();
        const now = new Date();
        const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

        transformedDonations.forEach((donation: any) => {
          // Only include donors with email and completed payments
          if (!donation.email || donation.status !== 'Success') return;

          const donorKey = donation.email.toLowerCase();
          const existing = donorMap.get(donorKey);
          const donationDate = new Date(donation.date);

          if (existing) {
            existing.totalDonated += donation.amount || 0;
            existing.donationCount += 1;
            if (!existing.campaigns.includes(donation.campaignTitle)) {
              existing.campaigns.push(donation.campaignTitle);
            }
            if (donationDate > new Date(existing.lastDonation)) {
              existing.lastDonation = donation.date;
            }
            // Update active status
            existing.isActive = donationDate >= ninetyDaysAgo;
          } else {
            donorMap.set(donorKey, {
              id: donation.id || donorKey,
              name: donation.donorName || 'Anonymous',
              email: donation.email,
              phone: donation.phone || '',
              totalDonated: donation.amount || 0,
              donationCount: 1,
              lastDonation: donation.date || new Date().toISOString(),
              campaigns: [donation.campaignTitle].filter(Boolean),
              status: (donation.amount || 0) > 1000 ? 'vip' : 'active',
              isActive: donationDate >= ninetyDaysAgo,
            });
          }
        });

        const donorsList = Array.from(donorMap.values())
          .sort((a, b) => b.totalDonated - a.totalDonated);

        setDonors(donorsList);
        setTemplates(templatesList);
      } catch (error: any) {
        console.error('Error loading CRM data:', error);
        setErrorMessage(error?.message || 'Failed to load CRM data. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    loadCRMData();
  }, []);

  // Load analytics when analytics tab is active
  useEffect(() => {
    if (activeTab === 'analytics') {
      const loadAnalytics = async () => {
        try {
          const analyticsData = await donorsAPI.getAnalytics();
          setAnalytics(analyticsData);
        } catch (error) {
          console.error('Error loading analytics:', error);
        }
      };
      loadAnalytics();
    }
  }, [activeTab]);

  // Load donor profile when viewing a donor
  const loadDonorProfile = async (email: string) => {
    try {
      const profile = await donorsAPI.getProfile(email);
      setDonorProfile(profile);
      setDonorNotes(profile.notes || []);
      setDonorCommunications(profile.communications || []);
    } catch (error) {
      console.error('Error loading donor profile:', error);
    }
  };

  const filteredDonors = donors.filter(donor => {
    const matchesSearch = 
      donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donor.phone.includes(searchTerm);
    
    const matchesFilter =
      donorFilter === 'all' ||
      (donorFilter === 'active' && donor.isActive) ||
      (donorFilter === 'vip' && donor.status === 'vip') ||
      (donorFilter === 'inactive' && !donor.isActive);
    
    return matchesSearch && matchesFilter;
  });

  const activeDonorsCount = donors.filter(d => d.isActive).length;
  const vipDonorsCount = donors.filter(d => d.status === 'vip').length;
  const totalDonations = donors.reduce((sum, d) => sum + d.totalDonated, 0);

  // Export functions
  const handleExportDonors = (format: 'excel' | 'word' | 'pdf') => {
    setShowExportMenu(false);
    
    const columns: ExportColumn[] = [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'totalDonated', label: 'Total Donated', format: formatCurrency },
      { key: 'donationCount', label: 'Donation Count' },
      { key: 'lastDonation', label: 'Last Donation', format: formatDate },
      { key: 'campaigns', label: 'Campaigns', format: (value) => Array.isArray(value) ? value.join(', ') : String(value || '') },
      { key: 'status', label: 'Status', format: (value) => String(value || '').toUpperCase() },
      { key: 'isActive', label: 'Active', format: (value) => value ? 'Yes' : 'No' },
    ];

    const exportData = {
      title: 'CRM Donors Report',
      columns,
      rows: filteredDonors,
      metadata: {
        generatedAt: new Date().toLocaleString(),
        totalRecords: filteredDonors.length,
        totalDonated: formatCurrency(totalDonations),
        activeDonors: activeDonorsCount,
        vipDonors: vipDonorsCount,
      },
    };

    switch (format) {
      case 'excel':
        exportToExcel(exportData);
        break;
      case 'word':
        exportToWord(exportData);
        break;
      case 'pdf':
        exportToPDF(exportData);
        break;
    }
  };

  const handleViewDonor = async (donor: Donor) => {
    setSelectedDonor(donor);
    setShowModal(true);
    if (donor.email) {
      await loadDonorProfile(donor.email);
    }
  };

  const handleAddNote = async () => {
    if (!selectedDonor?.email || !newNote.trim()) return;
    try {
      await donorsAPI.addNote({ email: selectedDonor.email, note: newNote });
      setNewNote('');
      setShowNoteModal(false);
      if (selectedDonor.email) {
        await loadDonorProfile(selectedDonor.email);
      }
      setSuccessMessage('Note added successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      setErrorMessage(error.message || 'Failed to add note');
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleAddCommunication = async () => {
    if (!selectedDonor?.email || !newComm.content.trim()) return;
    try {
      await donorsAPI.addCommunication({
        email: selectedDonor.email,
        ...newComm,
      });
      setNewComm({ type: 'email', subject: '', content: '', outcome: '', followUpDate: '' });
      setShowCommModal(false);
      if (selectedDonor.email) {
        await loadDonorProfile(selectedDonor.email);
      }
      setSuccessMessage('Communication logged successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      setErrorMessage(error.message || 'Failed to log communication');
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setErrorMessage(null);
      
      // Validate form data
      if (!templateForm.name || !templateForm.subject || !templateForm.body) {
        setErrorMessage('Please fill in all required fields');
        setTimeout(() => setErrorMessage(null), 5000);
        return;
      }

      // Extract variables from template body and subject
      const variablePattern = /\{\{(\w+)\}\}/g;
      const foundVariables: string[] = [];
      
      // Extract from subject
      const subjectMatches = templateForm.subject.matchAll(variablePattern);
      for (const match of subjectMatches) {
        if (match[1] && !foundVariables.includes(match[1])) {
          foundVariables.push(match[1]);
        }
      }
      
      // Extract from body
      const bodyMatches = templateForm.body.matchAll(variablePattern);
      for (const match of bodyMatches) {
        if (match[1] && !foundVariables.includes(match[1])) {
          foundVariables.push(match[1]);
        }
      }

      const templateData = {
        name: templateForm.name,
        subject: templateForm.subject,
        body: templateForm.body,
        variables: foundVariables,
        isActive: templateForm.isActive,
      };

      if (selectedTemplate) {
        const result = await emailTemplatesAPI.update(selectedTemplate.id, templateData);
        console.log('Template update result:', result);
        setSuccessMessage('Template updated successfully!');
      } else {
        const result = await emailTemplatesAPI.create(templateData);
        console.log('Template create result:', result);
        setSuccessMessage('Template created successfully!');
      }
      setShowTemplateModal(false);
      setSelectedTemplate(null);
      setTemplateForm({ name: '', subject: '', body: '', isActive: true });
      // Reload templates
      try {
        const templatesData = await emailTemplatesAPI.getAll();
        setTemplates(Array.isArray(templatesData) ? templatesData : (templatesData?.data || []));
      } catch (err) {
        console.error('Error reloading templates:', err);
        // Don't show error to user, templates will reload on next page visit
      }
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      console.error('Error saving template:', error);
      const errorMsg = error.message || error.response?.data?.message || 'Failed to save template';
      setErrorMessage(errorMsg);
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;
    try {
      await emailTemplatesAPI.delete(id);
      setSuccessMessage('Template deleted successfully!');
      const templatesData = await emailTemplatesAPI.getAll();
      setTemplates(Array.isArray(templatesData) ? templatesData : (templatesData.data || []));
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      setErrorMessage(error.message || 'Failed to delete template');
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleSendEmails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDonorIds.length === 0) {
      setErrorMessage('Please select at least one donor');
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }

    setSending(true);
    try {
      const data: any = {
        donorIds: selectedDonorIds,
      };

      if (sendForm.useTemplate && sendForm.templateId) {
        data.templateId = sendForm.templateId;
      } else {
        if (!sendForm.customSubject || !sendForm.customBody) {
          setErrorMessage('Please provide both subject and body, or select a template');
          setSending(false);
          setTimeout(() => setErrorMessage(null), 3000);
          return;
        }
        data.customSubject = sendForm.customSubject;
        data.customBody = sendForm.customBody;
      }

      const result = await emailsAPI.sendBulk(data);
      setSuccessMessage(`Emails sent successfully! ${result.successful} successful, ${result.failed} failed.`);
      setShowSendModal(false);
      setSelectedDonorIds([]);
      setSendForm({ templateId: '', customSubject: '', customBody: '', useTemplate: true });
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (error: any) {
      setErrorMessage(error.message || 'Failed to send emails');
      setTimeout(() => setErrorMessage(null), 5000);
    } finally {
      setSending(false);
    }
  };

  // Prevent rendering if there's a critical error
  if (errorMessage && errorMessage.includes('Cannot connect to server')) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl">
          {errorMessage}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">CRM - Donor Management</h1>
          <p className="text-black/50 text-lg">Manage your donors, email templates, and communications</p>
        </div>
        {activeTab === 'donors' && filteredDonors.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium"
            >
              <FileDown className="h-5 w-5" />
              Export
            </button>
            {showExportMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowExportMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-black/10 py-2 min-w-[200px] z-20">
                  <button
                    onClick={() => handleExportDonors('excel')}
                    className="w-full px-4 py-3 text-left hover:bg-black/5 flex items-center gap-3 text-black transition-colors"
                  >
                    <FileSpreadsheet className="h-5 w-5 text-green-600" />
                    <div>
                      <div className="font-semibold">Export as Excel</div>
                      <div className="text-xs text-black/50">.xls format</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleExportDonors('word')}
                    className="w-full px-4 py-3 text-left hover:bg-black/5 flex items-center gap-3 text-black transition-colors"
                  >
                    <FileText className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="font-semibold">Export as Word</div>
                      <div className="text-xs text-black/50">.doc format</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleExportDonors('pdf')}
                    className="w-full px-4 py-3 text-left hover:bg-black/5 flex items-center gap-3 text-black transition-colors"
                  >
                    <FileDown className="h-5 w-5 text-red-600" />
                    <div>
                      <div className="font-semibold">Export as PDF</div>
                      <div className="text-xs text-black/50">Print format</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl">
          {errorMessage}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-3 mb-2">
            <UserCheck className="h-5 w-5 text-[#004685]" />
            <p className="text-sm font-semibold text-black/60">Total Donors</p>
          </div>
          <p className="text-3xl font-bold text-black">{donors.length}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <p className="text-sm font-semibold text-black/60">Active Donors</p>
          </div>
          <p className="text-3xl font-bold text-green-600">{activeDonorsCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="h-5 w-5 text-yellow-600" />
            <p className="text-sm font-semibold text-black/60">VIP Donors</p>
          </div>
          <p className="text-3xl font-bold text-yellow-600">{vipDonorsCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="h-5 w-5 text-blue-600" />
            <p className="text-sm font-semibold text-black/60">Total Donated</p>
          </div>
          <p className="text-3xl font-bold text-blue-600">${totalDonations.toLocaleString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-2">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab('donors')}
            className={`flex-1 min-w-[120px] px-4 py-3 rounded-xl font-semibold transition-all text-sm ${
              activeTab === 'donors'
                ? 'bg-[#004685] text-white'
                : 'bg-white text-black/70 hover:bg-black/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <UserCheck className="h-4 w-4" />
              <span>Donors</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex-1 min-w-[120px] px-4 py-3 rounded-xl font-semibold transition-all text-sm ${
              activeTab === 'analytics'
                ? 'bg-[#004685] text-white'
                : 'bg-white text-black/70 hover:bg-black/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span>Analytics</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('segmentation')}
            className={`flex-1 min-w-[120px] px-4 py-3 rounded-xl font-semibold transition-all text-sm ${
              activeTab === 'segmentation'
                ? 'bg-[#004685] text-white'
                : 'bg-white text-black/70 hover:bg-black/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Users className="h-4 w-4" />
              <span>Segmentation</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('communications')}
            className={`flex-1 min-w-[120px] px-4 py-3 rounded-xl font-semibold transition-all text-sm ${
              activeTab === 'communications'
                ? 'bg-[#004685] text-white'
                : 'bg-white text-black/70 hover:bg-black/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <span>Communications</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('templates')}
            className={`flex-1 min-w-[120px] px-4 py-3 rounded-xl font-semibold transition-all text-sm ${
              activeTab === 'templates'
                ? 'bg-[#004685] text-white'
                : 'bg-white text-black/70 hover:bg-black/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <FileText className="h-4 w-4" />
              <span>Templates</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('send')}
            className={`flex-1 min-w-[120px] px-4 py-3 rounded-xl font-semibold transition-all text-sm ${
              activeTab === 'send'
                ? 'bg-[#004685] text-white'
                : 'bg-white text-black/70 hover:bg-black/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Send className="h-4 w-4" />
              <span>Send</span>
            </div>
          </button>
        </div>
      </div>

      {/* Donors Tab */}
      {activeTab === 'donors' && (
        <>
          {/* Search and Filters */}
          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-5">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black/30" />
                <input
                  type="text"
                  placeholder="Search donors by name, email, or phone..."
                  className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setDonorFilter('all')}
                  className={`px-4 py-3 rounded-xl font-semibold transition-all ${
                    donorFilter === 'all' ? 'bg-[#004685] text-white' : 'bg-white border border-black/10 text-black/70 hover:bg-black/5'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setDonorFilter('active')}
                  className={`px-4 py-3 rounded-xl font-semibold transition-all ${
                    donorFilter === 'active' ? 'bg-green-600 text-white' : 'bg-white border border-black/10 text-black/70 hover:bg-black/5'
                  }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setDonorFilter('vip')}
                  className={`px-4 py-3 rounded-xl font-semibold transition-all ${
                    donorFilter === 'vip' ? 'bg-yellow-600 text-white' : 'bg-white border border-black/10 text-black/70 hover:bg-black/5'
                  }`}
                >
                  VIP
                </button>
                <button
                  onClick={() => setDonorFilter('inactive')}
                  className={`px-4 py-3 rounded-xl font-semibold transition-all ${
                    donorFilter === 'inactive' ? 'bg-gray-600 text-white' : 'bg-white border border-black/10 text-black/70 hover:bg-black/5'
                  }`}
                >
                  Inactive
                </button>
              </div>
            </div>
          </div>

          {/* Donors Grid */}
          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004685] mx-auto mb-4"></div>
              <p className="text-black/50 font-medium">Loading donors...</p>
            </div>
          ) : filteredDonors.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-12 text-center">
              <p className="text-black/50 font-medium text-lg">No donors found</p>
              <p className="text-black/40 text-sm mt-2">Donors will appear here when they make donations</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDonors.map((donor) => (
                <div
                  key={donor.id}
                  className="bg-white rounded-2xl shadow-sm border border-black/5 p-6 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => handleViewDonor(donor)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        donor.status === 'vip' ? 'bg-yellow-100' : donor.isActive ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <UserCheck className={`h-6 w-6 ${
                          donor.status === 'vip' ? 'text-yellow-600' : donor.isActive ? 'text-green-600' : 'text-gray-600'
                        }`} />
                      </div>
                      <div>
                        <h3 className="font-bold text-black">{donor.name}</h3>
                        {donor.status === 'vip' && (
                          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-semibold">
                            VIP
                          </span>
                        )}
                        {!donor.isActive && (
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-semibold ml-1">
                            Inactive
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    {donor.email && (
                      <div className="flex items-center gap-2 text-black/60">
                        <Mail className="h-4 w-4" />
                        <span>{donor.email}</span>
                      </div>
                    )}
                    {donor.phone && (
                      <div className="flex items-center gap-2 text-black/60">
                        <Phone className="h-4 w-4" />
                        <span>{donor.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-black/60">
                      <DollarSign className="h-4 w-4" />
                      <span className="font-semibold text-black">${donor.totalDonated.toLocaleString()} total</span>
                    </div>
                    <div className="flex items-center gap-2 text-black/60">
                      <TrendingUp className="h-4 w-4" />
                      <span>{donor.donationCount} donation{donor.donationCount !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Email Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                try {
                  setSelectedTemplate(null);
                  setTemplateForm({ name: '', subject: '', body: '', isActive: true });
                  setShowTemplateModal(true);
                } catch (error: any) {
                  console.error('Error opening template modal:', error);
                  setErrorMessage('Failed to open template form. Please try again.');
                }
              }}
              className="bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all flex items-center gap-2 font-medium"
            >
              <Plus className="h-5 w-5" />
              Create Template
            </button>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004685] mx-auto mb-4"></div>
              <p className="text-black/50 font-medium">Loading templates...</p>
            </div>
          ) : templates.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-12 text-center">
              <p className="text-black/50 font-medium text-lg">No email templates</p>
              <p className="text-black/40 text-sm mt-2">Create your first email template to start sending emails</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {templates.map((template) => (
                <div key={template.id} className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-black text-lg">{template.name}</h3>
                      <p className="text-sm text-black/60 mt-1">Subject: {template.subject}</p>
                      {!template.isActive && (
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-semibold mt-2 inline-block">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedTemplate(template);
                          setTemplateForm({
                            name: template.name,
                            subject: template.subject,
                            body: template.body,
                            isActive: template.isActive,
                          });
                          setShowTemplateModal(true);
                        }}
                        className="p-2 hover:bg-black/5 rounded-lg transition-colors"
                      >
                        <Edit className="h-4 w-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteTemplate(template.id)}
                        className="p-2 hover:bg-black/5 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-black/70 line-clamp-3">{template.body}</p>
                  {template.variables && template.variables.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-black/5">
                      <p className="text-xs font-semibold text-black/60 mb-2">Available Variables:</p>
                      <div className="flex flex-wrap gap-2">
                        {template.variables.map((variable, idx) => (
                          <span key={idx} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                            {variable}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Send Emails Tab */}
      {activeTab === 'send' && (
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <h2 className="text-2xl font-bold text-black mb-6">Send Emails to Donors</h2>
          
          <div className="space-y-6">
            {/* Donor Selection */}
            <div>
              <label className="block text-sm font-semibold text-black/60 mb-3">Select Donors</label>
              <div className="border border-black/10 rounded-xl p-4 max-h-64 overflow-y-auto">
                {loading ? (
                  <p className="text-black/50">Loading donors...</p>
                ) : donors.length === 0 ? (
                  <p className="text-black/50">No donors available</p>
                ) : (
                  <div className="space-y-2">
                    {donors.filter(d => d.email).map((donor) => (
                      <label key={donor.id} className="flex items-center gap-3 p-2 hover:bg-black/5 rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedDonorIds.includes(donor.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedDonorIds([...selectedDonorIds, donor.id]);
                            } else {
                              setSelectedDonorIds(selectedDonorIds.filter(id => id !== donor.id));
                            }
                          }}
                          className="w-4 h-4 text-[#004685] rounded focus:ring-[#004685]"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-black">{donor.name}</p>
                          <p className="text-sm text-black/60">{donor.email}</p>
                        </div>
                        <span className="text-sm text-black/50">${donor.totalDonated.toLocaleString()}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-2 flex justify-between items-center">
                <p className="text-sm text-black/60">{selectedDonorIds.length} donor(s) selected</p>
                <button
                  onClick={() => {
                    if (selectedDonorIds.length === donors.filter(d => d.email).length) {
                      setSelectedDonorIds([]);
                    } else {
                      setSelectedDonorIds(donors.filter(d => d.email).map(d => d.id));
                    }
                  }}
                  className="text-sm text-[#004685] hover:underline"
                >
                  {selectedDonorIds.length === donors.filter(d => d.email).length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>

            {/* Email Content */}
            <div>
              <label className="block text-sm font-semibold text-black/60 mb-3">Email Content</label>
              <div className="space-y-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={sendForm.useTemplate}
                    onChange={() => setSendForm({ ...sendForm, useTemplate: true })}
                    className="w-4 h-4 text-[#004685]"
                  />
                  <span>Use Email Template</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={!sendForm.useTemplate}
                    onChange={() => setSendForm({ ...sendForm, useTemplate: false })}
                    className="w-4 h-4 text-[#004685]"
                  />
                  <span>Custom Email</span>
                </label>

                {sendForm.useTemplate ? (
                  <select
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={sendForm.templateId}
                    onChange={(e) => setSendForm({ ...sendForm, templateId: e.target.value })}
                  >
                    <option value="">Select a template...</option>
                    {templates.filter(t => t.isActive).map((template) => (
                      <option key={template.id} value={template.id}>{template.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Email Subject"
                      className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                      value={sendForm.customSubject}
                      onChange={(e) => setSendForm({ ...sendForm, customSubject: e.target.value })}
                    />
                    <textarea
                      placeholder="Email Body (use {{donorName}}, {{amount}}, {{campaignTitle}}, {{date}} as variables)"
                      rows={8}
                      className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                      value={sendForm.customBody}
                      onChange={(e) => setSendForm({ ...sendForm, customBody: e.target.value })}
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleSendEmails}
              disabled={sending || selectedDonorIds.length === 0}
              className="w-full bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all flex items-center justify-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  <span>Send Emails ({selectedDonorIds.length} donor{selectedDonorIds.length !== 1 ? 's' : ''})</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {loading && !analytics ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004685] mx-auto mb-4"></div>
              <p className="text-black/50 font-medium">Loading analytics...</p>
            </div>
          ) : analytics ? (
            <>
              {/* Overview Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                  <p className="text-sm font-semibold text-black/60 mb-2">Total Raised</p>
                  <p className="text-3xl font-bold text-black">${analytics.overview?.totalRaised?.toLocaleString() || 0}</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                  <p className="text-sm font-semibold text-black/60 mb-2">Average Donation</p>
                  <p className="text-3xl font-bold text-black">${analytics.overview?.averageDonation?.toFixed(2) || 0}</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                  <p className="text-sm font-semibold text-black/60 mb-2">Total Donors</p>
                  <p className="text-3xl font-bold text-black">{analytics.overview?.totalDonors || 0}</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                  <p className="text-sm font-semibold text-black/60 mb-2">YoY Growth</p>
                  <p className={`text-3xl font-bold ${(analytics.yearOverYear?.growth || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {analytics.yearOverYear?.growth?.toFixed(1) || 0}%
                  </p>
                </div>
              </div>

          {/* Segmentation Stats */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{analytics.segmentation?.repeatDonors || 0}</p>
              <p className="text-sm text-black/60 mt-1">Repeat Donors</p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-4 text-center">
              <p className="text-2xl font-bold text-gray-600">{analytics.segmentation?.oneTimeDonors || 0}</p>
              <p className="text-sm text-black/60 mt-1">One-Time</p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{analytics.segmentation?.monthlyDonors || 0}</p>
              <p className="text-sm text-black/60 mt-1">Monthly</p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-4 text-center">
              <p className="text-2xl font-bold text-yellow-600">{analytics.segmentation?.majorDonors || 0}</p>
              <p className="text-sm text-black/60 mt-1">Major ($1K+)</p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">{analytics.segmentation?.smallDonors || 0}</p>
                <p className="text-sm text-black/60 mt-1">Small (&lt;$100)</p>
            </div>
          </div>

          {/* Predictions */}
          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
            <h3 className="text-lg font-bold text-black mb-4">Predictions & Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <p className="font-semibold text-green-900">Likely Repeat</p>
                </div>
                <p className="text-2xl font-bold text-green-700">{analytics.predictions?.likelyRepeatDonors || 0}</p>
                <p className="text-sm text-green-700/70 mt-1">Donors likely to donate again</p>
              </div>
              <div className="p-4 bg-red-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown className="h-5 w-5 text-red-600" />
                  <p className="font-semibold text-red-900">Stopped Giving</p>
                </div>
                <p className="text-2xl font-bold text-red-700">{analytics.predictions?.stoppedGiving || 0}</p>
                <p className="text-sm text-red-700/70 mt-1">Haven't donated in 90+ days</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  <p className="font-semibold text-blue-900">Next Best Ask</p>
                </div>
                <p className="text-sm text-blue-700/70">Calculated from donation history</p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Donor Segmentation Chart */}
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
              <h3 className="text-lg font-bold text-black mb-4">Donor Segmentation</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Repeat', value: analytics.segmentation?.repeatDonors || 0, color: '#3b82f6' },
                      { name: 'One-Time', value: analytics.segmentation?.oneTimeDonors || 0, color: '#6b7280' },
                      { name: 'Monthly', value: analytics.segmentation?.monthlyDonors || 0, color: '#10b981' },
                      { name: 'Major', value: analytics.segmentation?.majorDonors || 0, color: '#f59e0b' },
                      { name: 'Small', value: analytics.segmentation?.smallDonors || 0, color: '#a855f7' },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {[
                      { name: 'Repeat', value: analytics.segmentation?.repeatDonors || 0, color: '#3b82f6' },
                      { name: 'One-Time', value: analytics.segmentation?.oneTimeDonors || 0, color: '#6b7280' },
                      { name: 'Monthly', value: analytics.segmentation?.monthlyDonors || 0, color: '#10b981' },
                      { name: 'Major', value: analytics.segmentation?.majorDonors || 0, color: '#f59e0b' },
                      { name: 'Small', value: analytics.segmentation?.smallDonors || 0, color: '#a855f7' },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Year Over Year Comparison */}
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
              <h3 className="text-lg font-bold text-black mb-4">Year Over Year</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { year: 'Last Year', amount: analytics.yearOverYear?.lastYear || 0 },
                  { year: 'This Year', amount: analytics.yearOverYear?.thisYear || 0 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="year" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    formatter={(value: any) => [`$${value.toLocaleString()}`, 'Amount']}
                  />
                  <Bar dataKey="amount" fill="#004685" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-12 text-center">
              <p className="text-black/50 font-medium text-lg">No analytics data available</p>
              <p className="text-black/40 text-sm mt-2">Analytics will appear here once you have donation data</p>
            </div>
          )}
        </div>
      )}

      {/* Segmentation Tab */}
      {activeTab === 'segmentation' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-5">
            <div className="flex gap-2 flex-wrap">
              {(['all', 'repeat', 'one-time', 'monthly', 'major', 'small', 'first-time'] as const).map((segment) => (
                <button
                  key={segment}
                  onClick={() => setSegmentFilter(segment)}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all text-sm ${
                    segmentFilter === segment
                      ? 'bg-[#004685] text-white'
                      : 'bg-white border border-black/10 text-black/70 hover:bg-black/5'
                  }`}
                >
                  {segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {donors
              .filter(donor => {
                if (segmentFilter === 'all') return true;
                if (segmentFilter === 'repeat') return donor.donationCount > 1;
                if (segmentFilter === 'one-time') return donor.donationCount === 1;
                if (segmentFilter === 'monthly') return donor.isActive && donor.donationCount > 1;
                if (segmentFilter === 'major') return donor.totalDonated >= 1000;
                if (segmentFilter === 'small') return donor.totalDonated < 100;
                if (segmentFilter === 'first-time') {
                  const ninetyDaysAgo = new Date();
                  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
                  return new Date(donor.lastDonation) >= ninetyDaysAgo && donor.donationCount === 1;
                }
                return true;
              })
              .map((donor) => (
                <div
                  key={donor.id}
                  className="bg-white rounded-2xl shadow-sm border border-black/5 p-6 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => handleViewDonor(donor)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        donor.status === 'vip' ? 'bg-yellow-100' : donor.isActive ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <UserCheck className={`h-6 w-6 ${
                          donor.status === 'vip' ? 'text-yellow-600' : donor.isActive ? 'text-green-600' : 'text-gray-600'
                        }`} />
                      </div>
                      <div>
                        <h3 className="font-bold text-black">{donor.name}</h3>
                        <p className="text-sm text-black/60">{donor.email}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-black/60">
                      <DollarSign className="h-4 w-4" />
                      <span className="font-semibold text-black">${donor.totalDonated.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-black/60">
                      <TrendingUp className="h-4 w-4" />
                      <span>{donor.donationCount} donation{donor.donationCount !== 1 ? 's' : ''}</span>
                    </div>
                    {analytics?.predictions?.nextBestAsk?.[donor.email] && (
                      <div className="flex items-center gap-2 text-blue-600">
                        <Target className="h-4 w-4" />
                        <span className="font-semibold">Next Ask: ${analytics.predictions.nextBestAsk[donor.email]}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Communications Tab */}
      {activeTab === 'communications' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-black">All Communications</h3>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black/30" />
                <input
                  type="text"
                  placeholder="Search by donor name or email..."
                  className="pl-12 pr-4 py-2 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            {loading ? (
              <div className="text-center py-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004685] mx-auto mb-4"></div>
                <p className="text-black/50 font-medium">Loading communications...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {donors
                  .filter(donor => 
                    donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    donor.email.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((donor) => (
                    <div key={donor.id} className="border border-black/10 rounded-xl p-4 hover:shadow-md transition-all">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            donor.status === 'vip' ? 'bg-yellow-100' : donor.isActive ? 'bg-green-100' : 'bg-gray-100'
                          }`}>
                            <UserCheck className={`h-5 w-5 ${
                              donor.status === 'vip' ? 'text-yellow-600' : donor.isActive ? 'text-green-600' : 'text-gray-600'
                            }`} />
                          </div>
                          <div>
                            <p className="font-semibold text-black">{donor.name}</p>
                            <p className="text-sm text-black/60">{donor.email}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleViewDonor(donor)}
                          className="text-[#004685] hover:underline text-sm font-semibold px-4 py-2 bg-blue-50 rounded-lg hover:bg-blue-100 transition-all"
                        >
                          View Communications
                        </button>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-black/60">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          <span>${donor.totalDonated.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-4 w-4" />
                          <span>{donor.donationCount} donation{donor.donationCount !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>Last: {new Date(donor.lastDonation).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                {donors.filter(donor => 
                  donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  donor.email.toLowerCase().includes(searchTerm.toLowerCase())
                ).length === 0 && (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 text-black/30 mx-auto mb-4" />
                    <p className="text-black/50 font-medium">No donors found</p>
                    <p className="text-black/40 text-sm mt-2">Communications will appear here when you log interactions with donors</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Donor Detail Modal */}
      {showModal && selectedDonor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-black">Donor Details</h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedDonor(null);
                }}
                className="p-2 hover:bg-black/5 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-black/60" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-black/60 mb-1">Name</p>
                  <p className="text-black font-medium">{selectedDonor.name}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-black/60 mb-1">Status</p>
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${
                    selectedDonor.status === 'vip' ? 'bg-yellow-100 text-yellow-700' :
                    selectedDonor.isActive ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedDonor.status === 'vip' ? 'VIP' : selectedDonor.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-black/60 mb-1">Email</p>
                  <p className="text-black">{selectedDonor.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-black/60 mb-1">Phone</p>
                  <p className="text-black">{selectedDonor.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-black/60 mb-1">Total Donated</p>
                  <p className="text-black font-bold text-lg">${selectedDonor.totalDonated.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-black/60 mb-1">Donation Count</p>
                  <p className="text-black font-medium">{selectedDonor.donationCount}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-black/60 mb-1">Last Donation</p>
                  <p className="text-black">
                    {new Date(selectedDonor.lastDonation).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-black/60 mb-2">Supported Campaigns</p>
                <div className="flex flex-wrap gap-2">
                  {selectedDonor.campaigns.length > 0 ? (
                    selectedDonor.campaigns.map((campaign, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
                      >
                        {campaign}
                      </span>
                    ))
                  ) : (
                    <p className="text-black/50">No campaigns</p>
                  )}
                </div>
              </div>

              {/* Notes Section */}
              <div className="border-t border-black/10 pt-6 mt-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-semibold text-black/60">Notes</p>
                  <button
                    type="button"
                    onClick={() => setShowNoteModal(true)}
                    className="text-[#004685] hover:underline text-sm font-semibold flex items-center gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    Add Note
                  </button>
                </div>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {donorNotes.length > 0 ? (
                    donorNotes.map((note: any, idx: number) => (
                      <div key={idx} className="bg-gray-50 rounded-lg p-3">
                        <p className="text-sm text-black">{note.note}</p>
                        <p className="text-xs text-black/50 mt-1">
                          {note.createdBy?.name || 'System'} • {new Date(note.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-black/50 text-sm">No notes yet. Add a note to remember important details about this donor.</p>
                  )}
                </div>
              </div>

              {/* Communication Log Section */}
              <div className="border-t border-black/10 pt-6 mt-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-semibold text-black/60">Communication Log</p>
                  <button
                    type="button"
                    onClick={() => setShowCommModal(true)}
                    className="text-[#004685] hover:underline text-sm font-semibold flex items-center gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    Log Communication
                  </button>
                </div>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {donorCommunications.length > 0 ? (
                    donorCommunications.map((comm: any, idx: number) => (
                      <div key={idx} className="bg-blue-50 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-blue-700 uppercase">{comm.type}</span>
                          <span className="text-xs text-black/50">{new Date(comm.createdAt).toLocaleDateString()}</span>
                        </div>
                        {comm.subject && <p className="text-sm font-semibold text-black mb-1">{comm.subject}</p>}
                        <p className="text-sm text-black">{comm.content}</p>
                        {comm.outcome && <p className="text-xs text-black/70 mt-1">Outcome: {comm.outcome}</p>}
                        {comm.followUpDate && (
                          <p className="text-xs text-blue-600 mt-1">
                            Follow-up: {new Date(comm.followUpDate).toLocaleDateString()}
                          </p>
                        )}
                        <p className="text-xs text-black/50 mt-1">
                          By: {comm.createdBy?.name || 'System'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-black/50 text-sm">No communications logged yet. Track every interaction with this donor.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Note Modal */}
      {showNoteModal && selectedDonor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-black">Add Note</h2>
              <button
                type="button"
                onClick={() => {
                  setShowNoteModal(false);
                  setNewNote('');
                }}
                className="p-2 hover:bg-black/5 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-black/60" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-black/60 mb-2">Note</label>
                <textarea
                  rows={6}
                  className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note about this donor (e.g., preferences, past conversations, important details)..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowNoteModal(false);
                    setNewNote('');
                  }}
                  className="flex-1 px-4 py-3 bg-gray-100 text-black rounded-xl hover:bg-gray-200 font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddNote}
                  className="flex-1 px-4 py-3 bg-[#004685] text-white rounded-xl hover:bg-[#003366] font-semibold transition-all"
                >
                  Add Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Communication Modal */}
      {showCommModal && selectedDonor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-black">Log Communication</h2>
              <button
                type="button"
                onClick={() => {
                  setShowCommModal(false);
                  setNewComm({ type: 'email', subject: '', content: '', outcome: '', followUpDate: '' });
                }}
                className="p-2 hover:bg-black/5 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-black/60" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-black/60 mb-2">Type</label>
                <select
                  className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={newComm.type}
                  onChange={(e) => setNewComm({ ...newComm, type: e.target.value as any })}
                >
                  <option value="email">Email</option>
                  <option value="call">Call</option>
                  <option value="meeting">Meeting</option>
                  <option value="promise">Promise</option>
                  <option value="other">Other</option>
                </select>
              </div>
              {newComm.type === 'email' && (
                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Subject</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={newComm.subject}
                    onChange={(e) => setNewComm({ ...newComm, subject: e.target.value })}
                    placeholder="Email subject..."
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-black/60 mb-2">Content</label>
                <textarea
                  rows={6}
                  className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={newComm.content}
                  onChange={(e) => setNewComm({ ...newComm, content: e.target.value })}
                  placeholder="What was discussed or communicated?"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-black/60 mb-2">Outcome (Optional)</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={newComm.outcome}
                  onChange={(e) => setNewComm({ ...newComm, outcome: e.target.value })}
                  placeholder="e.g., Agreed to donate, Will consider, Not interested..."
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-black/60 mb-2">Follow-up Date (Optional)</label>
                <input
                  type="date"
                  className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={newComm.followUpDate}
                  onChange={(e) => setNewComm({ ...newComm, followUpDate: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCommModal(false);
                    setNewComm({ type: 'email', subject: '', content: '', outcome: '', followUpDate: '' });
                  }}
                  className="flex-1 px-4 py-3 bg-gray-100 text-black rounded-xl hover:bg-gray-200 font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCommunication}
                  className="flex-1 px-4 py-3 bg-[#004685] text-white rounded-xl hover:bg-[#003366] font-semibold transition-all"
                >
                  Log Communication
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Template Modal */}
      {showTemplateModal && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowTemplateModal(false);
              setSelectedTemplate(null);
              setTemplateForm({ name: '', subject: '', body: '', isActive: true });
            }
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-black">
                {selectedTemplate ? 'Edit Template' : 'Create Template'}
              </h2>
              <button
                onClick={() => {
                  setShowTemplateModal(false);
                  setSelectedTemplate(null);
                  setTemplateForm({ name: '', subject: '', body: '', isActive: true });
                }}
                className="p-2 hover:bg-black/5 rounded-lg transition-colors"
                type="button"
              >
                <X className="h-5 w-5 text-black/60" />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="space-y-4">
              {/* Template Format Guide */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200 mb-4">
                <h3 className="text-sm font-bold text-blue-900 mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  📝 Template Format Guide
                </h3>
                <p className="text-xs text-blue-800 mb-3">Use these variables in your template (wrap in double curly braces):</p>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-white rounded p-2 border border-blue-200">
                    <code className="text-xs text-blue-700 font-mono font-bold">{'{{donorName}}'}</code>
                    <p className="text-xs text-blue-600 mt-1">Donor's name</p>
                  </div>
                  <div className="bg-white rounded p-2 border border-blue-200">
                    <code className="text-xs text-blue-700 font-mono font-bold">{'{{amount}}'}</code>
                    <p className="text-xs text-blue-600 mt-1">Donation amount</p>
                  </div>
                  <div className="bg-white rounded p-2 border border-blue-200">
                    <code className="text-xs text-blue-700 font-mono font-bold">{'{{campaignTitle}}'}</code>
                    <p className="text-xs text-blue-600 mt-1">Campaign name</p>
                  </div>
                  <div className="bg-white rounded p-2 border border-blue-200">
                    <code className="text-xs text-blue-700 font-mono font-bold">{'{{date}}'}</code>
                    <p className="text-xs text-blue-600 mt-1">Donation date</p>
                  </div>
                </div>
                <div className="bg-white rounded p-3 border border-blue-200">
                  <p className="text-xs font-semibold text-blue-900 mb-1">📋 Complete Example Template:</p>
                  <div className="text-xs text-blue-700 space-y-1 font-mono bg-gray-50 p-2 rounded whitespace-pre-wrap">
                    <p className="font-semibold">Subject:</p>
                    <p>Thank you, {'{{donorName}}'}!</p>
                    <p className="font-semibold mt-2">Body:</p>
                    <p>Dear {'{{donorName}}'},</p>
                    <p>Thank you for your {'{{amount}}'} donation to {'{{campaignTitle}}'} on {'{{date}}'}.</p>
                    <p>Your support makes a real difference!</p>
                    <p>Best regards,</p>
                    <p>The Team</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-black/60 mb-2">Template Name *</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={templateForm.name}
                  onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                  placeholder="e.g., Thank You Email"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-black/60 mb-2">Email Subject *</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={templateForm?.subject || ''}
                  onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })}
                  placeholder="e.g., Thank you for your donation!"
                />
                <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-xs font-semibold text-blue-900 mb-2">Available Variables (use double curly braces):</p>
                  <div className="flex flex-wrap gap-2">
                    <code className="text-xs bg-white px-2 py-1 rounded border border-blue-200 text-blue-700">{'{{donorName}}'}</code>
                    <code className="text-xs bg-white px-2 py-1 rounded border border-blue-200 text-blue-700">{'{{amount}}'}</code>
                    <code className="text-xs bg-white px-2 py-1 rounded border border-blue-200 text-blue-700">{'{{campaignTitle}}'}</code>
                    <code className="text-xs bg-white px-2 py-1 rounded border border-blue-200 text-blue-700">{'{{date}}'}</code>
                  </div>
                  <p className="text-xs text-blue-700 mt-2">Example: "Thank you, {'{{donorName}}'}, for your {'{{amount}}'} donation!"</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-black/60 mb-2">Email Body *</label>
                <textarea
                  required
                  rows={12}
                  className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none font-mono text-sm"
                  value={templateForm?.body || ''}
                  onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })}
                  placeholder={`Dear {{donorName}},\n\nThank you for your generous donation of {{amount}} to {{campaignTitle}} on {{date}}.\n\nYour support makes a real difference!\n\nBest regards,\nThe Team`}
                />
                <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-xs font-semibold text-black mb-2">Template Format Example:</p>
                  <pre className="text-xs bg-white p-2 rounded border border-gray-200 overflow-x-auto text-gray-700">
{`Dear {{donorName}},

Thank you for your generous donation of {{amount}} 
to support {{campaignTitle}} on {{date}}.

Your contribution helps us make a real difference 
in people's lives.

With gratitude,
The Team`}
                  </pre>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={templateForm?.isActive ?? true}
                  onChange={(e) => setTemplateForm({ ...templateForm, isActive: e.target.checked })}
                  className="w-4 h-4 text-[#004685] rounded"
                />
                <label className="text-sm font-semibold text-black/60">Active (available for use)</label>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowTemplateModal(false);
                    setSelectedTemplate(null);
                    setTemplateForm({ name: '', subject: '', body: '', isActive: true });
                  }}
                  className="flex-1 px-4 py-3 bg-gray-100 text-black rounded-xl hover:bg-gray-200 font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-[#004685] text-white rounded-xl hover:bg-[#003366] font-semibold transition-all"
                >
                  {selectedTemplate ? 'Update Template' : 'Create Template'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CRM;
