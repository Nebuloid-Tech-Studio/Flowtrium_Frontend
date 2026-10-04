import type { Metadata } from "next";
import LegalPage, {
  LegalEyebrow,
  LegalH2,
  LegalH3,
  LegalMeta,
  LegalP,
  LegalRule,
  LegalSection,
  LegalTitle,
  LegalUl,
} from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy — Flowtrium",
  description: "Flowtrium Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage>
      <LegalEyebrow>FLOWTRIUM</LegalEyebrow>
      <LegalTitle>Privacy Policy</LegalTitle>
      <LegalMeta>
        Effective Date: 2 October 2026
        <br />
        Last Updated: 2 October 2026
      </LegalMeta>
      <div className="mt-6 space-y-4">
        <LegalP>
          This Privacy Policy explains how Flowtrium (“Flowtrium”, “we”, “us”,
          or “our”), developed and operated by Nebuloid Tech Studio LLP,
          collects, accesses, uses, stores, protects, and shares information
          when you use the Flowtrium mobile application, web application,
          website, and related services (collectively, the “Services”).
        </LegalP>
        <LegalP>
          Flowtrium is a workforce, project-management, collaboration, and
          productivity platform designed for organizations and their authorized
          users.
        </LegalP>
        <LegalP>
          By accessing or using Flowtrium, you acknowledge that you have read
          and understood this Privacy Policy.
        </LegalP>
      </div>
      <LegalRule />

      <LegalSection>
        <LegalH2>1. About Flowtrium</LegalH2>
        <LegalP>
          Flowtrium helps organizations manage their workforce, projects, tasks,
          schedules, documents, communication, and related business activities.
        </LegalP>
        <LegalP>
          Depending on the features enabled by an organization, Flowtrium may
          integrate with third-party services, including Google services, to
          provide functionality such as authentication, document management,
          calendar synchronization, and workplace communication.
        </LegalP>
        <LegalP>
          Flowtrium only requests access to information necessary to provide the
          functionality selected or enabled by the user or the organization.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>2. Information We Collect</LegalH2>
        <LegalP>
          Depending on how Flowtrium is configured and used, we may collect or
          process the following categories of information.
        </LegalP>
        <LegalH3>2.1 Account and Profile Information</LegalH3>
        <LegalP>
          When you create or access a Flowtrium account, we may collect:
        </LegalP>
        <LegalUl>
          <li>Full name</li>
          <li>Email address</li>
          <li>Phone number, where provided</li>
          <li>Profile photograph, where provided</li>
          <li>Employee ID or user ID</li>
          <li>Organization/company information</li>
          <li>Department</li>
          <li>Job title</li>
          <li>Team or role</li>
          <li>Login and authentication information</li>
          <li>Account preferences</li>
          <li>Account and application settings</li>
        </LegalUl>
        <LegalP>
          When you use Google Sign-In, certain information associated with your
          Google Account may be provided to Flowtrium after you authorize the
          connection.
        </LegalP>
        <LegalP>This may include information such as:</LegalP>
        <LegalUl>
          <li>Your Google Account name</li>
          <li>Google Account email address</li>
          <li>
            Google profile information that is made available through the
            authorized authentication process
          </li>
          <li>Profile image, where provided by Google</li>
        </LegalUl>
        <LegalP>
          We use this information to authenticate your identity, create or
          access your Flowtrium account, associate you with the appropriate
          organization, and provide account-related functionality.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>3. Google User Data</LegalH2>
        <LegalP>
          Flowtrium integrates with certain Google APIs and Google Workspace
          services to provide workplace and productivity functionality.
        </LegalP>
        <LegalP>
          When you choose to connect your Google Account or Google Workspace
          account to Flowtrium, Flowtrium may request access to specific Google
          user data.
        </LegalP>
        <LegalP>
          The exact information accessed depends on the Google
          permissions/scopes granted by you and the features enabled by your
          organization.
        </LegalP>
        <LegalH3>3.1 Google Drive Data</LegalH3>
        <LegalP>
          Where Google Drive integration is enabled and authorized, Flowtrium
          may access information from Google Drive that is necessary to provide
          Flowtrium&apos;s document and file-management functionality.
        </LegalP>
        <LegalP>This may include:</LegalP>
        <LegalUl>
          <li>Google Drive files and folders</li>
          <li>File names</li>
          <li>Folder names</li>
          <li>File and folder identifiers</li>
          <li>File metadata</li>
          <li>File locations within Drive</li>
          <li>File contents, where the authorized feature requires access</li>
          <li>
            Permissions or sharing information necessary to manage or display
            files
          </li>
          <li>
            Information necessary to create, organize, retrieve, or associate
            files with Flowtrium projects
          </li>
        </LegalUl>
        <LegalH3>How we use Google Drive data</LegalH3>
        <LegalP>
          Flowtrium uses Google Drive data to provide features such as:
        </LegalP>
        <LegalUl>
          <li>Connecting Google Drive with Flowtrium</li>
          <li>Organizing project-related files and folders</li>
          <li>Displaying relevant files within Flowtrium</li>
          <li>Creating or organizing folders for projects or teams</li>
          <li>Allowing authorized users to access project documents</li>
          <li>
            Associating documents with projects, tasks, or organizational
            activities
          </li>
          <li>
            Performing other Drive-related functions explicitly initiated or
            enabled by the user or organization
          </li>
        </LegalUl>
        <LegalP>
          Flowtrium does not use Google Drive data for advertising, profiling
          users for advertising, or selling information to third parties.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>4. Google Calendar Data</LegalH2>
        <LegalP>
          Where Google Calendar integration is enabled and authorized, Flowtrium
          may access calendar information necessary to provide scheduling and
          workplace-management functionality.
        </LegalP>
        <LegalP>This may include:</LegalP>
        <LegalUl>
          <li>Calendar names</li>
          <li>Calendar identifiers</li>
          <li>Calendar events</li>
          <li>Event titles</li>
          <li>Event descriptions</li>
          <li>Event dates and times</li>
          <li>Event locations, where provided</li>
          <li>
            Event attendees, where necessary for the requested functionality
          </li>
          <li>Recurrence information</li>
          <li>Calendar availability information</li>
          <li>
            Other event information required to provide the authorized calendar
            feature
          </li>
        </LegalUl>
        <LegalH3>How we use Google Calendar data</LegalH3>
        <LegalP>Flowtrium may use Google Calendar data to:</LegalP>
        <LegalUl>
          <li>Display relevant calendar events within Flowtrium</li>
          <li>Synchronize workplace schedules</li>
          <li>Help users manage meetings and schedules</li>
          <li>Display organizational or holiday calendars</li>
          <li>Assist with project and workforce scheduling</li>
          <li>
            Create or update calendar events when the user explicitly initiates
            such an action
          </li>
          <li>
            Associate meetings or calendar events with relevant Flowtrium
            activities
          </li>
        </LegalUl>
        <LegalP>
          Flowtrium does not use Google Calendar data for advertising or sell
          Google Calendar data to third parties.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>5. Google Chat Data</LegalH2>
        <LegalP>
          Where Google Chat integration is enabled and authorized, Flowtrium may
          access Google Chat information necessary to provide workplace
          communication and collaboration features.
        </LegalP>
        <LegalP>Depending on the permissions granted, this may include:</LegalP>
        <LegalUl>
          <li>Google Chat spaces</li>
          <li>Space names and identifiers</li>
          <li>Membership information</li>
          <li>
            Messages or message-related information required for the enabled
            functionality
          </li>
          <li>User identifiers</li>
          <li>
            Information required to send or receive authorized workplace
            communications
          </li>
        </LegalUl>
        <LegalH3>How we use Google Chat data</LegalH3>
        <LegalP>Flowtrium may use Google Chat data to:</LegalP>
        <LegalUl>
          <li>Facilitate workplace communication</li>
          <li>Connect relevant Google Chat spaces with Flowtrium workspaces</li>
          <li>Provide project or team communication features</li>
          <li>Send authorized workplace notifications</li>
          <li>Display relevant communication within Flowtrium</li>
          <li>
            Allow authorized users to interact with connected workplace
            communication features
          </li>
        </LegalUl>
        <LegalP>
          Flowtrium does not use Google Chat data for advertising, sell Google
          Chat data, or use Google Chat data to build advertising profiles.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>6. Google User Data — Limited Use Commitment</LegalH2>
        <LegalP>
          Flowtrium&apos;s use and transfer of information received from Google
          APIs will comply with the Google API Services User Data Policy,
          including the Limited Use requirements.
        </LegalP>
        <LegalP>
          Google user data obtained through Google APIs will only be used to
          provide or improve features that are directly visible and relevant to
          the functionality of Flowtrium that the user has authorized.
        </LegalP>
        <LegalP>Flowtrium does not:</LegalP>
        <LegalUl>
          <li>Sell Google user data;</li>
          <li>Use Google user data for advertising;</li>
          <li>
            Use Google user data for personalized or interest-based advertising;
          </li>
          <li>
            Transfer Google user data to advertising platforms or data brokers;
          </li>
          <li>
            Use Google user data to determine creditworthiness or for lending
            purposes;
          </li>
          <li>
            Use Google user data to create or train generalized artificial
            intelligence or machine-learning models;
          </li>
          <li>
            Use Google user data for purposes unrelated to the functionality for
            which the user granted access.
          </li>
        </LegalUl>
        <LegalP>
          Google user data will not be transferred to third parties except where
          permitted under Google&apos;s Limited Use requirements, including
          where necessary to provide the authorized functionality, for security
          purposes, to comply with applicable law, or as part of a qualifying
          business transaction with appropriate user protections.
        </LegalP>
        <LegalP>
          Flowtrium also restricts human access to Google user data. Human
          access will occur only where permitted by Google&apos;s policies and
          applicable law, such as when necessary for security, legal compliance,
          or where the user has provided the required authorization.
        </LegalP>
        <LegalP>
          Google&apos;s current policy specifically requires these limitations
          on use and transfer of Google Workspace data. Google for Developers
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>7. Google Authentication</LegalH2>
        <LegalP>
          Flowtrium may provide an option to authenticate using Google.
        </LegalP>
        <LegalP>
          When you choose Google authentication, Google may provide Flowtrium
          with information necessary to authenticate your account.
        </LegalP>
        <LegalP>Flowtrium uses this information solely to:</LegalP>
        <LegalUl>
          <li>Authenticate your identity;</li>
          <li>Create or access your Flowtrium account;</li>
          <li>Associate your account with your organization;</li>
          <li>Maintain your login session; and</li>
          <li>Provide account-related functionality.</li>
        </LegalUl>
        <LegalP>
          Flowtrium does not receive or store your Google Account password.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>8. Work and Organization Information</LegalH2>
        <LegalP>
          Flowtrium may collect information related to your use of the platform,
          including:
        </LegalP>
        <LegalUl>
          <li>Projects</li>
          <li>Tasks</li>
          <li>Subtasks</li>
          <li>Assignments</li>
          <li>Task status</li>
          <li>Comments</li>
          <li>Notes</li>
          <li>Deadlines</li>
          <li>Team information</li>
          <li>Department information</li>
          <li>Work schedules</li>
          <li>Attendance information, where enabled</li>
          <li>Work-status information</li>
          <li>Productivity or activity information, where enabled</li>
          <li>Files and documents uploaded to Flowtrium</li>
          <li>Organization announcements</li>
          <li>Other workplace information submitted through the Services</li>
        </LegalUl>
        <LegalP>
          This information is used to provide workforce and project-management
          functionality to the organization and its authorized users.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>9. Device and Technical Information</LegalH2>
        <LegalP>
          When you use Flowtrium, we may automatically collect certain technical
          information, including:
        </LegalP>
        <LegalUl>
          <li>Device type</li>
          <li>Device model</li>
          <li>Operating system</li>
          <li>Operating system version</li>
          <li>Flowtrium application version</li>
          <li>IP address</li>
          <li>Network information</li>
          <li>Language and regional settings</li>
          <li>Application identifiers</li>
          <li>Crash reports</li>
          <li>Diagnostic information</li>
          <li>Log information</li>
          <li>Security-related information</li>
          <li>General application usage information</li>
        </LegalUl>
        <LegalP>This information may be used to:</LegalP>
        <LegalUl>
          <li>Operate Flowtrium;</li>
          <li>Maintain application security;</li>
          <li>Diagnose technical issues;</li>
          <li>Detect abuse;</li>
          <li>Improve reliability;</li>
          <li>Troubleshoot errors; and</li>
          <li>Improve the Services.</li>
        </LegalUl>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>10. Files and Documents</LegalH2>
        <LegalP>
          Users and organizations may upload or create files and documents
          through Flowtrium.
        </LegalP>
        <LegalP>Such content may include:</LegalP>
        <LegalUl>
          <li>Business documents</li>
          <li>Project documents</li>
          <li>Images</li>
          <li>Reports</li>
          <li>Spreadsheets</li>
          <li>Presentations</li>
          <li>Other files submitted by authorized users</li>
        </LegalUl>
        <LegalP>
          Flowtrium processes these files solely for the purposes of providing
          the functionality requested by the user or organization.
        </LegalP>
        <LegalP>
          Where a file is connected to Google Drive, the relevant Google Drive
          permissions and Google API policies also apply.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>11. Notifications</LegalH2>
        <LegalP>Flowtrium may use push-notification services to send:</LegalP>
        <LegalUl>
          <li>Task notifications</li>
          <li>Project updates</li>
          <li>Assignment notifications</li>
          <li>Meeting reminders</li>
          <li>Organization announcements</li>
          <li>Security notifications</li>
          <li>Account notifications</li>
          <li>Other service-related communications</li>
        </LegalUl>
        <LegalP>
          Users may control notification permissions through their device
          settings.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>12. How We Use Information</LegalH2>
        <LegalP>We may use information collected through Flowtrium to:</LegalP>
        <LegalUl>
          <li>Create and manage accounts;</li>
          <li>Authenticate users;</li>
          <li>Provide workforce-management functionality;</li>
          <li>Manage projects;</li>
          <li>Manage tasks and assignments;</li>
          <li>Manage schedules;</li>
          <li>Facilitate workplace communication;</li>
          <li>Integrate authorized Google services;</li>
          <li>Synchronize authorized calendar information;</li>
          <li>Manage authorized documents and files;</li>
          <li>Provide notifications;</li>
          <li>Provide customer support;</li>
          <li>Maintain and improve Flowtrium;</li>
          <li>Diagnose errors and technical problems;</li>
          <li>Maintain application security;</li>
          <li>Detect fraud, abuse, and unauthorized access;</li>
          <li>Comply with legal obligations; and</li>
          <li>Enforce our agreements and policies.</li>
        </LegalUl>
        <LegalP>We do not sell personal information.</LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>13. How We Share Information</LegalH2>
        <LegalP>
          We may share or provide access to information in the following
          circumstances.
        </LegalP>
        <LegalH3>13.1 Within Your Organization</LegalH3>
        <LegalP>
          If your Flowtrium account is provided by an organization, authorized
          administrators, managers, or other users may have access to
          information associated with your organization&apos;s workspace.
        </LegalP>
        <LegalP>
          The information accessible to other users depends on the
          organization&apos;s configuration and your role and permissions.
        </LegalP>
        <LegalP>
          This may include projects, tasks, assignments, schedules, work
          activity, attendance information, documents, and other workplace
          information.
        </LegalP>
        <LegalH3>13.2 Service Providers</LegalH3>
        <LegalP>
          We may use trusted service providers to operate Flowtrium, including
          providers for:
        </LegalP>
        <LegalUl>
          <li>Cloud infrastructure</li>
          <li>Database hosting</li>
          <li>Authentication</li>
          <li>Application infrastructure</li>
          <li>Push notifications</li>
          <li>Security</li>
          <li>Error monitoring</li>
          <li>Technical support</li>
          <li>Other services necessary to operate Flowtrium</li>
        </LegalUl>
        <LegalP>
          These providers are permitted to process information only as necessary
          to provide their services or as otherwise permitted by applicable law.
        </LegalP>
        <LegalH3>13.3 Google Services</LegalH3>
        <LegalP>
          When you explicitly authorize a Google integration, information may be
          exchanged between Flowtrium and the applicable Google service as
          necessary to provide the authorized functionality.
        </LegalP>
        <LegalP>
          Such processing is governed by this Privacy Policy and applicable
          Google API policies.
        </LegalP>
        <LegalH3>13.4 Legal Requirements</LegalH3>
        <LegalP>
          We may disclose information where reasonably necessary to:
        </LegalP>
        <LegalUl>
          <li>Comply with applicable laws;</li>
          <li>Respond to lawful legal requests;</li>
          <li>Protect our rights or property;</li>
          <li>Protect users or the public;</li>
          <li>Investigate fraud or security incidents; or</li>
          <li>Enforce our legal agreements.</li>
        </LegalUl>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>14. Data Storage and Security</LegalH2>
        <LegalP>
          We use reasonable technical and organizational safeguards designed to
          protect personal information and Google user data against unauthorized
          access, disclosure, alteration, or destruction.
        </LegalP>
        <LegalP>
          Depending on the information and functionality, safeguards may
          include:
        </LegalP>
        <LegalUl>
          <li>HTTPS/TLS encryption during transmission;</li>
          <li>Authentication controls;</li>
          <li>Role-based access controls;</li>
          <li>Access restrictions;</li>
          <li>Secure server infrastructure;</li>
          <li>Logging and monitoring;</li>
          <li>Security updates;</li>
          <li>Backup and recovery procedures; and</li>
          <li>
            Other appropriate technical and organizational security measures.
          </li>
        </LegalUl>
        <LegalP>
          We do not guarantee that any electronic system can be completely
          secure.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>15. Storage of Google User Data</LegalH2>
        <LegalP>
          Google user data accessed through authorized Google APIs is stored and
          processed only as necessary to provide the corresponding Flowtrium
          functionality.
        </LegalP>
        <LegalP>
          Flowtrium does not retain Google user data longer than reasonably
          necessary for the authorized functionality, subject to applicable
          technical, legal, security, and organizational requirements.
        </LegalP>
        <LegalP>
          Where Google API policies impose additional requirements regarding
          storage, caching, deletion, or retention, Flowtrium will handle the
          applicable Google user data in accordance with those requirements.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>16. Data Retention</LegalH2>
        <LegalP>
          We retain information for as long as reasonably necessary to:
        </LegalP>
        <LegalUl>
          <li>Provide the Services;</li>
          <li>Maintain user accounts;</li>
          <li>Provide organization functionality;</li>
          <li>Fulfill contractual obligations;</li>
          <li>Maintain security;</li>
          <li>Resolve disputes;</li>
          <li>Prevent fraud and abuse;</li>
          <li>Comply with legal requirements; or</li>
          <li>
            Fulfill another legitimate purpose described in this Privacy Policy.
          </li>
        </LegalUl>
        <LegalP>
          When information is no longer required, it may be deleted, anonymized,
          or securely disposed of.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>17. Account and Data Deletion</LegalH2>
        <LegalP>
          Users may request deletion of their Flowtrium account and associated
          personal information by contacting us at:
          <br />
          business@nebuloidtechstudio.com
        </LegalP>
        <LegalP>
          Where an account-deletion feature is available within Flowtrium, users
          may also initiate deletion through the application.
        </LegalP>
        <LegalP>Deletion requests may be subject to:</LegalP>
        <LegalUl>
          <li>Legal retention requirements;</li>
          <li>Security and fraud-prevention requirements;</li>
          <li>Contractual obligations;</li>
          <li>Organization-level retention requirements; or</li>
          <li>Other lawful requirements.</li>
        </LegalUl>
        <LegalP>
          If your Flowtrium account is managed by an organization, certain
          information may remain under the organization&apos;s control in
          accordance with its applicable policies and agreement with Nebuloid.
        </LegalP>
        <LegalP>
          When a user disconnects a Google service from Flowtrium, Flowtrium
          will stop accessing the relevant Google data through that
          authorization, subject to applicable technical and legal requirements.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>18. Organization-Managed Accounts</LegalH2>
        <LegalP>
          If your Flowtrium account is provided by an employer or other
          organization, that organization may determine:
        </LegalP>
        <LegalUl>
          <li>Which features you can access;</li>
          <li>What workplace information is collected;</li>
          <li>What information you are required to provide;</li>
          <li>Who within the organization can access your information;</li>
          <li>How workplace information is used; and</li>
          <li>How long certain workplace information is retained.</li>
        </LegalUl>
        <LegalP>
          For questions regarding organization-controlled information, you may
          also contact your organization&apos;s administrator.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>19. Third-Party Services</LegalH2>
        <LegalP>
          Flowtrium may integrate with third-party services, including Google
          services, hosting providers, authentication providers, notification
          services, analytics or diagnostics services, and other infrastructure
          providers.
        </LegalP>
        <LegalP>
          Third-party services may have their own terms and privacy policies.
        </LegalP>
        <LegalP>
          Where Flowtrium accesses Google user data, such access is subject to
          applicable Google API policies and the permissions authorized by the
          user.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>20. Cookies and Similar Technologies</LegalH2>
        <LegalP>
          Flowtrium&apos;s website and web application may use cookies, local
          storage, session technologies, and similar technologies for purposes
          such as:
        </LegalP>
        <LegalUl>
          <li>Authentication;</li>
          <li>Maintaining user sessions;</li>
          <li>Remembering preferences;</li>
          <li>Security;</li>
          <li>Performance monitoring;</li>
          <li>Troubleshooting; and</li>
          <li>Improving the Services.</li>
        </LegalUl>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>21. Children&apos;s Privacy</LegalH2>
        <LegalP>
          Flowtrium is designed for organizations, employees, professionals, and
          authorized workplace users.
        </LegalP>
        <LegalP>
          Flowtrium is not intended for children under the age of 13.
        </LegalP>
        <LegalP>
          We do not knowingly collect personal information from children under
          13 for independent use of the Services.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>22. International Data Processing</LegalH2>
        <LegalP>
          Depending on our infrastructure and third-party service providers,
          information may be stored or processed in countries other than the
          country where you reside.
        </LegalP>
        <LegalP>
          Where required by applicable law, appropriate safeguards will be
          implemented for such processing.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>23. Your Privacy Rights</LegalH2>
        <LegalP>Depending on applicable law, you may have rights to:</LegalP>
        <LegalUl>
          <li>Access your personal information;</li>
          <li>Correct inaccurate information;</li>
          <li>Request deletion;</li>
          <li>Request restriction of certain processing;</li>
          <li>Object to certain processing;</li>
          <li>Request portability of applicable information; and</li>
          <li>Withdraw consent where applicable.</li>
        </LegalUl>
        <LegalP>
          You may exercise applicable rights by contacting:
          <br />
          business@nebuloidtechstudio.com
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>24. Google API Limited Use Disclosure</LegalH2>
        <LegalP>
          Flowtrium&apos;s use of information received from Google APIs will
          adhere to the Google API Services User Data Policy, including the
          Limited Use requirements.
        </LegalP>
        <LegalP>
          Flowtrium requests access to Google user data only where that access
          is necessary to provide a feature that the user or organization has
          chosen to use.
        </LegalP>
        <LegalP>
          Google user data is not sold, used for advertising, or used to create
          generalized AI or machine-learning models.
        </LegalP>
        <LegalP>
          Google user data is not transferred to third parties except as
          permitted by Google&apos;s applicable policies and the purposes
          described in this Privacy Policy.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>25. Changes to This Privacy Policy</LegalH2>
        <LegalP>
          We may update this Privacy Policy when our Services, integrations,
          data practices, or applicable legal requirements change.
        </LegalP>
        <LegalP>
          When material changes are made, we may update the “Last Updated” date
          and, where appropriate, provide additional notice through Flowtrium or
          other appropriate channels.
        </LegalP>
        <LegalP>
          The current version of this Privacy Policy will always be available
          at:
          <br />
          https://flowtrium.io/privacy-policy
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>26. Contact Us</LegalH2>
        <LegalP>
          For privacy questions, data-access requests, account deletion
          requests, or concerns regarding the handling of personal information,
          contact:
          <br />
          Nebuloid Tech Studio LLP
          <br />
          Application: Flowtrium
          <br />
          Website: https://flowtrium.io/
          <br />
          Email: business@nebuloidtechstudio.com
        </LegalP>
        <LegalP>
          For Google API or Google user-data related concerns, please include
          “Google Data Privacy Request” in the subject line where appropriate.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalSection>
        <LegalH2>27. Consent</LegalH2>
        <LegalP>
          By using Flowtrium and, where applicable, authorizing a connection to
          a Google service, you acknowledge that you have read and understood
          this Privacy Policy.
        </LegalP>
        <LegalP>
          Where Flowtrium requests access to Google user data, you will be
          presented with the applicable Google authorization and consent process
          before such access is obtained.
        </LegalP>
      </LegalSection>
      <LegalRule />

      <LegalP>© 2026 Nebuloid Tech Studio LLP. All Rights Reserved.</LegalP>
      <LegalRule />
    </LegalPage>
  );
}
