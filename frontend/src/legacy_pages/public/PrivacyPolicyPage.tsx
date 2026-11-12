'use client';

import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Cookie, Eye, RefreshCw, Mail, Database, Share2, AlertTriangle } from 'lucide-react';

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

const blockStyle: React.CSSProperties = {
  background: '#f8f9fa',
  borderLeft: '4px solid #00a7b5',
  padding: '1.25rem',
  borderRadius: '0 8px 8px 0',
  margin: '1.5rem 0',
};

export default function PrivacyPolicyPage() {
  const lastUpdated = 'October 29, 2026';

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Privacy Policy</h1>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item">/</li>
            <li className="breadcrumb-item active">Privacy Policy</li>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: '#00a7b5' }}>
              <ShieldCheck size={28} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Legal &amp; Compliance
              </span>
            </div>

            <p style={{ color: '#6c757d', fontSize: '0.9375rem', marginBottom: '2rem' }}>
              Effective Date / Last Updated: <strong>{lastUpdated}</strong>
            </p>

            <div style={{ color: '#2b2d42', lineHeight: 1.8, fontSize: '1rem' }}>

              {/* 1. Introduction */}
              <h3 style={sectionStyle}><ShieldCheck size={20} color="#00a7b5" /> 1. Introduction</h3>
              <p>
                CareerLift ("we", "us", or "our"), accessible at <strong>careerlift.io</strong>, is committed to protecting your privacy. 
                This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, 
                create an account, apply for jobs, or use any of our career services. By using CareerLift, you consent to the data 
                practices described in this Policy.
              </p>
              <p>
                CareerLift is a US-focused job platform that connects job seekers with verified employers. Our primary revenue is generated 
                through <strong>Google AdSense</strong> advertisements displayed on the platform. This Policy fully discloses our use of 
                Google AdSense and related advertising technologies.
              </p>

              {/* 2. Information We Collect */}
              <h3 style={sectionStyle}><Lock size={20} color="#00a7b5" /> 2. Information We Collect</h3>
              <p>We collect information you provide directly, information generated through your use of our services, and information from third parties:</p>

              <p><strong>2a. Information You Provide</strong></p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li>Personal identifiers: Full name, email address, mobile phone number.</li>
                <li>Account credentials: Password (stored in encrypted/hashed form), authentication tokens.</li>
                <li>Professional data: Resume/CV, work history, educational qualifications, skills, certifications, LinkedIn profile URL, portfolio links.</li>
                <li>Job seeker role/title and current or desired job function.</li>
                <li>Employer/recruiter data: Company name, designation, official company website, industry sector, company size, headquarters location.</li>
                <li>Communication content: Messages sent to employers, support tickets, feedback forms.</li>
                <li>Payment information (if applicable in future premium tiers) — processed through PCI-DSS compliant payment processors; CareerLift does not store raw card data.</li>
              </ul>

              <p><strong>2b. Automatically Collected Information</strong></p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li>Log data: IP address, browser type and version, operating system, referring URL, pages visited, timestamps, session duration.</li>
                <li>Device data: Device identifiers, screen resolution, time zone.</li>
                <li>Clickstream data: Which jobs you viewed, applied to, or saved.</li>
                <li>Cookies and tracking pixels (see Section 4).</li>
              </ul>

              <p><strong>2c. Information from Third Parties</strong></p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li>Google OAuth: If you register or sign in via Google, we receive your Google account name, email address, and profile picture.</li>
                <li>Advertising partners: Google AdSense and DoubleClick may share aggregated or pseudonymised usage data with us.</li>
              </ul>

              {/* 3. How We Use Your Information */}
              <h3 style={sectionStyle}><Database size={20} color="#00a7b5" /> 3. How We Use Your Information</h3>
              <p>We use the information we collect for the following purposes:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li>To provide, operate, and maintain the CareerLift platform and job-matching services.</li>
                <li>To personalize your job recommendations and career insights using AI algorithms.</li>
                <li>To verify employer accounts and prevent fraudulent job listings.</li>
                <li>To send transactional emails (account verification, application status, interview invites).</li>
                <li>To send job-alert digests and career newsletters (you may unsubscribe at any time).</li>
                <li>To display relevant advertisements via Google AdSense based on your browsing behaviour and profile.</li>
                <li>To analyse usage trends, measure platform performance, and improve our services.</li>
                <li>To comply with applicable legal obligations (e.g., CCPA, GDPR).</li>
                <li>To detect, investigate, and prevent fraudulent transactions, abuse, and other illegal activities.</li>
                <li>To respond to your support requests and communications.</li>
              </ul>

              {/* 4. Cookies & Tracking */}
              <h3 style={sectionStyle}><Cookie size={20} color="#00a7b5" /> 4. Cookies, Web Beacons &amp; Tracking Technologies</h3>
              <p>
                CareerLift uses cookies and similar tracking technologies to maintain session authentication, remember your preferences, 
                analyze site traffic, and serve personalised advertisements. Cookies are small text files stored in your browser.
              </p>
              <p>Types of cookies we use:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li><strong>Essential Cookies:</strong> Required for login sessions, security tokens, and core platform functionality. Cannot be disabled without breaking the service.</li>
                <li><strong>Analytics Cookies:</strong> Used via Google Analytics to understand how visitors interact with our pages (page views, bounce rate, session duration).</li>
                <li><strong>Advertising Cookies (Google AdSense / DoubleClick):</strong> Used to serve relevant ads based on your interests and browsing history across the web. See Section 5 for full details.</li>
                <li><strong>Preference Cookies:</strong> Remember your settings such as role (Job Seeker / Employer), location preferences, and display options.</li>
              </ul>
              <p>
                You can control cookies through your browser settings. Blocking advertising cookies will not prevent ads from appearing; 
                it will only make them less relevant to you. Blocking essential cookies will impair your ability to use the platform.
              </p>

              {/* 5. Google AdSense */}
              <div style={blockStyle}>
                <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '1.05rem', color: '#00a7b5', fontWeight: 700 }}>
                  5. Google AdSense — Our Primary Advertising Partner
                </h4>
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9375rem', color: '#495057' }}>
                  CareerLift uses <strong>Google AdSense</strong> as its primary revenue source. Google AdSense is an advertising programme 
                  operated by Google LLC that enables us to display ads on our website. By using CareerLift, you agree to the use of Google 
                  AdSense advertising technologies, which work as follows:
                </p>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '0.75rem', fontSize: '0.9375rem', color: '#495057' }}>
                  <li>Google uses <strong>DART cookies</strong> to serve ads to you based on your visits to CareerLift and other websites on the internet.</li>
                  <li>Google's advertising system may use your browsing data, search history, and demographic information to show personalised ads (interest-based advertising).</li>
                  <li>Google AdSense complies with the IAB Transparency &amp; Consent Framework (TCF 2.0) and applicable data protection laws.</li>
                  <li>CareerLift does not share your personally identifiable information (name, email, resume data) with Google AdSense.</li>
                  <li>Ads served by Google may include display ads, text ads, and native job-related ads.</li>
                </ul>
                <p style={{ fontSize: '0.9375rem', color: '#495057', margin: '0 0 0.5rem 0' }}>
                  <strong>Opt-out of personalised Google ads:</strong> You can opt out of personalised advertising by visiting Google's{' '}
                  <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" style={{ color: '#00a7b5' }}>
                    Ad Settings
                  </a>{' '}
                  or{' '}
                  <a href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer" style={{ color: '#00a7b5' }}>
                    optout.aboutads.info
                  </a>.
                </p>
                <p style={{ fontSize: '0.875rem', color: '#6c757d', margin: 0 }}>
                  Google's Privacy Policy:{' '}
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" style={{ color: '#00a7b5' }}>
                    https://policies.google.com/privacy
                  </a>
                  {' '}· Google AdSense Terms:{' '}
                  <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" style={{ color: '#00a7b5' }}>
                    https://policies.google.com/technologies/ads
                  </a>
                </p>
              </div>

              {/* 6. Information Sharing */}
              <h3 style={sectionStyle}><Share2 size={20} color="#00a7b5" /> 6. Information Sharing &amp; Disclosure</h3>
              <p>We do not sell your personally identifiable information. We may share your information only in the following circumstances:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li><strong>With Employers/Recruiters:</strong> When you apply for a job, your resume, name, contact details, and application data are shared with the relevant verified employer.</li>
                <li><strong>With Service Providers:</strong> We engage trusted third-party providers (e.g., cloud hosting, email delivery, analytics) who access data solely to perform services on our behalf under strict data processing agreements.</li>
                <li><strong>With Google (AdSense / Analytics):</strong> Aggregated, pseudonymised browsing data is shared with Google for ad serving and analytics. See Section 5.</li>
                <li><strong>For Legal Compliance:</strong> We may disclose your information if required by law, subpoena, court order, or governmental authority, or to protect our legal rights.</li>
                <li><strong>Business Transfers:</strong> In the event of a merger, acquisition, or sale of assets, your data may be transferred as part of that transaction. We will notify you via email and/or a prominent notice on our platform.</li>
                <li><strong>With Your Consent:</strong> We may share information for any other purpose with your explicit prior consent.</li>
              </ul>

              {/* 7. Data Retention */}
              <h3 style={sectionStyle}>7. Data Retention</h3>
              <p>
                We retain your personal data for as long as your account is active or as needed to provide services. You may request deletion 
                of your account and associated data at any time. After deletion, we may retain anonymised or aggregated data that cannot 
                identify you. Certain data may be retained for longer periods where required by law (e.g., financial records for 7 years).
              </p>

              {/* 8. Data Security */}
              <h3 style={sectionStyle}><Lock size={20} color="#00a7b5" /> 8. Data Security</h3>
              <p>
                We implement industry-standard security measures including TLS/HTTPS encryption in transit, bcrypt password hashing, 
                JWT token rotation, and regular security audits. While we strive to protect your data, no method of transmission over 
                the internet is 100% secure. We encourage you to use a strong, unique password and to log out of shared devices.
              </p>

              {/* 9. GDPR & CCPA */}
              <h3 style={sectionStyle}><Eye size={20} color="#00a7b5" /> 9. Your Privacy Rights (GDPR &amp; CCPA)</h3>
              <p>Depending on your jurisdiction, you may have the following rights:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li><strong>Right to Access:</strong> Request a copy of the personal data we hold about you.</li>
                <li><strong>Right to Rectification:</strong> Request correction of inaccurate or incomplete data.</li>
                <li><strong>Right to Erasure ("Right to be Forgotten"):</strong> Request deletion of your account and personal data.</li>
                <li><strong>Right to Restrict Processing:</strong> Request that we limit how we use your data.</li>
                <li><strong>Right to Data Portability:</strong> Receive your data in a structured, machine-readable format.</li>
                <li><strong>Right to Object:</strong> Object to processing of your personal data for direct marketing or profiling.</li>
                <li><strong>California Residents (CCPA):</strong> You have the right to know what personal information is collected, the right to delete personal information, and the right to opt out of the "sale" of personal information. We do not sell personal information as defined by the CCPA.</li>
              </ul>
              <p>To exercise any of the above rights, please contact us at <a href="mailto:privacy@careerlift.io" style={{ color: '#00a7b5' }}>privacy@careerlift.io</a>. We will respond within 30 days.</p>

              {/* 10. Children */}
              <h3 style={sectionStyle}><AlertTriangle size={20} color="#00a7b5" /> 10. Children's Privacy</h3>
              <p>
                CareerLift is not directed to individuals under the age of 16. We do not knowingly collect personal information from 
                children under 16. If we become aware that a child under 16 has provided us with personal information, we will 
                promptly delete such information.
              </p>

              {/* 11. Changes */}
              <h3 style={sectionStyle}><RefreshCw size={20} color="#00a7b5" /> 11. Changes to This Policy</h3>
              <p>
                We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the 
                new Policy on this page and updating the "Last Updated" date. For material changes, we will send an email notification 
                to registered users. Your continued use of CareerLift after changes become effective constitutes acceptance of the revised Policy.
              </p>

              {/* 12. Contact */}
              <h3 style={sectionStyle}><Mail size={20} color="#00a7b5" /> 12. Contact Our Data Protection Officer</h3>
              <p>If you have questions, concerns, or requests regarding this Privacy Policy, please contact us:</p>
              <div style={{ ...blockStyle, borderLeft: '4px solid #00a7b5' }}>
                <p style={{ margin: 0, fontWeight: 500 }}>
                  <strong>CareerLift Inc. — Data Protection</strong><br />
                  Email: <a href="mailto:privacy@careerlift.io" style={{ color: '#00a7b5' }}>privacy@careerlift.io</a><br />
                  Support: <a href="mailto:support@careerlift.io" style={{ color: '#00a7b5' }}>support@careerlift.io</a><br />
                  Address: 100 Innovation Way, Suite 400, San Francisco, CA 94105, USA
                </p>
              </div>

              <p style={{ fontSize: '0.875rem', color: '#6c757d', marginTop: '2rem' }}>
                Related policies: <Link to="/terms" style={{ color: '#00a7b5' }}>Terms of Service</Link>
                {' · '}
                <Link to="/security" style={{ color: '#00a7b5' }}>Security &amp; Trust</Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
