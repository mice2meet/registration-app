import {
  type Event, type BrandingColors, type FormField, type LogicRule,
  type Form, type RegistrationType, type Registration,
  type EmailTemplate, type DocumentTemplate,
} from './client';

// ------------------- Storage helpers -------------------
const STORAGE_KEY = 'eventflow_demo';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}.${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  localStorage.setItem(`${STORAGE_KEY}.${key}`, JSON.stringify(value));
}

// ------------------- Seed data -------------------
function seed(): Record<string, any> {
  return {
    events: [{
      id: 1,
      name: 'ECHO COURSE',
      description: '19th to 22nd June 2027 — Charité - University Medical Center Berlin, Germany',
      customDomain: 'mail.echocourse2027.com',
      brandingLogoUrl: null,
      brandingColorsJson: JSON.stringify({ primary: '#c2410c', secondary: '#fed7aa', text: '#1a1a1a', buttonBackground: '#b84b10', buttonText: '#ffffff' }),
      privacyPolicy: 'By registering you agree to our privacy policy.',
      termsAndConditions: 'All ticket sales are final.',
      startDate: new Date(Date.now() + 86400000 * 180).toISOString(),
      endDate: new Date(Date.now() + 86400000 * 184).toISOString(),
    }],
    forms: [{
      id: 1,
      eventId: 1,
      name: 'ECHO Course Registration',
      fields: [
        { id: 101, formId: 1, label: 'Title', type: 'SELECT', required: true, optionsJson: JSON.stringify(['Dr', 'Prof', 'Mr', 'Ms', 'Mrs']), order: 1 },
        { id: 102, formId: 1, label: 'First Name', type: 'TEXT', required: true, placeholder: '', order: 2 },
        { id: 103, formId: 1, label: 'Last Name', type: 'TEXT', required: true, placeholder: '', order: 3 },
        { id: 104, formId: 1, label: 'Gender', type: 'SELECT', required: true, optionsJson: JSON.stringify(['Male', 'Female', 'Other']), order: 4 },
        { id: 105, formId: 1, label: 'Email Address', type: 'TEXT', required: true, placeholder: '', order: 5 },
        { id: 106, formId: 1, label: 'Position', type: 'TEXT', required: false, placeholder: '', order: 6 },
        { id: 107, formId: 1, label: 'Profession', type: 'SELECT', required: true, optionsJson: JSON.stringify(['Physician', 'Anaesthesiologist', 'Nurse', 'Technician', 'Other']), order: 7 },
        { id: 108, formId: 1, label: 'Organization', type: 'TEXT', required: true, placeholder: '', order: 8 },
        { id: 109, formId: 1, label: 'Hospital function', type: 'SELECT', required: true, optionsJson: JSON.stringify(['Consultant', 'Attending', 'Resident', 'Fellow', 'Other']), order: 9 },
        { id: 110, formId: 1, label: 'Mobile', type: 'TEXT', required: false, placeholder: '', order: 10 },
        { id: 111, formId: 1, label: 'Address Country', type: 'SELECT', required: true, optionsJson: JSON.stringify(['Germany', 'United States', 'United Kingdom', 'France', 'Other']), order: 11 },
        { id: 112, formId: 1, label: 'Address State', type: 'TEXT', required: false, placeholder: '', order: 12 },
        { id: 113, formId: 1, label: 'Dietary Preferences', type: 'SELECT', required: true, optionsJson: JSON.stringify(['None', 'Vegetarian', 'Vegan', 'Halal', 'Kosher', 'Other']), order: 13 },
        { id: 114, formId: 1, label: 'Are you a Member/Non-Member', type: 'RADIO', required: true, optionsJson: JSON.stringify(['Member', 'Non - Member']), order: 14 },
      ],
      logicRules: [],
      layoutJson: null,
    }],
    registrationTypes: [
      { id: 1, eventId: 1, name: 'General Admission', priceCents: 5000, currency: 'USD' },
      { id: 2, eventId: 1, name: 'Student Pass', priceCents: 0, currency: 'USD' },
    ],
    registrations: [],
    emailTemplates: [],
    documentTemplates: [],
  };
}

const DB: Record<string, any> = load(STORAGE_KEY, seed());
save(STORAGE_KEY, DB);

function nextId(arr: any[]): number {
  return arr.length ? Math.max(...arr.map((a: any) => a.id)) + 1 : 1;
}

function clampEventId(eventId: number): number {
  return eventId;
}

