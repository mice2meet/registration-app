import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDocTemplates, createDocTemplate, updateDocTemplate, deleteDocTemplate, uploadFile } from '../api/clientDemo';
import { type DocumentTemplate } from '../api/clientDemo';
import './DocTemplates.css';

export function DocTemplates() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<DocumentTemplate | null>(null);
  const [formData, setFormData] = useState({ name: '', contentHtml: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;
    loadTemplates();
  }, [eventId]);

  const loadTemplates = async () => {
    try {
      const data = await getDocTemplates(parseInt(eventId));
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
        ? updateDocTemplate(editingTemplate.id, formData)
        : createDocTemplate(parseInt(eventId), formData)
      );
      setShowEditor(false);
      setEditingTemplate(null);
      setFormData({ name: '', contentHtml: '' });
      loadTemplates();
    } catch (e) {
      console.error(e);
      alert('Failed to save template');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this template?')) return;
    try {
      await deleteDocTemplate(id);
      loadTemplates();
    } catch (e) {
      alert('Failed to delete');
    }
  };

  const editTemplate = (template: DocumentTemplate) => {
    setEditingTemplate(template);
    setFormData({ name: template.name, contentHtml: template.contentHtml });
    setShowEditor(true);
  };

  if (loading) return <div className="loading">Loading templates...</div>;

  return (
    <div className="doc-templates-page">
      <div className="page-header">
        <h1>Documents & Certificates</h1>
        <button className="btn btn-primary" onClick={() => setShowEditor(true)}>
          + New Document Template
        </button>
      </div>

      <div className="templates-grid">
        {templates.map(template => (
          <div key={template.id} class_name="template-card">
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
              <div className="preview-content" dangerouslySetInnerHTML={{ __html: template.contentHtml.substring(0, 200) + (template.contentHtml.length > 200 ? '...' : '') }} />
            </div>
          </div>
        ))}

        {templates.length === 0 && (
          <div className="empty-state">
            <p>No document templates yet. Create your first template.</p>
          </div>
        )}
      </div>

      {showEditor && (
        <div className="modal-overlay" onClick={() => setShowEditor(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editingTemplate ? 'Edit Document Template' : 'New Document Template'}</h2>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Template name (e.g., Certificate)"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Content (HTML)</label>
              <textarea
                value={formData.contentHtml}
                onChange={e => setFormData({ ...formData, contentHtml: e.target.value })}
                placeholder="Document template in HTML with placeholders like {{name}}, {{event}}"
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
