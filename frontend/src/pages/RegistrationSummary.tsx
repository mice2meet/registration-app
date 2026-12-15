import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getEvent, getForm, getTypes, createPaymentIntent, uploadFile } from '../api/client';
import { Event, Form, RegistrationType, Registration } from '../api/client';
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
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);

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
        // Create payment intent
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

  const handlePaymentSuccess = () => {
    // In real app, this would be called by Stripe webhook
    alert('Payment successful! Redirecting to confirmation...');
    navigate(`/event/${event?.id}/form/${form?.id}/confirmation?regId=${registration?.id}`);
  };

  const generateDynamicDocs = async () => {
    if (!event || !registration) return;
    setGeneratingDocs(true);
    try {
      // Generate certificate
      const certFile = await generateCertificate({
        eventName: event.name,
        attendeeName: answers['Full Name'] || 'Attendee',
        qrCodeUrl: await generateQR(`https://yourdomain.com/checkin/${registration.id}`),
        template: event.documentTemplates?.find(t => t.name === 'Certificate')?.contentHtml || ''
      });

      // Generate badge
      const badgeFile = await generateBadge({
        eventName: event.name,
        attendeeName: answers['Full Name'] || 'Attendee',
        details: Object.entries(answers).filter(([k]) => !['Full Name', 'Email', 'Terms', 'Privacy'].includes(k)).map(([k, v]) => `${k}: ${v}`).join('\n'),
        qrCodeUrl: await generateQR(`https://yourdomain.com/checkin/${registration.id}`)
      });

      // Upload to get URLs
      const [certUrl, badgeUrl] = await Promise.all([
        uploadFile(certFile),
        uploadFile(badgeFile)
      ]);

      setReceiptUrl(certUrl);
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
      await fetch('http://localhost:3001/api/emails/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          templateName: 'Confirmation',
          recipient: answers['Email'] || '',
          data: { registration, event, form, answers },
          attachments: [
            { url: receiptUrl, filename: 'certificate.pdf', type: 'application/pdf' },
            { url: badgeUrl, filename: 'badge.png', type: 'image/png' }
          ]
        })
      );
      alert('Confirmation email sent!');
    } catch (e) {
      alert('Failed to send email');
    }
  };

  if (loading) return <div className="loading">Loading registration summary...</div>;
  if (!registration || !event || !form) return <div className="error">Registration data not found</div>;

  const branding = event.brandingColors || {};
  const isPaid = type?.priceCents > 0 && registration?.paid;
  const totalAmount = type?.priceCents ? (type.priceCents / 100).toFixed(2) : '0.00';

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
              <span className="value">{type?.name}</span>
            </div>
            <div className="detail-item full-width">
              <span className="label">Your Answers</span>
              <div className="answers-list">
                {form.fields?.map(field => {
                  const answer = answers[field.id];
                  if (!answer) return null;
                  return (
                    <div key={field.id} className="answer-item">
                      <span className="answer-label">{field.label}:</span>
                      <span className="answer-value">{String(answer)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            {type?.priceCents > 0 && (
              <div className="detail-item full-width">
                <span className="label">Payment Status</span>
                <span className="value status {
                  registration.paid ? 'paid' : 'pending'
                }">
                  {registration.paid ? 'Paid ✓' : 'Pending Payment'}
                </span>
              </div>
            )}
          </div>
        </div>

        {paymentUrl && !registration.paid && (
          <div className="payment-section">
            <h2>Complete Payment</h2>
            <div className="payment-notice">
              <p>Complete your payment of ${totalAmount} to confirm your registration.</p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  // In real app, redirect to Stripe checkout
                  window.location.href = `/stripe/checkout?client_secret=${paymentUrl}&regId=${registration.id}`;
                }}
              >
                Pay Now
              </button>
            </div>
          </div>
        )}

        {isPaid && registration.paid && (
          <div className="documents-section">
            <h2>Your Confirmation</h2>
            <div className="confirmation-actions">
              {receiptUrl && (
                <div className="doc-item">
                  <span className="doc-icon">📄</span>
                  <span>Certificate & Receipt</span>
                  <button className="btn btn-secondary" onClick={() => window.open(receiptUrl)}>
                    Download
                  </button>
                </div>
              )}
              {badgeUrl && (
                <div className="doc-item">
                  <span className="doc-icon">🎫</span>
                  <span>Badge</span>
                  <button className="btn btn-secondary" onClick={() => window.open(badgeUrl)}>
                    Download
                  </button>
              )}
            </div>
          </div>
        )}

        <div className="summary-actions">
          <button
            className="btn btn-primary"
            onClick={sendConfirmationEmail}
            disabled={!answers.Email}
          >
            Send Confirmation Email
          </button>
          {!isPaid && (
            <button
              className="btn btn-secondary"
              onClick={() => generateDynamicDocs()}
              disabled={generatingDocs}
            >
              {generatingDocs ? 'Generating...' : 'Generate Certificate/Badge'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}