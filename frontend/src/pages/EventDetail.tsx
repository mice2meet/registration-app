import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Settings, Copy, Users, FileText, Mail, Download } from 'lucide-react';
import { getEvent, updateEvent, getForms, getTypes, createType, deleteForm, deleteType } from '../api/clientDemo';
import { type Event, type Form, type RegistrationType, type BrandingColors } from '../api/clientDemo';
import './EventDetail.css';

export function EventDetail() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [forms, setForms] = useState<Form[]>([]);
  const [types, setTypes] = useState<RegistrationType[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'forms' | 'types' | 'branding' | 'emails' | 'docs'>('overview');
  const [loading, setLoading] = useState(true);

  // Branding form state
  const [branding, setBranding] = useState<BrandingColors>({
    primary: '#2563eb',
    secondary: '#f1f5f9',
    text: '#1e293b',
    background: '#ffffff',
    buttonText: '#ffffff',
    buttonBackground: '#2563eb',
    fieldBackground: '#ffffff',
    fieldBorder: '#e2e8f0',
    fieldText: '#1e293b',
  });

  const [showNewTypeModal, setShowNewTypeModal] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypePrice, setNewTypePrice] = useState(0);
  const [newTypeCurrency, setNewTypeCurrency] = useState('USD');

  useEffect(() => {
    loadData();
  }, [eventId]);

  const loadData = async () => {
    if (!eventId) return;
    try {
      const [eventData, formsData, typesData] = await Promise.all([
        getEvent(parseInt(eventId)),
        getForms(parseInt(eventId)),
        getTypes(parseInt(eventId))
      ]);
      setEvent(eventData);
      setForms(formsData);
      setTypes(typesData);
      if (eventData.brandingColors) {
        setBranding(eventData.brandingColors);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleBrandingSave = async () => {
    if (!eventId || !event) return;
    try {
      await updateEvent(parseInt(eventId), { brandingColors: branding });
      alert('Branding saved!');
    } catch (e) {
      alert('Failed to save branding');
    }
  };

  const handleCreateType = async () => {
    if (!eventId || !newTypeName.trim()) return;
    try {
      await createType(parseInt(eventId), {
        name: newTypeName.trim(),
        priceCents: newTypePrice,
        currency: newTypeCurrency
      });
      setShowNewTypeModal(false);
      setNewTypeName('');
      setNewTypePrice(0);
      loadData();
    } catch (e) {
      alert('Failed to create type');
    }
  };

  const handleDeleteForm = async (formId: number) => {
    if (!confirm('Delete this form?')) return;
    try {
      await deleteForm(formId);
      window.dispatchEvent(new Event('demo-data-changed'));
      loadData();
    } catch (e) {
      alert('Failed to delete');
    }
  };

  const handleDeleteType = async (typeId: number) => {
    if (!confirm('Delete this registration type?')) return;
    try {
      await deleteType(typeId);
      window.dispatchEvent(new Event('demo-data-changed'));
      loadData();
    } catch (e) {
      alert('Failed to delete');
    }
  };

  const copyLink = (path: string) => {
    const url = `${window.location.origin}/event/${eventId}${path}`;
    navigator.clipboard.writeText(url);
    alert('Link copied!');
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!event) return <div className="error">Event not found</div>;

  return (
    <div className="event-detail-page">
      <div className="event-header">
        <div>
          <h1>{event.name}</h1>
          <p className="event-description">{event.description || 'No description'}</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => copyLink('/form/')}>
            <Copy size={16} /> Copy Registration Link
          </button>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          <FileText size={16} /> Overview
        </button>
        <button className={`tab ${activeTab === 'forms' ? 'active' : ''}`} onClick={() => setActiveTab('forms')}>
          <FileText size={16} /> Forms ({forms.length})
        </button>
        <button className={`tab ${activeTab === 'types' ? 'active' : ''}`} onClick={() => setActiveTab('types')}>
          <Users size={16} /> Registration Types ({types.length})
        </button>
        <button className={`tab ${activeTab === 'branding' ? 'active' : ''}`} onClick={() => setActiveTab('branding')}>
          <Settings size={16} /> Branding
        </button>
        <button className={`tab ${activeTab === 'emails' ? 'active' : ''}`} onClick={() => setActiveTab('emails')}>
          <Mail size={16} /> Emails
        </button>
        <button className={`tab ${activeTab === 'docs' ? 'active' : ''}`} onClick={() => setActiveTab('docs')}>
          <Download size={16} /> Documents
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="tab-content">
          <div className="overview-grid">
            <div className="stat-card">
              <div className="stat-value">{forms.length}</div>
              <div className="stat-label">Forms</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{types.length}</div>
              <div className="stat-label">Registration Types</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">0</div>
              <div className="stat-label">Registrations</div>
            </div>
          </div>

          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <button className="btn btn-primary" onClick={() => navigate(`/event/${eventId}/form/new`)}>
                <Plus size={18} /> Create New Form
              </button>
              <button className="btn btn-secondary" onClick={() => setShowNewTypeModal(true)}>
                <Plus size={18} /> Add Registration Type
              </button>
              <button className="btn btn-secondary" onClick={() => navigate(`/event/${eventId}/emails`)}>
                <Mail size={18} /> Manage Email Templates
              </button>
              <button className="btn btn-secondary" onClick={() => navigate(`/event/${eventId}/docs`)}>
                <Download size={18} /> Manage Documents
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'forms' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Forms</h2>
            <button className="btn btn-primary" onClick={() => navigate(`/event/${eventId}/form/new`)}>
              <Plus size={18} /> New Form
            </button>
          </div>
          <div className="forms-list">
            {forms.map(form => (
              <div key={form.id} className="form-row">
                <div className="form-info">
                  <h4>{form.name}</h4>
                  <span className="field-count">{form.fields?.length || 0} fields</span>
                </div>
                <div className="form-actions">
                  <button className="icon-btn" onClick={() => navigate(`/event/${eventId}/form/${form.id}/build`)}>
                    <Edit size={16} /> Build
                  </button>
                  <button className="icon-btn" onClick={() => copyLink(`/form/${form.id}/register`)}>
                    <Copy size={16} /> Link
                  </button>
                  <button className="icon-btn danger" onClick={() => handleDeleteForm(form.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            {forms.length === 0 && <p className="empty">No forms yet. Create your first form.</p>}
          </div>
        </div>
      )}

      {activeTab === 'types' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Registration Types</h2>
            <button className="btn btn-primary" onClick={() => setShowNewTypeModal(true)}>
              <Plus size={18} /> Add Type
            </button>
          </div>
          <div className="types-list">
            {types.map(type => (
              <div key={type.id} className="type-row">
                <div className="type-info">
                  <h4>{type.name}</h4>
                  <span className="type-price">
                    {type.priceCents === 0 ? 'Free' : `$${(type.priceCents / 100).toFixed(2)} ${type.currency}`}
                  </span>
                </div>
                <div className="type-actions">
                  <button className="icon-btn danger" onClick={() => handleDeleteType(type.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            {types.length === 0 && <p className="empty">No registration types yet. Add your first type.</p>}
          </div>
        </div>
      )}

      {activeTab === 'branding' && (
        <div className="tab-content">
          <h2>Visual Branding</h2>
          <p className="branding-desc">Customize how your forms and emails look to attendees.</p>

          <div className="branding-grid">
            <div className="branding-section">
              <h3>Colors</h3>
              <div className="color-inputs">
                <label>
                  <span>Primary</span>
                  <input type="color" value={branding.primary} onChange={e => setBranding({...branding, primary: e.target.value})} />
                </label>
                <label>
                  <span>Secondary</span>
                  <input type="color" value={branding.secondary} onChange={e => setBranding({...branding, secondary: e.target.value})} />
                </label>
                <label>
                  <span>Text</span>
                  <input type="color" value={branding.text} onChange={e => setBranding({...branding, text: e.target.value})} />
                </label>
                <label>
                  <span>Background</span>
                  <input type="color" value={branding.background} onChange={e => setBranding({...branding, background: e.target.value})} />
                </label>
                <label>
                  <span>Button Text</span>
                  <input type="color" value={branding.buttonText} onChange={e => setBranding({...branding, buttonText: e.target.value})} />
                </label>
                <label>
                  <span>Button Background</span>
                  <input type="color" value={branding.buttonBackground} onChange={e => setBranding({...branding, buttonBackground: e.target.value})} />
                </label>
                <label>
                  <span>Field Background</span>
                  <input type="color" value={branding.fieldBackground} onChange={e => setBranding({...branding, fieldBackground: e.target.value})} />
                </label>
                <label>
                  <span>Field Border</span>
                  <input type="color" value={branding.fieldBorder} onChange={e => setBranding({...branding, fieldBorder: e.target.value})} />
                </label>
                <label>
                  <span>Field Text</span>
                  <input type="color" value={branding.fieldText} onChange={e => setBranding({...branding, fieldText: e.target.value})} />
                </label>
              </div>
            </div>

            <div className="branding-section">
              <h3>Typography</h3>
              <label>
                <span>Font Family</span>
                <select
                  value={event.brandingLogoUrl || 'system'}
                  onChange={e => setBranding({...branding, fontFamily: e.target.value})}
                >
                  <option value="system">System Default</option>
                  <option value="inter">Inter</option>
                  <option value="roboto">Roboto</option>
                  <option value="poppins">Poppins</option>
                  <option value="montserrat">Montserrat</option>
                </select>
              </label>
              <label>
                <span>Base Font Size</span>
                <input type="number" min="12" max="24" value={16} onChange={e => setBranding({...branding, baseFontSize: parseInt(e.target.value)})} />
              </label>
            </div>

            <div className="branding-section">
              <h3>Field Styles</h3>
              <label>
                <span>Border Radius</span>
                <select
                  value={branding.fieldBorderRadius || 'rounded'}
                  onChange={e => setBranding({...branding, fieldBorderRadius: e.target.value})}
                >
                  <option value="none">Square</option>
                  <option value="sm">Slightly Rounded</option>
                  <option value="rounded">Rounded</option>
                  <option value="full">Pill</option>
                </select>
              </label>
            </div>

            <div className="branding-section">
              <h3>Logo</h3>
              <label>
                <span>Logo URL</span>
                <input
                  type="url"
                  placeholder="https://example.com/logo.png"
                  value={event.brandingLogoUrl || ''}
                  onChange={e => setEvent({...event!, brandingLogoUrl: e.target.value})}
                />
              </label>
              <label>
                <span>Custom Email Domain</span>
                <input
                  type="text"
                  placeholder="mail.yourevent.com"
                  value={event.customDomain || ''}
                  onChange={e => setEvent({...event!, customDomain: e.target.value})}
                />
              </label>
            </div>
          </div>

          <div className="branding-preview">
            <h3>Preview</h3>
            <div className="preview-card" style={{...getPreviewStyles()}}>
              <div className="preview-field">
                <label>Full Name</label>
                <input type="text" placeholder="John Doe" />
              </div>
              <div className="preview-field">
                <label>Email</label>
                <input type="email" placeholder="john@example.com" />
              </div>
              <button className="preview-btn">Register</button>
            </div>
          </div>

          <div className="branding-actions">
            <button className="btn btn-primary" onClick={handleBrandingSave}>Save Branding</button>
          </div>
        </div>
      )}

      {activeTab === 'emails' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Email Templates</h2>
            <button className="btn btn-primary" onClick={() => navigate(`/event/${eventId}/emails/new`)}>
              <Plus size={18} /> New Template
            </button>
          </div>
          <p>Manage email templates for this event.</p>
        </div>
      )}

      {activeTab === 'docs' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Documents</h2>
            <button className="btn btn-primary" onClick={() => navigate(`/event/${eventId}/docs/new`)}>
              <Plus size={18} /> New Document
            </button>
          </div>
          <p>Manage certificates, badges, and receipts for this event.</p>
        </div>
      )}

      {showNewTypeModal && (
        <div className="modal-overlay" onClick={() => setShowNewTypeModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Add Registration Type</h2>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={newTypeName}
                onChange={e => setNewTypeName(e.target.value)}
                placeholder="e.g., General Admission"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Price (cents)</label>
              <input
                type="number"
                value={newTypePrice}
                onChange={e => setNewTypePrice(parseInt(e.target.value) || 0)}
                min="0"
              />
              <small>0 for free. 5000 = $50.00</small>
            </div>
            <div className="form-group">
              <label>Currency</label>
              <select value={newTypeCurrency} onChange={e => setNewTypeCurrency(e.target.value)}>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (â‚¬)</option>
                <option value="GBP">GBP (Â£)</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowNewTypeModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateType}>Add Type</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getPreviewStyles() {
  return {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '24px',
    maxWidth: '400px',
  };
}
