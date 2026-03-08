export const mockUser = {
  id: 'doc-001',
  email: 'dr.chen@medrivershealth.com',
  first_name: 'Sarah',
  last_name: 'Chen',
  role: 'doctor',
  specialty: 'Internal Medicine',
  npi_number: '1234567890',
  tenant_id: 'clinic-001',
}

export const mockAdminUser = {
  id: 'admin-001',
  email: 'admin@medrivershealth.com',
  first_name: 'James',
  last_name: 'Morgan',
  role: 'admin',
  tenant_id: 'clinic-001',
}

export const mockDashboard = {
  pending_soap_notes: 3,
  coding_review_required: 2,
  discharge_summaries_pending: 1,
  prior_auth_requests_pending: 4,
  today_encounters: 8,
  active_patients: 22,
  generated_at: new Date().toISOString(),
}

export const mockNotes = [
  {
    id: 'note-001',
    encounter_id: 'enc-001',
    patient_name: 'Robert Martinez',
    patient_mrn: 'MRN-4421',
    status: 'review',
    input_type: 'audio',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    soap_subjective: 'Patient is a 55-year-old male presenting with progressive shortness of breath over the past 3 days. He reports mild chest tightness and fatigue. No fever or cough. He has a history of hypertension and type 2 diabetes managed with metformin 1000mg BID and lisinopril 10mg daily.',
    soap_objective: 'Vitals: BP 145/92 mmHg, HR 88 bpm, RR 18/min, SpO2 96% on room air, Temp 98.4°F, Weight 89 kg.\nGeneral: Alert and oriented, mildly dyspneic on exertion.\nCardiovascular: Regular rate and rhythm, no murmurs. Mild bilateral pitting edema to ankles (1+).\nRespiratory: Bibasilar crackles on auscultation.\nAbdomen: Soft, non-tender, non-distended.',
    soap_assessment: '1. Acute decompensated heart failure — likely precipitated by hypertensive urgency and dietary sodium non-compliance.\n2. Hypertension, poorly controlled — BP 145/92 today, escalation warranted.\n3. Type 2 diabetes mellitus, stable — Hgb A1c 7.2% at last visit.',
    soap_plan: '1. Furosemide 40mg IV bolus now, reassess fluid status in 2 hours.\n2. Increase lisinopril to 20mg daily, add amlodipine 5mg daily for BP control.\n3. Restrict sodium to <2g/day; dietary counseling order placed.\n4. BMP, BNP, chest X-ray, ECG ordered.\n5. Cardiology consult requested.\n6. Follow-up in 5-7 days post-discharge.',
    approved_at: null,
  },
  {
    id: 'note-002',
    encounter_id: 'enc-002',
    patient_name: 'Linda Park',
    patient_mrn: 'MRN-3319',
    status: 'approved',
    input_type: 'text',
    created_at: new Date(Date.now() - 7200000).toISOString(),
    soap_subjective: 'Patient is a 42-year-old female presenting for routine follow-up of hypothyroidism. Reports increased fatigue and weight gain of 8 lbs over 2 months. No cold intolerance or constipation. Currently on levothyroxine 75mcg daily.',
    soap_objective: 'Vitals: BP 118/76, HR 64, Weight 72 kg (up from 68.6 kg 3 months ago).\nThyroid: Mildly enlarged, no nodules palpated.\nSkin: Dry, mild periorbital edema.',
    soap_assessment: '1. Hypothyroidism, undertreated — TSH elevated at 8.4 mIU/L (reference: 0.4-4.0).\n2. Weight gain likely secondary to undertreated hypothyroidism.',
    soap_plan: '1. Increase levothyroxine to 88mcg daily.\n2. Recheck TSH and Free T4 in 6-8 weeks.\n3. Patient counseled on medication timing (take on empty stomach).',
    approved_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'note-003',
    encounter_id: 'enc-003',
    patient_name: 'David Thompson',
    patient_mrn: 'MRN-5502',
    status: 'generating',
    input_type: 'audio',
    created_at: new Date(Date.now() - 900000).toISOString(),
    soap_subjective: null,
    soap_objective: null,
    soap_assessment: null,
    soap_plan: null,
    approved_at: null,
  },
  {
    id: 'note-004',
    encounter_id: 'enc-004',
    patient_name: 'Maria Santos',
    patient_mrn: 'MRN-6634',
    status: 'pending',
    input_type: 'audio',
    created_at: new Date(Date.now() - 300000).toISOString(),
    soap_subjective: null,
    soap_objective: null,
    soap_assessment: null,
    soap_plan: null,
    approved_at: null,
  },
]

