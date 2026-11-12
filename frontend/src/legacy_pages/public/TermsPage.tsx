'use client';

import { Link } from 'react-router-dom';
import {
  FileText, CheckCircle2, AlertCircle, HelpCircle,
  User, Building2, ShieldAlert, DollarSign, Globe, Scale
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

const blockStyle: React.CSSProperties = {
  background: '#f8f9fa',
  borderLeft: '4px solid #00a7b5',
  padding: '1.25rem',
  borderRadius: '0 8px 8px 0',
  margin: '1.5rem 0',
};

export default function TermsPage() {
  const lastUpdated = 'October 29, 2026';

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Terms of Service</h1>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item">/</li>
            <li className="breadcrumb-item active">Terms of Service</li>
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
              <FileText size={28} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                User Agreement
              </span>
            </div>

            <p style={{ color: '#6c757d', fontSize: '0.9375rem', marginBottom: '2rem' }}>
              Effective Date: <strong>{lastUpdated}</strong>
            </p>

            <div style={{ color: '#2b2d42', lineHeight: 1.8, fontSize: '1rem' }}>

              {/* 1. Acceptance */}
              <h3 style={sectionStyle}><FileText size={20} color="#00a7b5" /> 1. Acceptance of Terms</h3>
              <p>
                Welcome to <strong>CareerLift</strong>. By accessing or using our website, platform, mobile applications, 
                and career services (collectively, the "Service"), you confirm that you are at least 16 years of age and agree 
                to be legally bound by these Terms of Service ("Terms"). If you do not agree with any part of these Terms, 
                you must immediately discontinue use of the Service.
              </p>
              <p>
                These Terms constitute a legally binding agreement between you and CareerLift Inc. ("CareerLift", "we", "us", or "our"). 
                CareerLift reserves the right to update these Terms at any time. Continued use of the Service after changes take effect 
                constitutes acceptance of the revised Terms.
              </p>

              {/* 2. Accounts */}
              <h3 style={sectionStyle}><User size={20} color="#00a7b5" /> 2. Account Registration &amp; Eligibility</h3>
              <p>To use core features of CareerLift, you must create an account. By registering, you agree to:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li>Provide accurate, complete, and up-to-date information during registration and at all times thereafter.</li>
                <li>Maintain the confidentiality of your account credentials. You are solely responsible for all activities under your account.</li>
                <li>Notify us immediately at <a href="mailto:support@careerlift.io" style={{ color: '#00a7b5' }}>support@careerlift.io</a> of any unauthorized use of your account.</li>
                <li>Not create multiple accounts, share your account, or use another person's account without permission.</li>
                <li>Not register using a false identity or misrepresent your affiliation with any person or organisation.</li>
              </ul>

              {/* 3. Job Seekers */}
              <h3 style={sectionStyle}><CheckCircle2 size={20} color="#00a7b5" /> 3. Terms for Job Seekers</h3>
              <p>As a job seeker on CareerLift, you agree to:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li>Provide honest, accurate, and current resumes, qualifications, work history, and profile information.</li>
                <li>Not misrepresent your skills, experience, educational qualifications, or certifications.</li>
                <li>Not submit false or misleading applications or use another person's identity or credentials.</li>
                <li>Respect employer and recruiter communication schedules and professional codes of conduct.</li>
                <li>Use CareerLift only for legitimate personal job-search activities — not for competitive intelligence, scraping, or commercial data collection.</li>
                <li>Acknowledge that CareerLift does not guarantee employment or interview outcomes.</li>
              </ul>
              <p>
                CareerLift displays your profile, resume, and contact information to verified employers when you apply for a job. 
                You consent to this sharing as part of the service.
              </p>

              {/* 4. Employers */}
              <h3 style={sectionStyle}><Building2 size={20} color="#00a7b5" /> 4. Terms for Employers &amp; Recruiters</h3>
              <p>Employers and recruiters posting positions on CareerLift agree that:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li>All job postings must represent <strong>genuine, active, and currently open</strong> employment vacancies at a real, legally registered organisation.</li>
                <li>Job postings must comply with all applicable equal opportunity employment laws, including but not limited to the Equal Employment Opportunity Act (USA), and must not discriminate on the basis of race, colour, religion, sex, national origin, age, disability, or any other protected characteristic.</li>
                <li>Positions requiring upfront fees, payments, investments, or purchases from candidates are <strong>strictly prohibited</strong> and will result in immediate account termination.</li>
                <li>You must comply with <strong>California SB 1162 Pay Transparency</strong> requirements and equivalent state/federal wage disclosure laws for all applicable positions.</li>
                <li>You may not harvest candidate data obtained through CareerLift for purposes outside of direct hiring for the advertised role.</li>
                <li>CareerLift reserves the right to reject, edit, or remove any job posting that violates these Terms, without refund.</li>
                <li>Employer accounts are subject to identity verification. Providing false company information will result in permanent ban and may be reported to law enforcement.</li>
              </ul>

              {/* 5. Prohibited Conduct */}
              <h3 style={sectionStyle}><AlertCircle size={20} color="#00a7b5" /> 5. Prohibited Conduct</h3>
              <p>You agree not to engage in any of the following:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem' }}>
                <li>Scraping, crawling, or harvesting any data from CareerLift using automated tools without prior written consent.</li>
                <li>Reverse engineering, decompiling, or disassembling any part of the Service.</li>
                <li>Posting spam, unsolicited messages, or bulk communications to other users.</li>
                <li>Uploading malicious code, viruses, or any software designed to disrupt, damage, or gain unauthorised access to systems.</li>
                <li>Attempting to access accounts, systems, or data you are not authorised to access.</li>
                <li>Using the Service to engage in or facilitate any unlawful activity.</li>
                <li>Using the Service to defame, harass, threaten, or intimidate any person.</li>
                <li>Circumventing, disabling, or otherwise interfering with security-related features of the Service.</li>
              </ul>

              {/* 6. Intellectual Property */}
              <h3 style={sectionStyle}><Globe size={20} color="#00a7b5" /> 6. Intellectual Property</h3>
              <p>
                The Service and all its content, features, and functionality — including but not limited to text, graphics, logos, 
                button icons, images, data compilations, software, and the compilation thereof — are the exclusive property of CareerLift Inc. 
                and its licensors and are protected by applicable intellectual property laws.
              </p>
              <p>
                You may not use any CareerLift trademarks, logos, or brand assets without our prior written permission. 
                User-generated content (e.g., resumes, job postings, messages) remains the intellectual property of the respective user; 
                by uploading content, you grant CareerLift a non-exclusive, royalty-free licence to display and process such content 
                as necessary to provide the Service.
              </p>

              {/* 7. Advertising */}
              <h3 style={sectionStyle}><DollarSign size={20} color="#00a7b5" /> 7. Advertisements &amp; Third-Party Services</h3>
              <div style={blockStyle}>
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9375rem', color: '#495057' }}>
                  <strong>Google AdSense:</strong> CareerLift's primary revenue model is display advertising powered by{' '}
                  <strong>Google AdSense</strong>. Ads served through Google AdSense are subject to Google's own terms and policies. 
                  CareerLift does not control the content of Google AdSense advertisements. Clicking on advertisements may redirect you 
                  to third-party websites over which CareerLift has no control. We are not responsible for the accuracy, legality, 
                  or content of external sites or advertisements.
                </p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#6c757d' }}>
                  You acknowledge that CareerLift earns revenue from clicks and impressions on Google AdSense advertisements displayed on the platform. 
                  This does not affect the objectivity of our job listings, employer verifications, or candidate recommendations.
                </p>
              </div>
              <p>
                The Service may also contain links to third-party websites or services. CareerLift has no control over and assumes 
                no responsibility for the content, privacy policies, or practices of any third-party websites or services.
              </p>

              {/* 8. Disclaimers */}
              <h3 style={sectionStyle}><ShieldAlert size={20} color="#00a7b5" /> 8. Disclaimers &amp; Limitation of Liability</h3>
              <p>
                The Service is provided on an "AS IS" and "AS AVAILABLE" basis without any warranties of any kind, either express or implied, 
                including but not limited to implied warranties of merchantability, fitness for a particular purpose, or non-infringement. 
                CareerLift does not warrant that the Service will be uninterrupted, error-free, or free of viruses or other harmful components.
              </p>
              <p>
                <strong>CareerLift does not guarantee job placement, interview selection, salary outcomes, or employer hiring decisions.</strong> 
                We are a marketplace platform that facilitates connections between job seekers and employers.
              </p>
              <p>
                To the maximum extent permitted by applicable law, CareerLift shall not be liable for any indirect, incidental, special, 
                consequential, or punitive damages, including but not limited to loss of revenue, data, goodwill, or other intangible losses, 
                resulting from your use of or inability to use the Service.
              </p>

              {/* 9. Pay Transparency */}
              <h3 style={sectionStyle}><Scale size={20} color="#00a7b5" /> 9. Pay Transparency &amp; Equal Opportunity Commitment</h3>
              <p>
                CareerLift is committed to supporting pay equity and transparency. Employers posting on our platform are required to 
                disclose salary ranges in compliance with California SB 1162, Colorado Equal Pay for Equal Work Act, New York City Local Law 32, 
                and similar applicable laws. Job seekers are encouraged to report any posting that violates these requirements.
              </p>
              <p>
                CareerLift does not discriminate in the provision of its services on the basis of race, colour, national origin, sex, 
                gender identity, disability, religion, age, or any other characteristic protected by applicable law.
              </p>

              {/* 10. Termination */}
              <h3 style={sectionStyle}><AlertCircle size={20} color="#00a7b5" /> 10. Account Termination &amp; Suspension</h3>
              <p>
                CareerLift reserves the right to suspend or permanently terminate your account, without prior notice or liability, 
                for any breach of these Terms, fraudulent activity, or conduct that we determine to be harmful to other users, 
                third parties, or the platform. You may close your account at any time by contacting us at{' '}
                <a href="mailto:support@careerlift.io" style={{ color: '#00a7b5' }}>support@careerlift.io</a>.
              </p>

              {/* 11. Governing Law */}
              <h3 style={sectionStyle}>11. Governing Law &amp; Dispute Resolution</h3>
              <p>
                These Terms shall be governed by and construed in accordance with the laws of the State of California, USA, 
                without regard to its conflict of law provisions. Any disputes arising under or in connection with these Terms 
                shall first be attempted to be resolved through good-faith negotiation. If unresolved, disputes shall be submitted 
                to binding arbitration in San Francisco, California, under the rules of the American Arbitration Association (AAA), 
                except that either party may seek injunctive or other equitable relief in a court of competent jurisdiction to prevent 
                actual or threatened infringement of intellectual property rights.
              </p>

              {/* 12. Contact */}
              <h3 style={sectionStyle}><HelpCircle size={20} color="#00a7b5" /> 12. Contact &amp; Legal Notices</h3>
              <p>If you have questions about these Terms, please contact us:</p>
              <div style={{ ...blockStyle, borderLeft: '4px solid #00a7b5' }}>
                <p style={{ margin: 0, fontWeight: 500 }}>
                  <strong>CareerLift Inc. — Legal Department</strong><br />
                  Email: <a href="mailto:legal@careerlift.io" style={{ color: '#00a7b5' }}>legal@careerlift.io</a><br />
                  Support: <a href="mailto:support@careerlift.io" style={{ color: '#00a7b5' }}>support@careerlift.io</a><br />
                  Address: 100 Innovation Way, Suite 400, San Francisco, CA 94105, USA
                </p>
              </div>

              <p style={{ fontSize: '0.875rem', color: '#6c757d', marginTop: '2rem' }}>
                Related: <Link to="/privacy-policy" style={{ color: '#00a7b5' }}>Privacy Policy</Link>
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
