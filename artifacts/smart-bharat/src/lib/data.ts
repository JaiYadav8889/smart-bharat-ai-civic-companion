/**
 * Shared reference data for Smart Bharat application.
 * All lists are alphabetically sorted where applicable.
 */

// ─── States & Union Territories ────────────────────────────────────────────
export const STATES_AND_UTS: { value: string; label: string; type: 'state' | 'ut' }[] = [
  // 28 States
  { value: 'Andhra Pradesh', label: 'Andhra Pradesh', type: 'state' },
  { value: 'Arunachal Pradesh', label: 'Arunachal Pradesh', type: 'state' },
  { value: 'Assam', label: 'Assam', type: 'state' },
  { value: 'Bihar', label: 'Bihar', type: 'state' },
  { value: 'Chhattisgarh', label: 'Chhattisgarh', type: 'state' },
  { value: 'Goa', label: 'Goa', type: 'state' },
  { value: 'Gujarat', label: 'Gujarat', type: 'state' },
  { value: 'Haryana', label: 'Haryana', type: 'state' },
  { value: 'Himachal Pradesh', label: 'Himachal Pradesh', type: 'state' },
  { value: 'Jharkhand', label: 'Jharkhand', type: 'state' },
  { value: 'Karnataka', label: 'Karnataka', type: 'state' },
  { value: 'Kerala', label: 'Kerala', type: 'state' },
  { value: 'Madhya Pradesh', label: 'Madhya Pradesh', type: 'state' },
  { value: 'Maharashtra', label: 'Maharashtra', type: 'state' },
  { value: 'Manipur', label: 'Manipur', type: 'state' },
  { value: 'Meghalaya', label: 'Meghalaya', type: 'state' },
  { value: 'Mizoram', label: 'Mizoram', type: 'state' },
  { value: 'Nagaland', label: 'Nagaland', type: 'state' },
  { value: 'Odisha', label: 'Odisha', type: 'state' },
  { value: 'Punjab', label: 'Punjab', type: 'state' },
  { value: 'Rajasthan', label: 'Rajasthan', type: 'state' },
  { value: 'Sikkim', label: 'Sikkim', type: 'state' },
  { value: 'Tamil Nadu', label: 'Tamil Nadu', type: 'state' },
  { value: 'Telangana', label: 'Telangana', type: 'state' },
  { value: 'Tripura', label: 'Tripura', type: 'state' },
  { value: 'Uttar Pradesh', label: 'Uttar Pradesh', type: 'state' },
  { value: 'Uttarakhand', label: 'Uttarakhand', type: 'state' },
  { value: 'West Bengal', label: 'West Bengal', type: 'state' },
  // 8 Union Territories
  { value: 'Andaman and Nicobar Islands', label: 'Andaman and Nicobar Islands', type: 'ut' },
  { value: 'Chandigarh', label: 'Chandigarh', type: 'ut' },
  { value: 'Dadra and Nagar Haveli and Daman and Diu', label: 'Dadra & Nagar Haveli and Daman & Diu', type: 'ut' },
  { value: 'Delhi', label: 'Delhi (NCT)', type: 'ut' },
  { value: 'Jammu and Kashmir', label: 'Jammu & Kashmir', type: 'ut' },
  { value: 'Ladakh', label: 'Ladakh', type: 'ut' },
  { value: 'Lakshadweep', label: 'Lakshadweep', type: 'ut' },
  { value: 'Puducherry', label: 'Puducherry', type: 'ut' },
];

// ─── Gender Options ─────────────────────────────────────────────────────────
export const GENDER_OPTIONS = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Other', label: 'Other' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

