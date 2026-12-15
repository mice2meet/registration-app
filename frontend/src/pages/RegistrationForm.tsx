import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getForm, getEvent, getTypes, createRegistration, uploadFile } from '../api/clientDemo';
import { type Form, type Event, type RegistrationType, type FormField } from '../api/clientDemo';
import './RegistrationForm.css';

export function RegistrationForm() {
  const { eventId, formId } = useParams<{ eventId: string; formId: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<Form | null>(null);
  const [event, setEvent] = useState<Event | null>(null);
  const [types, setTypes] = useState<RegistrationType[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hiddenFieldIds, setHiddenFieldIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadData();
  }, [formId]);

  const loadData = async () => {
    if (!formId || !eventId) return;
    try {
      const [formData, eventData, typesData] = await Promise.all([
        getForm(parseInt(formId)),
        getEvent(parseInt(eventId)),
        getTypes(parseInt(eventId))
      ]);
      setForm(formData);
      setEvent(eventData);
      setTypes(typesData);
      if (typesData.length > 0) {
        setSelectedTypeId(typesData[0].id);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  // Evaluate conditional logic rules whenever answers change
  useEffect(() => {
    if (!form?.logicRules) return;
    const hidden = new Set<number>();

    // By default if rules exist, hide fields that are targets of thenShow
    const logicTargetIds = new Set<number>();
    form.logicRules.forEach(r => {
      if (r.rule?.thenShow) {
        r.rule.thenShow.forEach(id => logicTargetIds.add(id));
      }
    });

    // Start with logic targets hidden
    logicTargetIds.forEach(id => hidden.add(id));

    // Evaluate rules
    form.logicRules.forEach(ruleItem => {
      const rule = ruleItem.rule;
      if (!rule || !rule.if) return;
      const answerVal = answers[rule.if.fieldId];
      let matches = false;

      if (rule.if.operator === 'equals') {
        matches = String(answerVal || '').toLowerCase() === String(rule.if.value || '').toLowerCase();
      } else if (rule.if.operator === 'not_equals') {
        matches = String(answerVal || '').toLowerCase() !== String(rule.if.value || '').toLowerCase();
      } else if (rule.if.operator === 'contains') {
        matches = String(answerVal || '').toLowerCase().includes(String(rule.if.value || '').toLowerCase());
      } else if (rule.if.operator === 'not_contains') {
        !String(answerVal || '').toLowerCase().includes(String(rule.if.value || '').toLowerCase());
      }

      if (matches && rule.thenShow) {
        rule.thenShow.forEach(id => hidden.delete(id));
      }
    });

    setHiddenFieldIds(hidden);
  }, [answers, form]);

  const handleInputChange = (fieldId: number, value: any) => {
    setAnswers(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleFileUpload = async (fieldId: number, file: File) => {
    try {
      const result = await uploadFile(file);
      handleInputChange(fieldId, result.url);
    } catch (e) {
      alert('File upload failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTypeId || !formId) return;

    if (event?.privacyPolicy && !privacyAgreed) {
      alert('Please agree to the Privacy Policy');
      return;
    }
    if (event?.termsAndConditions && !termsAgreed) {
      alert('Please agree to the Terms & Conditions');
      return;
    }

    setSubmitting(true);
    try {
      const reg = await createRegistration({
        formId: parseInt(formId),
        typeId: selectedTypeId,
        answers,
      });

      // Save answers in sessionStorage for summary page
      sessionStorage.setItem(`registration_${reg.id}`, JSON.stringify({
        registration: reg,
        event,
        form,
        type: types.find(t => t.id === selectedTypeId),
        answers
      }));

      navigate(`/event/${eventId}/form/${formId}/summary?regId=${reg.id}`);
    } catch (e) {
      console.error(e);
      alert('Registration failed. Please try again.');
    }
    setSubmitting(false);
  };

  if (loading) return <div className="loading">Loading registration form...</div>;
  if (!form || !event) return <div className="error">Form or Event not found</div>;

  const branding = event.brandingColors || {};
  const formStyles = {
    fontFamily: branding.fontFamily === 'system' ? 'system-ui, sans-serif' : branding.fontFamily || 'inherit',
    backgroundColor: branding.background || '#f8fafc',
    color: branding.text || '#1e293b',
  };

  const selectedType = types.find(t => t.id === selectedTypeId);

  return (
    <div className="registration-page" style={formStyles}>
      <div className="registration-container">
        {event.brandingLogoUrl && (
          <div className="registration-logo">
            <img src={event.brandingLogoUrl} alt={event.name} />
          </div>
        )}

        <header className="registration-header">
          <h1>{event.name}</h1>
          <p className="form-subtitle">{form.name}</p>
        </header>

        <form onSubmit={handleSubmit} className="registration-form-card">
          {/* Registration Type Selector */}
          {types.length > 0 && (
            <div className="form-section">
              <h3>Select Registration Type</h3>
              <div className="type-options">
                {types.map(type => (
                  <label
                    key={type.id}
                    className={`type-card ${selectedTypeId === type.id ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="registrationType"
                      value={type.id}
                      checked={selectedTypeId === type.id}
                      onChange={() => setSelectedTypeId(type.id)}
                    />
                    <div className="type-card-info">
                      <span className="type-name">{type.name}</span>
                      <span className="type-price">
                        {type.priceCents === 0 ? 'Free' : `$${(type.priceCents / 100).toFixed(2)} ${type.currency}`}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Form Fields & Sections */}
          <div className="form-fields">
            {form.fields?.map(field => {
              if (hiddenFieldIds.has(field.id)) return null;

              let parsedOptions: string[] = [];
              if (field.optionsJson) {
                try { parsedOptions = JSON.parse(field.optionsJson); } catch {}
              }

              return (
                <div key={field.id} className="field-group">
                  <label className="field-label">
                    {field.label}
                    {field.required && <span className="required-star"> *</span>}
                  </label>

                  {field.type === 'TEXT' && (
                    <input
                      type="text"
                      className="form-control"
                      placeholder={field.placeholder || ''}
                      required={field.required}
                      value={answers[field.id] || ''}
                      onChange={e => handleInputChange(field.id, e.target.value)}
                    />
                  )}

                  {field.type === 'TEXTAREA' && (
                    <textarea
                      className="form-control"
                      placeholder={field.placeholder || ''}
                      required={field.required}
                      rows={4}
                      value={answers[field.id] || ''}
                      onChange={e => handleInputChange(field.id, e.target.value)}
                    />
                  )}

                  {field.type === 'SELECT' && (
                    <select
                      className="form-control"
                      required={field.required}
                      value={answers[field.id] || ''}
                      onChange={e => handleInputChange(field.id, e.target.value)}
                    >
                      <option value="">Select an option</option>
                      {parsedOptions.map((opt, i) => (
                        <option key={i} value={opt}>{opt}</option>
                      ))}
                    </select>
                  )}

                  {field.type === 'RADIO' && (
                    <div className="radio-group">
                      {parsedOptions.map((opt, i) => (
                        <label key={i} className="radio-label">
                          <input
                            type="radio"
                            name={`field_${field.id}`}
                            value={opt}
                            checked={answers[field.id] === opt}
                            onChange={() => handleInputChange(field.id, opt)}
                            required={field.required}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}

                  {field.type === 'CHECKBOX' && (
                    <div className="checkbox-group">
                      {parsedOptions.length > 0 ? (
                        parsedOptions.map((opt, i) => {
                          const currentVals: string[] = answers[field.id] || [];
                          return (
                            <label key={i} className="checkbox-label">
                              <input
                                type="checkbox"
                                value={opt}
                                checked={currentVals.includes(opt)}
                                onChange={e => {
                                  const updated = e.target.checked
                                    ? [...currentVals, opt]
                                    : currentVals.filter(v => v !== opt);
                                  handleInputChange(field.id, updated);
                                }}
                              />
                              {opt}
                            </label>
                          );
                        })
                      ) : (
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={!!answers[field.id]}
                            onChange={e => handleInputChange(field.id, e.target.checked)}
                            required={field.required}
                          />
                          {field.placeholder || 'Yes'}
                        </label>
                      )}
                    </div>
                  )}

                  {field.type === 'DATE' && (
                    <input
                      type="date"
                      className="form-control"
                      required={field.required}
                      value={answers[field.id] || ''}
                      onChange={e => handleInputChange(field.id, e.target.value)}
                    />
                  )}

                  {field.type === 'FILE' && (
                    <div className="file-input-wrapper">
                      <input
                        type="file"
                        className="form-control"
                        onChange={e => e.target.files?.[0] && handleFileUpload(field.id, e.target.files[0])}
                      />
                      {answers[field.id] && (
                        <span className="file-uploaded-msg">File uploaded</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Terms & Privacy */}
          {(event.privacyPolicy || event.termsAndConditions) && (
            <div className="legal-section">
              {event.privacyPolicy && (
                <label className="checkbox-label legal-label">
                  <input
                    type="checkbox"
                    checked={privacyAgreed}
                    onChange={e => setPrivacyAgreed(e.target.checked)}
                    required
                  />
                  I agree to the <a href="#privacy" onClick={(e) => { e.preventDefault(); alert(event.privacyPolicy); }}>Privacy Policy</a> *
                </label>
              )}

              {event.termsAndConditions && (
                <label className="checkbox-label legal-label">
                  <input
                    type="checkbox"
                    checked={termsAgreed}
                    onChange={e => setTermsAgreed(e.target.checked)}
                    required
                  />
                  I agree to the <a href="#terms" onClick={(e) => { e.preventDefault(); alert(event.termsAndConditions); }}>Terms & Conditions</a> *
                </label>
              )}
            </div>
          )}

          {/* Submit button */}
          <div className="form-submit">
            <button
              type="submit"
              className="submit-btn"
              disabled={submitting}
              style={{
                backgroundColor: branding.buttonBackground || '#2563eb',
                color: branding.buttonText || '#ffffff',
              }}
            >
              {submitting ? 'Processing...' : (selectedType && selectedType.priceCents > 0 ? `Continue to Payment ($${(selectedType.priceCents / 100).toFixed(2)})` : 'Submit Registration')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
