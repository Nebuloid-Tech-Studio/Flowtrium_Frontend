import type { Metadata } from "next";
import LegalPage, {
  LegalEyebrow,
  LegalH2,
  LegalMeta,
  LegalP,
  LegalRule,
  LegalSection,
  LegalTitle,
  LegalUl,
} from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service — Flowtrium",
  description: "Flowtrium Terms of Service",
};

export default function TermsAndConditionsPage() {
  return (
    <LegalPage>
      <LegalEyebrow>FLOWTRIUM</LegalEyebrow>
      <LegalTitle>Terms of Service</LegalTitle>
      <LegalMeta>
        Effective Date: 1 October 2026
        <br />
        Last Updated: 1 October 2026
      </LegalMeta>
      <div className="mt-6 space-y-4">
        <LegalP>
          These Terms of Service (“Terms”) govern your access to and use of
          Flowtrium, including the Flowtrium mobile application, website,
          software, and related services (collectively, the “Services”).
        </LegalP>
        <LegalP>
          Flowtrium is developed and operated by Nebuloid Tech Studio LLP
          (“Nebuloid”, “we”, “us”, or “our”).
        </LegalP>
        <LegalP>
          By downloading, accessing, registering for, or using Flowtrium, you
          agree to these Terms. If you do not agree with these Terms, you should
          not access or use the Services.
        </LegalP>
      </div>
      <LegalRule />

      <LegalSection>
        <LegalH2>1. About Flowtrium</LegalH2>
        <LegalP>
          Flowtrium is a workforce and project-management platform designed to
          help organizations manage employees, teams, projects, tasks, work
          activities, communication, productivity, and related business
          operations.
        </LegalP>
        <LegalP>
          Access to Flowtrium may be provided directly by Nebuloid Tech Studio
          LLP or through an organization, employer, company, institution, or
          other entity that has subscribed to or authorized use of the Services.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>2. Eligibility</LegalH2>
        <LegalP>You may use Flowtrium only if:</LegalP>
        <LegalUl>
          <li>You are legally capable of entering into a binding agreement;</li>
          <li>
            You are authorized to use Flowtrium by your organization, employer,
            or account administrator, where applicable; and
          </li>
          <li>
            Your use of the Services complies with applicable laws and
            regulations.
          </li>
        </LegalUl>
        <LegalP>
          If you are using Flowtrium on behalf of an organization, you represent
          that you are authorized to accept these Terms on behalf of that
          organization.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>3. User Accounts</LegalH2>
        <LegalP>Certain features of Flowtrium require an account.</LegalP>
        <LegalP>You are responsible for:</LegalP>
        <LegalUl>
          <li>Providing accurate and current information;</li>
          <li>Maintaining the confidentiality of your login credentials;</li>
          <li>Keeping your account secure;</li>
          <li>Not sharing your credentials with unauthorized individuals;</li>
          <li>Not allowing another person to access your account; and</li>
          <li>
            Promptly notifying us or your organization administrator of
            unauthorized access.
          </li>
        </LegalUl>
        <LegalP>
          You are responsible for activities performed through your account
          unless the unauthorized activity resulted from circumstances outside
          your reasonable control.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>4. Organization-Managed Accounts</LegalH2>
        <LegalP>
          Where Flowtrium is provided to you through an organization, your
          account may be managed by that organization.
        </LegalP>
        <LegalP>The organization may:</LegalP>
        <LegalUl>
          <li>Create or disable your account;</li>
          <li>Assign roles and permissions;</li>
          <li>Manage your access to projects and workspaces;</li>
          <li>Assign tasks and responsibilities;</li>
          <li>
            Access information associated with your organizational account;
          </li>
          <li>Configure workplace features;</li>
          <li>Manage or retain work-related information.</li>
        </LegalUl>
        <LegalP>
          Your organization may have additional policies governing your use of
          Flowtrium. Where applicable, those policies may apply in addition to
          these Terms.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>5. Acceptable Use</LegalH2>
        <LegalP>
          You agree to use Flowtrium only for lawful and legitimate purposes.
        </LegalP>
        <LegalP>You must not:</LegalP>
        <LegalUl>
          <li>Use Flowtrium for unlawful activities;</li>
          <li>
            Attempt to gain unauthorized access to accounts, systems, servers,
            or data;
          </li>
          <li>Circumvent security mechanisms;</li>
          <li>Interfere with or disrupt the Services;</li>
          <li>Introduce malware, viruses, or other harmful code;</li>
          <li>
            Reverse engineer, decompile, disassemble, or attempt to derive the
            source code of the Services except where expressly permitted by
            applicable law;
          </li>
          <li>
            Copy, reproduce, modify, distribute, or commercially exploit the
            Services without authorization;
          </li>
          <li>
            Use automated methods to access the Services in a manner that could
            damage or overload the system;
          </li>
          <li>Impersonate another person or organization;</li>
          <li>
            Submit false, misleading, fraudulent, or unlawful information;
          </li>
          <li>Use Flowtrium to violate another person&apos;s rights;</li>
          <li>
            Attempt to access information belonging to another user without
            authorization.
          </li>
        </LegalUl>
        <LegalP>
          We reserve the right to investigate suspected violations and take
          appropriate action.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>6. User Content</LegalH2>
        <LegalP>
          You may submit, upload, create, or otherwise provide information
          through Flowtrium (“User Content”).
        </LegalP>
        <LegalP>User Content may include:</LegalP>
        <LegalUl>
          <li>Tasks</li>
          <li>Project information</li>
          <li>Comments</li>
          <li>Notes</li>
          <li>Documents</li>
          <li>Images</li>
          <li>Files</li>
          <li>Work-related information</li>
          <li>Employee or team information</li>
          <li>Other content submitted through the Services</li>
        </LegalUl>
        <LegalP>You retain ownership of User Content that you own.</LegalP>
        <LegalP>
          By submitting User Content, you grant Nebuloid a limited,
          non-exclusive, worldwide license to host, store, process, transmit,
          display, and otherwise use that content only as reasonably necessary
          to provide, maintain, secure, and improve the Services, or as
          otherwise permitted by applicable law.
        </LegalP>
        <LegalP>
          You represent that you have the necessary rights and authorization to
          submit User Content to Flowtrium.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>7. Organization Data</LegalH2>
        <LegalP>
          Where Flowtrium is used by an organization, the organization may
          retain ownership or control over information submitted by its users in
          connection with its workspace.
        </LegalP>
        <LegalP>
          Nebuloid processes such information to provide the Services to the
          organization and its authorized users.
        </LegalP>
        <LegalP>
          The organization&apos;s agreement with Nebuloid, where applicable, may
          contain additional provisions regarding ownership, processing,
          retention, security, and deletion of organizational data.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>8. Privacy</LegalH2>
        <LegalP>
          Your use of Flowtrium is also governed by our Privacy Policy.
        </LegalP>
        <LegalP>Our Privacy Policy explains:</LegalP>
        <LegalUl>
          <li>What information we collect;</li>
          <li>How we use information;</li>
          <li>How information may be shared;</li>
          <li>How information is protected;</li>
          <li>Data retention practices; and</li>
          <li>Available privacy and deletion rights.</li>
        </LegalUl>
        <LegalP>
          Please review the Flowtrium Privacy Policy before using the Services.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>9. Intellectual Property</LegalH2>
        <LegalP>
          Flowtrium, including its software, source code, user interface,
          design, graphics, logos, trademarks, documentation, features, and
          other components, is owned by or licensed to Nebuloid Tech Studio LLP
          and is protected by applicable intellectual-property laws.
        </LegalP>
        <LegalP>
          Except for the limited right to use Flowtrium as permitted by these
          Terms, no rights are granted to you.
        </LegalP>
        <LegalP>You may not:</LegalP>
        <LegalUl>
          <li>Copy or reproduce Flowtrium;</li>
          <li>Sell, sublicense, rent, lease, or distribute Flowtrium;</li>
          <li>Modify or create derivative works from Flowtrium;</li>
          <li>Remove proprietary notices;</li>
          <li>
            Use Nebuloid or Flowtrium trademarks without authorization; or
          </li>
          <li>
            Attempt to obtain unauthorized access to the underlying software or
            infrastructure.
          </li>
        </LegalUl>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>10. Third-Party Services</LegalH2>
        <LegalP>
          Flowtrium may integrate with or depend on third-party services,
          platforms, APIs, hosting providers, authentication providers,
          analytics services, notification services, or other technologies.
        </LegalP>
        <LegalP>
          Your use of third-party services may be subject to the third
          party&apos;s own terms and privacy policies.
        </LegalP>
        <LegalP>
          Nebuloid is not responsible for the independent operation,
          availability, policies, or practices of third-party services.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>11. Availability of the Services</LegalH2>
        <LegalP>
          We aim to keep Flowtrium available and operational, but we do not
          guarantee that the Services will always be:
        </LegalP>
        <LegalUl>
          <li>Available;</li>
          <li>Uninterrupted;</li>
          <li>Error-free;</li>
          <li>Secure against every possible threat; or</li>
          <li>Free from bugs or technical issues.</li>
        </LegalUl>
        <LegalP>The Services may occasionally be unavailable due to:</LegalP>
        <LegalUl>
          <li>Maintenance;</li>
          <li>Updates;</li>
          <li>Infrastructure issues;</li>
          <li>Security incidents;</li>
          <li>Network issues.</li>
        </LegalUl>
        <LegalP>
          We may from time to time suspend or restrict access to part or all of
          the Services for maintenance, updates, infrastructure work, security
          incidents, or other operational reasons. Where reasonably practicable
          and where permitted by the nature of the issue, we will attempt to
          restore access as quickly as possible.
        </LegalP>
        <LegalP>
          Features and integrations may be added, modified, or discontinued as
          the Services evolve. Where a feature you rely on is materially changed
          or discontinued, we will make reasonable efforts to provide notice
          through Flowtrium or other appropriate channels.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>12. Suspension and Termination</LegalH2>
        <LegalP>
          You may stop using the Services at any time. Where your Flowtrium
          account is managed by an organization, only your organization&apos;s
          administrator may create, disable, or delete your account, and your
          access is subject to that organization&apos;s policies.
        </LegalP>
        <LegalP>
          We may suspend or terminate your access to the Services if you
          materially or repeatedly violate these Terms, create a security or
          legal risk, or use the Services in a way that could cause harm to
          Flowtrium, Nebuloid, other users, or third parties. Where reasonably
          practicable, we will notify you of such action.
        </LegalP>
        <LegalP>
          Upon termination of your access, your right to use the Services will
          end. We may retain or delete information in accordance with our
          Privacy Policy, your organization&apos;s instructions, and applicable
          legal requirements.
        </LegalP>
        <LegalP>
          Sections of these Terms that by their nature should survive
          termination, including intellectual property, disclaimers, limitation
          of liability, and governing law provisions, will survive.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>13. Disclaimer of Warranties</LegalH2>
        <LegalP>
          To the maximum extent permitted by applicable law, the Services are
          provided on an “as is” and “as available” basis. Nebuloid disclaims
          all warranties, whether express, implied, statutory, or otherwise,
          including implied warranties of merchantability, fitness for a
          particular purpose, and non-infringement.
        </LegalP>
        <LegalP>
          We do not warrant that the Services will be uninterrupted, error-free,
          secure, or free of defects, or that any content will be accurate or
          reliable. Your use of the Services is at your own risk.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>14. Limitation of Liability</LegalH2>
        <LegalP>
          To the maximum extent permitted by applicable law, Nebuloid and its
          partners, employees, and affiliates will not be liable for any
          indirect, incidental, special, consequential, or punitive damages, or
          for any loss of profits, revenue, data, or goodwill, arising out of or
          relating to your use of the Services.
        </LegalP>
        <LegalP>
          To the extent liability cannot be excluded, Nebuloid&apos;s aggregate
          liability arising out of or relating to these Terms or the Services
          will not exceed the greater of the amounts you or your organization
          paid to Nebuloid for the Services in the twelve (12) months before the
          claim arose, or the minimum amount required by applicable law.
        </LegalP>
        <LegalP>
          Nothing in these Terms excludes or limits liability that cannot be
          excluded or limited under applicable law.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>15. Governing Law and Disputes</LegalH2>
        <LegalP>
          These Terms are governed by the laws of [Jurisdiction], without regard
          to its conflict-of-laws principles. Any dispute arising out of these
          Terms or the Services will be subject to the jurisdiction of the
          courts located in [Jurisdiction], except where applicable law gives
          you the right to bring proceedings in the courts of your country of
          residence.
        </LegalP>
        <LegalP>
          Before filing a formal dispute, you agree to attempt to resolve the
          matter informally by contacting us at business@nebuloidtechstudio.com
          and allowing a reasonable period to attempt resolution in good faith.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>16. Entire Agreement</LegalH2>
        <LegalP>
          These Terms, together with the Privacy Policy and any additional terms
          to which your organization has agreed, constitute the entire agreement
          between you and Nebuloid regarding the Services and supersede prior
          agreements regarding that subject matter.
        </LegalP>
        <LegalP>
          If any provision of these Terms is held to be unenforceable, that
          provision will be limited or modified to the minimum extent necessary,
          and the remaining provisions will remain in full force. Our failure to
          enforce any provision is not a waiver of it.
        </LegalP>
        <LegalP>
          By downloading, accessing, registering for, or using the Services, you
          acknowledge that you have read and understood these Terms.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalP>© 2026 Nebuloid Tech Studio LLP. All Rights Reserved.</LegalP>
      <LegalRule />
    </LegalPage>
  );
}
