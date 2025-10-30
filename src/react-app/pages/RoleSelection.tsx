import { useState } from 'react';
import { useNavigate } from 'react-router';
import { UserCheck, Building, User } from 'lucide-react';

export default function RoleSelectionPage() {
  const [selectedRole, setSelectedRole] = useState<'owner' | 'customer' | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;

    setLoading(true);
    try {
      const response = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          role: selectedRole,
          first_name: firstName,
          last_name: lastName,
          phone: phone
        })
      });

      if (response.ok) {
        navigate(selectedRole === 'owner' ? '/owner/dashboard' : '/');
      }
    } catch (error) {
      console.error('Failed to create profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-black mb-2">Choose Your Role</h1>
          <p className="text-gray-600">Tell us how you'll be using StaySpot</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-black">I want to:</label>
            
            <button
              type="button"
              onClick={() => setSelectedRole('customer')}
              className={`w-full p-4 rounded-xl border-2 transition-all ${
                selectedRole === 'customer'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <User className="w-6 h-6 text-blue-600" />
                <div className="text-left">
                  <div className="font-semibold text-black">Book Properties</div>
                  <div className="text-sm text-gray-600">Find and book amazing places to stay</div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('owner')}
              className={`w-full p-4 rounded-xl border-2 transition-all ${
                selectedRole === 'owner'
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Building className="w-6 h-6 text-purple-600" />
                <div className="text-left">
                  <div className="font-semibold text-black">List Properties</div>
                  <div className="text-sm text-gray-600">Share your properties and earn money</div>
                </div>
              </div>
            </button>
          </div>

          {/* Personal Information */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-black mb-1">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  placeholder="John"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  placeholder="Doe"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-black mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="+966 50 123 4567"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedRole || loading}
            className={`w-full py-3 px-4 rounded-xl font-semibold transition-all ${
              selectedRole && !loading
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {loading ? 'Setting up your account...' : 'Get Started'}
          </button>
        </form>
      </div>
    </div>
  );
}
