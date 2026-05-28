import React, { useState, useEffect, useRef } from "react";
import { MapPin, Zap, Star, ShieldAlert, AlertTriangle, PlusCircle, Search, HelpCircle, X, Navigation } from "lucide-react";
import { Ticket, NGO, UtilityInterruption, Contractor } from "../types";

interface InteractiveMapProps {
  tickets: Ticket[];
  ngos: NGO[];
  utilityOutages: UtilityInterruption[];
  contractors: Contractor[];
  selectedTicketId: string | null;
  activeModuleFilter: string; // "all", "Infrastructure", "Utility_Outage", "Animal_Rescue", "Contractor_Accountability"
  onMapClick: (lat: number, lng: number, addressEstimate: string) => void;
  tempPin: { lat: number; lng: number } | null;
}

// Map Limits representing central Bengaluru
const LAT_MIN = 12.9600;
const LAT_MAX = 12.9950;
const LNG_MIN = 77.5700;
const LNG_MAX = 77.6100;

// Local search locations dictionary to mock autocomplete search flawlessly
const LOCAL_PEER_PLACES = [
  { name: "Koramangala 4th Block High Grid", lat: 12.9650, lng: 77.5850, desc: "Southeastern high infrastructure zone" },
  { name: "MG Road Junction & SBI Bank", lat: 12.9740, lng: 77.5940, desc: "Central high-density shopping and transit core" },
  { name: "Trinity Avenue School District", lat: 12.9690, lng: 77.6100, desc: "Eastern metro line link corridor" },
  { name: "Indiranagar Overpass Aqueduct Area", lat: 12.9780, lng: 77.6050, desc: "Commercial zone & sewer discharge artery" },
  { name: "Malleshwaram West Dairy Lane", lat: 12.9880, lng: 77.5780, desc: "Traditional north-west leafy residential grid" },
  { name: "Palace Cross, Vasanth Nagar Area", lat: 12.9920, lng: 77.5920, desc: "High premium government state offices link" }
];

