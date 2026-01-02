
import React, { useState } from 'react';
import { Search, MapPin, Calendar, Heart, ArrowRight, ShieldCheck } from 'lucide-react';

const StatusPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setTimeout(() => {
      setResult({
        campaign: 'Crisis Relief: Earthquake in Syria',
        amount: 250,
        date: 'Oct 24, 2024',
        status: 'Success',
        ref: 'PIC-88219-XJQ',
        impact: 'Provided 10 emergency kits'
      });
      setIsSearching(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-white py-20 px-4">
      <div className="max-w-3xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <div className="bg-indigo-100 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-6 text-indigo-600">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-4xl font-black text-gray-900">Track Your Impact</h1>
          <p className="text-xl text-gray-500 max-w-lg mx-auto leading-relaxed">
            Enter your mobile number or reference ID to see the status of your donation and how it's being used.
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative group">
          <div className="absolute inset-0 bg-indigo-600 rounded-[2.5rem] blur-xl opacity-20 group-focus-within:opacity-40 transition-opacity"></div>
          <div className="relative flex bg-white border-2 border-gray-100 rounded-[2.5rem] p-3 shadow-sm group-focus-within:border-indigo-600 transition-all">
            <input 
              type="text" 
              placeholder="e.g., +1 234 567 890 or PIC-XXXX-XXX" 
              className="flex-grow bg-transparent px-8 py-4 text-lg font-medium outline-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button 
              type="submit"
              disabled={isSearching}
              className="bg-indigo-600 text-white px-10 py-4 rounded-[2rem] font-black text-lg hover:bg-indigo-700 transition-all flex items-center space-x-2 active:scale-95 disabled:opacity-50"
            >
              {isSearching ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Search</span>
                  <Search size={20} />
                </>
              )}
            </button>
          </div>
        </form>

        {result && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="bg-white border border-gray-100 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-indigo-100/50">
              <div className="bg-indigo-600 p-8 text-white flex justify-between items-center">
                <div>
                  <p className="text-indigo-200 text-xs font-black uppercase tracking-widest mb-1">Reference ID</p>
                  <p className="text-2xl font-black">{result.ref}</p>
                </div>
                <div className="bg-white/20 backdrop-blur px-4 py-2 rounded-xl text-sm font-bold border border-white/20 flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>{result.status}</span>
                </div>
              </div>
              <div className="p-10 space-y-10">
                <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-1">
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Campaign</p>
                    <p className="text-lg font-bold text-gray-900">{result.campaign}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Amount</p>
                    <p className="text-2xl font-black text-indigo-600">${result.amount}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Date</p>
                    <p className="text-lg font-bold text-gray-900">{result.date}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Impact</p>
                    <p className="text-lg font-bold text-green-600">{result.impact}</p>
                  </div>
                </div>
                
                <div className="pt-10 border-t border-gray-100 flex justify-between items-center">
                  <button className="text-indigo-600 font-black hover:underline flex items-center space-x-2">
                    <Calendar size={18} />
                    <span>Download Receipt</span>
                  </button>
                  <button className="text-gray-500 font-bold hover:text-gray-900 transition-colors">
                    Need help? Contact Support
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {!result && !isSearching && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10">
            <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 flex items-start space-x-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm text-indigo-600">
                <Heart size={24} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Impact Tracking</h4>
                <p className="text-sm text-gray-500 leading-relaxed">Every cent you donate is tagged to a specific impact metric, from meals provided to kits distributed.</p>
              </div>
            </div>
            <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 flex items-start space-x-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm text-indigo-600">
                <MapPin size={24} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Transparency First</h4>
                <p className="text-sm text-gray-500 leading-relaxed">Our platform provides proof of delivery for physical goods and verified bank transfers for monetary aid.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatusPage;
