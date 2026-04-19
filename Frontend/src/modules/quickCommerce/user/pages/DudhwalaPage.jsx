import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Plus, 
  Milk,
  ArrowRight,
  User,
  ShoppingBag
} from "lucide-react";
import { customerApi } from "../services/customerApi";
import { toast } from "sonner";
import { Button } from "@food/components/ui/button";
import { Badge } from "@food/components/ui/badge";
import { Skeleton } from "@food/components/ui/skeleton";
import { useLocation as useAppLocation } from "@food/hooks/useLocation";

export default function DudhwalaPage() {
  const navigate = useNavigate();
  const { location } = useAppLocation();
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("plans"); // "plans" or "my-subscriptions"

  const fetchData = async () => {
    try {
      setLoading(true);
      const [plansRes, subsRes] = await Promise.all([
        customerApi.getMilkPlans(),
        customerApi.getMyMilkSubscriptions(),
      ]);

      if (plansRes.data.success) {
        setPlans(plansRes.data.results || plansRes.data.result?.items || []);
      }
      
      if (subsRes.data.success) {
        setSubscriptions(subsRes.data.results || subsRes.data.result?.items || []);
      }
    } catch (error) {
      console.error("Error fetching dudhwala data:", error);
      toast.error("Failed to load plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubscribe = (plan) => {
    // In a real app, this would open a subscription modal
    toast.info(`Subscribing to ${plan.name}...`);
    // Example payload for createMilkSubscription
    // { planId: plan._id, quantity: 1, timeSlot: plan.timeSlots[0] }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#0a0a0a] pb-20">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center h-16 px-4 gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-neutral-900 dark:text-white leading-tight">Chotuu Dudhwala</h1>
            <p className="text-xs text-neutral-500 font-medium">Daily Fresh Milk Subscription</p>
          </div>
        </div>

        {/* Custom Tabs */}
        <div className="flex px-4 pb-2 gap-6">
          <button 
            onClick={() => setActiveTab("plans")}
            className={`relative py-2 text-sm font-bold transition-colors ${activeTab === 'plans' ? 'text-orange-600' : 'text-neutral-500'}`}
          >
            All Plans
            {activeTab === 'plans' && (
              <motion.div 
                layoutId="tabIndicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-600 rounded-full"
              />
            )}
          </button>
          <button 
            onClick={() => setActiveTab("my-subscriptions")}
            className={`relative py-2 text-sm font-bold transition-colors ${activeTab === 'my-subscriptions' ? 'text-orange-600' : 'text-neutral-500'}`}
          >
            My Subscriptions
            {activeTab === 'my-subscriptions' && (
              <motion.div 
                layoutId="tabIndicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-600 rounded-full"
              />
            )}
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "plans" ? (
              <motion.div 
                key="plans-list"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {plans.length > 0 ? (
                  plans.map((plan) => (
                    <div 
                      key={plan._id} 
                      className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-sm overflow-hidden relative group"
                    >
                      {/* Decoration */}
                      <Milk className="absolute -right-4 -bottom-4 w-24 h-24 text-neutral-50 dark:text-white/5 opacity-50 group-hover:scale-110 transition-transform" />
                      
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-none mb-1 uppercase text-[10px] font-bold">
                              {plan.type} Milk
                            </Badge>
                            <h3 className="text-xl font-bold text-neutral-900 dark:text-white">{plan.name}</h3>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-black text-orange-600">₹{plan.pricePerLitre}</span>
                            <span className="text-[10px] block font-bold text-neutral-400">PER LITRE</span>
                          </div>
                        </div>

                        <p className="text-sm text-neutral-500 mb-4 line-clamp-2">{plan.description || "Fresh and pure milk delivered daily to your doorstep."}</p>

                        <div className="flex flex-wrap gap-4 mb-5">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-orange-500" />
                            <span className="text-xs font-bold text-neutral-700 dark:text-gray-300">
                              {(plan.timeSlots || []).join(" | ")}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-500" />
                            <span className="text-xs font-bold text-neutral-700 dark:text-gray-300">Daily Delivery</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            className="flex-1 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold"
                            onClick={() => handleSubscribe(plan)}
                          >
                            Subscribe Now
                          </Button>
                          <Button 
                            variant="ghost" 
                            className="w-12 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800"
                          >
                            <Plus className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 flex flex-col items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center">
                      <Milk className="w-10 h-10 text-neutral-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-neutral-800">No Plans Available</h3>
                      <p className="text-sm text-neutral-500">Check back later for fresh milk plans.</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="subs-list"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {subscriptions.length > 0 ? (
                  subscriptions.map((sub) => (
                    <div 
                      key={sub._id} 
                      className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-neutral-100 dark:border-neutral-800 p-4 shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-neutral-900 dark:text-white">{sub.plan?.name || "Milk Subscription"}</h4>
                          <p className="text-xs text-neutral-500">{sub.quantity} Litre • {sub.timeSlot}</p>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-green-100 text-green-700 border-none text-[10px] font-bold">ACTIVE</Badge>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 flex flex-col items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center">
                      <Calendar className="w-10 h-10 text-neutral-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-neutral-800">No Active Subscriptions</h3>
                      <p className="text-sm text-neutral-500">Subscribe to a plan to see it here.</p>
                    </div>
                    <Button 
                      variant="outline" 
                      className="mt-2 rounded-xl border-orange-200 text-orange-600 font-bold"
                      onClick={() => setActiveTab("plans")}
                    >
                      Browse Plans
                    </Button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Hero Tip */}
      {!loading && activeTab === 'plans' && plans.length > 0 && (
        <div className="px-4 mt-6">
          <div className="bg-blue-600 rounded-3xl p-6 relative overflow-hidden">
            <div className="relative z-10 max-w-[200px]">
              <h3 className="text-white text-xl font-black leading-tight mb-2">PURE COW MILK AT YOUR DOOR</h3>
              <p className="text-blue-100 text-xs font-bold opacity-80 mb-4">Subscribe now and get first week 20% OFF!</p>
              <button className="bg-white text-blue-600 px-4 py-2 rounded-full text-xs font-black uppercase">CLAIM OFFER</button>
            </div>
            <Milk className="absolute -right-4 -bottom-4 w-32 h-32 text-blue-400 opacity-20 rotate-12" />
          </div>
        </div>
      )}
    </div>
  );
}
