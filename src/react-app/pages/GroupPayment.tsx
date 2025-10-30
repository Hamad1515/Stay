import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import { Users, DollarSign, CheckCircle, Clock, AlertCircle, Copy } from 'lucide-react';
import Navbar from '@/react-app/components/Navbar';

interface PaymentGroup {
  id: number;
  booking_id: number;
  organizer_user_id: string;
  total_amount: number;
  number_of_people: number;
  amount_per_person: number;
  payment_link_id: string;
  status: string;
}

interface PaymentGroupMember {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  amount_due: number;
  amount_paid: number;
  payment_status: string;
  paid_at: string | null;
}

export default function GroupPaymentPage() {
  const { linkId } = useParams<{ linkId: string }>();
  const [group, setGroup] = useState<PaymentGroup | null>(null);
  const [members, setMembers] = useState<PaymentGroupMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  

  useEffect(() => {
    if (linkId) {
      fetchPaymentGroup();
    }
  }, [linkId]);

  const fetchPaymentGroup = async () => {
    try {
      const response = await fetch(`/api/payment-groups/${linkId}`);
      const data = await response.json();
      
      if (response.ok) {
        setGroup(data.group);
        setMembers(data.members);
      } else {
        console.error('Payment group not found');
      }
    } catch (error) {
      console.error('Failed to fetch payment group:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!selectedMember) return;
    
    setPaymentLoading(true);
    try {
      // In a real app, this would integrate with payment gateway
      // For now, we'll simulate payment processing
      setTimeout(() => {
        alert(`Payment successful for ${selectedMember}!`);
        setPaymentLoading(false);
        fetchPaymentGroup(); // Refresh data
      }, 2000);
    } catch (error) {
      console.error('Payment failed:', error);
      setPaymentLoading(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-red-100 text-red-800';
    }
  };

  const paidMembers = members.filter(member => member.payment_status === 'paid');
  const pendingMembers = members.filter(member => member.payment_status === 'pending');
  const totalPaid = paidMembers.reduce((sum, member) => sum + member.amount_paid, 0);
  const progressPercentage = group ? (totalPaid / group.total_amount) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-12 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-black mb-2">Payment Group Not Found</h1>
          <p className="text-gray-600">The payment link you're looking for doesn't exist or has expired.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Group Payment</h1>
                <p className="text-gray-600">Split the cost with your friends</p>
              </div>
            </div>
            <button
              onClick={copyLink}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span className="text-black">{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-black">Payment Progress</span>
              <span className="text-sm text-gray-600">{Math.round(progressPercentage)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <DollarSign className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-xl font-bold text-black">{group.total_amount} SAR</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Per Person</p>
              <p className="text-xl font-bold text-black">{group.amount_per_person} SAR</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Paid So Far</p>
              <p className="text-xl font-bold text-black">{totalPaid} SAR</p>
            </div>
          </div>
        </div>

        {/* Payment Form */}
        {pendingMembers.length > 0 && (
          <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
            <h2 className="text-2xl font-bold text-black mb-6">Make Your Payment</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-black mb-2">Select Your Name</label>
                <select
                  value={selectedMember}
                  onChange={(e) => setSelectedMember(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                >
                  <option value="">Choose your name from the list</option>
                  {pendingMembers.map((member) => (
                    <option key={member.id} value={member.name}>
                      {member.name} - {member.amount_due} SAR
                    </option>
                  ))}
                </select>
              </div>

              {selectedMember && (
                <div className="p-4 bg-blue-50 rounded-xl">
                  <p className="text-black font-medium">Amount to pay: {group.amount_per_person} SAR</p>
                </div>
              )}

              <button
                onClick={handlePayment}
                disabled={!selectedMember || paymentLoading}
                className={`w-full py-4 px-6 rounded-xl font-bold transition-all ${
                  selectedMember && !paymentLoading
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {paymentLoading ? 'Processing Payment...' : 'Pay Now'}
              </button>
            </div>
          </div>
        )}

        {/* Members List */}
        <div className="bg-white rounded-3xl p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-black mb-6">Payment Status</h2>
          
          <div className="space-y-4">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center space-x-4">
                  {getStatusIcon(member.payment_status)}
                  <div>
                    <h3 className="font-semibold text-black">{member.name}</h3>
                    {member.email && <p className="text-sm text-gray-600">{member.email}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-black">{member.amount_due} SAR</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(member.payment_status)}`}>
                    {member.payment_status}
                  </span>
                  {member.paid_at && (
                    <p className="text-xs text-gray-500 mt-1">
                      Paid on {new Date(member.paid_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