// ------------------- Events -------------------
export const getEvents = () => Promise.resolve([...DB.events]);
export const createEvent = (data: Partial<Event>) => {
  const event = { id: nextId(DB.events), ...data } as Event;
  DB.events.push(event);
  save(STORAGE_KEY, DB);
  return Promise.resolve(event);
};
export const getEvent = (id: number) => {
  const found = DB.events.find((e: Event) => e.id === id);
  return found ? Promise.resolve(found) : Promise.reject(new Error('Not found'));
};
export const updateEvent = (id: number, data: Partial<Event>) => {
  const idx = DB.events.findIndex((e: Event) => e.id === id);
  if (idx === -1) return Promise.reject(new Error('Not found'));
  DB.events[idx] = { ...DB.events[idx], ...data } as Event;
  save(STORAGE_KEY, DB);
  return Promise.resolve(DB.events[idx]);
};
export const deleteEvent = (id: number) => {
  DB.events = DB.events.filter((e: Event) => e.id !== id);
  DB.forms = DB.forms.filter((f: Form) => f.eventId !== id);
  DB.registrationTypes = DB.registrationTypes.filter((t: RegistrationType) => t.eventId !== id);
  DB.emailTemplates = DB.emailTemplates.filter((t: EmailTemplate) => t.eventId !== id);
  DB.documentTemplates = DB.documentTemplates.filter((t: DocumentTemplate) => t.eventId !== id);
  DB.registrations = DB.registrations.filter((r: Registration) => r.eventId !== id);
  save(STORAGE_KEY, DB);
  return Promise.resolve({ success: true });
};

// ------------------- Forms -------------------
export const getForms = (eventId: number) =>
  Promise.resolve(DB.forms.filter((f: Form) => f.eventId === eventId));
export const createForm = (eventId: number, data: { name: string; layoutJson?: any }) => {
  const form = { id: nextId(DB.forms), eventId, ...data } as Form;
  DB.forms.push(form);
  save(STORAGE_KEY, DB);
  return Promise.resolve(form);
};
export const getForm = (id: number) => {
  const found = DB.forms.find((f: Form) => f.id === id);
  return found ? Promise.resolve(found) : Promise.reject(new Error('Not found'));
};
export const updateForm = (id: number, data: Partial<Form>) => {
  const idx = DB.forms.findIndex((f: Form) => f.id === id);
  if (idx === -1) return Promise.reject(new Error('Not found'));
  DB.forms[idx] = { ...DB.forms[idx], ...data } as Form;
  save(STORAGE_KEY, DB);
  return Promise.resolve(DB.forms[idx]);
};
export const deleteForm = (id: number) => {
  DB.forms = DB.forms.filter((f: Form) => f.id !== id);
  save(STORAGE_KEY, DB);
  return Promise.resolve({ success: true });
};

// ------------------- Fields -------------------
export const addField = (formId: number, data: Partial<FormField>) => {
  const field = { id: nextId(DB.fields || []), formId, ...data } as FormField;
  DB.fields = DB.fields || [];
  DB.fields.push(field);
  save(STORAGE_KEY, DB);
  return Promise.resolve(field);
};
export const updateField = (formId: number, fieldId: number, data: Partial<FormField>) => {
  const idx = DB.fields.findIndex((f: FormField) => f.id === fieldId);
  if (idx === -1) return Promise.reject(new Error('Not found'));
  DB.fields[idx] = { ...DB.fields[idx], ...data } as FormField;
  save(STORAGE_KEY, DB);
  return Promise.resolve(DB.fields[idx]);
};
export const deleteField = (formId: number, fieldId: number) => {
  DB.fields = DB.fields.filter((f: FormField) => f.id !== fieldId);
  save(STORAGE_KEY, DB);
  return Promise.resolve({ success: true });
};

// ------------------- Logic rules -------------------
export const addLogicRule = (formId: number, ruleJson: any) => {
  const rule = { id: nextId(DB.logicRules || []), formId, ruleJson } as LogicRule;
  DB.logicRules = DB.logicRules || [];
  DB.logicRules.push(rule);
  save(STORAGE_KEY, DB);
  return Promise.resolve(rule);
};
export const deleteLogicRule = (formId: number, logicId: number) => {
  DB.logicRules = DB.logicRules.filter((r: LogicRule) => r.id !== logicId);
  save(STORAGE_KEY, DB);
  return Promise.resolve({ success: true });
};

// ------------------- Registration Types -------------------
export const getTypes = (eventId: number) =>
  Promise.resolve(DB.registrationTypes.filter((t: RegistrationType) => t.eventId === eventId));
export const createType = (eventId: number, data: Partial<RegistrationType>) => {
  const type = { id: nextId(DB.registrationTypes), eventId, ...data } as RegistrationType;
  DB.registrationTypes.push(type);
  save(STORAGE_KEY, DB);
  return Promise.resolve(type);
};
export const updateType = (id: number, data: Partial<RegistrationType>) => {
  const idx = DB.registrationTypes.findIndex((t: RegistrationType) => t.id === id);
  if (idx === -1) return Promise.reject(new Error('Not found'));
  DB.registrationTypes[idx] = { ...DB.registrationTypes[idx], ...data } as RegistrationType;
  save(STORAGE_KEY, DB);
  return Promise.resolve(DB.registrationTypes[idx]);
};
export const deleteType = (id: number) => {
  DB.registrationTypes = DB.registrationTypes.filter((t: RegistrationType) => t.id !== id);
  save(STORAGE_KEY, DB);
  return Promise.resolve({ success: true });
};