export const mockCoding = {
  id: 'coding-001',
  encounter_id: 'enc-001',
  status: 'suggested',
  icd_codes: [
    {
      code: 'I50.9',
      description: 'Heart failure, unspecified',
      confidence: 0.96,
      rationale: 'Primary diagnosis — bilateral edema, bibasilar crackles, dyspnea consistent with decompensated HF',
    },
    {
      code: 'I10',
      description: 'Essential (primary) hypertension',
      confidence: 0.97,
      rationale: 'Comorbid condition — BP 145/92, on antihypertensive therapy',
    },
    {
      code: 'E11.9',
      description: 'Type 2 diabetes mellitus without complications',
      confidence: 0.94,
      rationale: 'Comorbid condition — documented in assessment, managed with metformin',
    },
  ],
  cpt_codes: [
    {
      code: '99214',
      description: 'Office or other outpatient visit, moderate complexity',
      confidence: 0.91,
      rationale: 'Level of MDM matches moderate complexity — multiple chronic conditions, new presentation',
    },
    {
      code: '93000',
      description: 'Electrocardiogram, routine ECG with at least 12 leads',
      confidence: 0.88,
      rationale: 'ECG ordered per plan documentation',
    },
  ],
}

export const mockDischarge = {
  id: 'discharge-001',
  encounter_id: 'enc-002',
  status: 'generated',
  patient_name: 'Linda Park',
  patient_mrn: 'MRN-3319',
  admission_date: '2025-07-01',
  discharge_date: '2025-07-04',
  diagnosis_summary: 'Mrs. Park is a 42-year-old female admitted for management of acute exacerbation of hypothyroidism with associated fatigue, weight gain, and elevated TSH at 8.4 mIU/L. Patient demonstrated appropriate clinical response to levothyroxine dose adjustment.',
  medications: [
    { name: 'Levothyroxine', dose: '88mcg', frequency: 'Once daily', route: 'Oral', instructions: 'Take on empty stomach, 30-60 minutes before breakfast' },
    { name: 'Multivitamin', dose: '1 tablet', frequency: 'Once daily', route: 'Oral', instructions: 'Take with food' },
  ],
  follow_up_plan: '1. Follow-up with Dr. Chen in 6-8 weeks for TSH and Free T4 recheck.\n2. Endocrinology referral placed for ongoing thyroid management.\n3. Return to ED or call office if symptoms worsen.',
  discharge_instructions: 'Take levothyroxine on an empty stomach at the same time each day. Avoid taking with calcium or iron supplements within 4 hours. Report any palpitations, chest pain, or severe anxiety to your doctor immediately.',
  pdf_url: null,
}

export const mockPriorAuth = {
  id: 'pa-001',
  encounter_id: 'enc-001',
  procedure_code: '70553',
  procedure_description: 'MRI Brain with and without contrast',
  payer_name: 'Aetna',
  status: 'generated',
  medical_justification: 'Patient Robert Martinez presents with new onset progressive shortness of breath and bilateral lower extremity edema with evidence of acute decompensated heart failure. MRI Brain with and without contrast is medically necessary to rule out central nervous system etiology contributing to cardiac dysregulation, including CNS-mediated hypertension and neurocardiogenic syncope. Standard of care per AHA/ACC guidelines warrants neuroimaging in patients presenting with unexplained decompensated heart failure to exclude secondary causes.',
  supporting_diagnoses: ['I50.9 — Heart failure, unspecified', 'I10 — Essential hypertension', 'R06.09 — Other forms of dyspnea'],
  clinical_urgency: 'Urgent — Patient requires imaging within 72 hours to guide definitive management and facilitate safe discharge planning.',
  pdf_url: null,
}

