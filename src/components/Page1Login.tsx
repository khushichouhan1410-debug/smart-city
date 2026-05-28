import React from "react";
import { Shield, AlertTriangle, User, Mail, Lock, CheckCircle2, RefreshCw } from "lucide-react";

interface Page1LoginProps {
  user: any;
  validationPresets: any[];
  authName: string;
  setAuthName: (val: string) => void;
  authEmail: string;
  setAuthEmail: (val: string) => void;
  enteredAddress: string;
  setEnteredAddress: (val: string) => void;
  handleStrictVerification: (name: string, email: string, addr: string) => void;
  isValidating: boolean;
  verificationFeedback: string | null;
  validationResult: any;
  manualLoginName: string;
  setManualLoginName: (val: string) => void;
  manualLoginEmail: string;
  setManualLoginEmail: (val: string) => void;
  manualLoginRole: string;
  setManualLoginRole: (val: string) => void;
  manualLoginDistrict: string;
  setManualLoginDistrict: (val: string) => void;
  handleManualLogin: (e: React.FormEvent) => void;
  loginError: string | null;
  setCurrentPage: (page: "login" | "dashboard" | "lodge" | "status") => void;
  setUser: (user: any) => void;
}

export default function Page1Login({
  user,
  validationPresets,
  authName,
  setAuthName,
  authEmail,
  setAuthEmail,
  enteredAddress,
  setEnteredAddress,
  handleStrictVerification,
  isValidating,
  verificationFeedback,
  validationResult,
  manualLoginName,
  setManualLoginName,
  manualLoginEmail,
  setManualLoginEmail,
  manualLoginRole,
  setManualLoginRole,
  manualLoginDistrict,
  setManualLoginDistrict,
  handleManualLogin,
  loginError,
  setCurrentPage,
  setUser
}: Page1LoginProps) {
  // If not logged in, render the credential presets & manual login block
  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-8">
        <div className="max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12" id="citizen-login-portal">
          {/* Left panel: Mission description (5-cols) */}
          <div className="md:col-span-12 lg:col-span-5 bg-gradient-to-br from-indigo-950/75 to-slate-900 p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800/90 gap-8">
            <div className="flex items-center gap-2.5 text-indigo-400">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold font-mono shadow-md shadow-indigo-600/20">
                CV
              </div>
              <span className="text-lg font-bold tracking-tight text-white font-sans">Citizen Voice</span>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg md:text-xl font-black text-white leading-tight font-sans">
                Unified Civic Redressal Portal
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Sign in securely to view active regional outages, verify contractor paving liabilities, route live distress coordinates using localized AI, and couple Google Auth metadata with authentic landmarks.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3 text-xs text-slate-300">
                  <span className="w-5 h-5 rounded bg-indigo-500/10 border border-indigo-505 flex items-center justify-center text-[10px] text-indigo-400 font-bold font-mono">01</span>
                  <span className="font-sans">AI-Routed Dispatch Logs</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-300">
                  <span className="w-5 h-5 rounded bg-indigo-500/10 border border-indigo-505 flex items-center justify-center text-[10px] text-indigo-400 font-bold font-mono">02</span>
                  <span className="font-sans">Contractor Liability Ledger</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-300">
                  <span className="w-5 h-5 rounded bg-indigo-500/10 border border-indigo-505 flex items-center justify-center text-[10px] text-indigo-400 font-bold font-mono">03</span>
                  <span className="font-sans">Strict Geographic Validation Check</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[10px] font-mono text-indigo-300/80">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
              <span>Secure Connection Node Active</span>
            </div>
          </div>

          {/* Right panel: Form control presets (7-cols) */}
          <div className="md:col-span-12 lg:col-span-7 p-8 flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2 font-sans">
                <Shield className="h-5 w-5 text-indigo-400" />
                <span>Portal Verification</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1 font-sans">
                Select a verified citizen preset or enter custom coordinates.
              </p>
            </div>

            {loginError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/25 rounded-xl text-[11px] text-red-405 font-mono flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="mb-6">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                Quick Sign-In Presets:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "Aman Verma", email: "aman.verma99@gmail.com", role: "Verified Citizen", district: "Dwarka Sector 2", address: "Plot 14, Near Hanuman Mandir, Sector 2, Dwarka" },
                  { name: "Meera Sharma", email: "meera.sharma@gmail.com", role: "Community Lead", district: "Vasant Kunj", address: "Flat 202, Pocket D-6, Vasant Kunj" },
                  { name: "Siddharth Sen", email: "siddharth92@gmail.com", role: "Municipal Volunteer", district: "Saket", address: "House 45, Press Enclave, Saket" },
                  { name: "Vikram Aditya", email: "vikram.aditya@outlook.com", role: "Senior Resident", district: "Connaught Place", address: "Shop 12, Inner Circle, Connaught Place" }
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const userObj = {
                        name: preset.name,
                        email: preset.email,
                        role: preset.role,
                        district: preset.district
                      };
                      localStorage.setItem("cv_logged_user", JSON.stringify(userObj));
                      setUser(userObj);
                      setAuthName(preset.name);
                      setAuthEmail(preset.email);
                      setEnteredAddress(preset.address);
                      setCurrentPage("dashboard");
                    }}
                    className="p-3 bg-slate-800/80 hover:bg-indigo-950/40 border border-slate-700/80 hover:border-indigo-500/30 rounded-xl text-left transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div className="text-[11px] font-bold text-white group-hover:text-indigo-400 truncate font-sans">{preset.name}</div>
                    <div className="text-[9px] text-slate-400 group-hover:text-indigo-300 truncate mt-0.5 font-mono">{preset.role} • {preset.district}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-800"></span>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-mono">
                <span className="bg-slate-900 px-3 text-slate-500 font-bold">Or Enter Custom Credentials</span>
              </div>
            </div>

            <form onSubmit={handleManualLogin} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={manualLoginName}
                      onChange={(e) => setManualLoginName(e.target.value)}
                      placeholder="e.g. Priyanjali Sen"
                      className="w-full bg-slate-800 border border-slate-700/80 focus:border-indigo-505 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-9 pr-3 py-2 outline-none text-white text-xs placeholder:text-slate-600 font-sans"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Your Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="email"
                      required
                      value={manualLoginEmail}
                      onChange={(e) => setManualLoginEmail(e.target.value)}
                      placeholder="e.g. priya@gmail.com"
                      className="w-full bg-slate-800 border border-slate-700/80 focus:border-indigo-505 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-9 pr-3 py-2 outline-none text-white text-xs placeholder:text-slate-600 font-sans"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Role In Community
                  </label>
                  <select
                    value={manualLoginRole}
                    onChange={(e) => setManualLoginRole(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700/80 focus:border-indigo-505 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 outline-none text-white text-xs font-sans cursor-pointer"
                  >
                    <option value="Verified Citizen">Verified Citizen</option>
                    <option value="Community Lead">Community Lead</option>
                    <option value="Municipal Volunteer">Municipal Volunteer</option>
                    <option value="Welfare Lead">Welfare Lead</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    District / Town
                  </label>
                  <input
                    type="text"
                    value={manualLoginDistrict}
                    onChange={(e) => setManualLoginDistrict(e.target.value)}
                    placeholder="e.g. Dwarka Sector 2"
                    className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-505 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 outline-none text-white text-xs placeholder:text-slate-600 font-sans"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10"
              >
                <Lock className="h-3.5 w-3.5 text-indigo-200" />
                <span className="font-sans">SECURELY SIGN IN TO PORTAL</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // If already logged in, render the interactive address credentials validator
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/85 flex flex-col gap-5">
        <div>
          <span className="text-4xs font-mono font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
            Evaluation Module 1: Address Gateway Security
          </span>
          <h2 className="text-lg md:text-xl font-black text-slate-900 tracking-tight mt-2.5 font-sans">
            Strict Identity Verification & Address Node Linker
          </h2>
          <p className="text-2xs text-slate-500 mt-1.5 leading-relaxed font-sans max-w-3xl">
            This workspace sandbox evaluates Google Auth credentials alongside user address strings. Standard constraints check claims, translate landmarks to coordinate vectors, and filter keyboard garbage/keystroke noise.
          </p>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <span className="text-5xs font-mono font-bold tracking-wider text-slate-400 uppercase block mb-3 animate-pulse">
            Select a verification scenario preset to instantly evaluate raw client inputs:
          </span>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {validationPresets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setAuthName(preset.name);
                  setAuthEmail(preset.email);
                  setEnteredAddress(preset.address);
                  handleStrictVerification(preset.name, preset.email, preset.address);
                }}
                className="p-3 bg-slate-50 hover:bg-indigo-50/40 border border-slate-200/80 hover:border-indigo-200 rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="text-[10px] font-bold text-slate-800 line-clamp-1 font-sans">{preset.title}</div>
                <div className="text-[9px] text-indigo-650 font-mono mt-1 leading-tight line-clamp-1">{preset.description}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Verification Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/95 p-6 flex flex-col gap-4 shadow-xs">
          <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider font-sans">
            Google Auth Address Verification Form
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                Google Account Name (Verified Header String)
              </label>
              <input
                type="text"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-1 focus:ring-indigo-600 rounded-xl px-3 py-2 outline-none text-slate-800 text-xs font-sans"
              />
            </div>
            <div>
              <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                Google Verified Email (Security Claim)
              </label>
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-1 focus:ring-indigo-600 rounded-xl px-3 py-2 outline-none text-slate-800 text-xs font-sans"
              />
            </div>
            <div>
              <label className="block text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                Physical Address Landmark (Raw Messy Text)
              </label>
              <textarea
                rows={3}
                value={enteredAddress}
                onChange={(e) => setEnteredAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-1 focus:ring-indigo-600 rounded-xl p-3 outline-none text-slate-800 resize-none text-xs font-sans"
              />
            </div>
            <button
              type="button"
              disabled={isValidating}
              onClick={() => handleStrictVerification(authName, authEmail, enteredAddress)}
              className="w-full bg-slate-900 hover:bg-slate-950 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              {isValidating ? (
                <RefreshCw className="h-4 w-4 animate-spin text-white" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#ffffff" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.13-5.136 4.13A5.857 5.857 0 0 1 8.13 12.67a5.857 5.857 0 0 1 5.857-5.86 5.679 5.679 0 0 1 3.99 1.6l3.05-3.048A10.113 10.113 0 0 0 13.99 2c-5.522 0-10 4.478-10 10s4.478 10 10 10c5.753 0 9.53-4.043 9.53-9.715 0-.685-.06-1.344-.17-2H12.24Z" />
                </svg>
              )}
              <span className="font-sans">{isValidating ? "Validating Content..." : "Sign in with Google & Validate Address"}</span>
            </button>
          </div>

          {verificationFeedback && (
            <div className={`p-4 border rounded-xl text-3xs font-mono leading-normal shadow-2xs ${verificationFeedback.includes("marked as garbage") || verificationFeedback.includes("Invalid Google") ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-emerald-50 border-emerald-200 text-emerald-800"}`}>
              <div className="flex gap-1.5 items-center font-bold">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>COUPLING RESULTS</span>
              </div>
              <p className="mt-1 leading-snug">{verificationFeedback}</p>
            </div>
          )}
        </div>

        {/* JSON Schema visual */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/95 p-6 flex flex-col gap-4 shadow-xs">
          <h3 className="text-xs font-black uppercase text-indigo-600 tracking-wider font-mono">
            Strict Validation Server Response Target JSON Schema
          </h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 shadow-inner max-h-[380px] overflow-auto">
            <pre className="text-2xs font-mono text-emerald-400 leading-normal">
              {JSON.stringify(validationResult || {
                google_auth_email: authEmail,
                name: authName,
                address: enteredAddress,
                status: "Awaiting execution triggers"
              }, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
