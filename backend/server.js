require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

// File upload configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const fs = require('fs').promises;
(async () => {
  try {
    await fs.mkdir(__dirname + '/uploads', { recursive: true });
  } catch (e) {}
})();

const PORT = process.env.PORT || 3001;

// Helper to parse JSON strings
const parseJson = (str) => {
  if (!str) return null;
  try { return JSON.parse(str); } catch { return str; }
};

// === EVENT ROUTES ===
app.get('/api/events', async (req, res) => {
  const events = await prisma.event.findMany({
    include: {
      forms: true,
      registrationTypes: true,
      emailTemplates: true,
      documentTemplates: true
    }
  });
  res.json(events.map(e => ({ ...e, brandingColors: parseJson(e.brandingColorsJson) })));
});

app.post('/api/events', async (req, res) => {
  const { name, description, startDate, endDate, customDomain, brandingLogoUrl, brandingColors, privacyPolicy, termsAndConditions } = req.body;
  const event = await prisma.event.create({
    data: {
      name,
      description,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      customDomain,
      brandingLogoUrl,
      brandingColorsJson: JSON.stringify(brandingColors || {}),
      privacyPolicy,
      termsAndConditions,
    }
  });
  res.json({ ...event, brandingColors: parseJson(event.brandingColorsJson) });
});

app.get('/api/events/:id', async (req, res) => {
  const event = await prisma.event.findUnique({
    where: { id: parseInt(req.params.id) },
    include: {
      forms: { include: { fields: true, logicRules: true } },
      registrationTypes: true,
      emailTemplates: true,
      documentTemplates: true
    }
  });
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json({ ...event, brandingColors: parseJson(event.brandingColorsJson) });
});

app.put('/api/events/:id', async (req, res) => {
  const data = { ...req.body };
  if (data.brandingColors) {
    data.brandingColorsJson = JSON.stringify(data.brandingColors);
    delete data.brandingColors;
  }
  const event = await prisma.event.update({
    where: { id: parseInt(req.params.id) },
    data
  });
  res.json({ ...event, brandingColors: parseJson(event.brandingColorsJson) });
});

// === FORM ROUTES ===
app.get('/api/events/:eventId/forms', async (req, res) => {
  const forms = await prisma.form.findMany({
    where: { eventId: parseInt(req.params.eventId) },
    include: { fields: true, logicRules: true }
  });
  res.json(forms.map(f => ({ ...f, layout: parseJson(f.layoutJson), logicRules: f.logicRules.map(r => ({ ...r, rule: parseJson(r.ruleJson) })) })));
});

app.post('/api/events/:eventId/forms', async (req, res) => {
  const { name, layoutJson } = req.body;
  const form = await prisma.form.create({
    data: {
      eventId: parseInt(req.params.eventId),
      name,
      layoutJson: layoutJson ? JSON.stringify(layoutJson) : null,
    }
  });
  res.json({ ...form, layout: parseJson(form.layoutJson) });
});

app.get('/api/forms/:id', async (req, res) => {
  const form = await prisma.form.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { fields: true, logicRules: true }
  });
  if (!form) return res.status(404).json({ error: 'Form not found' });
  res.json({
    ...form,
    layout: parseJson(form.layoutJson),
    logicRules: form.logicRules.map(r => ({ ...r, rule: parseJson(r.ruleJson) }))
  });
});

app.put('/api/forms/:id', async (req, res) => {
  const data = { ...req.body };
  if (data.layoutJson) {
    data.layoutJson = JSON.stringify(data.layoutJson);
  }
  const form = await prisma.form.update({
    where: { id: parseInt(req.params.id) },
    data
  });
  res.json({ ...form, layout: parseJson(form.layoutJson) });
});

app.post('/api/forms/:id/fields', async (req, res) => {
  const { label, type, required, placeholder, optionsJson, order } = req.body;
  const field = await prisma.formField.create({
    data: {
      formId: parseInt(req.params.id),
      label,
      type,
      required: required || false,
      placeholder,
      optionsJson: (type === 'SELECT' || type === 'MULTISELECT') ? JSON.stringify(optionsJson || []) : null,
      order: order || 0
    }
  });
  res.json(field);
});

app.put('/api/forms/:formId/fields/:fieldId', async (req, res) => {
  const { label, type, required, placeholder, optionsJson, order } = req.body;
  const field = await prisma.formField.update({
    where: { id: parseInt(req.params.fieldId) },
    data: { label, type, required, placeholder, optionsJson: (type === 'SELECT' || type === 'MULTISELECT') ? JSON.stringify(optionsJson || []) : null, order }
  });
  res.json(field);
});

