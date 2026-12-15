import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPaymentIntent, uploadFile } from '../api/clientDemo';
import { type Event, type Form, type RegistrationType, type Registration } from '../api/clientDemo';
import { generateCertificate, generateBadge, generateQR } from '../utils/documents';
import './RegistrationSummary.css';

export function RegistrationSummary() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const regId = searchParams.get('regId');
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [event, setEvent] = useState<Event | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [type, setType] = useState<RegistrationType | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [generatingDocs, setGeneratingDocs] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [certificateUrl, setCertificateUrl] = useState<string | null>(null);
  const [badgeUrl, setBadgeUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!regId) {
      navigate('/');
      return;
    }
    loadData();
  }, [regId]);

  const loadData = async () => {
    try {
      const stored = sessionStorage.getItem(`registration_${regId}`);
      if (!stored) throw new Error('Registration data not found');

      const { registration: reg, event: ev, form: fm, type: typ, answers: ans } = JSON.parse(stored);
      setRegistration(reg);
      setEvent(ev);
      setForm(fm);
      setType(typ);
      setAnswers(ans);

      if (typ?.priceCents > 0 && !reg?.paid) {
        const intent = await createPaymentIntent({
          amount: typ.priceCents,
          currency: typ.currency || 'USD',
          metadata: { registrationId: reg.id }
        });
        setPaymentUrl(intent.clientSecret);
      }
    } catch (e) {
      console.error(e);
      alert('Registration data not found');
      navigate('/');
    }
    setLoading(false);
  };

  const generateDynamicDocs = async () => {
    if (!event || !registration) return;
    setGeneratingDocs(true);
    try {
      const name = answers['Full Name'] || Object.values(answers)[0] || 'Attendee';
      const qrUrl = await generateQR(`https://example.com/checkin/${registration.id}`);

      const certFile = await generateCertificate({
        eventName: event.name,
        attendeeName: String(name),
        qrCodeUrl: qrUrl,
        template: '',
      });

      const badgeFile = await generateBadge({
        eventName: event.name,
        attendeeName: String(name),
        details: Object.entries(answers).map(([k, v]) => `${k}: ${v}`).join('\n'),
        qrCodeUrl: qrUrl,
      });

      const [certResult, badgeResult] = await Promise.all([
        uploadFile(certFile),
        uploadFile(badgeFile),
      ]);

      setCertificateUrl(certResult.url);
      setBadgeUrl(badgeResult.url);
      alert('Certificate and badge generated!');
    } catch (e) {
      console.error(e);
      alert('Failed to generate documents');
    }
    setGeneratingDocs(false);
  };

  const sendConfirmationEmail = async () => {
    if (!event || !registration) return;
    try {
      // Mock sending email in demo mode
      console.log('Demo mode: Sending email', {
        to: answers['Email'] || '',
        template: 'Confirmation',
        data: { registration, event, form, answers }
      });
      alert('Confirmation email sent (demo mode)!');
    } catch (e) {
      alert('Failed to send email');
    }
  };

  if (loading) return <div className="loading">Loading registration summary...</div>;
  if (!registration || !event || !form) return <div className="error">Registration data not found</div>;

  const branding = event.brandingColors || ({} as any);
  const isPaid = Boolean(type?.priceCents && type.priceCents > 0 && registration?.paid);
  const needsPayment = Boolean(type?.priceCents && type.priceCents > 0 && !registration?.paid);
  const totalAmount = type?.priceCents ? (type.priceCents / 100).toFixed(2) : '0.00';
  const statusClass = registration.paid ? 'paid' : 'pending';

  return (
    <div className="summary-page" style={{ backgroundColor: branding.background || '#f8fafc' }}>
      <div className="summary-container">
        {event.brandingLogoUrl && (
          <div className="summary-logo">
            <img src={event.brandingLogoUrl} alt={event.name} />
          </div>
        )}

        <header className="summary-header">
          <h1>Registration Summary</h1>
          <p>Event: {event.name}</p>
        </header>

        <div className="summary-card">
          <h2>Your Registration Details</h2>
          <div className="details-grid">
            <div className="detail-item">
              <span className="label">Registration ID</span>
              <span className="value">{registration.id}</span>
            </div>
            <div className="detail-item">
              <span className="label">Type</span>
              <span className="value">{type?.name || 'â€”'}</span>
            </div>
            <div className="detail-item full-width">
              <span className="label">Your Answers</span>
              <div className="answers-list">
                {form.fields?.map(field => {
                  const answer = answers[field.id] ?? answers[String(field.id)];
                  if (answer === undefined || answer === null || answer === '') return null;
                  return (
                    <div key={field.id} className="answer-item">
                      <span className="answer-label">{field.label}:</span>
                      <span className="answer-value">{String(answer)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            {type?.priceCents ? (
              <div className="detail-item full-width">
                <span className="label">Payment Status</span>
                <span className={`value status ${statusClass}`}>
                  {registration.paid ? 'Paid âœ“' : 'Pending Payment'}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {needsPayment && (
          <div className="payment-section">
            <h2>Complete Payment</h2>
            <div className="payment-notice">
              <p>Complete your payment of ${totalAmount} to confirm your registration.</p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  handlePaymentSuccess();
                }}
              >
                Pay Now
              </button>
              {paymentUrl ? <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 8 }}>Payment intent: {paymentUrl}</p> : null}
            </div>
          </div>
        )}

        {isPaid && (
          <div className="documents-section">
            <h2>Your Confirmation</h2>
            <div className="confirmation-actions">
              {certificateUrl && (
                <div className="doc-item">
                  <span>Certificate &amp; Receipt</span>
                  <button className="btn btn-secondary" onClick={() => window.open(certificateUrl, '_blank')}>
                    Download
                  </button>
                </div>
              )}
              {badgeUrl && (
                <div className="doc-item">
                  <span>Badge</span>
                  <button className="btn btn-secondary" onClick={() => window.open(badgeUrl, '_blank')}>
                    Download
                  </button>
                </div>
              )}
              {!certificateUrl && !badgeUrl && <p>Documents will appear here after generation.</p>}
            </div>
          </div>
        )}

        <div className="summary-actions">
          <button className="btn btn-primary" onClick={sendConfirmationEmail} disabled={!answers['Email']}>
            Send Confirmation Email
          </button>
          <button className="btn btn-secondary" onClick={generateDynamicDocs} disabled={generatingDocs}>
            {generatingDocs ? 'Generating...' : 'Generate Certificate / Badge'}
          </button>
        </div>
      </div>
    </div>
  );

  function handlePaymentSuccess() {
    alert('Payment received (demo). In production this connects to Stripe.');
  }
}

