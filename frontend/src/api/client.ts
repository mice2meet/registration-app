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
  fontFamily?: string;
  baseFontSize?: number;
  fieldBorderRadius?: string;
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

// REST stubs (replaced by clientDemo at runtime in demo mode)
export const getEvents = () => Promise.resolve([] as Event[]);
export const createEvent = (data: any) => Promise.resolve({} as Event);
export const getEvent = (id: number) => Promise.resolve({} as Event);
export const updateEvent = (id: number, data: any) => Promise.resolve({} as Event);
export const deleteEvent = (id: number) => Promise.resolve({ success: true });
export const getForms = (eventId: number) => Promise.resolve([] as Form[]);
export const createForm = (eventId: number, data: any) => Promise.resolve({} as Form);
export const getForm = (id: number) => Promise.resolve({} as Form);
export const updateForm = (id: number, data: any) => Promise.resolve({} as Form);
export const deleteForm = (id: number) => Promise.resolve({ success: true });
export const addField = (formId: number, data: any) => Promise.resolve({} as FormField);
export const updateField = (formId: number, fieldId: number, data: any) => Promise.resolve({} as FormField);
export const deleteField = (formId: number, fieldId: number) => Promise.resolve({ success: true });
export const addLogicRule = (formId: number, ruleJson: any) => Promise.resolve({} as LogicRule);
export const deleteLogicRule = (formId: number, logicId: number) => Promise.resolve({ success: true });
export const getTypes = (eventId: number) => Promise.resolve([] as RegistrationType[]);
export const createType = (eventId: number, data: any) => Promise.resolve({} as RegistrationType);
export const deleteType = (id: number) => Promise.resolve({ success: true });
export const getRegistrations = (eventId: number) => Promise.resolve([] as Registration[]);
export const createRegistration = (data: any) => Promise.resolve({} as Registration);
export const getTemplates = (eventId: number) => Promise.resolve([] as EmailTemplate[]);
export const createTemplate = (eventId: number, data: any) => Promise.resolve({} as EmailTemplate);
export const updateTemplate = (id: number, data: any) => Promise.resolve({} as EmailTemplate);
export const deleteTemplate = (id: number) => Promise.resolve({ success: true });
export const getDocTemplates = (eventId: number) => Promise.resolve([] as DocumentTemplate[]);
export const createDocTemplate = (eventId: number, data: any) => Promise.resolve({} as DocumentTemplate);
export const updateDocTemplate = (id: number, data: any) => Promise.resolve({} as DocumentTemplate);
export const deleteDocTemplate = (id: number) => Promise.resolve({ success: true });
export const createPaymentIntent = (data: any) => Promise.resolve({ clientSecret: '' });
export const uploadFile = (file: File) => Promise.resolve({ filename: '', url: '' });
