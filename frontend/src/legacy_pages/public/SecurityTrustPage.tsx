'use client';

import { Link } from 'react-router-dom';
import {
  ShieldCheck, Lock, Eye, Server, AlertTriangle,
  KeyRound, UserCheck, Bell, Mail, RefreshCw
} from 'lucide-react';

const sectionStyle: React.CSSProperties = {
  marginTop: '2rem',
  marginBottom: '1rem',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  fontSize: '1.1rem',
  fontWeight: 700,
  color: '#1a1a2e',
};

const badgeStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.4rem',
  background: '#e6f7f8',
  color: '#00838f',
  border: '1px solid #b2e8ec',
  borderRadius: '999px',
  padding: '0.3rem 0.85rem',
  fontSize: '0.8rem',
  fontWeight: 700,
  letterSpacing: '0.02em',
};

const cardStyle: React.CSSProperties = {
  background: '#f8fffe',
  border: '1px solid #d0f0f3',
  borderRadius: '10px',
  padding: '1.25rem 1.5rem',
  marginBottom: '1rem',
};

export default function SecurityTrustPage() {
  const lastUpdated = 'October 29, 2026';

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Security &amp; Trust</h1>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item">/</li>
            <li className="breadcrumb-item active">Security &amp; Trust</li>
          </ol>
        </div>
      </div>

      <section className="section-py">
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{
            background: 'var(--color-surface, #ffffff)',
            borderRadius: '12px',
            border: '1px solid var(--color-border, #e9ecef)',
            padding: '2.5rem',
            boxShadow: '0 4px 20px rgba(0,0,0,0.04)'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: '#00a7b5' }}>
              <ShieldCheck size={28} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Trust &amp; Safety Center
              </span>
            </div>
            <p style={{ color: '#6c757d', fontSize: '0.9375rem', marginBottom: '0.5rem' }}>
              Last Updated: <strong>{lastUpdated}</strong>
            </p>
            <p style={{ marginBottom: '2rem', fontSize: '1rem', color: '#444' }}>
              Security is core to CareerLift. Job seekers trust us with their resumes and career ambitions. 
              Employers trust us with their hiring pipelines. This page explains how we protect everyone on our platform.
            </p>

            {/* Trust badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '2.5rem' }}>
              <span style={badgeStyle}><ShieldCheck size={14} /> HTTPS / TLS 1.3</span>
              <span style={badgeStyle}><Lock size={14} /> Bcrypt Password Hashing</span>
              <span style={badgeStyle}><KeyRound size={14} /> JWT Auth Tokens</span>
              <span style={badgeStyle}><UserCheck size={14} /> Employer Verification</span>
              <span style={badgeStyle}><Eye size={14} /> GDPR &amp; CCPA Compliant</span>
              <span style={badgeStyle}><Server size={14} /> SOC 2 Hosting Partners</span>
            </div>

            <div style={{ color: '#2b2d42', lineHeight: 1.8, fontSize: '1rem' }}>

              {/* 1. Encryption */}
              <h3 style={sectionStyle}><Lock size={20} color="#00a7b5" /> 1. Data Encryption &amp; Secure Transmission</h3>
              <div style={cardStyle}>
                <ul style={{ paddingLeft: '1.5rem', margin: 0 }}>
                  <li><strong>In Transit:</strong> All data between your browser and CareerLift servers is encrypted using TLS 1.3 (HTTPS). HTTP connections are automatically redirected to HTTPS.</li>
                  <li><strong>At Rest:</strong> Sensitive data fields including passwords and authentication tokens are encrypted at the database level. Passwords are hashed using bcrypt with per-user salts — we never store plain-text passwords.</li>
                  <li><strong>Resume &amp; Document Storage:</strong> Uploaded resumes and documents are stored in access-controlled cloud storage with server-side encryption (AES-256).</li>
                </ul>
              </div>

              {/* 2. Authentication */}
              <h3 style={sectionStyle}><KeyRound size={20} color="#00a7b5" /> 2. Authentication &amp; Access Control</h3>
              <div style={cardStyle}>
                <ul style={{ paddingLeft: '1.5rem', margin: 0 }}>
                  <li><strong>JWT Tokens:</strong> Session management uses short-lived JSON Web Tokens (JWT) with automatic expiry and rotation. Tokens are invalidated on logout.</li>
                  <li><strong>Google OAuth 2.0:</strong> When you sign in with Google, CareerLift never sees your Google password. We only receive your name, email, and profile picture via OAuth.</li>
                  <li><strong>Rate Limiting:</strong> Login endpoints are rate-limited to prevent brute-force attacks. After multiple failed attempts, temporary lockout is enforced.</li>
                  <li><strong>Role-Based Access:</strong> Job seekers, employers, and admins have strictly separated permissions. Employers cannot access seeker data beyond submitted applications. Admins undergo additional verification.</li>
                </ul>
              </div>

              {/* 3. Employer Verification */}
              <h3 style={sectionStyle}><UserCheck size={20} color="#00a7b5" /> 3. Employer &amp; Job Posting Verification</h3>
              <p>
                Fake job listings are a serious problem in the industry. CareerLift takes a multi-layered approach to preventing fraudulent postings:
              </p>
              <div style={cardStyle}>
                <ul style={{ paddingLeft: '1.5rem', margin: 0 }}>
                  <li><strong>Business Email Verification:</strong> Employers must register with a business domain email (e.g., @company.com). Personal email addresses (Gmail, Yahoo, etc.) trigger additional review for employer accounts.</li>
                  <li><strong>Company Website Validation:</strong> Employer company website URLs are verified during registration.</li>
                  <li><strong>Manual Review:</strong> CareerLift's trust team reviews flagged employer accounts and job postings. Suspicious accounts are suspended pending investigation.</li>
                  <li><strong>Zero Fee Policy:</strong> Any job posting requiring upfront payment from candidates is an automatic violation and results in immediate removal and account ban.</li>
                  <li><strong>SB 1162 Pay Transparency:</strong> All applicable US job postings must include salary ranges in compliance with California law. Postings without salary ranges in covered jurisdictions are flagged.</li>
                  <li><strong>User Reporting:</strong> Job seekers can report suspicious listings directly from any job detail page. Reports are reviewed within 24 hours.</li>
                </ul>
              </div>

              {/* 4. Infrastructure */}
              <h3 style={sectionStyle}><Server size={20} color="#00a7b5" /> 4. Infrastructure &amp; Hosting Security</h3>
              <div style={cardStyle}>
                <ul style={{ paddingLeft: '1.5rem', margin: 0 }}>
                  <li><strong>Cloud Hosting:</strong> CareerLift is hosted on industry-leading cloud infrastructure providers that maintain SOC 2 Type II, ISO 27001, and PCI DSS certifications.</li>
                  <li><strong>DDoS Protection:</strong> Our infrastructure includes DDoS mitigation at the network and application layer.</li>
                  <li><strong>Firewall &amp; WAF:</strong> A Web Application Firewall (WAF) monitors and filters malicious traffic patterns including SQL injection, XSS, and CSRF attacks.</li>
                  <li><strong>Regular Backups:</strong> Database backups are performed daily with point-in-time recovery capability. Backup data is encrypted and stored in geographically separate locations.</li>
                  <li><strong>Dependency Monitoring:</strong> We regularly scan our software dependencies for known vulnerabilities using automated security tooling.</li>
                </ul>
              </div>

              {/* 5. Your Account Security */}
              <h3 style={sectionStyle}><Eye size={20} color="#00a7b5" /> 5. How You Can Secure Your Account</h3>
              <p>While we work hard on security, you also play an important role:</p>
              <div style={cardStyle}>
                <ul style={{ paddingLeft: '1.5rem', margin: 0 }}>
                  <li>Use a <strong>strong, unique password</strong> of at least 12 characters including uppercase, lowercase, numbers, and symbols.</li>
                  <li>Do not reuse your CareerLift password on other websites.</li>
                  <li>Always log out from shared or public computers.</li>
                  <li>Be cautious of phishing emails pretending to be from CareerLift. We will never ask for your password via email.</li>
                  <li>If you receive suspicious messages from "employers" asking for personal financial details, bank information, or upfront payments — report them immediately and do not engage.</li>
                  <li>Keep your registered email address up to date so you can receive security alerts.</li>
                </ul>
              </div>

              {/* 6. Spotting Fake Jobs */}
              <h3 style={sectionStyle}><AlertTriangle size={20} color="#00a7b5" /> 6. How to Spot Fraudulent Job Listings</h3>
              <p>Be alert to these warning signs of fake or scam job postings:</p>
              <div style={{ background: '#fff8f0', border: '1px solid #fde0b5', borderRadius: '10px', padding: '1.25rem 1.5rem', marginBottom: '1rem' }}>
                <ul style={{ paddingLeft: '1.5rem', margin: 0, color: '#6b3a00' }}>
                  <li>The job asks you to pay money upfront for training, equipment, or background checks.</li>
                  <li>Salary offered is unrealistically high for the role or experience level.</li>
                  <li>The recruiter contacts you via personal WhatsApp/Telegram rather than official email.</li>
                  <li>The job description is vague, poorly written, or copy-pasted.</li>
                  <li>The employer asks for your Aadhaar card, Social Security Number, bank account, or identity documents before a formal offer letter.</li>
                  <li>The company does not appear in a basic Google search or has no verifiable online presence.</li>
                  <li>You are offered the job without any interview or assessment process.</li>
                </ul>
              </div>
              <p>
                <strong>If you spot a suspicious listing on CareerLift, please report it immediately:</strong>{' '}
                <a href="mailto:trust@careerlift.io" style={{ color: '#00a7b5', fontWeight: 600 }}>trust@careerlift.io</a>
              </p>

              {/* 7. Data Privacy */}
              <h3 style={sectionStyle}><ShieldCheck size={20} color="#00a7b5" /> 7. Data Privacy &amp; Compliance</h3>
              <div style={cardStyle}>
                <ul style={{ paddingLeft: '1.5rem', margin: 0 }}>
                  <li><strong>GDPR (EU):</strong> We comply with the General Data Protection Regulation. EU residents may request access, correction, portability, or deletion of their data.</li>
                  <li><strong>CCPA (California):</strong> California residents have the right to know what personal data we collect and to opt out of data sharing. We do not sell personal information.</li>
                  <li><strong>Google AdSense:</strong> We use Google AdSense for advertising. Google may use cookies to personalise ads. See our <Link to="/privacy-policy" style={{ color: '#00a7b5' }}>Privacy Policy</Link> for full details on opt-out options.</li>
                  <li><strong>Data Minimisation:</strong> We collect only the data necessary to provide the Service. You can update or delete your personal data from your account settings.</li>
                </ul>
              </div>

              {/* 8. Incident Response */}
              <h3 style={sectionStyle}><Bell size={20} color="#00a7b5" /> 8. Security Incident Response</h3>
              <p>
                In the unlikely event of a security breach affecting your personal data, CareerLift will:
              </p>
              <div style={cardStyle}>
                <ul style={{ paddingLeft: '1.5rem', margin: 0 }}>
                  <li>Notify affected users within <strong>72 hours</strong> of discovering the breach (in compliance with GDPR Article 33).</li>
                  <li>Describe the nature of the breach, the data affected, and the steps we are taking to contain it.</li>
                  <li>Provide guidance on what you should do to protect yourself (e.g., change passwords).</li>
                  <li>Report the breach to relevant data protection authorities as required by law.</li>
                </ul>
              </div>

              {/* 9. Responsible Disclosure */}
              <h3 style={sectionStyle}><RefreshCw size={20} color="#00a7b5" /> 9. Responsible Disclosure (Security Researchers)</h3>
              <p>
                If you discover a security vulnerability in CareerLift, we ask you to practise responsible disclosure. 
                Please report the issue privately to us before disclosing it publicly, giving us a reasonable time (typically 90 days) 
                to investigate and remediate. We do not pursue legal action against good-faith security researchers.
              </p>
              <p>
                Report security vulnerabilities to:{' '}
                <a href="mailto:security@careerlift.io" style={{ color: '#00a7b5', fontWeight: 600 }}>security@careerlift.io</a>
              </p>

              {/* 10. Contact */}
              <h3 style={sectionStyle}><Mail size={20} color="#00a7b5" /> 10. Contact Our Trust &amp; Safety Team</h3>
              <div style={{ ...cardStyle, borderColor: '#b2e8ec' }}>
                <p style={{ margin: 0, fontWeight: 500 }}>
                  <strong>CareerLift Inc. — Trust, Safety &amp; Security</strong><br />
                  Report fraud / fake jobs: <a href="mailto:trust@careerlift.io" style={{ color: '#00a7b5' }}>trust@careerlift.io</a><br />
                  Security vulnerabilities: <a href="mailto:security@careerlift.io" style={{ color: '#00a7b5' }}>security@careerlift.io</a><br />
                  Privacy &amp; data requests: <a href="mailto:privacy@careerlift.io" style={{ color: '#00a7b5' }}>privacy@careerlift.io</a><br />
                  General support: <a href="mailto:support@careerlift.io" style={{ color: '#00a7b5' }}>support@careerlift.io</a><br />
                  Address: 100 Innovation Way, Suite 400, San Francisco, CA 94105, USA
                </p>
              </div>

              <p style={{ fontSize: '0.875rem', color: '#6c757d', marginTop: '2rem' }}>
                Related: <Link to="/privacy-policy" style={{ color: '#00a7b5' }}>Privacy Policy</Link>
                {' · '}
                <Link to="/terms" style={{ color: '#00a7b5' }}>Terms of Service</Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