// Coordinate helper to convert Lat/Lng to % within container viewbox (0 to 100)
const getPercentageCoords = (lat: number, lng: number) => {
  let x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * 100;
  // Latitude goes up towards North, which maps to lower SVG Y (0% at top, 100% at bottom)
  let y = 100 - ((lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * 100;

  // Clamper to prevent overflowing values from drawing outside the SVG
  x = Math.max(2, Math.min(98, x));
  y = Math.max(2, Math.min(98, y));

  return { x, y };
};

// Estimate a street address on click
const getAddressEstimate = (lat: number, lng: number) => {
  if (lat > 12.9800 && lng < 77.5850) return "Malleshwaram West Dairy Lane";
  if (lat > 12.9800 && lng >= 77.5850) return "Palace Cross, Vasanth Nagar Area";
  if (lat <= 12.9800 && lat >= 12.9700 && lng < 77.5950) return "MG Road near SBI Bank Junction";
  if (lat <= 12.9800 && lat >= 12.9700 && lng >= 77.5950) return "Trinity Avenue near School Zone";
  if (lat < 12.9700 && lng < 77.5900) return "Koramangala 4th Block High Grid";
  return "Indiranagar Overpass Aqueduct Area";
};

export default function InteractiveMap({
  tickets,
  ngos,
  utilityOutages,
  contractors,
  selectedTicketId,
  activeModuleFilter,
  onMapClick,
  tempPin
}: InteractiveMapProps) {

  const svgRef = useRef<SVGSVGElement | null>(null);

  // States for search and interactive overlays
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<typeof LOCAL_PEER_PLACES>([]);
  const [searchFocused, setSearchFocused] = useState(false);

  // Selected item modal detail
  const [selectedItem, setSelectedItem] = useState<{
    type: "ticket" | "ngo" | "utility" | "contractor" | "temp";
    id?: string;
    title: string;
    description: string;
    lat: number;
    lng: number;
    statusLabel?: string;
  } | null>(null);

  // Filter lists based on target rules
  const filteredTickets = tickets.filter(t => {
    if (activeModuleFilter === "all") return true;
    return t.target_module.toLowerCase() === activeModuleFilter.toLowerCase();
  });

  const showUtilities = activeModuleFilter === "all" || activeModuleFilter === "utility_outage";
  const showNGOs = activeModuleFilter === "all" || activeModuleFilter === "animal_rescue";
  const showContractorSegments = activeModuleFilter === "all" || activeModuleFilter === "contractor_accountability";

  // When selectedTicketId changes, auto-project the focused tooltip
  useEffect(() => {
    if (selectedTicketId) {
      const ticketObj = tickets.find(t => t.id === selectedTicketId);
      if (ticketObj) {
        setSelectedItem({
          type: "ticket",
          id: ticketObj.id,
          title: `Grievance Incident #${ticketObj.id}`,
          description: `${ticketObj.title}\n\nAssigned to: ${ticketObj.assigned_department}\nStatus: ${ticketObj.status}\nAssigned NGO: ${ticketObj.assigned_ngo || "None"}\nLandmarks: ${ticketObj.location_clues || "None"}\n\n"${ticketObj.description}"`,
          lat: ticketObj.lat,
          lng: ticketObj.lng,
          statusLabel: `Severity Level: ${ticketObj.severity}`
        });
      }
    }
  }, [selectedTicketId, tickets]);

  // Click handler on map canvas translating coordinates
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    // Prevent triggering when clicking interactive child buttons/overlays
    if ((e.target as HTMLElement).closest(".noclick")) {
      return;
    }

    if (svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const percentX = clickX / rect.width;
      const percentY = clickY / rect.height;

      // Project percentages linearly to our coordinates range
      const lng = LNG_MIN + percentX * (LNG_MAX - LNG_MIN);
      const lat = LAT_MAX - percentY * (LAT_MAX - LAT_MIN);

      const coordLat = Number(lat.toFixed(6));
      const coordLng = Number(lng.toFixed(6));
      const address = getAddressEstimate(coordLat, coordLng);

      // Invoke standard state mutation
      onMapClick(coordLat, coordLng, address);

      setSelectedItem({
        type: "temp",
        title: "Selected Incident Coordinate",
        description: `Visual pinpoint placed safely.\nCoordinates successfully projected.\nEstimated location: ${address}`,
        lat: coordLat,
        lng: coordLng,
        statusLabel: "COORDINATE DISPATCH READY"
      });
    }
  };

  // Searching query logic
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (val.trim().length > 1) {
      const matches = LOCAL_PEER_PLACES.filter(place =>
        place.name.toLowerCase().includes(val.toLowerCase())
      );
      setSearchResults(matches);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectPlace = (place: typeof LOCAL_PEER_PLACES[0]) => {
    setSearchQuery(place.name);
    setSearchResults([]);
    setSearchFocused(false);

    // Update parent coordinate anchor
    onMapClick(place.lat, place.lng, place.name);

    setSelectedItem({
      type: "temp",
      title: place.name,
      description: `${place.desc}\nCoordinates mapped to LAT: ${place.lat}, LNG: ${place.lng}`,
      lat: place.lat,
      lng: place.lng,
      statusLabel: "LOCAL SEARCH INDEX FOCUS"
    });
  };

  // Clear focus overlay
  const handleClearSelection = () => {
    setSelectedItem(null);
  };

  // MG Road coordinates for SVGs
  const mgRoadPolylinePoints = [
    { lat: 12.9738, lng: 77.6105 },
    { lat: 12.9745, lng: 77.6062 },
    { lat: 12.9754, lng: 77.5912 }
  ];

  // Trinity Avenue coordinates for SVGs
  const trinityAvenuePolylinePoints = [
    { lat: 12.9738, lng: 77.6105 },
    { lat: 12.9660, lng: 77.6100 }
  ];

  return (
    <div className="relative bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl flex flex-col w-full h-[580px]" style={{ height: "580px" }}>
      
      {/* Search Bar - Absolutely positioned inside the map canvas to simulate standard Maps SDK Search overlays */}
      <div className="absolute top-4 left-4 z-40 w-[260px] sm:w-[320px] noclick">
        <div className="bg-slate-900/95 border border-slate-800/90 backdrop-blur-md rounded-2xl p-2 pb-2.5 shadow-2xl flex flex-col gap-1.5 transition-all">
          <label className="block text-[8px] uppercase tracking-wider font-mono font-bold text-indigo-400 px-1 pt-0.5">
            Search Metropolis Area
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setSearchFocused(true)}
              placeholder="Search e.g. Koramangala, MG Road..."
              className="w-full bg-slate-950 border border-slate-800 text-white placeholder-slate-500 font-sans text-3xs rounded-xl pl-8 pr-3 py-1.5 outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/25 transition-all"
            />
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(""); setSearchResults([]); }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {searchFocused && searchResults.length > 0 && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl max-h-[140px] overflow-y-auto mt-1 divide-y divide-slate-900/60 shadow-xl">
              {searchResults.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectPlace(p)}
                  type="button"
                  className="w-full text-left px-3 py-2 text-[10px] font-sans text-slate-300 hover:bg-indigo-950 hover:text-indigo-200 transition-colors block truncate cursor-pointer"
                >
                  <p className="font-semibold text-slate-100">{p.name}</p>
                  <p className="text-[8px] text-slate-500 truncate">{p.desc}</p>
                </button>
              ))}
            </div>
          )}
          
          {searchFocused && searchQuery.length > 1 && searchResults.length === 0 && (
            <div className="text-[9px] text-slate-500 italic px-2 pt-1">
              No matching indexed zone. Click anywhere directly to drop custom pinpoint coordinates.
            </div>
          )}
        </div>
      </div>

      {/* Map Control Info bar */}
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex flex-wrap justify-between items-center gap-3 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-teal-500 animate-pulse"></div>
          <span className="text-xs font-mono font-bold text-slate-300">
            METROPOLIS VECTOR GRID PLATFORM
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-3xs font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-rose-500 inline-block"></span>
            Tickets ({filteredTickets.length})
          </span>
          {showUtilities && (
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              Outage Grids ({utilityOutages.length})
            </span>
          )}
          {showNGOs && (
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-indigo-500 rotate-45 inline-block"></span>
              Rescue NGOs ({ngos.length})
            </span>
          )}
          {showContractorSegments && (
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-3.5 h-1 bg-emerald-500 rounded inline-block"></span>
              Warranty Streets
            </span>
          )}
        </div>
      </div>

      {/* Main Map SVG Viewer representing Bengaluru layout */}
      <div className="w-full flex-1 relative bg-slate-900/60 select-none overflow-hidden cursor-crosshair">
        
        {/* SVG Base Layout */}
        <svg
          ref={svgRef}
          onClick={handleMapClick}
          className="w-full h-full min-h-[440px] bg-slate-950 transition-all duration-300"
          viewBox="0 0 800 500"
          preserveAspectRatio="none"
        >
          {/* DEFINITIONS FOR GRADIENTS AND PATTERNS */}
          <defs>
            {/* Ambient Background Grid Pattern */}
            <pattern id="city-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#101b2a" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="1" fill="#1e293b" opacity="0.6" />
            </pattern>

            {/* Glowing Outage Radial effects */}
            <radialGradient id="power-outage-radial" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
              <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="water-outage-radial" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
              <stop offset="60%" stopColor="#0ea5e9" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
            </radialGradient>

            {/* Glowing active pinpoint */}
            <radialGradient id="glowing-node" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ec4899" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* GRID LAYERS */}
          <rect width="800" height="500" fill="url(#city-grid)" />

          {/* CUBBON PARK (Central Government Reserve and Garden area polygon) */}
          {/* Roughly mapped at Center-Left of grid */}
          <polygon
            points="180,140 280,160 260,260 160,240"
            fill="#064e3b"
            fillOpacity="0.32"
            stroke="#059669"
            strokeWidth="1.2"
            strokeDasharray="3,3"
            title="Cubbon Park Biosphere"
          />
          <text x="185" y="200" fill="#047857" className="font-mono text-[9px] font-bold tracking-wider uppercase opacity-85">
            Cubbon Park Zone
          </text>

          {/* ULSOOR LAKE (Beautiful Reservoir on Top Right of grid) */}
          <path
            d="M 520,110 C 560,90 610,120 630,150 C 650,180 590,200 560,180 C 530,160 500,130 520,110 Z"
            fill="#1e3a8a"
            fillOpacity="0.45"
            stroke="#3b82f6"
            strokeWidth="1.5"
            title="Ulsoor Lake Waterway"
          />
          <text x="545" y="150" fill="#2563eb" className="font-mono text-[9px] font-bold tracking-wider uppercase opacity-85">
            Ulsoor Lake
          </text>

          {/* METROPOLIS TRANSIT HIGHWAY NETWORKS (Background SVG Paths) */}
          {/* North-South Ring Road Arterial */}
          <path
            d="M 80,10 C 130,180 120,380 90,490"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3"
            strokeOpacity="0.75"
          />
          {/* West-East Boulevard Artery */}
          <path
            d="M 20,410 C 240,430 520,400 780,440"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeOpacity="0.75"
          />

          {/* HIGHWAY GLOW PATHS FOR WARRANTY TRACKING (CONTRACTOR MODULE) */}
          {/* Mapped exactly back from the coordinate array points */}
          {showContractorSegments && (
            <g className="noclick group">
              {/* MG Road Active Warranty Segment (Trinity Circle to Queens Statue) */}
              {(() => {
                const p1 = getPercentageCoords(mgRoadPolylinePoints[0].lat, mgRoadPolylinePoints[0].lng);
                const p2 = getPercentageCoords(mgRoadPolylinePoints[1].lat, mgRoadPolylinePoints[1].lng);
                const p3 = getPercentageCoords(mgRoadPolylinePoints[2].lat, mgRoadPolylinePoints[2].lng);
                const pathStr = `M ${p1.x * 8} ${p1.y * 5} L ${p2.x * 8} ${p2.y * 5} L ${p3.x * 8} ${p3.y * 5}`;
                return (
                  <>
                    {/* Shadow Ambient Glow */}
                    <path
                      d={pathStr}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeOpacity="0.18"
                      className="animate-pulse"
                    />
                    {/* Core Solid Line */}
                    <path
                      d={pathStr}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="cursor-pointer hover:stroke-emerald-400 transition-colors"
                      onClick={() => {
                        setSelectedItem({
                          type: "contractor",
                          title: "MG Road Passage (Warranty ID: VL-782)",
                          description: `Vertex Constructions holds strict pavement and stormwater maintenance warranty until 2028.\n\nPotholes resolved at 100% contractor liability cost list.`,
                          lat: 12.9745,
                          lng: 77.5990,
                          statusLabel: "WARRANTY SECURE (2028)"
                        });
                      }}
                    />
                  </>
                );
              })()}

              {/* Trinity Avenue Active Warranty Segment */}
              {(() => {
                const p1 = getPercentageCoords(trinityAvenuePolylinePoints[0].lat, trinityAvenuePolylinePoints[0].lng);
                const p2 = getPercentageCoords(trinityAvenuePolylinePoints[1].lat, trinityAvenuePolylinePoints[1].lng);
                const pathStr = `M ${p1.x * 8} ${p1.y * 5} L ${p2.x * 8} ${p2.y * 5}`;
                return (
                  <>
                    <path
                      d={pathStr}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeOpacity="0.18"
                      className="animate-pulse"
                    />
                    <path
                      d={pathStr}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="cursor-pointer hover:stroke-emerald-400 transition-colors"
                      onClick={() => {
                        setSelectedItem({
                          type: "contractor",
                          title: "Trinity Avenue Zone (Warranty ID: EA-501)",
                          description: `EcoRoads & Co. maintains visual smart pavement, drainage channels, and sub-surface grids.\n\nAutomatic inspections scheduled.`,
                          lat: 12.9700,
                          lng: 77.6102,
                          statusLabel: "WARRANTY SECURE (2027)"
                        });
                      }}
                    />
                  </>
                );
              })()}
            </g>
          )}

          {/* ACTIVE UTILITY OUTAGE CIRCLES (UTILITY OUTAGE MODULE) */}
          {showUtilities && utilityOutages.map((outage) => {
            const { x, y } = getPercentageCoords(outage.lat, outage.lng);
            const radiusInPixels = (outage.radius / 1500) * 100; // Scale radius visual proportions
            const radGrad = outage.type === "Power" ? "url(#power-outage-radial)" : "url(#water-outage-radial)";
            const strokeCol = outage.type === "Power" ? "#eab308" : "#3b82f6";

            return (
              <g key={outage.id} className="noclick cursor-pointer">
                {/* Outage area gradient radius */}
                <circle
                  cx={x * 8}
                  cy={y * 5}
                  r={radiusInPixels}
                  fill={radGrad}
                  stroke={strokeCol}
                  strokeWidth="1.5"
                  strokeOpacity="0.45"
                  strokeDasharray="4,4"
                  onClick={() => {
                    setSelectedItem({
                      type: "utility",
                      title: `${outage.grid_name} [Live Outage Zone]`,
                      description: `Type: ${outage.type} Grid\nAffected Households: ~${outage.affected_households}\nLocal citizen reports: ${outage.reports_count} verified nodes.\n\nLast reported updates: ${outage.last_reported}`,
                      lat: outage.lat,
                      lng: outage.lng,
                      statusLabel: outage.status
                    });
                  }}
                />
                
                {/* Central Radar Node Indicator */}
                <circle
                  cx={x * 8}
                  cy={y * 5}
                  r="6"
                  fill={strokeCol}
                  fillOpacity="0.8"
                  className="animate-ping"
                />
                <circle
                  cx={x * 8}
                  cy={y * 5}
                  r="4"
                  fill={strokeCol}
                  onClick={() => {
                    setSelectedItem({
                      type: "utility",
                      title: `${outage.grid_name} Grid Station`,
                      description: `Active ${outage.type} outage impacting the localized sector. Municipal engineers dispatched.\n\nSeverity index is critical.`,
                      lat: outage.lat,
                      lng: outage.lng,
                      statusLabel: outage.status
                    });
                  }}
                />
              </g>
            );
          })}

          {/* NGO STAR PLACEMENTS (ANIMAL RESCUE NGO FILTER) */}
          {showNGOs && ngos.map((ngo) => {
            const { x, y } = getPercentageCoords(ngo.lat, ngo.lng);
            return (
              <g
                key={ngo.id}
                className="noclick cursor-pointer group"
                transform={`translate(${x * 8 - 8}, ${y * 5 - 8})`}
                onClick={() => {
                  setSelectedItem({
                    type: "ngo",
                    title: ngo.name,
                    description: `Speciality rescue alignment: ${ngo.specialty}\nSupport Helpline: ${ngo.phone}\nShelter address: ${ngo.address}\n\nLive statistics: ${ngo.capacity_used}% shelter capacity currently occupied. Ready for medical dispatch.`,
                    lat: ngo.lat,
                    lng: ngo.lng,
                    statusLabel: `Cap: ${ngo.capacity_used}% active`
                  });
                }}
              >
                {/* Indigo star cluster symbol representing rescue headquarters */}
                <polygon
                  points="8,0 10,5 16,5 11,9 13,15 8,11 3,15 5,9 0,5 6,5"
                  fill="#6366f1"
                  stroke="#818cf8"
                  strokeWidth="1.2"
                  className="hover:scale-125 transition-transform origin-center"
                />
              </g>
            );
          })}

          {/* GRIEVANCE TICKETS (MAPPED DYNAMICALLY FROM CIVIC SUBMISSIONS) */}
          {filteredTickets.map((ticket) => {
            const { x, y } = getPercentageCoords(ticket.lat, ticket.lng);
            
            // Marker color coding based on progress
            let color = "#f43f5e"; // Outstanding: Red
            if (ticket.status === "In Progress") color = "#eab308"; // Amber
            if (ticket.status === "Resolved") color = "#10b981"; // Emerald

            const isTicketFocused = selectedTicketId === ticket.id;

            return (
              <g
                key={ticket.id}
                className="noclick cursor-pointer group"
                transform={`translate(${x * 8}, ${y * 5})`}
                onClick={() => {
                  setSelectedItem({
                    type: "ticket",
                    id: ticket.id,
                    title: `Grievance Ticket #${ticket.id}`,
                    description: `Title: ${ticket.title}\nDepartment: ${ticket.assigned_department}\nStatus: ${ticket.status}\nAssigned NGO: ${ticket.assigned_ngo || "None"}\nLandmarks: ${ticket.location_clues || "None"}\n\nDescription: ${ticket.description}`,
                    lat: ticket.lat,
                    lng: ticket.lng,
                    statusLabel: `Severity: ${ticket.severity}`
                  });
                }}
              >
                {/* Glowing ring if active ticket focus */}
                {isTicketFocused && (
                  <circle
                    cx="0"
                    cy="0"
                    r="15"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    strokeDasharray="2,2"
                    className="animate-spin"
                  />
                )}

                {/* Pin visual placeholder */}
                <circle
                  cx="0"
                  cy="0"
                  r="7"
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  className="group-hover:scale-125 transition-transform shadow-lg"
                />
                
                {/* Numeric label inside small pin for high readability */}
                <text
                  x="0"
                  y="2.5"
                  fill="#ffffff"
                  className="font-mono text-[7px] font-bold text-center"
                  textAnchor="middle"
                >
                  {ticket.id}
                </text>
              </g>
            );
          })}

          {/* TEMPORARY PLACED COORDINATE PIN (USER CLICK SPOT DESIGNER) */}
          {tempPin && (() => {
            const { x, y } = getPercentageCoords(tempPin.lat, tempPin.lng);
            return (
              <g
                className="noclick"
                transform={`translate(${x * 8}, ${y * 5})`}
              >
                {/* Ping wave effect */}
                <circle cx="0" cy="0" r="16" fill="url(#glowing-node)" className="animate-ping" />
                
                {/* Elegant Pink Droplet layout symbol representing visual coordinates */}
                <path
                  d="M 0,0 C -5,-5 -8,-12 -8,-16 C -8,-21 -4,-25 0,-25 C 4,-25 8,-21 8,-16 C 8,-12 5,-5 0,0 Z"
                  fill="#ec4899"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  className="animate-bounce"
                />
                <circle cx="0" cy="-16" r="3.5" fill="#ffffff" />
              </g>
            );
          })()}
        </svg>

        {/* Dynamic Float-Card Tooltip overlay (INFO WINDOW) */}
        {selectedItem && (
          <div className="absolute bottom-4 right-4 z-40 max-w-[310px] w-full bg-slate-900/98 border border-slate-800/90 rounded-2xl p-4.5 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-250 font-sans noclick">
            <div className="flex items-start justify-between gap-2 pb-2 mb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  selectedItem.type === "ticket" ? "bg-rose-500" :
                  selectedItem.type === "utility" ? "bg-amber-500" :
                  selectedItem.type === "ngo" ? "bg-indigo-500" :
                  selectedItem.type === "contractor" ? "bg-emerald-500" : "bg-pink-500"
                }`}></div>
                <h4 className="text-3xs uppercase tracking-wider font-mono font-bold text-indigo-400">
                  {selectedItem.type} Details
                </h4>
              </div>
              <button
                onClick={handleClearSelection}
                className="text-slate-400 hover:text-white transition-colors bg-slate-950 p-1 rounded-lg border border-slate-800"
              >
                <X className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-100 text-xs leading-snug">
                {selectedItem.title}
              </h3>
              <p className="text-[10.5px] text-slate-300 leading-relaxed font-sans whitespace-pre-wrap max-h-[140px] overflow-y-auto">
                {selectedItem.description}
              </p>

              {selectedItem.statusLabel && (
                <div className="bg-slate-950 p-2 border border-slate-800 rounded-xl flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-500">TELEMETRY</span>
                  <span className="text-indigo-400 font-bold uppercase">{selectedItem.statusLabel}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono border-t border-slate-800/40 pt-2 mt-1">
                <span>📍 COORDINATES</span>
                <span>{selectedItem.lat.toFixed(5)}° N, {selectedItem.lng.toFixed(5)}° E</span>
              </div>
            </div>
          </div>
        )}

        {/* Temporary Instructions overlay */}
        <div className="absolute bottom-3 left-3 bg-slate-900/90 py-1.5 px-3 rounded-lg border border-slate-800 pointer-events-none z-10 select-none">
          <p className="text-3xs font-mono text-slate-400 flex items-center gap-1.5 leading-none">
            <PlusCircle className="h-3 w-3 text-indigo-500 shrink-0" />
            CLICK ANYWHERE ON THE VECTOR WATERWAYS OR STREETS TO ANCHOR INCIDENT PLACEMENTS!
          </p>
        </div>
      </div>
    </div>
  );
}
