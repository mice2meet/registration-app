import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export interface BrandingColors {
  primary?: string;
  secondary?: string;
  text?: string;
  background?: string;
  buttonText?: string;
  buttonBackground?: string;
  fieldBackground?: string;
  fieldBorder?: string;
  fieldText?: string;
}

export interface Event {
  id: number;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  customDomain?: string;
  brandingLogoUrl?: string;
  brandingColorsJson?: string;
  brandingColors?: BrandingColors;
  privacyPolicy?: string;
  termsAndConditions?: string;
}

export interface FormField {
  id: number;
  formId: number;
  label: string;
  type: 'TEXT' | 'TEXTAREA' | 'SELECT' | 'MULTISELECT' | 'CHECKBOX' | 'RADIO' | 'DATE' | 'FILE';
  required: boolean;
  placeholder?: string;
  optionsJson?: string;
  order: number;
}

export interface LogicRule {
  id: number;
  formId: number;
  ruleJson: string;
  rule: {
    if: { fieldId: number; operator: 'equals' | 'not_equals' | 'contains' | 'not_contains'; value: string };
    thenShow: number[];
  };
}

export interface Form {
  id: number;
  name: string;
  eventId: number;
  fields: FormField[];
  logicRules: LogicRule[];
  layoutJson?: string;
  layout?: {
    sections: Array<{
      id: string;
      type: 'heading' | 'image' | 'fields';
      content?: string;
      imageUrl?: string;
      fieldIds?: number[];
    }>;
  };
}

export interface RegistrationType {
  id: number;
  eventId: number;
  name: string;
  priceCents: number;
  currency: string;
}

export interface Registration {
  id: number;
  eventId: number;
  formId: number;
  typeId: number;
  answersJson: string;
  answers: Record<string, any>;
  createdAt: string;
  paid: boolean;
  paymentIntentId?: string;
  receiptUrl?: string;
  form?: Form;
  type?: RegistrationType;
}

export interface EmailTemplate {
  id: number;
  eventId: number;
  name: string;
  subject: string;
  bodyHtml: string;
  fromAddress?: string;
}

export interface DocumentTemplate {
  id: number;
  eventId: number;
  name: string;
  contentHtml: string;
}

// Events
export const getEvents = () => api.get<Event[]>('/events').then(r => r.data);
export const createEvent = (data: Partial<Event>) => api.post<Event>('/events', data).then(r => r.data);
export const getEvent = (id: number) => api.get<Event>(`/events/${id}`).then(r => r.data);
export const updateEvent = (id: number, data: Partial<Event>) => api.put<Event>(`/events/${id}`, data).then(r => r.data);

// Forms
export const getForms = (eventId: number) => api.get<Form[]>(`/events/${eventId}/forms`).then(r => r.data);
export const createForm = (eventId: number, data: { name: string; layoutJson?: any }) => api.post<Form>(`/events/${eventId}/forms`, data).then(r => r.data);
export const getForm = (id: number) => api.get<Form>(`/forms/${id}`).then(r => r.data);
export const updateForm = (id: number, data: Partial<Form>) => api.put<Form>(`/forms/${id}`, data).then(r => r.data);
export const addField = (formId: number, data: Partial<FormField>) => api.post<FormField>(`/forms/${formId}/fields`, data).then(r => r.data);
export const updateField = (formId: number, fieldId: number, data: Partial<FormField>) => api.put<FormField>(`/forms/${formId}/fields/${fieldId}`, data).then(r => r.data);
export const deleteField = (formId: number, fieldId: number) => api.delete(`/forms/${formId}/fields/${fieldId}`).then(r => r.data);
export const addLogicRule = (formId: number, ruleJson: any) => api.post<LogicRule>(`/forms/${formId}/logic`, { ruleJson }).then(r => r.data);
export const deleteLogicRule = (formId: number, logicId: number) => api.delete(`/forms/${formId}/logic/${logicId}`).then(r => r.data);

// Registration Types
export const getTypes = (eventId: number) => api.get<RegistrationType[]>(`/events/${eventId}/types`).then(r => r.data);
export const createType = (eventId: number, data: Partial<RegistrationType>) => api.post<RegistrationType>(`/events/${eventId}/types`, data).then(r => r.data);
export const updateType = (id: number, data: Partial<RegistrationType>) => api.put<RegistrationType>(`/types/${id}`, data).then(r => r.data);
export const deleteType = (id: number) => api.delete(`/types/${id}`).then(r => r.data);

// Registrations
export const getRegistrations = (eventId: number) => api.get<Registration[]>(`/events/${eventId}/registrations`).then(r => r.data);
export const createRegistration = (data: { formId: number; typeId: number; answers: Record<string, any>; paymentIntentId?: string }) => api.post<Registration>('/registrations', data).then(r => r.data);

// Email Templates
export const getTemplates = (eventId: number) => api.get<EmailTemplate[]>(`/events/${eventId}/templates`).then(r => r.data);
export const createTemplate = (eventId: number, data: Partial<EmailTemplate>) => api.post<EmailTemplate>(`/events/${eventId}/templates`, data).then(r => r.data);
export const updateTemplate = (id: number, data: Partial<EmailTemplate>) => api.put<EmailTemplate>(`/templates/${id}`, data).then(r => r.data);
export const deleteTemplate = (id: number) => api.delete(`/templates/${id}`).then(r => r.data);

// Document Templates
export const getDocTemplates = (eventId: number) => api.get<DocumentTemplate[]>(`/events/${eventId}/doc-templates`).then(r => r.data);
export const createDocTemplate = (eventId: number, data: Partial<DocumentTemplate>) => api.post<DocumentTemplate>(`/events/${eventId}/doc-templates`, data).then(r => r.data);
export const updateDocTemplate = (id: number, data: Partial<DocumentTemplate>) => api.put<DocumentTemplate>(`/doc-templates/${id}`, data).then(r => r.data);
export const deleteDocTemplate = (id: number) => api.delete(`/doc-templates/${id}`).then(r => r.data);

// Payment stubs
export const createPaymentIntent = (data: { amount: number; currency: string; metadata?: any }) =>
  api.post('/payments/create-intent', data).then(r => r.data);

// File Upload
export const uploadFile = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post<{ filename: string; url: string }>('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(r => r.data);
};

export default api;