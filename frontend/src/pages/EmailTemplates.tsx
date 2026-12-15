import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTemplates, createTemplate, updateTemplate, deleteTemplate } from '../api/clientDemo';
import { type EmailTemplate } from '../api/clientDemo';
import './EmailTemplates.css';

export function EmailTemplates() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [formData, setFormData] = useState({ name: '', subject: '', bodyHtml: '', fromAddress: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;
    loadTemplates();
  }, [eventId]);

  const loadTemplates = async () => {
    try {
      const data = await getTemplates(parseInt(eventId));
      setTemplates(data);
    } catch (e) {
      console.error(e);
    }
      setLoading(false);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) return;
    try {
      const template = await (editingTemplate
        ? updateTemplate(editingTemplate.id, formData)
        : createTemplate(parseInt(eventId), formData)
      );
      setShowEditor(false);
      setEditingTemplate(null);
      setFormData({ name: '', subject: '', bodyHtml: '', fromAddress: '' });
      loadTemplates();
    } catch (e) {
      console.error(e);
      alert('Failed to save template');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this template?')) return;
    try {
      await deleteTemplate(id);
      loadTemplates();
    } catch (e) {
      alert('Failed to delete');
    }
  };

  const editTemplate = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      subject: template.subject,
      bodyHtml: template.bodyHtml,
      fromAddress: template.fromAddress || ''
    });
    setShowEditor(true);
  };

  if (loading) return <div className="loading">Loading templates...</div>;

  return (
    <div className="email-templates-page">
      <div className="page-header">
        <h1>Email Templates</h1>
        <button className="btn btn-primary" onClick={() => setShowEditor(true)}>
          + New Template
        </button>
      </div>

      <div className="templates-grid">
        {templates.map(template => (
          <div key={template.id} className="template-card">
            <div className="template-header">
              <h3>{template.name}</h3>
              <button className="icon-btn" onClick={() => editTemplate(template)}>
                Edit
              </button>
              <button className="icon-btn danger" onClick={() => handleDelete(template.id)}>
                Delete
              </button>
            </div>
            <div className="template-preview">
              <div className="preview-subject">Subject: {template.subject}</div>
              <div className="preview-body" dangerouslySetInnerHTML={{ __html: template.bodyHtml.substring(0, 200) + (template.bodyHtml.length > 200 ? '...' : '') }} />
            </div>
          </div>
        ))}

        {templates.length === 0 && (
          <div className="empty-state">
            <p>No email templates yet. Create your first template.</p>
          </div>
        )}
      </div>

      {showEditor && (
        <div className="modal-overlay" onClick={() => setShowEditor(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editingTemplate ? 'Edit Template' : 'New Email Template'}</h2>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Template name"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Subject</label>
              <input
                type="text"
                value={formData.subject}
                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Email subject"
              />
            </div>
            <div className="form-group">
              <label>From Address (optional)</label>
              <input
                type="email"
                value={formData.fromAddress}
                onChange={e => setFormData({ ...formData, fromAddress: e.target.value })}
                placeholder="e.g., mail.yourevent.com"
              />
            </div>
            <div className="form-group">
              <label>Body (HTML)</label>
              <textarea
                value={formData.bodyHtml}
                onChange={e => setFormData({ ...formData, bodyHtml: e.target.value })}
                placeholder="Email body in HTML"
                rows={8}
                style={{ minHeight: '120px' }}
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowEditor(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>Save Template</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
