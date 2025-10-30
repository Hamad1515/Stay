import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Check, Crown, Star, Zap } from 'lucide-react';
import Navbar from '@/react-app/components/Navbar';

interface SubscriptionPlan {
  id: number;
  name: string;
  duration_months: number;
  base_monthly_price: number;
  discounted_monthly_price: number;
  total_price: number;
  features: string;
}

export default function SubscriptionPlansPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/subscription-plans');
      const data = await response.json();
      setPlans(data);
    } catch (error) {
      console.error('Failed to fetch subscription plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (planId: number) => {
    setSubscribing(planId);
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ plan_id: planId })
      });

      if (response.ok) {
        // In a real app, you'd redirect to payment gateway
        alert('Subscription created successfully! Redirecting to payment...');
        navigate('/owner/dashboard');
      }
    } catch (error) {
      console.error('Failed to create subscription:', error);
    } finally {
      setSubscribing(null);
    }
  };

  const getPlanIcon = (index: number) => {
    const icons = [<Zap className="w-6 h-6" />, <Star className="w-6 h-6" />, <Crown className="w-6 h-6" />, <Crown className="w-6 h-6" />];
    return icons[index] || <Star className="w-6 h-6" />;
  };

  const getPlanColor = (index: number) => {
    const colors = [
      'from-blue-500 to-blue-600',
      'from-green-500 to-green-600', 
      'from-purple-500 to-purple-600',
      'from-orange-500 to-orange-600'
    ];
    return colors[index] || 'from-blue-500 to-blue-600';
  };

  const getDiscountPercentage = (basePrice: number, discountedPrice: number) => {
    return Math.round(((basePrice - discountedPrice) / basePrice) * 100);
  };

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-black mb-4">Choose Your Plan</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Unlock premium features and grow your property business with our flexible subscription plans
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {plans.map((plan, index) => {
            const features = JSON.parse(plan.features);
            const discount = getDiscountPercentage(plan.base_monthly_price, plan.discounted_monthly_price);
            const isPopular = plan.duration_months === 12;

            return (
              <div key={plan.id} className={`relative bg-white rounded-3xl p-8 shadow-xl ${isPopular ? 'ring-4 ring-orange-500' : ''}`}>
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2 rounded-full text-sm font-bold">
                      Most Popular
                    </span>
                  </div>
                )}

                {discount > 0 && (
                  <div className="absolute top-4 right-4">
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">
                      Save {discount}%
                    </span>
                  </div>
                )}

                <div className="text-center mb-8">
                  <div className={`w-16 h-16 bg-gradient-to-r ${getPlanColor(index)} rounded-2xl flex items-center justify-center mx-auto mb-4 text-white`}>
                    {getPlanIcon(index)}
                  </div>
                  <h3 className="text-2xl font-bold text-black mb-2">{plan.name}</h3>
                  <div className="text-center">
                    {discount > 0 && (
                      <div className="text-sm text-gray-500 line-through">
                        {plan.base_monthly_price} SAR/month
                      </div>
                    )}
                    <div className="text-3xl font-bold text-black">
                      {plan.discounted_monthly_price} SAR
                      <span className="text-lg text-gray-600">/month</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {plan.total_price} SAR total for {plan.duration_months} months
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  {features.map((feature: string, featureIndex: number) => (
                    <div key={featureIndex} className="flex items-center">
                      <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-black">{feature}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={subscribing === plan.id}
                  className={`w-full py-4 px-6 rounded-xl font-bold transition-all ${
                    isPopular
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700'
                      : 'bg-gradient-to-r from-gray-800 to-gray-900 text-white hover:from-gray-900 hover:to-black'
                  } ${subscribing === plan.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {subscribing === plan.id ? 'Processing...' : 'Get Started'}
                </button>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-black mb-8">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="text-left">
              <h3 className="font-bold text-black mb-2">Can I change my plan anytime?</h3>
              <p className="text-gray-600">Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.</p>
            </div>
            <div className="text-left">
              <h3 className="font-bold text-black mb-2">What happens if I cancel?</h3>
              <p className="text-gray-600">You can cancel anytime. Your subscription will remain active until the end of your current billing period.</p>
            </div>
            <div className="text-left">
              <h3 className="font-bold text-black mb-2">Do you offer refunds?</h3>
              <p className="text-gray-600">We offer a 30-day money-back guarantee for first-time subscribers if you're not satisfied.</p>
            </div>
            <div className="text-left">
              <h3 className="font-bold text-black mb-2">Are there any setup fees?</h3>
              <p className="text-gray-600">No setup fees, no hidden charges. The price you see is exactly what you pay.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
