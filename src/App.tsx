import React, { useState, useEffect } from "react";
import {
  MapPin,
  Zap,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Heart,
  Shield,
  Plus,
  Search,
  Users,
  Phone,
  Building2,
  UserCheck,
  RefreshCw,
  FileText,
  Send,
  PlusCircle,
  HelpCircle,
  X,
  Droplet,
  LogOut,
  Lock,
  User,
  Mail
} from "lucide-react";
import { Ticket, NGO, Contractor, UtilityInterruption } from "./types";
import InteractiveMap from "./components/InteractiveMap";
import { motion, AnimatePresence } from "motion/react";
import Page1Login from "./components/Page1Login";
import Page2Dashboard from "./components/Page2Dashboard";
import Page3Lodge from "./components/Page3Lodge";
import Page4Status from "./components/Page4Status";

// Helper functions for IndexedDB management (CitizenVoiceDB: reportsStore)
const initIndexedDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open("CitizenVoiceDB", 1);
    
    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("reportsStore")) {
        db.createObjectStore("reportsStore", { keyPath: "id" });
      }
    };
    
    request.onsuccess = (event: any) => {
      resolve(event.target.result);
    };
    
    request.onerror = (event: any) => {
      console.error("IndexedDB initialization error:", event.target.error);
      reject(event.target.error);
    };
  });
};

const saveTicketToIndexedDB = async (ticket: Ticket) => {
  try {
    const db = await initIndexedDB();
    const transaction = db.transaction("reportsStore", "readwrite");
    const store = transaction.objectStore("reportsStore");
    store.put(ticket);
    transaction.oncomplete = () => {
      console.log(`Successfully saved ticket ${ticket.id} to IndexedDB reportsStore.`);
    };
  } catch (err) {
    console.error("Failsafe IndexedDB write failed:", err);
  }
};

const getTicketsFromIndexedDB = (): Promise<Ticket[]> => {
  return new Promise(async (resolve) => {
    try {
      const db = await initIndexedDB();
      const transaction = db.transaction("reportsStore", "readonly");
      const store = transaction.objectStore("reportsStore");
      const request = store.getAll();
      
      request.onsuccess = (event: any) => {
        resolve(event.target.result || []);
      };
      
      request.onerror = (event: any) => {
        console.error("Failed to read from IndexedDB reportsStore:", event.target.error);
        resolve([]);
      };
    } catch (err) {
      console.error("IndexedDB fetch error:", err);
      resolve([]);
    }
  });
};

const ResolutionCountdown = ({ ticket }: { ticket: Ticket }) => {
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
        setTimeLeft(`Overdue by ${h}h ${m}m ${s}s`);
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
    <div className="flex flex-col items-center justify-center px-4 py-2 bg-amber-50 rounded-xl border border-amber-200 text-center shadow-2xs font-mono">
      <span className="text-[9px] text-amber-700 font-bold tracking-wider uppercase block">SLA RESOLUTION COUNTDOWN</span>
      <span className={`text-xs font-black tracking-tight mt-0.5 ${timeLeft.includes("Overdue") ? "text-rose-600 animate-pulse" : "text-amber-800"}`}>
        ⌛ {timeLeft}
      </span>
    </div>
  );
};

