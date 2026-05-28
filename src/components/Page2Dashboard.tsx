import React from "react";
import { Zap, Droplet, Sparkles, RefreshCw, Send, PlusCircle } from "lucide-react";
import { Ticket, NGO, Contractor, UtilityInterruption } from "../types";
import InteractiveMap from "./InteractiveMap";

interface Page2DashboardProps {
  tickets: Ticket[];
  ngos: NGO[];
  contractors: Contractor[];
  utilityOutages: UtilityInterruption[];
  selectedTicketId: string | null;
  setSelectedTicketId: (id: string | null) => void;
  activeModuleFilter: string;
  setActiveModuleFilter: (val: string) => void;
  handleMapClick: (lat: number, lng: number, address: string) => void;
  handleCrowdsourceUtility: (type: "Power" | "Water") => void;
  aiInputText: string;
  setAiInputText: (text: string) => void;
  isAiLoading: boolean;
  handleSmartRoute: (text: string) => void;
  sampleComplaints: any[];
  setCurrentPage: (page: "login" | "dashboard" | "lodge" | "status") => void;
}

export default function Page2Dashboard({
  tickets,
  ngos,
  contractors,
  utilityOutages,
  selectedTicketId,
  setSelectedTicketId,
  activeModuleFilter,
  setActiveModuleFilter,
  handleMapClick,
  handleCrowdsourceUtility,
  aiInputText,
  setAiInputText,
  isAiLoading,
  handleSmartRoute,
  sampleComplaints,
  setCurrentPage
}: Page2DashboardProps) {
  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/85 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold tracking-wider">Pending Reports</span>
          <h3 className="text-xl font-black text-slate-800 mt-1 font-mono">{tickets.filter(t => t.status === "Pending").length}</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/85 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold tracking-wider">In Progress Outages</span>
          <h3 className="text-xl font-black text-amber-600 mt-1 font-mono">{tickets.filter(t => t.status === "In Progress").length}</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/85 shadow-xs">
          <span className="text-[10px] font-mono text-[#6366f1] uppercase block font-bold tracking-wider font-semibold">Warranty Repaired</span>
          <h3 className="text-xl font-black text-[#6366f1] mt-1 font-mono">
            {tickets.filter(t => t.status === "Resolved" && t.detected_contractor).length}
          </h3>
        </div>
        <div className="bg-[#6366f1] p-4 rounded-2xl text-white shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-mono text-indigo-200 uppercase block font-bold tracking-wider">Report Outages</span>
          <button
            onClick={() => setCurrentPage("lodge")}
            className="mt-1 w-full flex items-center justify-between text-2xs font-extrabold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl transition-all cursor-pointer font-mono"
          >
            <span>REGISTER COMPLAINT 📝</span>
          </button>
        </div>
      </div>

      {/* AI Smart Narrative Box */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/85 shadow-xs flex flex-col gap-4">
        <div>
          <span className="text-4xs font-mono font-bold uppercase tracking-widest text-[#6366f1] bg-[#6366f1]/10 px-2.5 py-1 rounded-full">
            WORK REDRESS DISPATCH INTELLIGENCE
          </span>
          <h2 className="text-md font-black text-slate-900 tracking-tight mt-2.5 font-sans">Raw Narrative Dispatch</h2>
        </div>

        <div className="relative w-full">
          <form onSubmit={(e) => { e.preventDefault(); handleSmartRoute(aiInputText); }} className="relative">
            <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#6366f1]" />
            <input
              type="text"
              value={aiInputText}
              onChange={(e) => setAiInputText(e.target.value)}
              placeholder="Describe what occurred in plain text... AI parses department name, severity, and estimates resolution timeline"
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-1 focus:ring-indigo-600 rounded-xl pl-12 pr-32 py-4 outline-none text-slate-800 text-xs font-sans"
            />
            <button
              type="submit"
              disabled={isAiLoading || !aiInputText.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#6366f1] hover:bg-indigo-700 disabled:bg-slate-350 text-white text-3xs font-black px-4 py-2 rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer"
            >
              {isAiLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              <span>AI ROUTE</span>
            </button>
          </form>
        </div>

        <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-5xs font-mono text-slate-400 uppercase tracking-wider font-bold">
            Select a messy user story sample to test classification engine:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {sampleComplaints.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setAiInputText(item.text);
                  handleSmartRoute(item.text);
                }}
                className="px-2.5 py-1 text-4xs bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-150 transition-colors cursor-pointer rounded-lg text-slate-600 hover:text-indigo-900 font-mono text-left max-w-full"
              >
                ⚡ {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Map Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Outage Map */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col min-h-[460px]">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider font-sans">Active City Outage Map</h3>
              <p className="text-[10px] text-slate-450 font-mono mt-0.5">Filter active pins or click anywhere to pinpoint coordinate nodes</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {[
                { kind: "all", text: "all logs" },
                { kind: "Infrastructure", text: "infrastructure" },
                { kind: "utility_outage", text: "utilities" },
                { kind: "animal_rescue", text: "animal care" },
                { kind: "contractor_accountability", text: "contractors" }
              ].map(opt => (
                <button
                  key={opt.kind}
                  onClick={() => setActiveModuleFilter(opt.kind)}
                  className={`px-2 py-0.5 rounded text-4xs font-mono transition-colors font-semibold uppercase cursor-pointer ${activeModuleFilter === opt.kind ? "bg-slate-900 text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-600"}`}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 p-3 min-h-[360px]">
            <InteractiveMap
              tickets={tickets}
              ngos={ngos}
              utilityOutages={utilityOutages}
              contractors={contractors}
              selectedTicketId={selectedTicketId}
              activeModuleFilter={activeModuleFilter}
              onMapClick={handleMapClick}
              tempPin={null}
            />
          </div>
        </div>

        {/* Crowdsource Outages Panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-slate-900 rounded-3xl p-5 text-white flex flex-col gap-3 shadow-md h-full justify-between">
            <div>
              <div className="flex justify-between items-center text-5xs font-mono font-bold text-[#6366f1]">
                <span>CROWD BROADCAST INTERFACES</span>
                <span className="px-1.5 py-0.5 bg-rose-600 text-white rounded">LIVE LEDGER</span>
              </div>
              <h3 className="text-sm font-black mt-2 font-sans">Crowdsourced blackouts</h3>
              <p className="text-slate-450 text-[11px] mt-1.5 leading-relaxed font-sans">
                Broadcasting power and water blackouts maps failures directly near surrounding coordinates. Agitated counts isolate failures!
              </p>

              <div className="space-y-2.5 py-3 border-t border-slate-800/80 mt-4">
                {utilityOutages.map(grid => (
                  <div key={grid.id} className="p-3 bg-slate-850 rounded-xl border border-slate-800 flex justify-between items-center text-4xs font-mono">
                    <div className="flex items-center gap-2">
                      {grid.type === "Power" ? <Zap className="h-4 w-4 text-amber-400" /> : <Droplet className="h-4 w-4 text-cyan-400" />}
                      <div>
                        <p className="font-extrabold text-slate-200">{grid.grid_name}</p>
                        <p className="text-[9px] text-slate-500 mt-0.5">Affected size: ~{grid.affected_households} homes</p>
                      </div>
                    </div>
                    <span className="px-1.5 py-0.5 bg-rose-500/10 text-rose-450 rounded font-bold border border-rose-500/15">{grid.reports_count} alerts</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-4 border-t border-slate-800/80 pt-3">
              <button
                onClick={() => handleCrowdsourceUtility("Power")}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-2.5 px-3 rounded-lg text-3xs transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Zap className="h-3 w-3" /> REPORT BLACKOUT
              </button>
              <button
                onClick={() => handleCrowdsourceUtility("Water")}
                className="bg-cyan-600 hover:bg-cyan-700 text-white font-black py-2.5 px-3 rounded-lg text-3xs transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Droplet className="h-3 w-3" /> REPORT LINE BURST
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recental Outages History card layout */}
      <div className="bg-white rounded-3xl border border-slate-250 p-5 shadow-xs">
        <h4 className="text-2xs font-extrabold uppercase font-mono tracking-wider text-slate-400 mb-3 block">Recents grievance registry records</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {tickets.slice(0, 3).map(tk => {
            let specBadge = "bg-slate-100 text-slate-600";
            if (tk.status === "In Progress") specBadge = "bg-amber-100 text-amber-800";
            if (tk.status === "Resolved") specBadge = "bg-emerald-100 text-emerald-800";

            return (
              <div
                key={tk.id}
                onClick={() => {
                  setSelectedTicketId(tk.id);
                  setCurrentPage("status");
                }}
                className="p-4 bg-slate-50/60 hover:bg-indigo-50/40 border border-slate-200/90 hover:border-indigo-150 rounded-2xl cursor-pointer transition-all flex flex-col justify-between gap-1.5"
              >
                <div>
                  <div className="flex justify-between items-center text-5xs font-mono font-bold text-slate-405">
                    <span>{tk.id}</span>
                    <span>{new Date(tk.created_at).toLocaleDateString([], { month: "short", day: "numeric" })}</span>
                  </div>
                  <h5 className="text-3xs font-extrabold text-slate-850 truncate max-w-[220px] mt-1.5 font-sans">{tk.title}</h5>
                  <p className="text-[10px] text-slate-500 line-clamp-1 leading-snug mt-1 font-sans">{tk.description}</p>
                </div>
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100">
                  <span className="text-[9px] font-mono text-slate-500">🗂️ {tk.assigned_department}</span>
                  <span className={`px-1.5 py-0.2 text-[9px] rounded font-bold font-mono ${specBadge}`}>{tk.status}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
