import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { MapPin, Plus, Search, Edit, Trash2, Eye, RefreshCw, Loader2, MoreVertical, Map, Navigation } from "lucide-react"
import { adminApi } from "../services/adminApi"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function ZoneSetup() {
  const navigate = useNavigate()
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchZones()
  }, [])

  const fetchZones = async () => {
    try {
      setLoading(true)
      const response = await adminApi.getZones()
      if (response.data?.success && response.data.data?.zones) {
        setZones(response.data.data.zones)
      }
    } catch (error) {
      toast.error("Failed to load delivery zones")
      setZones([])
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteZone = async (zoneId) => {
    if (!window.confirm("Are you sure you want to delete this zone?")) return
    try {
      await adminApi.deleteZone(zoneId)
      toast.success("Zone deleted successfully")
      fetchZones()
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete zone")
    }
  }

  const filteredZones = zones.filter(zone =>
    zone.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    zone.serviceLocation?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Delivery Zones</h1>
                        <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-medium">Quick Commerce Logistics Areas</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={fetchZones} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                        <RefreshCw className={cn("w-5 h-5", loading && "animate-spin")} />
                    </button>
                    <button 
                        onClick={() => navigate("/admin/quick-commerce/zone-setup/add")}
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all"
                    >
                        <Plus className="w-4 h-4" /> Add New Zone
                    </button>
                </div>
            </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Search by zone name or operational area..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium w-full focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all" 
                />
            </div>
        </div>

        {/* Zones Grid */}
        {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Mapping delivery boundaries...</p>
            </div>
        ) : filteredZones.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 border-dashed p-20 text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Map className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No active zones found</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">Define your operational boundaries to start accepting orders in new areas.</p>
                <button 
                    onClick={() => navigate("/admin/quick-commerce/zone-setup/add")}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-all"
                >
                    <Plus className="w-4 h-4" /> Define First Zone
                </button>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredZones.map((zone) => (
                    <div key={zone._id || zone.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-all group overflow-hidden relative">
                        <div className="flex items-start justify-between mb-4 relative z-10">
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{zone.name || "Unnamed Zone"}</h3>
                                <div className="flex items-center gap-1.5 mt-1">
                                    <Navigation className="w-3.5 h-3.5 text-slate-400" />
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-tighter">{zone.serviceLocation || "N/A"}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => navigate(`/admin/quick-commerce/zone-setup/view/${zone._id || zone.id}`)}
                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                    title="View Boundary"
                                >
                                    <Eye className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => navigate(`/admin/quick-commerce/zone-setup/edit/${zone._id || zone.id}`)}
                                    className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                    title="Edit"
                                >
                                    <Edit className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDeleteZone(zone._id || zone.id)}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    title="Delete"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3 relative z-10">
                            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Operational Unit</span>
                                <span className="text-xs font-bold text-slate-700">{zone.unit || "km"}</span>
                            </div>
                            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Status</span>
                                <span className={cn(
                                    "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter",
                                    zone.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                                )}>
                                    {zone.isActive ? "Active" : "Inactive"}
                                </span>
                            </div>
                            {zone.coordinates && (
                                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Geofence Points</span>
                                    <span className="text-xs font-bold text-slate-700">{zone.coordinates.length} Nodes</span>
                                </div>
                            )}
                        </div>

                        {/* Decoration */}
                        <MapPin className="absolute -bottom-6 -right-6 w-24 h-24 text-slate-50 group-hover:text-blue-50/50 transition-colors" />
                    </div>
                ))}
            </div>
        )}

        <div className="bg-slate-900 rounded-xl p-6 text-white shadow-xl shadow-slate-200 overflow-hidden relative group">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-md">
                    <h3 className="text-lg font-bold mb-2">Dynamic Logistics Management</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                        Delivery zones are the heart of your quick commerce network. Ensure boundaries are precisely mapped to maintain strict delivery ETAs and optimized rider dispatching.
                    </p>
                </div>
                <button 
                    onClick={() => navigate("/admin/quick-commerce/tracking")}
                    className="px-6 py-2.5 bg-white text-slate-900 rounded-lg text-sm font-bold hover:bg-blue-50 transition-all flex items-center gap-2 w-fit"
                >
                    <Navigation className="w-4 h-4" /> Live Tracking
                </button>
            </div>
            <Map className="absolute top-1/2 -right-10 -translate-y-1/2 w-64 h-64 text-white/[0.03] group-hover:scale-110 transition-transform duration-700" />
        </div>

      </div>
    </div>
  )
}