export const mockUsers = [
  { id: 'user-001', email: 'dr.chen@clinic.com', first_name: 'Sarah', last_name: 'Chen', role: 'doctor', specialty: 'Internal Medicine', npi_number: '1234567890', is_active: true, created_at: '2025-01-15T00:00:00Z', last_login: new Date(Date.now() - 3600000).toISOString() },
  { id: 'user-002', email: 'dr.patel@clinic.com', first_name: 'Arjun', last_name: 'Patel', role: 'doctor', specialty: 'Cardiology', npi_number: '2345678901', is_active: true, created_at: '2025-02-10T00:00:00Z', last_login: new Date(Date.now() - 86400000).toISOString() },
  { id: 'user-003', email: 'dr.okafor@clinic.com', first_name: 'Ngozi', last_name: 'Okafor', role: 'doctor', specialty: 'Emergency Medicine', npi_number: '3456789012', is_active: true, created_at: '2025-01-20T00:00:00Z', last_login: new Date(Date.now() - 7200000).toISOString() },
  { id: 'user-004', email: 'dr.kim@clinic.com', first_name: 'Ji-Hoon', last_name: 'Kim', role: 'doctor', specialty: 'Pulmonology', npi_number: '4567890123', is_active: false, created_at: '2025-03-05T00:00:00Z', last_login: new Date(Date.now() - 1296000000).toISOString() },
  { id: 'user-005', email: 'nurse.torres@clinic.com', first_name: 'Elena', last_name: 'Torres', role: 'nurse', specialty: null, npi_number: null, is_active: true, created_at: '2025-01-10T00:00:00Z', last_login: new Date(Date.now() - 1800000).toISOString() },
  { id: 'user-006', email: 'biller.hayes@clinic.com', first_name: 'Marcus', last_name: 'Hayes', role: 'biller', specialty: null, npi_number: null, is_active: true, created_at: '2025-02-28T00:00:00Z', last_login: new Date(Date.now() - 10800000).toISOString() },
  { id: 'admin-001', email: 'admin@clinic.com', first_name: 'James', last_name: 'Morgan', role: 'admin', specialty: null, npi_number: null, is_active: true, created_at: '2025-01-01T00:00:00Z', last_login: new Date(Date.now() - 900000).toISOString() },
]

