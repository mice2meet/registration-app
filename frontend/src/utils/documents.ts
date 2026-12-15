interface CertificateParams {
  eventName: string;
  attendeeName: string;
  qrCodeUrl: string;
  template: string;
}

export async function generateCertificate({ eventName, attendeeName, qrCodeUrl }: CertificateParams): Promise<File> {
  // Return a simple text-based certificate file for demo purposes
  // In production, use jsPDF or a server-side PDF generator
  const content = `Certificate of Participation\nThis certifies that ${attendeeName} has successfully registered for ${eventName}.`;
  return new File([content], `certificate-${attendeeName.replace(/\s/g, '_')}.txt`, { type: 'text/plain' });
}

interface BadgeParams {
  eventName: string;
  attendeeName: string;
  details: string;
  qrCodeUrl: string;
}

export async function generateBadge({ eventName, attendeeName, details }: BadgeParams): Promise<File> {
  const content = `Badge\n${eventName}\n${attendeeName}\n${details}`;
  return new File([content], `badge-${attendeeName.replace(/\s/g, '_')}.txt`, { type: 'text/plain' });
}

export async function generateQR(text: string): Promise<string> {
  // Returns a data URL QR code using a simple rendering approach
  // In production, import QRCode from 'qrcode' (works in browser via canvas)
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="100%" height="100%" fill="white"/><text x="50%" y="50%" font-family="Arial" font-size="16" fill="black" text-anchor="middle" dominant-baseline="middle">QR: ${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text></svg>`;
}

export default { generateCertificate, generateBadge, generateQR };
