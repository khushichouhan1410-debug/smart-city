export interface TicketLog {
  timestamp: string;
  text: string;
  by: string;
}

export interface AiAnalysis {
  user_profile: {
    name: string;
    contact: string;
    full_local_address: string;
  };
  ticket_logistics: {
    target_module: string;
    clean_headline: string;
    assigned_to: string;
    assigned_agency_name: string | null;
  };
  status_tracking: {
    current_state: string;
    severity_level: string;
    estimated_resolution_hours: number;
    completion_criteria: string;
  };
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  target_module: string; // Infrastructure | Utility_Outage | Animal_Rescue | Contractor_Accountability | General_Routing
  assigned_department: string; // Water & Sewage | Electricity | Roads & Highways | Public Safety | Animal Control
  severity: string; // Low | Medium | High | Critical
  location_clues: string;
  lat: number;
  lng: number;
  created_at: string;
  status: "Pending" | "In Progress" | "Resolved";
  detected_contractor: string | null;
  assigned_ngo: string | null;
  requires_immediate_action: boolean;
  logs: TicketLog[];
  ai_analysis?: AiAnalysis;
}

export interface NGO {
  id: string;
  name: string;
  specialty: string;
  lat: number;
  lng: number;
  phone: string;
  capacity_used: number; // Percentage
  address: string;
}

export interface ContractorProject {
  id: string;
  name: string;
  road_segment: string;
  budget: string;
  warranty_until: string;
  completion_date: string;
  status: "Under Warranty" | "Expired" | "In Construction";
}

export interface Contractor {
  name: string;
  headquarters: string;
  license_number: string;
  contact_phone: string;
  overall_rating: number; // Out of 5
  projects: ContractorProject[];
}

export interface UtilityInterruption {
  id: string;
  grid_name: string;
  type: "Power" | "Water";
  lat: number;
  lng: number;
  radius: number; // in pixel meters on relative map
  reports_count: number;
  status: "Active Outage" | "Investigating" | "Restored";
  affected_households: number;
  last_reported: string;
}