// ------------------- Registrations -------------------
export const getRegistrations = (eventId: number) =>
  Promise.resolve(DB.registrations.filter((r: Registration) => r.eventId === eventId));
export const createRegistration = (data: { formId: number; typeId: number; answers: Record<string, any>; paymentIntentId?: string }) => {
  const reg = {
    id: nextId(DB.registrations),
    eventId: DB.forms.find((f: Form) => f.id === data.formId)?.eventId ?? 1,
    formId: data.formId,
    typeId: data.typeId,
    answersJson: JSON.stringify(data.answers ?? {}),
    answers: data.answers ?? {},
    createdAt: new Date().toISOString(),
    paid: false,
    paymentIntentId: data.paymentIntentId,
  } as Registration;
  DB.registrations.push(reg);
  save(STORAGE_KEY, DB);
  return Promise.resolve(reg);
};
export const updateRegistration = (id: number, data: Partial<Registration>) => {
  const idx = DB.registrations.findIndex((r: Registration) => r.id === id);
  if (idx === -1) return Promise.reject(new Error('Not found'));
  DB.registrations[idx] = { ...DB.registrations[idx], ...data } as Registration;
  save(STORAGE_KEY, DB);
  return Promise.resolve(DB.registrations[idx]);
};

// ------------------- Email Templates -------------------
export const getTemplates = (eventId: number) =>
  Promise.resolve(DB.emailTemplates.filter((t: EmailTemplate) => t.eventId === eventId));
export const createTemplate = (eventId: number, data: Partial<EmailTemplate>) => {
  const template = { id: nextId(DB.emailTemplates), eventId, ...data } as EmailTemplate;
  DB.emailTemplates.push(template);
  save(STORAGE_KEY, DB);
  return Promise.resolve(template);
};
export const updateTemplate = (id: number, data: Partial<EmailTemplate>) => {
  const idx = DB.emailTemplates.findIndex((t: EmailTemplate) => t.id === id);
  if (idx === -1) return Promise.reject(new Error('Not found'));
  DB.emailTemplates[idx] = { ...DB.emailTemplates[idx], ...data } as EmailTemplate;
  save(STORAGE_KEY, DB);
  return Promise.resolve(DB.emailTemplates[idx]);
};
export const deleteTemplate = (id: number) => {
  DB.emailTemplates = DB.emailTemplates.filter((t: EmailTemplate) => t.id !== id);
  save(STORAGE_KEY, DB);
  return Promise.resolve({ success: true });
};

// ------------------- Document Templates -------------------
export const getDocTemplates = (eventId: number) =>
  Promise.resolve(DB.documentTemplates.filter((t: DocumentTemplate) => t.eventId === eventId));
export const createDocTemplate = (eventId: number, data: Partial<DocumentTemplate>) => {
  const template = { id: nextId(DB.documentTemplates), eventId, ...data } as DocumentTemplate;
  DB.documentTemplates.push(template);
  save(STORAGE_KEY, DB);
  return Promise.resolve(template);
};
export const updateDocTemplate = (id: number, data: Partial<DocumentTemplate>) => {
  const idx = DB.documentTemplates.findIndex((t: DocumentTemplate) => t.id === id);
  if (idx === -1) return Promise.reject(new Error('Not found'));
  DB.documentTemplates[idx] = { ...DB.documentTemplates[idx], ...data } as DocumentTemplate;
  save(STORAGE_KEY, DB);
  return Promise.resolve(DB.documentTemplates[idx]);
};
export const deleteDocTemplate = (id: number) => {
  DB.documentTemplates = DB.documentTemplates.filter((t: DocumentTemplate) => t.id !== id);
  save(STORAGE_KEY, DB);
  return Promise.resolve({ success: true });
};

// ------------------- Payments -------------------
export const createPaymentIntent = (data: { amount: number; currency: string; metadata?: any }) =>
  Promise.resolve({ clientSecret: `pi_demo_${Date.now()}`, ...data });

// ------------------- Upload -------------------
export const uploadFile = (file: File) =>
  new Promise<{ filename: string; url: string }>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ filename: file.name, url: reader.result as string });
    reader.readAsDataURL(file);
  });

// ------------------- Reset -------------------
export const resetDemo = () => {
  localStorage.removeItem(`${STORAGE_KEY}.events`);
  localStorage.removeItem(`${STORAGE_KEY}.forms`);
  localStorage.removeItem(`${STORAGE_KEY}.registrationTypes`);
  localStorage.removeItem(`${STORAGE_KEY}.registrations`);
  localStorage.removeItem(`${STORAGE_KEY}.emailTemplates`);
  localStorage.removeItem(`${STORAGE_KEY}.documentTemplates`);
  localStorage.removeItem(`${STORAGE_KEY}.fields`);
  localStorage.removeItem(`${STORAGE_KEY}.logicRules`);
  window.location.reload();
};
