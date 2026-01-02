import React, { useState, useEffect } from 'react';
import { Activity, CheckCircle, XCircle, AlertTriangle, Database, Server, Mail, Shield, Clock, RefreshCw } from 'lucide-react';
import { campaignsAPI, donationsAPI, categoriesAPI, usersAPI } from '../../services/api';

interface SystemCheck {
  name: string;
  status: 'healthy' | 'warning' | 'error';
  message: string;
  lastChecked: Date;
}

const SystemCheck: React.FC = () => {
  const [checks, setChecks] = useState<SystemCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    performSystemChecks();
  }, []);

  const performSystemChecks = async () => {
    try {
      setLoading(true);
      const systemChecks: SystemCheck[] = [];

      // Check Database Connection
      try {
        const campaigns = await campaignsAPI.getAll();
        const campaignsArray = Array.isArray(campaigns) ? campaigns : (campaigns.data || []);
        systemChecks.push({
          name: 'Database Connection',
          status: 'healthy',
          message: `Connected. ${campaignsArray.length} campaigns found.`,
          lastChecked: new Date(),
        });
      } catch (error) {
        systemChecks.push({
          name: 'Database Connection',
          status: 'error',
          message: 'Failed to connect to database',
          lastChecked: new Date(),
        });
      }

      // Check API Endpoints
      try {
        const [campaigns, donations, categories, users] = await Promise.all([
          campaignsAPI.getAll().catch(() => null),
          donationsAPI.getAll().catch(() => null),
          categoriesAPI.getAll().catch(() => null),
          usersAPI.getAll().catch(() => null),
        ]);

        const endpointsWorking = [campaigns, donations, categories, users].filter(Boolean).length;
        systemChecks.push({
          name: 'API Endpoints',
          status: endpointsWorking === 4 ? 'healthy' : endpointsWorking > 0 ? 'warning' : 'error',
          message: `${endpointsWorking} of 4 endpoints responding`,
          lastChecked: new Date(),
        });
      } catch (error) {
        systemChecks.push({
          name: 'API Endpoints',
          status: 'error',
          message: 'API endpoints not responding',
          lastChecked: new Date(),
        });
      }

      // Check Data Integrity
      try {
        const campaigns = await campaignsAPI.getAll();
        const campaignsArray = Array.isArray(campaigns) ? campaigns : (campaigns.data || []);
        const invalidCampaigns = campaignsArray.filter((c: any) => !c.title || !c.category);
        
        systemChecks.push({
          name: 'Data Integrity',
          status: invalidCampaigns.length === 0 ? 'healthy' : 'warning',
          message: invalidCampaigns.length === 0 
            ? 'All data is valid' 
            : `${invalidCampaigns.length} campaigns with missing data`,
          lastChecked: new Date(),
        });
      } catch (error) {
        systemChecks.push({
          name: 'Data Integrity',
          status: 'error',
          message: 'Unable to verify data integrity',
          lastChecked: new Date(),
        });
      }

      // Check Authentication
      try {
        const token = localStorage.getItem('authToken');
        systemChecks.push({
          name: 'Authentication',
          status: token ? 'healthy' : 'warning',
          message: token ? 'User authenticated' : 'No authentication token found',
          lastChecked: new Date(),
        });
      } catch (error) {
        systemChecks.push({
          name: 'Authentication',
          status: 'error',
          message: 'Authentication check failed',
          lastChecked: new Date(),
        });
      }

      // Check System Performance
      const startTime = performance.now();
      await campaignsAPI.getAll();
      const endTime = performance.now();
      const responseTime = endTime - startTime;

      systemChecks.push({
        name: 'System Performance',
        status: responseTime < 1000 ? 'healthy' : responseTime < 3000 ? 'warning' : 'error',
        message: `Average response time: ${Math.round(responseTime)}ms`,
        lastChecked: new Date(),
      });

      setChecks(systemChecks);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error performing system checks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Activity className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-50 border-green-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const healthyCount = checks.filter(c => c.status === 'healthy').length;
  const warningCount = checks.filter(c => c.status === 'warning').length;
  const errorCount = checks.filter(c => c.status === 'error').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">System Health Check</h1>
          <p className="text-black/50 text-lg">Monitor system status and performance</p>
        </div>
        <button
          onClick={performSystemChecks}
          disabled={loading}
          className="bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium disabled:opacity-50"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="h-5 w-5 text-[#004685]" />
            <p className="text-sm font-semibold text-black/60">Total Checks</p>
          </div>
          <p className="text-3xl font-bold text-black">{checks.length}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <p className="text-sm font-semibold text-black/60">Healthy</p>
          </div>
          <p className="text-3xl font-bold text-green-600">{healthyCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <p className="text-sm font-semibold text-black/60">Warnings</p>
          </div>
          <p className="text-3xl font-bold text-yellow-600">{warningCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-3 mb-2">
            <XCircle className="h-5 w-5 text-red-600" />
            <p className="text-sm font-semibold text-black/60">Errors</p>
          </div>
          <p className="text-3xl font-bold text-red-600">{errorCount}</p>
        </div>
      </div>

      {/* System Checks List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004685] mx-auto mb-4"></div>
            <p className="text-black/50 font-medium">Running system checks...</p>
          </div>
        ) : (
          checks.map((check, index) => (
            <div
              key={index}
              className={`bg-white rounded-2xl shadow-sm border-2 p-6 ${getStatusColor(check.status)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="mt-1">
                    {getStatusIcon(check.status)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-black text-lg mb-1">{check.name}</h3>
                    <p className="text-black/70">{check.message}</p>
                    <p className="text-xs text-black/50 mt-2">
                      Last checked: {check.lastChecked.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  check.status === 'healthy' ? 'bg-green-100 text-green-700' :
                  check.status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {check.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* System Information */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
        <h3 className="text-lg font-bold text-black mb-4">System Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-[#004685]" />
            <div>
              <p className="text-sm font-semibold text-black/60">Database</p>
              <p className="text-black font-medium">MongoDB</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Server className="h-5 w-5 text-[#004685]" />
            <div>
              <p className="text-sm font-semibold text-black/60">Backend</p>
              <p className="text-black font-medium">Node.js / Express</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-[#004685]" />
            <div>
              <p className="text-sm font-semibold text-black/60">Security</p>
              <p className="text-black font-medium">JWT Authentication</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-[#004685]" />
            <div>
              <p className="text-sm font-semibold text-black/60">Last Refresh</p>
              <p className="text-black font-medium">{lastRefresh.toLocaleTimeString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemCheck;