// ─── Occupation Options ─────────────────────────────────────────────────────
export const OCCUPATIONS = [
  'Business Owner',
  'Daily Wage Worker',
  'Doctor / Healthcare Professional',
  'Engineer / Technical Professional',
  'Farmer / Agricultural Worker',
  'Government Employee',
  'Homemaker',
  'Lawyer / Legal Professional',
  'Retired',
  'Salaried Employee (Private Sector)',
  'Self-Employed / Freelancer',
  'Student',
  'Teacher / Educator',
  'Trader / Merchant',
  'Unemployed',
  'Other',
];

// ─── Income Ranges ──────────────────────────────────────────────────────────
export const INCOME_RANGES = [
  { value: 'Below 1 Lakh', label: 'Below ₹1 Lakh' },
  { value: '1 to 3 Lakhs', label: '₹1 – 3 Lakhs' },
  { value: '3 to 5 Lakhs', label: '₹3 – 5 Lakhs' },
  { value: '5 to 10 Lakhs', label: '₹5 – 10 Lakhs' },
  { value: 'Above 10 Lakhs', label: 'Above ₹10 Lakhs' },
];

// ─── Social Categories ──────────────────────────────────────────────────────
export const SOCIAL_CATEGORIES = [
  { value: 'EWS', label: 'EWS (Economically Weaker Section)' },
  { value: 'General', label: 'General / Unreserved' },
  { value: 'OBC', label: 'OBC (Other Backward Classes)' },
  { value: 'SC', label: 'SC (Scheduled Caste)' },
  { value: 'ST', label: 'ST (Scheduled Tribe)' },
];

// ─── Document Checklist Services ─────────────────────────────────────────────
export const DOCUMENT_SERVICES = [
  { id: 'aadhaar', name: 'Aadhaar Card / Update', icon: '🆔' },
  { id: 'birth-cert', name: 'Birth Certificate', icon: '👶' },
  { id: 'caste-cert', name: 'Caste Certificate', icon: '📋' },
  { id: 'death-cert', name: 'Death Certificate', icon: '📜' },
  { id: 'dl', name: 'Driving Licence', icon: '🚗' },
  { id: 'domicile-cert', name: 'Domicile Certificate', icon: '🏡' },
  { id: 'health-id', name: 'Health ID (ABHA)', icon: '🏥' },
  { id: 'income-cert', name: 'Income Certificate', icon: '💰' },
  { id: 'marriage-cert', name: 'Marriage Certificate', icon: '💍' },
  { id: 'pan', name: 'PAN Card', icon: '💳' },
  { id: 'passport', name: 'Passport', icon: '🛂' },
  { id: 'property-tax', name: 'Property Tax Registration', icon: '🏢' },
  { id: 'ration', name: 'Ration Card', icon: '🏠' },
  { id: 'senior-citizen', name: 'Senior Citizen Certificate', icon: '👴' },
  { id: 'voter', name: 'Voter ID Card', icon: '🗳️' },
];

// ─── Complaint Departments ──────────────────────────────────────────────────
export const COMPLAINT_DEPARTMENTS = [
  'Electricity Board',
  'Environment & Pollution Control',
  'Fire Department',
  'Health & Family Welfare',
  'Municipal Corporation',
  'Police & Safety',
  'Public Transport',
  'Revenue & Land Records',
  'Roads & Highways',
  'Rural Development',
  'Sanitation & Waste Management',
  'Telecommunication',
  'Water Supply & Sewerage',
  'Women & Child Development',
];

