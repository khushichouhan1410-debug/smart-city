import React, { useState, useEffect } from "react";
import { UserCheck, Building2, Heart, HelpCircle, Shield, CheckCircle2 } from "lucide-react";
import { Ticket, NGO, Contractor } from "../types";

interface Page4StatusProps {
  tickets: Ticket[];
  selectedTicketId: string | null;
  setSelectedTicketId: (id: string | null) => void;
  currentTicket: Ticket | null;
  nearestNgo: NGO | null;
  linkedContractor: Contractor | null;
  adminStatusChange: "Pending" | "In Progress" | "Resolved";
  setAdminStatusChange: (val: any) => void;
  adminLogText: string;
  setAdminLogText: (val: string) => void;
  handleAddAdminLog: (e: React.FormEvent) => void;
  user: any;
}

// Internal ticking Countdown timer matching Ticket severity
const ResolutionCountdownWidget = ({ ticket }: { ticket: Ticket }) => {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (ticket.status === "Resolved") {
        setTimeLeft("Resolved ✅");
        return;
      }

      const created = new Date(ticket.created_at).getTime();
      const hours = ticket.severity === "Critical" ? 6 : ticket.severity === "High" ? 18 : ticket.severity === "Medium" ? 36 : 48;
      const target = created + hours * 60 * 60 * 1000;
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        const absDiff = Math.abs(diff);
        const h = Math.floor(absDiff / (1000 * 60 * 60));
        const m = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((absDiff % (1000 * 60)) / 1000);
        setTimeLeft(`Overdue by ${h}h ${m}m ${s}s ⏳`);
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${h}h ${m}m ${s}s remaining`);
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [ticket]);

  return (
    <div className="flex flex-col items-center sm:items-end justify-center px-4 py-2 bg-amber-50 rounded-xl border border-amber-200 shadow-2xs font-mono text-center sm:text-right">
      <span className="text-[9px] text-amber-750 font-bold uppercase tracking-wider block">SLA ROUTE COUNTDOWN</span>
      <span className={`text-2xs font-extrabold tracking-tight mt-0.5 ${timeLeft.includes("Overdue") ? "text-rose-600 animate-pulse" : "text-amber-900"}`}>
        ⌛ {timeLeft}
      </span>
    </div>
  );
};

export default function Page4Status({
  tickets,
  selectedTicketId,
  setSelectedTicketId,
  currentTicket,
  nearestNgo,
  linkedContractor,
  adminStatusChange,
  setAdminStatusChange,
  adminLogText,
  setAdminLogText,
  handleAddAdminLog,
  user
}: Page4StatusProps) {
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="bg-white rounded-3xl p-5 border border-slate-200/85 shadow-xs">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <span className="text-4xs font-mono uppercase tracking-widest text-indigo-650 bg-indigo-50 px-2 rounded-full font-bold">
              Verification Tracker
            </span>
            <h2 className="text-base font-black text-slate-900 tracking-tight mt-1 font-sans">
              Active SLA Status & Countdown Track
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5 text-4xs font-mono">
            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-bold">Pending: {tickets.filter(t => t.status === "Pending").length}</span>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold">In Progress: {tickets.filter(t => t.status === "In Progress").length}</span>
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold">Resolved: {tickets.filter(t => t.status === "Resolved").length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200 bg-white rounded-3xl border border-slate-205 shadow-2xs overflow-hidden min-h-[500px]">
        {/* Sidebar Ticket List Selection */}
        <div className="md:col-span-4 divide-y divide-slate-100 max-h-[540px] overflow-y-auto bg-slate-50/20">
          {tickets.length > 0 ? (
            tickets.map(ticket => {
              const isSelected = selectedTicketId === ticket.id;
              const dateForm = new Date(ticket.created_at).toLocaleDateString([], { month: "short", day: "numeric" });
              let badgeStyle = "bg-slate-100 text-slate-600";
              if (ticket.status === "In Progress") badgeStyle = "bg-amber-100 text-amber-800";
              if (ticket.status === "Resolved") badgeStyle = "bg-emerald-100 text-emerald-800";

              return (
                <div
                  key={ticket.id}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className={`p-4 cursor-pointer transition-all hover:bg-slate-50 flex flex-col gap-1.5 ${isSelected ? "bg-indigo-50 border-l-4 border-indigo-600 animate-fade-in" : ""}`}
                >
                  <p className="flex justify-between items-center text-5xs font-mono font-bold text-slate-400">
                    <span>{ticket.id}</span>
                    <span>{dateForm}</span>
                  </p>
                  <h4 className="text-2xs font-extrabold font-sans text-slate-850 leading-tight truncate">{ticket.title}</h4>
                  <p className="text-3xs text-slate-500 line-clamp-2 leading-relaxed font-sans">{ticket.description}</p>
                  <div className="flex justify-between items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50/50 px-1.5 py-0.5 rounded shrink-0 truncate max-w-[150px]">🗂️ {ticket.assigned_department}</span>
                    <span className={`px-1.5 py-0.2 text-[9px] rounded font-bold font-mono ${badgeStyle}`}>{ticket.status}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="p-8 text-3xs font-mono font-bold text-slate-400 text-center uppercase">No active complaints found in Registry ledger.</p>
          )}
        </div>

        {/* Diagnostics & Logs Workspace */}
        <div className="md:col-span-8 p-5 flex flex-col h-full bg-white gap-6">
          {currentTicket ? (
            <div className="flex-1 flex flex-col gap-5 justify-between">
              <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2 pb-3 border-b border-secondary-line/10">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block">Grievance Record Link:</span>
                    <span className="text-xs font-black font-mono text-indigo-600">{currentTicket.id}</span>
                  </div>

                  {/* Realtime SLA Ticker Countdown */}
                  <ResolutionCountdownWidget ticket={currentTicket} />
                </div>

                {/* Complaint details box */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 shadow-3xs">
                  <span className="text-4xs font-mono font-bold text-slate-400 uppercase tracking-wider">Complaint Detail Narratives:</span>
                  <h3 className="text-xs font-black text-slate-800 mt-1 font-sans">{currentTicket.title}</h3>
                  <p className="text-3xs text-slate-650 leading-relaxed font-sans mt-2 pr-2">{currentTicket.description}</p>
                </div>

                {/* Logistics breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Account detail */}
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-1.5 text-slate-500 font-bold mb-1.5">
                      <UserCheck className="h-3.5 w-3.5 text-indigo-505" />
                      <span className="text-[10px] font-mono uppercase tracking-wider">Citizen profile</span>
                    </div>
                    <p className="text-2xs font-extrabold text-slate-900 leading-tight truncate font-sans">{currentTicket.ai_analysis?.user_profile.name || user?.name || "Anonymous Citizen"}</p>
                    <p className="text-[9px] text-slate-500 font-mono mt-1 truncate">✉ {currentTicket.ai_analysis?.user_profile.contact || user?.email || "Not Provided"}</p>
                    <p className="text-[9px] text-indigo-900/80 mt-2 font-mono leading-tight truncate">📍 {currentTicket.location_clues}</p>
                  </div>

                  {/* Contractor Liability */}
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-1.5 text-slate-500 font-bold mb-1.5">
                      <Building2 className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-[10px] font-mono uppercase tracking-wider">Builder coverage</span>
                    </div>
                    {linkedContractor ? (
                      <div className="leading-tight text-3xs font-mono text-slate-650">
                        <p className="font-extrabold text-slate-900 truncate font-sans">{linkedContractor.name}</p>
                        <p className="text-emerald-600 font-bold mt-1 text-[9px] uppercase tracking-wide">✓ Warranty Liability</p>
                        <p className="text-slate-450 mt-1 line-clamp-1">{linkedContractor.projects[0]?.name}</p>
                      </div>
                    ) : (
                      <div className="leading-tight text-3xs text-slate-450 font-mono italic">
                        <p>Municipal Liability</p>
                        <p className="mt-1 text-[9px] font-normal leading-snug">Costs repaved via public treasury fund reserves</p>
                      </div>
                    )}
                  </div>

                  {/* NGO matching */}
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-1.5 text-slate-500 font-bold mb-1.5">
                      <Heart className="h-3.5 w-3.5 text-purple-600" />
                      <span className="text-[10px] font-mono uppercase tracking-wider">Dispatch Match</span>
                    </div>
                    {currentTicket.target_module === "Animal_Rescue" && nearestNgo ? (
                      <div className="leading-tight text-3xs font-mono text-slate-650">
                        <p className="font-extrabold text-slate-900 truncate font-sans">{nearestNgo.name}</p>
                        <p className="text-purple-650 font-extrabold mt-1 text-[9px]">📍 CLINIC ASSIGNED</p>
                        <p className="text-slate-400 mt-1 leading-none">📞 {nearestNgo.phone}</p>
                      </div>
                    ) : (
                      <div className="leading-tight text-3xs text-slate-405 font-mono italic">
                        <p>Civil Unit Dispatch</p>
                        <p className="mt-1 text-[9px] font-normal">Assigned: {currentTicket.assigned_department}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Audit Comments Trail */}
                <div className="pt-1.5">
                  <h4 className="text-4xs font-mono uppercase font-bold tracking-widest text-[#6366f1] mb-2">Chronological Redressal Audit Timeline Feed</h4>
                  <div className="border-l-2 border-slate-200 pl-4 py-2 space-y-3 max-h-[140px] overflow-y-auto font-mono text-3xs leading-relaxed text-slate-650 shadow-inner rounded-md">
                    {currentTicket.logs && currentTicket.logs.map((log, index) => (
                      <div key={index} className="relative">
                        <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full border border-slate-200 bg-white"></span>
                        <div className="flex justify-between items-center text-4xs font-semibold text-slate-400">
                          <span>Updated by: {log.by}</span>
                          <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        <p className="mt-0.5 text-slate-800 font-bold tracking-tight">{log.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Administrative Simulator */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 flex flex-col gap-3">
                <h4 className="text-4xs font-mono uppercase tracking-widest text-indigo-400 font-extrabold">Simulate Municipal Response Agent</h4>
                <form onSubmit={handleAddAdminLog} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-4">
                    <select
                      value={adminStatusChange}
                      onChange={(e) => setAdminStatusChange(e.target.value as any)}
                      className="w-full bg-slate-800 border border-slate-705 rounded-xl py-2 px-3 text-2xs cursor-pointer text-white font-sans outline-none"
                    >
                      <option value="In Progress">Change to In Progress 🛠️</option>
                      <option value="Resolved">Change to Resolved-Completed ✅</option>
                      <option value="Pending">Change to Pending Grid ⏳</option>
                    </select>
                  </div>
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      value={adminLogText}
                      onChange={(e) => setAdminLogText(e.target.value)}
                      placeholder="Add supervisor update comments (e.g. 'repaving truck dispatched')"
                      className="w-full bg-slate-800 border border-slate-705 rounded-xl py-2 px-3 text-2xs outline-none text-white font-sans placeholder:text-slate-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full bg-[#6366f1] hover:bg-indigo-700 text-white font-black py-2 rounded-xl text-4xs transition-colors cursor-pointer uppercase text-center font-mono tracking-wider"
                    >
                      LOG COMMENT
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 font-mono text-center">
              <HelpCircle className="h-10 w-10 text-slate-300 animate-bounce mb-2" />
              <p className="text-3xs uppercase font-extrabold tracking-wide">NO ACTIVE COMPLAINT RECORD HIGHLIGHTED</p>
              <p className="text-4xs text-slate-500 mt-1 max-w-sm ml-auto">Please highlight a ticket from the ledger to view estimated contractor liabilities or log simulated municipal updates.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