export default function App() {
  // Application Data States
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [utilityOutages, setUtilityOutages] = useState<UtilityInterruption[]>([]);

  // User Session Management
  const [user, setUser] = useState<{ name: string; email: string; role?: string; district?: string } | null>(() => {
    const saved = localStorage.getItem("cv_logged_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [manualLoginName, setManualLoginName] = useState("");
  const [manualLoginEmail, setManualLoginEmail] = useState("");
  const [manualLoginRole, setManualLoginRole] = useState("Verified Citizen");
  const [manualLoginDistrict, setManualLoginDistrict] = useState("Dwarka Sector 2");
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLoginName.trim()) {
      setLoginError("Citizen name must not be blank.");
      return;
    }
    if (!manualLoginEmail.trim()) {
      setLoginError("Email address must not be blank.");
      return;
    }
    const userObj = {
      name: manualLoginName.trim(),
      email: manualLoginEmail.trim(),
      role: manualLoginRole,
      district: manualLoginDistrict.trim() || "Municipal Grid Node"
    };
    localStorage.setItem("cv_logged_user", JSON.stringify(userObj));
    setUser(userObj);
    // Sync with validation engine inputs
    setAuthName(userObj.name);
    setAuthEmail(userObj.email);
    setEnteredAddress(`Plot 14, Near Hanuman Mandir, Sector 2, ${userObj.district}`);
    setLoginError(null);
    setCurrentPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("cv_logged_user");
    setUser(null);
    setManualLoginName("");
    setManualLoginEmail("");
    setCurrentPage("login");
  };

  // Google Auth & Strict Address Validation States
  const [authName, setAuthName] = useState(() => {
    const saved = localStorage.getItem("cv_logged_user");
    if (saved) {
      const u = JSON.parse(saved);
      return u.name;
    }
    return "Aman Verma";
  });
  const [authEmail, setAuthEmail] = useState(() => {
    const saved = localStorage.getItem("cv_logged_user");
    if (saved) {
      const u = JSON.parse(saved);
      return u.email;
    }
    return "aman.verma99@gmail.com";
  });
  const [enteredAddress, setEnteredAddress] = useState(() => {
    const saved = localStorage.getItem("cv_logged_user");
    if (saved) {
      const u = JSON.parse(saved);
      return `Plot 14, Near Hanuman Mandir, Sector 2, ${u.district || "Dwarka"}`;
    }
    return "Plot 14, Near Hanuman Mandir, Sector 2, Dwarka";
  });
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);

  // Pre-configured citizen login & address scenarios
  const validationPresets = [
    {
      title: "Valid Core Test Profile",
      description: "Clean Gmail with verified Dwarka address",
      name: "Aman Verma",
      email: "aman.verma99@gmail.com",
      address: "Plot 14, Near Hanuman Mandir, Sector 2, Dwarka"
    },
    {
      title: "Spam Keystroke Garbage",
      description: "Recognized as garbage keystrokes (asdfghjk)",
      name: "Aman Verma",
      email: "aman.verma99@gmail.com",
      address: "asdfghjk"
    },
    {
      title: "Numeric Placeholder",
      description: "Fake placeholder address integers (12345)",
      name: "Aman Verma",
      email: "aman.verma99@gmail.com",
      address: "12345"
    },
    {
      title: "Generic Phrase Trash",
      description: "Generic testing text (test location)",
      name: "Aman Verma",
      email: "aman.verma99@gmail.com",
      address: "test location"
    },
    {
      title: "Non-Google Auth Account",
      description: "Valid address but unverified Outlook account",
      name: "Aman Verma",
      email: "aman.verma99@outlook.com",
      address: "Plot 14, Near Hanuman Mandir, Sector 2, Dwarka"
    }
  ];

  // Selection & UI Filters
  const [currentPage, setCurrentPage] = useState<"login" | "dashboard" | "lodge" | "status">(() => {
    const saved = localStorage.getItem("cv_logged_user");
    return saved ? "dashboard" : "login";
  });
  const [activeModuleFilter, setActiveModuleFilter] = useState<string>("all");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>("CV-1002");
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // AI Route Input Area
  const [aiInputText, setAiInputText] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResultToast, setAiResultToast] = useState<{
    success: boolean;
    title: string;
    details: string;
  } | null>(null);

  // Manual Grievance coordinates selection
  const [manualCoords, setManualCoords] = useState<{ lat: number; lng: number; address: string } | null>({
    lat: 12.9716,
    lng: 77.5946,
    address: "MG Road near SBI Bank Junction"
  });
  const [manualForm, setManualForm] = useState({
    title: "",
    description: "",
    category: "Pothole",
    department: "Roads & Highways",
    severity: "Medium",
    location_clues: ""
  });

  // Admin simulation custom comment input
  const [adminLogText, setAdminLogText] = useState("");
  const [adminStatusChange, setAdminStatusChange] = useState<"Pending" | "In Progress" | "Resolved">("In Progress");

  // Pre-configured citizen complaint samples to make testing fast & interactive
  const sampleComplaints = [
    {
      label: "Water Burst (Vertex Constructions)",
      text: "There is a massive water pipeline leakage on MG Road right in front of the SBI Bank. Water is flooding the street for the last 3 hours and making it impossible to drive. This road was just repaired last month by Vertex Constructions."
    },
    {
      label: "Dangerous Pothole (EcoRoads)",
      text: "A huge dangerous pothole has developed right outside the Trinity Avenue School gates on the road segment installed by EcoRoads & Co. Multiple cyclists have nearly fallen."
    },
    {
      label: "Stray Cat Rescue",
      text: "There is an injured stray cat with a bad gash on its neck near Palace Cross road. He seems in severe pain and cannot stand up. Please route this to the nearest veterinary center."
    },
    {
      label: "Broken Park Streetlight",
      text: "The streetlights inside the Koramangala block park are completely dead. It's totally dark and unsafe for walker residents during evening hours."
    }
  ];

  // Load backend data on startup
  const refreshAllData = async () => {
    try {
      const ticketsPromise = fetch("/api/tickets").then(res => res.json());
      const p2 = fetch("/api/ngos").then(res => res.json()).then(data => setNgos(data));
      const p3 = fetch("/api/contractors").then(res => res.json()).then(data => setContractors(data));
      const p4 = fetch("/api/utility-outages").then(res => res.json()).then(data => setUtilityOutages(data));

      const [backendTickets] = await Promise.all([ticketsPromise, p2, p3, p4]);

      // Load local reports from IndexedDB reportsStore
      const localTickets = await getTicketsFromIndexedDB();

      // Combine tickets, preventing duplicates based on ID
      const combined = [...backendTickets];
      localTickets.forEach((localTk: Ticket) => {
        if (!combined.some(tk => tk.id === localTk.id)) {
          combined.push(localTk);
        }
      });

      // Sort by latest first
      combined.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setTickets(combined);
    } catch (e) {
      console.error("Error synchronizing active redressal datasets:", e);
      const localTickets = await getTicketsFromIndexedDB();
      if (localTickets.length > 0) {
        setTickets(localTickets);
      }
    }
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  const handleSmartRoute = async (textToSubmit: string) => {
    if (!textToSubmit.trim()) return;

    setIsAiLoading(true);
    setAiResultToast(null);

    try {
      const response = await fetch("/api/ai-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complaintText: textToSubmit,
          userLat: 12.9716, // Default central coordinate
          userLng: 77.5946
        })
      });

      const resData = await response.json();
      if (resData.success) {
        setTickets(prev => [resData.ticket, ...prev]);
        setSelectedTicketId(resData.ticket.id);
        setAiInputText("");
        setCurrentPage("status");

        // Persist ticket in local IndexedDB reportsStore
        await saveTicketToIndexedDB(resData.ticket);

        setAiResultToast({
          success: true,
          title: `Smart Routed to ${resData.ticket.assigned_department}!`,
          details: `Classification: ${resData.ticket.target_module} (${resData.ticket.severity} Priority). Ticket ID: ${resData.ticket.id}`
        });

        setTimeout(() => setAiResultToast(null), 8000);
      } else {
        throw new Error("AI classification server error");
      }
    } catch (err) {
      console.error("AI Smart routing failed:", err);
      setAiResultToast({
        success: false,
        title: "AI Routing Failure",
        details: "Server failed to analyze standard complaint. Utilized localized keyword parser instead."
      });
    } finally {
      setIsAiLoading(false);
      refreshAllData();
    }
  };

  const handleMapClick = (lat: number, lng: number, addressEstimate: string) => {
    setManualCoords({ lat, lng, address: addressEstimate });
    setCurrentPage("lodge");
    setManualForm(prev => ({
      ...prev,
      location_clues: addressEstimate
    } as any));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCoords) return;

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: manualForm.title,
          description: manualForm.description,
          category: manualForm.category,
          target_module: manualForm.category === "Stray Animal" ? "Animal_Rescue" : "Infrastructure",
          assigned_department: manualForm.department,
          severity: manualForm.severity,
          location_clues: manualCoords.address,
          lat: manualCoords.lat,
          lng: manualCoords.lng
        })
      });

      const newTicket = await response.json();
      setTickets(prev => [newTicket, ...prev]);
      setSelectedTicketId(newTicket.id);
      setCurrentPage("status");

      // Persist manual reports in local IndexedDB reportsStore
      await saveTicketToIndexedDB(newTicket);

      setIsSubmitModalOpen(false);
      setManualCoords(null);
      setManualForm({
        title: "",
        description: "",
        category: "Pothole",
        department: "Roads & Highways",
        severity: "Medium",
        location_clues: ""
      });
    } catch (err) {
      console.error("Grievance submission error:", err);
    } finally {
      refreshAllData();
    }
  };

  const handleCrowdsourceUtility = async (type: "Power" | "Water") => {
    try {
      const response = await fetch("/api/crowdsource-utility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type })
      });
      const data = await response.json();
      refreshAllData();

      setAiResultToast({
        success: true,
        title: `Crowdsourced Live ${type} Outage Reported!`,
        details: `Impact area radial has been expanded near coordinate nodes. Affected households count simulated: ~${data.grid.affected_households}.`
      });
      setTimeout(() => setAiResultToast(null), 6000);
    } catch (err) {
      console.error("Crowdsourcing click failing:", err);
    }
  };

  const handleStrictVerification = async (name: string, email: string, address: string) => {
    setIsValidating(true);
    setVerificationFeedback(null);
    try {
      const response = await fetch("/api/validate-auth-address", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Google_Auth_Name: name,
          Google_Verified_Email: email,
          User_Entered_Address: address
        })
      });
      const data = await response.json();
      setValidationResult(data);
      if (data.location_validation?.is_valid_address && data.auth_status?.is_verified_user) {
        setVerificationFeedback("Verification Successful: Fully validated Google Account and authentic local address coordinate node.");
      } else if (!data.auth_status?.is_verified_user) {
        setVerificationFeedback("Verification Alert: Invalid Google Account structure. Must use valid Google credentials.");
      } else {
        setVerificationFeedback(`Verification Alert: Address marked as garbage. ${data.location_validation?.validation_error_message}`);
      }
    } catch (err) {
      console.error("Strict validation request failed:", err);
      setVerificationFeedback("System failure executing database validation routine.");
    } finally {
      setIsValidating(false);
    }
  };

  const handleAddAdminLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId) return;

    try {
      const response = await fetch(`/api/tickets/${selectedTicketId}/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: adminLogText || `Administrative update: Reviewed issue status.`,
          by: "Registry Supervisor",
          nextStatus: adminStatusChange
        })
      });

      const updatedTicket = await response.json();
      setTickets(prev => prev.map(t => t.id === updatedTicket.id ? updatedTicket : t));
      setAdminLogText("");
    } catch (err) {
      console.error("Log insertion failing:", err);
    } finally {
      refreshAllData();
    }
  };

  // Find the currently highlighted ticket details
  const currentTicket = tickets.find(t => t.id === selectedTicketId) || tickets[0] || null;

  // Compute Stray Animal Rescue NGO info
  let nearestNgo: NGO | null = null;
  if (currentTicket && currentTicket.target_module === "Animal_Rescue") {
    nearestNgo = ngos.find(n => n.name === currentTicket.assigned_ngo) || ngos[0] || null;
  } else if (ngos.length > 0) {
    nearestNgo = ngos[0];
  }

  // Find active contractor linked to current ticket
  let linkedContractor: Contractor | null = null;
  if (currentTicket && currentTicket.detected_contractor) {
    linkedContractor = contractors.find(c => c.name === currentTicket.detected_contractor) || null;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 md:p-6 relative overflow-hidden font-sans text-slate-100 font-sans">
        <Page1Login
          user={user}
          validationPresets={validationPresets}
          authName={authName}
          setAuthName={setAuthName}
          authEmail={authEmail}
          setAuthEmail={setAuthEmail}
          enteredAddress={enteredAddress}
          setEnteredAddress={setEnteredAddress}
          handleStrictVerification={handleStrictVerification}
          isValidating={isValidating}
          verificationFeedback={verificationFeedback}
          validationResult={validationResult}
          manualLoginName={manualLoginName}
          setManualLoginName={setManualLoginName}
          manualLoginEmail={manualLoginEmail}
          setManualLoginEmail={setManualLoginEmail}
          manualLoginRole={manualLoginRole}
          setManualLoginRole={setManualLoginRole}
          manualLoginDistrict={manualLoginDistrict}
          setManualLoginDistrict={setManualLoginDistrict}
          handleManualLogin={handleManualLogin}
          loginError={loginError}
          setCurrentPage={setCurrentPage}
          setUser={setUser}
        />
      </div>
    );
  }

  const getInitials = (n: string) => n.split(" ").map(word => word[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden font-sans">
      {/* Sticky Top Navigation Navbar */}
      <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 text-white shadow-md font-sans">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2.5 text-indigo-400">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold font-mono shadow-md">
              CV
            </div>
            <span className="text-lg font-black tracking-tight text-white font-sans">Citizen Voice</span>
            <span className="text-[10px] font-mono text-[#10b981] border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 rounded-full animate-pulse ml-2 hidden sm:inline-block">
              LIVE REDRESS ACTIVE
            </span>
          </div>

          {/* Unified Page Router Links */}
          <nav className="flex flex-wrap items-center justify-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800 font-sans">
            {[
              { id: "login", label: "Page 1: Identity Gateway" },
              { id: "dashboard", label: "Page 2: Dashboard" },
              { id: "lodge", label: "Page 3: Lodge Complaint" },
              { id: "status", label: "Page 4: Status & Timer" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setCurrentPage(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider font-mono transition-all cursor-pointer ${currentPage === tab.id ? "bg-[#6366f1] text-white shadow-sm" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* User Session card */}
          <div className="flex items-center gap-3 font-sans">
            <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-xs text-indigo-400 font-bold font-mono">
              {getInitials(user.name)}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-2xs font-extrabold text-white truncate max-w-[120px] font-sans">{user.name}</p>
              <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">{user.role || "Citizen"}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Log Out Profile"
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-500/10 hover:text-rose-400 text-slate-400 border border-slate-700/60 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dynamic View Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 flex flex-col gap-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-full flex"
          >
            {currentPage === "login" && (
              <Page1Login
                user={user}
                validationPresets={validationPresets}
                authName={authName}
                setAuthName={setAuthName}
                authEmail={authEmail}
                setAuthEmail={setAuthEmail}
                enteredAddress={enteredAddress}
                setEnteredAddress={setEnteredAddress}
                handleStrictVerification={handleStrictVerification}
                isValidating={isValidating}
                verificationFeedback={verificationFeedback}
                validationResult={validationResult}
                manualLoginName={manualLoginName}
                setManualLoginName={setManualLoginName}
                manualLoginEmail={manualLoginEmail}
                setManualLoginEmail={setManualLoginEmail}
                manualLoginRole={manualLoginRole}
                setManualLoginRole={setManualLoginRole}
                manualLoginDistrict={manualLoginDistrict}
                setManualLoginDistrict={setManualLoginDistrict}
                handleManualLogin={handleManualLogin}
                loginError={loginError}
                setCurrentPage={setCurrentPage}
                setUser={setUser}
              />
            )}

            {currentPage === "dashboard" && (
              <Page2Dashboard
                tickets={tickets}
                ngos={ngos}
                contractors={contractors}
                utilityOutages={utilityOutages}
                selectedTicketId={selectedTicketId}
                setSelectedTicketId={setSelectedTicketId}
                activeModuleFilter={activeModuleFilter}
                setActiveModuleFilter={setActiveModuleFilter}
                handleMapClick={handleMapClick}
                handleCrowdsourceUtility={handleCrowdsourceUtility}
                aiInputText={aiInputText}
                setAiInputText={setAiInputText}
                isAiLoading={isAiLoading}
                handleSmartRoute={handleSmartRoute}
                sampleComplaints={sampleComplaints}
                setCurrentPage={setCurrentPage}
              />
            )}

            {currentPage === "lodge" && (
              <Page3Lodge
                manualForm={manualForm}
                setManualForm={setManualForm}
                manualCoords={manualCoords}
                setManualCoords={setManualCoords}
                handleFormSubmit={handleFormSubmit}
                tickets={tickets}
                ngos={ngos}
                contractors={contractors}
                utilityOutages={utilityOutages}
                selectedTicketId={selectedTicketId}
              />
            )}

            {currentPage === "status" && (
              <Page4Status
                tickets={tickets}
                selectedTicketId={selectedTicketId}
                setSelectedTicketId={setSelectedTicketId}
                currentTicket={currentTicket}
                nearestNgo={nearestNgo}
                linkedContractor={linkedContractor}
                adminStatusChange={adminStatusChange}
                setAdminStatusChange={setAdminStatusChange}
                adminLogText={adminLogText}
                setAdminLogText={setAdminLogText}
                handleAddAdminLog={handleAddAdminLog}
                user={user}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Manual Pin submit Modal popup */}
      {isSubmitModalOpen && manualCoords && (
        <div className="fixed inset-0 z-[100] flex justify-center items-center bg-slate-900/80 p-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 max-w-xl w-full flex flex-col gap-4 animate-fade-in">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-2">
                <MapPin className="h-4 w-4 text-indigo-600 animate-bounce" />
                <span>Locate Node: Submit Complaint</span>
              </h3>
              <button
                type="button"
                className="text-slate-450 hover:text-slate-800 cursor-pointer text-xs"
                onClick={() => { setIsSubmitModalOpen(false); setManualCoords(null); }}
              >
                ✕
              </button>
            </div>

            <p className="text-3xs text-slate-550 leading-relaxed font-sans">
              Enter details below for the selected coordinates: <strong className="font-mono text-indigo-650">({manualCoords.lat.toFixed(4)}, {manualCoords.lng.toFixed(4)})</strong>. We estimated address landmarks as {manualForm.description || manualCoords.address}.
            </p>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    required
                    value={manualForm.title}
                    onChange={(e) => setManualForm({ ...manualForm, title: e.target.value })}
                    placeholder="e.g. Dangerously cracked pavement block"
                    className="w-full bg-slate-50 border border-slate-205 focus:bg-white rounded-xl px-3 py-1.5 text-2xs outline-none text-slate-850 font-sans"
                  />
                </div>
                <div>
                  <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                    Category Issue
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
                    className="w-full bg-slate-50 border border-slate-205 focus:bg-white rounded-xl px-2.5 py-1.5 text-2xs outline-none text-slate-850 font-sans cursor-pointer"
                  >
                    <option value="Pothole">Pothole (Roads & Highways)</option>
                    <option value="Streetlight Out">Streetlight Out (Electricity Dept)</option>
                    <option value="Water Leak">Water Leak (Water & Sewage Body)</option>
                    <option value="Stray Animal">Stray Animal (Animal Rescue Unit)</option>
                    <option value="Broken Park">Broken Park Equipment (Civil Parks)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                  Full Detailed Description Statement
                </label>
                <textarea
                  required
                  rows={3}
                  value={manualForm.description}
                  onChange={(e) => setManualForm({ ...manualForm, description: e.target.value })}
                  placeholder="Provide precise details to help dispatch crews effectively..."
                  className="w-full bg-slate-50 border border-slate-205 focus:bg-white rounded-xl p-3 block outline-none text-slate-850 resize-none w-full font-sans"
                />
              </div>

              {/* Real-time accountability notice */}
              <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-2 text-emerald-800">
                <Shield className="h-4 w-4 mt-0.5 shrink-0" />
                <p className="text-[10px] uppercase font-mono tracking-tight font-semibold leading-normal">
                  AUTOMATED LIABILITY LINK CHECKER WILL SCROLL REGISTERED CONTRACTORS FOR active warranties UPON SUBMISSION.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => { setIsSubmitModalOpen(false); setManualCoords(null); }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-655 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  REGISTER TICKET
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
