import React from "react";
import { MapPin, PlusCircle, Shield } from "lucide-react";
import { Ticket, NGO, Contractor, UtilityInterruption } from "../types";
import InteractiveMap from "./InteractiveMap";

interface Page3LodgeProps {
  manualForm: {
    title: string;
    description: string;
    category: string;
    department: string;
    severity: string;
    location_clues?: string;
  };
  setManualForm: (val: any) => void;
  manualCoords: { lat: number; lng: number; address: string } | null;
  setManualCoords: (val: any) => void;
  handleFormSubmit: (e: React.FormEvent) => void;
  tickets: Ticket[];
  ngos: NGO[];
  contractors: Contractor[];
  utilityOutages: UtilityInterruption[];
  selectedTicketId: string | null;
}

export default function Page3Lodge({
  manualForm,
  setManualForm,
  manualCoords,
  setManualCoords,
  handleFormSubmit,
  tickets,
  ngos,
  contractors,
  utilityOutages,
  selectedTicketId
}: Page3LodgeProps) {
  const latVal = manualCoords ? manualCoords.lat : 12.9716;
  const lngVal = manualCoords ? manualCoords.lng : 77.5946;
  const addrVal = manualForm.location_clues || (manualCoords ? manualCoords.address : "");

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setManualCoords({
      lat: latVal,
      lng: lngVal,
      address: val
    });
    setManualForm({ ...manualForm, location_clues: val });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full">
      {/* Left Form: Registration Details */}
      <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col gap-4 shadow-xs">
        <div>
          <span className="text-4xs font-mono font-black uppercase tracking-widest text-[#6366f1] bg-[#6366f1]/10 px-2.5 py-1 rounded-full">
            Official Redress Registry
          </span>
          <h2 className="text-lg md:text-xl font-black text-slate-900 tracking-tight mt-1.5 font-sans">
            Lodge An Official Civil Complaint
          </h2>
          <p className="text-2xs text-slate-500 mt-1.5 font-sans">
            Please register your complaint below. Choosing standard categories syncs corresponding department SLA guidelines.
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                Grievance Summary Title
              </label>
              <input
                type="text"
                required
                value={manualForm.title}
                onChange={(e) => setManualForm({ ...manualForm, title: e.target.value })}
                placeholder="e.g. Broken streetlight or flooding leak"
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-1 focus:ring-indigo-650 rounded-xl px-3 py-2 outline-none text-slate-800 text-xs font-sans"
              />
            </div>

            <div>
              <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                Complaint Category Action
              </label>
              <select
                value={manualForm.category}
                onChange={(e) => {
                  const val = e.target.value;
                  let dept = "Roads & Highways";
                  if (val === "Streetlight Out") dept = "Electricity";
                  else if (val === "Water Leak") dept = "Water & Sewage";
                  else if (val === "Stray Animal") dept = "Animal Control";
                  else if (val === "Broken Park") dept = "Roads & Highways / Parks";
                  setManualForm({
                    ...manualForm,
                    category: val,
                    department: dept
                  });
                }}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3 py-2 outline-none text-slate-800 text-xs cursor-pointer font-sans"
              >
                <option value="Pothole">Pothole (Roads & Highways)</option>
                <option value="Streetlight Out">Streetlight Out (Electricity Dept)</option>
                <option value="Water Leak">Water Leak (Water & Sewage Body)</option>
                <option value="Stray Animal">Stray Animal (Animal Rescue Unit)</option>
                <option value="Broken Park">Broken Park Equipment (Civil Parks)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                Handling Regional Dept (Auto-Synced)
              </label>
              <input
                type="text"
                disabled
                value={manualForm.department}
                className="w-full bg-slate-100 border border-slate-150 text-slate-500 rounded-xl px-3 py-2 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                SLA Severity / Target Priority
              </label>
              <select
                value={manualForm.severity}
                onChange={(e) => setManualForm({ ...manualForm, severity: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3 py-2 outline-none text-slate-800 text-xs cursor-pointer font-sans"
              >
                <option value="Low">Low (Routine Fix - 48 Hours SLA)</option>
                <option value="Medium">Medium (Fix within 36 Hours SLA)</option>
                <option value="High">High (Urgent Dispatch - 18 Hours SLA)</option>
                <option value="Critical">Critical (Immediate Response - 6 Hours SLA)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
              Grievance Narrative / Description Details
            </label>
            <textarea
              required
              rows={3}
              value={manualForm.description}
              onChange={(e) => setManualForm({ ...manualForm, description: e.target.value })}
              placeholder="Describe what occurred, visible impacts, and how worksite crew can expedite..."
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-1 focus:ring-indigo-600 rounded-xl p-3 outline-none text-slate-800 resize-none text-xs font-sans"
            />
          </div>

          <div>
            <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-2">
              Locational Node Parameters (Landmark Clues)
            </label>
            
            <div className="bg-slate-50 border border-slate-200/95 rounded-2xl p-4 flex flex-col gap-3 shadow-2xs">
              <div>
                <label className="block text-[9px] font-semibold text-slate-405 uppercase mb-1 font-sans">
                  Landmark Location Clues & Assumed Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-indigo-500" />
                  <input
                    type="text"
                    required
                    value={addrVal}
                    onChange={handleAddressChange}
                    placeholder="Enter visual clues (e.g. Opposite SBI Bank / Koramangala Grid)"
                    className="w-full bg-white border border-slate-200 focus:ring-1 focus:ring-indigo-650 rounded-xl pl-9 pr-3 py-1.5 outline-none text-slate-800 text-2xs font-sans"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#6366f1] hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="font-sans">REGISTER COMPLAINT TO CIVIL REGISTRY</span>
          </button>
        </form>
      </div>

      {/* Right Map Pinpoint helper */}
      <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 flex flex-col gap-4 shadow-xs">
        <div>
          <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider font-sans">Locate Outage Coordinate Node</h3>
          <p className="text-3xs text-slate-500 leading-relaxed font-sans mt-0.5">
            Click on the map surface grid below to automatically grab physical street coordinates and estimate landmark addresses. This auto-populates address forms in real time.
          </p>
        </div>

        <div className="w-full h-[330px] rounded-2xl overflow-hidden border border-slate-200">
          <InteractiveMap
            tickets={tickets}
            ngos={ngos}
            utilityOutages={utilityOutages}
            contractors={contractors}
            selectedTicketId={selectedTicketId}
            activeModuleFilter="all"
            onMapClick={(lat, lng, address) => {
              setManualCoords({ lat, lng, address });
              setManualForm(prev => ({
                ...prev,
                location_clues: address
              } as any));
            }}
            tempPin={manualCoords ? { lat: manualCoords.lat, lng: manualCoords.lng } : null}
          />
        </div>

        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-150 text-[10px] text-emerald-800 leading-normal font-mono flex items-start gap-2.5 shadow-2xs">
          <Shield className="h-4 w-4 inline shrink-0 mt-0.5 text-emerald-600" />
          <p className="text-4xs leading-relaxed uppercase font-bold text-emerald-850">
            LIABILITY CHECKING ENGINE IS ACTIVE. SUBMITTING WILL SCAN PRIVATE CONTRACTOR DIRECT WARRANTY OBLIGATIONS AUTOMATICALLY.
          </p>
        </div>
      </div>
    </div>
  );
}
