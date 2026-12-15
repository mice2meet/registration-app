import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Plus, Trash2, GripVertical, Settings, Copy, Eye, ChevronDown, ChevronUp,
  Type, List, CheckSquare, Calendar, Image, Heading1, FileText
} from 'lucide-react';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent
} from '@dnd-kit/core';
import {
  SortableContext, sortableKeyboardCoordinates,
  verticalListSortingStrategy, useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getForm, updateForm, addField, updateField, deleteField, addLogicRule, deleteLogicRule, getEvent, uploadFile } from '../api/clientDemo';
import { type Form, type FormField, type LogicRule } from '../api/clientDemo';
import './FormBuilder.css';

// Draggable form element component
function DraggableElement({
  element,
  index,
  isField,
  onRemove,
  onEdit,
  onDuplicate
}: {
  element: any;
  index: number;
  isField: boolean;
  onRemove: (id: number) => void;
  onEdit: (id: number) => void;
  onDuplicate: (id: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: element.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'heading': return <Heading1 size={18} />;
      case 'image': return <Image size={18} />;
      case 'TEXT': return <Type size={18} />;
      case 'TEXTAREA': return <FileText size={18} />;
      case 'SELECT': return <List size={18} />;
      case 'MULTISELECT': return <CheckSquare size={18} />;
      case 'DATE': return <Calendar size={18} />;
      case 'FILE': return <FileText size={18} />;
      default: return <Type size={18} />;
    }
  };

  const getLabel = () => {
    if (isField) {
      const req = element.required ? ' *' : '';
      return `${element.label} (${element.type})${req}`;
    }
    if (element.type === 'heading') return element.content || 'Heading';
    if (element.type === 'image') return `Image: ${element.imageUrl ? 'Set' : 'Not set'}`;
    return element.type;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`draggable-element ${isField ? 'field-element' : 'section-element'} ${isDragging ? 'dragging' : ''}`}
    >
      <div className="drag-handle" {...attributes} {...listeners}>
        <GripVertical size={20} />
      </div>
      <div className="element-content">
        <span className="element-icon">{getIcon(isField ? element.type : element.type)}</span>
        <span className="element-label">{getLabel()}</span>
      </div>
      <div className="element-actions">
        <button className="icon-btn" onClick={() => onEdit(element.id)} title="Edit">
          <Settings size={16} />
        </button>
        <button className="icon-btn" onClick={() => onDuplicate(element.id)} title="Duplicate">
          <Copy size={16} />
        </button>
        <button className="icon-btn danger" onClick={() => onRemove(element.id)} title="Delete">
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

// Field editor modal
function FieldEditor({
  field,
  onSave,
  onCancel
}: {
  field: FormField | null;
  onSave: (data: Partial<FormField>) => void;
  onCancel: () => void;
}) {
  const [label, setLabel] = useState('');
  const [type, setType] = useState<'TEXT' | 'TEXTAREA' | 'SELECT' | 'MULTISELECT' | 'CHECKBOX' | 'RADIO' | 'DATE' | 'FILE'>('TEXT');
  const [required, setRequired] = useState(false);
  const [placeholder, setPlaceholder] = useState('');
  const [options, setOptions] = useState<string[]>(['']);

  useEffect(() => {
    if (field) {
      setLabel(field.label);
      setType(field.type);
      setRequired(field.required);
      setPlaceholder(field.placeholder || '');
      if (field.optionsJson) {
        try { setOptions(JSON.parse(field.optionsJson)); } catch { setOptions(['']); }
      }
    }
  }, [field]);

  const handleSave = () => {
    const data: Partial<FormField> = { label, type, required, placeholder };
    if (['SELECT', 'MULTISELECT', 'RADIO', 'CHECKBOX'].includes(type)) {
      data.optionsJson = JSON.stringify(options.filter(o => o.trim()));
    }
    onSave(data);
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <h2>{field ? 'Edit Field' : 'Add New Field'}</h2>

        <div className="form-group">
          <label>Label</label>
          <input
            type="text"
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="Field label"
            autoFocus
          />
        </div>

        <div className="form-group">
          <label>Type</label>
          <select value={type} onChange={e => setType(e.target.value as any)}>
            <option value="TEXT">Short Text</option>
            <option value="TEXTAREA">Long Text</option>
            <option value="SELECT">Dropdown</option>
            <option value="MULTISELECT">Multi-select</option>
            <option value="CHECKBOX">Checkbox</option>
            <option value="RADIO">Radio Buttons</option>
            <option value="DATE">Date Picker</option>
            <option value="FILE">File Upload</option>
          </select>
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              checked={required}
              onChange={e => setRequired(e.target.checked)}
            />
            Required
          </label>
        </div>

        <div className="form-group">
          <label>Placeholder</label>
          <input
            type="text"
            value={placeholder}
            onChange={e => setPlaceholder(e.target.value)}
            placeholder="Placeholder text"
          />
        </div>

        {['SELECT', 'MULTISELECT', 'RADIO', 'CHECKBOX'].includes(type) && (
          <div className="form-group">
            <label>Options</label>
            <div className="options-list">
              {options.map((opt, i) => (
                <div key={i} className="option-row">
                  <input
                    type="text"
                    value={opt}
                    onChange={e => {
                      const newOpts = [...options];
                      newOpts[i] = e.target.value;
                      setOptions(newOpts);
                    }}
                    placeholder={`Option ${i + 1}`}
                  />
                  <button className="icon-btn" onClick={() => {
                    const newOpts = options.filter((_, idx) => idx !== i);
                    setOptions(newOpts);
                  }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button className="btn btn-secondary btn-sm" onClick={() => setOptions([...options, ''])}>
                <Plus size={16} /> Add Option
              </button>
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!label.trim()}>
            {field ? 'Save Changes' : 'Add Field'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Logic rule editor
function LogicEditor({
  rule,
  fields,
  onSave,
  onCancel
}: {
  rule: LogicRule | null;
  fields: FormField[];
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [ifFieldId, setIfFieldId] = useState<number | ''>('');
  const [operator, setOperator] = useState<'equals' | 'not_equals' | 'contains' | 'not_contains'>('equals');
  const [value, setValue] = useState('');
  const [thenShowIds, setThenShowIds] = useState<number[]>([]);

  useEffect(() => {
    if (rule?.rule) {
      setIfFieldId(rule.rule.if.fieldId);
      setOperator(rule.rule.if.operator);
      setValue(rule.rule.if.value);
      setThenShowIds(rule.rule.thenShow);
    }
  }, [rule]);

  const handleSave = () => {
    if (!ifFieldId) return;
    onSave({
      if: { fieldId: Number(ifFieldId), operator, value },
      thenShow: thenShowIds
    });
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <h2>{rule ? 'Edit Logic Rule' : 'Add Logic Rule'}</h2>
        <p className="logic-desc">Show fields based on answers to other fields.</p>

        <div className="logic-builder">
          <div className="logic-row">
            <span className="logic-label">IF</span>
            <select
              value={ifFieldId}
              onChange={e => setIfFieldId(Number(e.target.value))}
              className="logic-select"
            >
              <option value="">Select a field</option>
              {fields.filter(f => ['SELECT', 'RADIO', 'CHECKBOX', 'TEXT'].includes(f.type)).map(f => (
                <option key={f.id} value={f.id}>{f.label}</option>
              ))}
            </select>
            <select
              value={operator}
              onChange={e => setOperator(e.target.value as any)}
              className="logic-select"
            >
              <option value="equals">equals</option>
              <option value="not_equals">does not equal</option>
              <option value="contains">contains</option>
              <option value="not_contains">does not contain</option>
            </select>
            <input
              type="text"
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder="Value"
              className="logic-input"
            />
          </div>

          <div className="logic-row">
            <span className="logic-label">THEN SHOW</span>
            <div className="then-show-options">
              {fields.filter(f => f.id !== Number(ifFieldId)).map(f => (
                <label key={f.id} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={thenShowIds.includes(f.id)}
                    onChange={e => {
                      if (e.target.checked) setThenShowIds([...thenShowIds, f.id]);
                      else setThenShowIds(thenShowIds.filter(id => id !== f.id));
                    }}
                  />
                  {f.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!ifFieldId || thenShowIds.length === 0}>
            {rule ? 'Save Changes' : 'Add Rule'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Section editor (heading/image)
function SectionEditor({
  section,
  onSave,
  onCancel
}: {
  section: any;
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [type, setType] = useState<'heading' | 'image'>('heading');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (section) {
      setType(section.type);
      setContent(section.content || '');
      setImageUrl(section.imageUrl || '');
    }
  }, [section]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setUploading(true);
    try {
      const result = await uploadFile(file);
      setImageUrl(result.url);
    } catch (err) {
      alert('Failed to upload image');
    }
    setUploading(false);
  };

  const handleSave = () => {
    if (type === 'heading' && !content.trim()) return;
    if (type === 'image' && !imageUrl) return;
    onSave({ type, content, imageUrl });
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <h2>{section ? 'Edit Section' : 'Add Section'}</h2>

        <div className="form-group">
          <label>Type</label>
          <select value={type} onChange={e => setType(e.target.value as any)}>
            <option value="heading">Heading</option>
            <option value="image">Image</option>
          </select>
        </div>

        {type === 'heading' && (
          <div className="form-group">
            <label>Heading Text</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Enter heading text"
              rows={3}
            />
          </div>
        )}

        {type === 'image' && (
          <div className="form-group">
            <label>Image</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
            {imageUrl && (
              <div className="image-preview">
                <img src={imageUrl} alt="Preview" />
                <button className="icon-btn danger" onClick={() => { setImageUrl(''); setImageFile(null); }}>
                  <Trash2 size={16} />
                </button>
              </div>
            )}
            {uploading && <span>Uploading...</span>}
          </div>
        )}

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={(type === 'heading' && !content.trim()) || (type === 'image' && !imageUrl)}>
            {section ? 'Save Changes' : 'Add Section'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FormBuilder() {
  const { eventId, formId } = useParams<{ eventId: string; formId: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<Form | null>(null);
  const [elements, setElements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showFieldEditor, setShowFieldEditor] = useState<{field: FormField | null, index: number} | null>(null);
  const [showSectionEditor, setShowSectionEditor] = useState<{section: any, index: number} | null>(null);
  const [showLogicEditor, setShowLogicEditor] = useState<LogicRule | null>(null);
  const [event, setEvent] = useState<any>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    loadData();
  }, [formId]);

  const loadData = async () => {
    if (!formId) return;
    try {
      const [formData, eventData] = await Promise.all([
        getForm(parseInt(formId)),
        getEvent(parseInt(eventId!))
      ]);
      setForm(formData);
      setEvent(eventData);
      // Build elements array from layout or fields
      if (formData.layout?.sections) {
        setElements(formData.layout.sections);
      } else {
        // Convert fields to elements
        setElements(formData.fields?.map((f, i) => ({ ...f, _isField: true, _index: i })) || []);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const saveLayout = async () => {
    if (!formId) return;
    setSaving(true);
    try {
      const sections = elements.map((el, i) => ({ ...el, _index: i }));
      await updateForm(parseInt(formId), { layoutJson: JSON.stringify({ sections }) });
      alert('Form saved!');
    } catch (e) {
      alert('Failed to save');
    }
    setSaving(false);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setElements(items => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        const newItems = [...items];
        const [removed] = newItems.splice(oldIndex, 1);
        newItems.splice(newIndex, 0, removed);
        return newItems;
      });
    }
  };

  const addFieldElement = () => {
    setShowFieldEditor({ field: null, index: elements.length });
  };

  const addSectionElement = () => {
    setShowSectionEditor({ section: null, index: elements.length });
  };

  const editElement = (id: number) => {
    const el = elements.find(e => e.id === id);
    if (!el) return;
    if (el._isField) {
      setShowFieldEditor({ field: el, index: elements.indexOf(el) });
    } else {
      setShowSectionEditor({ section: el, index: elements.indexOf(el) });
    }
  };

  const duplicateElement = (id: number) => {
    const el = elements.find(e => e.id === id);
    if (!el) return;
    const newEl = { ...el, id: Date.now(), label: el.label + ' (copy)' };
    setElements([...elements.slice(0, elements.indexOf(el) + 1), newEl, ...elements.slice(elements.indexOf(el) + 1)]);
  };

  const removeElement = (id: number) => {
    if (!confirm('Remove this element?')) return;
    setElements(elements.filter(e => e.id !== id));
  };

  const saveField = async (data: Partial<FormField>) => {
    if (!formId) return;
    const { field, index } = showFieldEditor!;
    setShowFieldEditor(null);
    try {
      if (field) {
        await updateField(parseInt(formId), field.id, data);
      } else {
        await addField(parseInt(formId), { ...data, order: index });
      }
      loadData();
    } catch (e) {
      alert('Failed to save field');
    }
  };

  const saveSection = (data: any) => {
    const { section, index } = showSectionEditor!;
    setShowSectionEditor(null);
    const newSection = { ...data, id: section?.id || Date.now(), _isField: false };
    if (section) {
      setElements(elements.map((e, i) => i === index ? newSection : e));
    } else {
      setElements([...elements.slice(0, index), newSection, ...elements.slice(index)]);
    }
  };

  const saveLogic = async (data: any) => {
    if (!formId) return;
    setShowLogicEditor(null);
    try {
      if (showLogicEditor) {
        // Update logic rule would need a PUT endpoint
        await addLogicRule(parseInt(formId), data); // For now, just add new
      } else {
        await addLogicRule(parseInt(formId), data);
      }
      loadData();
    } catch (e) {
      alert('Failed to save logic');
    }
  };

  if (loading) return <div className="loading">Loading form...</div>;
  if (!form) return <div className="error">Form not found</div>;

  return (
    <div className="form-builder-page">
      <div className="builder-header">
        <div>
          <h1>{form.name}</h1>
          <p className="builder-subtitle">Drag and drop to build your registration form</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => navigate(`/event/${eventId}/form/${formId}/register`)}>
            <Eye size={16} /> Preview
          </button>
          <button className="btn btn-primary" onClick={saveLayout} disabled={saving}>
            {saving ? 'Saving...' : 'Save Form'}
          </button>
        </div>
      </div>

      <div className="builder-layout">
        {/* Left: Canvas */}
        <div className="canvas-panel">
          <div className="canvas-header">
            <h2>Form Canvas</h2>
            <div className="add-buttons">
              <button className="btn btn-outline" onClick={addSectionElement}>
                <Heading1 size={16} /> Heading
              </button>
              <button className="btn btn-outline" onClick={addSectionElement}>
                <Image size={16} /> Image
              </button>
              <button className="btn btn-primary" onClick={addFieldElement}>
                <Plus size={16} /> Add Field
              </button>
            </div>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={elements.map(e => e.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="canvas">
                {elements.length === 0 && (
                  <div className="canvas-empty">
                    <p>Drag elements here or click "Add Field" to start building</p>
                  </div>
                )}
                {elements.map((element, index) => (
                  <DraggableElement
                    key={element.id}
                    element={element}
                    index={index}
                    isField={element._isField}
                    onRemove={removeElement}
                    onEdit={editElement}
                    onDuplicate={duplicateElement}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        {/* Right: Settings/Properties */}
        <div className="properties-panel">
          <div className="panel-section">
            <h3>Form Settings</h3>
            <div className="form-group">
              <label>Form Name</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({...form!, name: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Privacy Policy Required</label>
              <input type="checkbox" checked={event?.privacyPolicy} onChange={() => {}} />
            </div>
            <div className="form-group">
              <label>Terms & Conditions Required</label>
              <input type="checkbox" checked={event?.termsAndConditions} onChange={() => {}} />
            </div>
          </div>

          <div className="panel-section">
            <h3>Conditional Logic</h3>
            <p className="logic-hint">Show/hide fields based on answers</p>
            <button className="btn btn-outline" onClick={() => setShowLogicEditor(null)}>
              <Plus size={16} /> Add Logic Rule
            </button>
            {form.logicRules?.map(rule => (
              <div key={rule.id} className="logic-rule-item">
                <div className="logic-rule-text">
                  IF <strong>{form.fields?.find(f => f.id === rule.rule.if.fieldId)?.label || 'field'}</strong>
                  {rule.rule.if.operator} <strong>"{rule.rule.if.value}"</strong>
                  THEN SHOW {rule.rule.thenShow.map(id => form.fields?.find(f => f.id === id)?.label).join(', ')}
                </div>
                <div className="logic-rule-actions">
                  <button className="icon-btn" onClick={() => setShowLogicEditor(rule)}>
                    <Settings size={14} />
                  </button>
                  <button className="icon-btn danger" onClick={() => deleteLogicRule(parseInt(formId!), rule.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
            {(!form.logicRules?.length) && <p className="empty">No logic rules yet</p>}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showFieldEditor && (
        <FieldEditor
          field={showFieldEditor.field}
          onSave={saveField}
          onCancel={() => setShowFieldEditor(null)}
        />
      )}

      {showSectionEditor && (
        <SectionEditor
          section={showSectionEditor.section}
          onSave={saveSection}
          onCancel={() => setShowSectionEditor(null)}
        />
      )}

      {showLogicEditor !== undefined && (
        <LogicEditor
          rule={showLogicEditor}
          fields={form.fields || []}
          onSave={saveLogic}
          onCancel={() => setShowLogicEditor(undefined)}
        />
      )}
    </div>
  );
}