export const mockAuditLogs = [
  { id: 'log-001', actor_id: 'user-001', actor_name: 'Dr. Sarah Chen', actor_role: 'doctor', action: 'NOTE_APPROVED', resource_type: 'note', resource_id: 'note-002', ip_address: '10.0.0.5', occurred_at: new Date(Date.now() - 900000).toISOString() },
  { id: 'log-002', actor_id: 'user-001', actor_name: 'Dr. Sarah Chen', actor_role: 'doctor', action: 'NOTE_CREATED', resource_type: 'note', resource_id: 'note-003', ip_address: '10.0.0.5', occurred_at: new Date(Date.now() - 1800000).toISOString() },
  { id: 'log-003', actor_id: 'user-002', actor_name: 'Dr. Arjun Patel', actor_role: 'doctor', action: 'CODING_SUBMITTED', resource_type: 'coding', resource_id: 'coding-002', ip_address: '10.0.0.8', occurred_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 'log-004', actor_id: 'admin-001', actor_name: 'James Morgan', actor_role: 'admin', action: 'USER_CREATED', resource_type: 'user', resource_id: 'user-006', ip_address: '10.0.0.2', occurred_at: new Date(Date.now() - 7200000).toISOString() },
  { id: 'log-005', actor_id: 'user-003', actor_name: 'Dr. Ngozi Okafor', actor_role: 'doctor', action: 'DISCHARGE_FINALIZED', resource_type: 'discharge', resource_id: 'discharge-002', ip_address: '10.0.0.9', occurred_at: new Date(Date.now() - 10800000).toISOString() },
  { id: 'log-006', actor_id: 'user-001', actor_name: 'Dr. Sarah Chen', actor_role: 'doctor', action: 'PRIOR_AUTH_INITIATED', resource_type: 'prior_auth', resource_id: 'pa-001', ip_address: '10.0.0.5', occurred_at: new Date(Date.now() - 14400000).toISOString() },
  { id: 'log-007', actor_id: 'admin-001', actor_name: 'James Morgan', actor_role: 'admin', action: 'USER_DEACTIVATED', resource_type: 'user', resource_id: 'user-004', ip_address: '10.0.0.2', occurred_at: new Date(Date.now() - 18000000).toISOString() },
  { id: 'log-008', actor_id: 'user-002', actor_name: 'Dr. Arjun Patel', actor_role: 'doctor', action: 'NOTE_CREATED', resource_type: 'note', resource_id: 'note-005', ip_address: '10.0.0.8', occurred_at: new Date(Date.now() - 21600000).toISOString() },
  { id: 'log-009', actor_id: 'user-003', actor_name: 'Dr. Ngozi Okafor', actor_role: 'doctor', action: 'CODING_SUBMITTED', resource_type: 'coding', resource_id: 'coding-003', ip_address: '10.0.0.9', occurred_at: new Date(Date.now() - 25200000).toISOString() },
  { id: 'log-010', actor_id: 'user-005', actor_name: 'Elena Torres', actor_role: 'nurse', action: 'NOTE_VIEWED', resource_type: 'note', resource_id: 'note-001', ip_address: '10.0.0.11', occurred_at: new Date(Date.now() - 28800000).toISOString() },
]

export const mockAnalytics = {
  period: { from: '2025-06-04T00:00:00Z', to: '2025-07-04T00:00:00Z' },
  notes: { total: 542, approved: 510, failed: 8, approval_rate_pct: 94.1 },
  coding: { total: 498, submitted: 471, accuracy_pct: 94.6 },
  discharge: { total: 203, finalized: 198 },
  prior_auth: { total: 87 },
  platform: { active_doctors: 12, total_encounters: 621 },
}

export const mockNotesOverTime = [
  { date: 'Jun 4', notes: 14, approved: 13 },
  { date: 'Jun 8', notes: 18, approved: 17 },
  { date: 'Jun 12', notes: 22, approved: 20 },
  { date: 'Jun 16', notes: 19, approved: 18 },
  { date: 'Jun 20', notes: 25, approved: 24 },
  { date: 'Jun 24', notes: 21, approved: 20 },
  { date: 'Jun 28', notes: 28, approved: 26 },
  { date: 'Jul 2', notes: 17, approved: 16 },
]

export const mockCodingAccuracy = [
  { month: 'Feb', accuracy: 88.2 },
  { month: 'Mar', accuracy: 90.5 },
  { month: 'Apr', accuracy: 91.8 },
  { month: 'May', accuracy: 93.1 },
  { month: 'Jun', accuracy: 94.6 },
  { month: 'Jul', accuracy: 94.6 },
]

export const mockEncountersByType = [
  { name: 'Office Visit', value: 312, color: '#FB3640' },
  { name: 'Emergency', value: 87, color: '#3B82F6' },
  { name: 'Telehealth', value: 144, color: '#10B981' },
  { name: 'Follow-up', value: 78, color: '#F59E0B' },
]

export const mockActiveDoctorsTrend = [
  { week: 'W1', doctors: 8 },
  { week: 'W2', doctors: 9 },
  { week: 'W3', doctors: 10 },
  { week: 'W4', doctors: 11 },
  { week: 'W5', doctors: 12 },
]