app.delete('/api/forms/:formId/fields/:fieldId', async (req, res) => {
  await prisma.formField.delete({ where: { id: parseInt(req.params.fieldId) } });
  res.json({ success: true });
});

// === LOGIC ROUTES ===
app.post('/api/forms/:id/logic', async (req, res) => {
  const { ruleJson } = req.body;
  const rule = await prisma.logicRule.create({
    data: {
      formId: parseInt(req.params.id),
      ruleJson: JSON.stringify(ruleJson),
    }
  });
  res.json({ ...rule, rule: parseJson(rule.ruleJson) });
});

app.delete('/api/forms/:formId/logic/:logicId', async (req, res) => {
  await prisma.logicRule.delete({ where: { id: parseInt(req.params.logicId) } });
  res.json({ success: true });
});

// === REGISTRATION TYPE ROUTES ===
app.get('/api/events/:eventId/types', async (req, res) => {
  const types = await prisma.registrationType.findMany({ where: { eventId: parseInt(req.params.eventId) } });
  res.json(types);
});

app.post('/api/events/:eventId/types', async (req, res) => {
  const { name, priceCents, currency } = req.body;
  const type = await prisma.registrationType.create({
    data: { eventId: parseInt(req.params.eventId), name, priceCents: priceCents || 0, currency: currency || 'USD' }
  });
  res.json(type);
});

app.put('/api/types/:id', async (req, res) => {
  const type = await prisma.registrationType.update({
    where: { id: parseInt(req.params.id) },
    data: req.body
  });
  res.json(type);
});

app.delete('/api/types/:id', async (req, res) => {
  await prisma.registrationType.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ success: true });
});

// === REGISTRATION ROUTES ===
app.get('/api/events/:eventId/registrations', async (req, res) => {
  const regs = await prisma.registration.findMany({
    where: { eventId: parseInt(req.params.eventId) },
    include: { form: { include: { fields: true } }, type: true }
  });
  res.json(regs.map(r => ({ ...r, answers: parseJson(r.answersJson) })));
});

app.post('/api/registrations', async (req, res) => {
  const { formId, typeId, answers, paymentIntentId } = req.body;
  const reg = await prisma.registration.create({
    data: {
      formId: parseInt(formId),
      typeId: parseInt(typeId),
      eventId: (await prisma.form.findUnique({ where: { id: parseInt(formId) } })).eventId,
      answersJson: JSON.stringify(answers || {}),
      paymentIntentId
    }
  });
  res.json({ ...reg, answers: parseJson(reg.answersJson) });
});

// === PAYMENT ROUTES ===
app.post('/api/payments/create-intent', async (req, res) => {
  const { amount, currency, metadata } = req.body;
  res.json({ clientSecret: `pi_stub_${Date.now()}`, amount, currency });
});

app.patch('/api/registrations/:id', async (req, res) => {
  const reg = await prisma.registration.update({
    where: { id: parseInt(req.params.id) },
    data: req.body,
  });
  res.json(reg);
});

app.post('/api/payments/create', async (req, res) => {
  res.json({ clientSecret: `sk_test_${Date.now()}` });
});

// === EMAIL TEMPLATES ===
app.get('/api/events/:eventId/templates', async (req, res) => {
  const templates = await prisma.emailTemplate.findMany({ where: { eventId: parseInt(req.params.eventId) } });
  res.json(templates);
});

app.post('/api/events/:eventId/templates', async (req, res) => {
  const { name, subject, bodyHtml, fromAddress } = req.body;
  const template = await prisma.emailTemplate.create({
    data: { eventId: parseInt(req.params.eventId), name, subject, bodyHtml, fromAddress }
  });
  res.json(template);
});

app.put('/api/templates/:id', async (req, res) => {
  const template = await prisma.emailTemplate.update({
    where: { id: parseInt(req.params.id) },
    data: req.body
  });
  res.json(template);
});

app.delete('/api/templates/:id', async (req, res) => {
  await prisma.emailTemplate.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ success: true });
});

// === DOCUMENT TEMPLATES ===
app.get('/api/events/:eventId/doc-templates', async (req, res) => {
  const templates = await prisma.documentTemplate.findMany({ where: { eventId: parseInt(req.params.eventId) } });
  res.json(templates);
});

app.post('/api/events/:eventId/doc-templates', async (req, res) => {
  const { name, contentHtml } = req.body;
  const template = await prisma.documentTemplate.create({
    data: { eventId: parseInt(req.params.eventId), name, contentHtml }
  });
  res.json(template);
});

// === FILE UPLOAD ===
app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  res.json({ filename: req.file.filename, url: `/uploads/${req.file.filename}` });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});