// ─── Complaint Categories per Department ───────────────────────────────────
export const COMPLAINT_CATEGORIES: Record<string, string[]> = {
  'Electricity Board': [
    'Bill Dispute / Overcharging',
    'Electricity Connection Not Provided',
    'High Electricity Bill',
    'Meter Fault / Tampering',
    'Power Cut / Prolonged Outage',
    'Street Light Not Working',
    'Transformer Fault',
    'Voltage Fluctuation',
    'Wire Damage / Exposed Wiring',
  ],
  'Environment & Pollution Control': [
    'Air Pollution from Industry',
    'Chemical / Industrial Discharge',
    'Illegal Dumping of Waste',
    'Noise Pollution',
    'Plastic Burning / Open Burning',
    'Tree Felling Without Permission',
    'Water Body / River Pollution',
  ],
  'Fire Department': [
    'Delayed Emergency Response',
    'Fire Hazard in Building',
    'Fire Hazard in Open Area',
    'Fire Safety Violation in Factory',
    'Gas Leak Emergency',
    'Non-functional Fire Equipment',
  ],
  'Health & Family Welfare': [
    'Ambulance Service Delay',
    'Fake or Substandard Medicine',
    'Hospital Negligence / Malpractice',
    'Lack of Medicines or Equipment',
    'Poor Sanitation in Government Hospital',
    'Unauthorised Medical Practice',
    'Vaccine / Immunisation Issue',
  ],
  'Municipal Corporation': [
    'Birth / Death Certificate Delay',
    'Encroachment on Public Land',
    'Garbage Collection Failure',
    'Illegal Construction / Building',
    'Park / Public Space Neglect',
    'Stray Animal Menace',
    'Street Light Malfunction',
    'Trade Licence Dispute',
  ],
  'Police & Safety': [
    'Cybercrime / Online Fraud',
    'Delayed Emergency Response',
    'Extortion / Corruption',
    'Harassment / Intimidation',
    'Missing Person',
    'Theft / Robbery',
    'Traffic Violation',
    'Vandalism / Property Damage',
  ],
  'Public Transport': [
    'Auto / Taxi Overcharging',
    'Bus Route Discontinuation',
    'Bus Stop in Poor Condition',
    'Driver / Conductor Misbehaviour',
    'Overcrowding in Vehicle',
    'Schedule / Timing Irregularity',
    'Vehicle Breakdown on Route',
  ],
  'Revenue & Land Records': [
    'Encroachment on Government Land',
    'Illegal Mining Activity',
    'Land Record Error / Mutation',
    'Property Encroachment by Neighbour',
    'Property Tax Dispute',
    'Stamp Duty / Registration Issue',
    'Survey / Boundary Dispute',
  ],
  'Roads & Highways': [
    'Bridge / Flyover Damage',
    'Broken Divider / Road Median',
    'Footpath Encroachment / Damage',
    'Inadequate Road Signage',
    'Pothole on Road',
    'Road Damage / Cave-in',
    'Speed Breaker Issue',
    'Traffic Signal Malfunction',
    'Unlit Road / No Street Lights',
  ],
  'Rural Development': [
    'MGNREGA Payment Delay',
    'PM Awas Yojana Scheme Issue',
    'Pradhan Mantri Gram Sadak Yojana Issue',
    'Rural Electricity Supply Problem',
    'Scheme Benefit Not Received',
    'Village Water Supply Problem',
  ],
  'Sanitation & Waste Management': [
    'Blocked or Overflowing Drain',
    'Garbage Dumped in Public Space',
    'Open Defecation in Public Area',
    'Public Toilet Not Maintained',
    'Sewage Overflow on Road',
    'Water Logging / Stagnant Water',
  ],
  'Telecommunication': [
    'Broadband / Internet Outage',
    'Excessive / Unauthorised Billing',
    'Mobile Network Coverage Issue',
    'Signal Tower Radiation Complaint',
    'Telephone Line Dead / Faulty',
  ],
  'Water Supply & Sewerage': [
    'Bill Dispute / Overcharging',
    'Contaminated Water Supply',
    'Low Water Pressure',
    'New Water Connection Delay',
    'Pipeline Damage / Water Leakage',
    'Sewerage Blockage',
    'Water Supply Disruption',
  ],
  'Women & Child Development': [
    'Child Labour / Exploitation',
    'Child Trafficking Report',
    'Domestic Violence',
    'ICDS / Anganwadi Service Issue',
    'Maternity Benefit Denial',
    'Sexual Harassment at Workplace',
  ],
};
