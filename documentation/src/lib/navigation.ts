export interface NavItem {
  title: string;
  href: string;
  items?: NavItem[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const navigation: NavSection[] = [
  {
    title: 'Getting Started',
    items: [
      { title: 'Overview', href: '/admin-guides/overview' },
      { title: 'Onboarding Walkthrough', href: '/admin-guides/onboarding/overview' },
    ],
  },
  {
    title: 'Deployment',
    items: [
      { title: 'Deployment Models', href: '/admin-guides/deployment/overview' },
      { title: 'Self-Hosted AWS', href: '/admin-guides/deployment/self-hosted-aws' },
      { title: 'Managing a Self-Hosted Deployment', href: '/admin-guides/deployment/self-hosted-operations' },
      { title: 'Zero-Touch MDM', href: '/admin-guides/deployment/zero-touch-mdm' },
      { title: 'Installing Without MDM or SSO', href: '/admin-guides/deployment/install-without-mdm' },
      { title: 'Windows MSI', href: '/admin-guides/deployment/windows-msi' },
      { title: 'Protecting Codex', href: '/admin-guides/deployment/codex' },
    ],
  },
  {
    title: 'Infrastructure Agents',
    items: [
      { title: 'Agent Quickstart', href: '/admin-guides/infrastructure/agent-quickstart' },
      { title: 'Tool-Activity Governance', href: '/admin-guides/infrastructure/tool-activity-governance' },
    ],
  },
  {
    title: 'Whiteout AI Connector',
    items: [
      { title: 'Overview', href: '/admin-guides/whiteout-ai-connector/overview' },
      { title: 'Connect an AI Assistant', href: '/admin-guides/whiteout-ai-connector/connect-ai-assistant' },
      { title: 'Connector Policy', href: '/admin-guides/whiteout-ai-connector/connector-policy' },
      { title: 'Write Actions', href: '/admin-guides/whiteout-ai-connector/write-actions' },
      { title: 'Vendor-Native Connector Control', href: '/admin-guides/whiteout-ai-connector/native-connector-control' },
      { title: 'Google Workspace (Zero-Click)', href: '/admin-guides/whiteout-ai-connector/google-workspace-dwd' },
      { title: 'Microsoft 365 (Zero-Click)', href: '/admin-guides/whiteout-ai-connector/microsoft-365-zero-click' },
      { title: 'Google Drive', href: '/admin-guides/whiteout-ai-connector/google-drive' },
      { title: 'SharePoint', href: '/admin-guides/whiteout-ai-connector/sharepoint' },
      { title: 'OneDrive', href: '/admin-guides/whiteout-ai-connector/onedrive' },
      { title: 'Dropbox', href: '/admin-guides/whiteout-ai-connector/dropbox' },
      { title: 'Box', href: '/admin-guides/whiteout-ai-connector/box' },
      { title: 'Confluence', href: '/admin-guides/whiteout-ai-connector/confluence' },
      { title: 'Notion', href: '/admin-guides/whiteout-ai-connector/notion' },
      { title: 'Gmail', href: '/admin-guides/whiteout-ai-connector/gmail' },
      { title: 'Google Calendar', href: '/admin-guides/whiteout-ai-connector/google-calendar' },
      { title: 'Outlook Mail', href: '/admin-guides/whiteout-ai-connector/outlook-mail' },
      { title: 'Outlook Calendar', href: '/admin-guides/whiteout-ai-connector/outlook-calendar' },
      { title: 'Microsoft Teams', href: '/admin-guides/whiteout-ai-connector/microsoft-teams' },
      { title: 'Slack', href: '/admin-guides/whiteout-ai-connector/slack' },
      { title: 'GitHub', href: '/admin-guides/whiteout-ai-connector/github' },
      { title: 'Jira', href: '/admin-guides/whiteout-ai-connector/jira' },
      { title: 'Linear', href: '/admin-guides/whiteout-ai-connector/linear' },
      { title: 'Asana', href: '/admin-guides/whiteout-ai-connector/asana' },
      { title: 'Trello', href: '/admin-guides/whiteout-ai-connector/trello' },
      { title: 'GitLab', href: '/admin-guides/whiteout-ai-connector/gitlab' },
      { title: 'Salesforce', href: '/admin-guides/whiteout-ai-connector/salesforce' },
      { title: 'HubSpot', href: '/admin-guides/whiteout-ai-connector/hubspot' },
      { title: 'Zoom', href: '/admin-guides/whiteout-ai-connector/zoom' },
      { title: 'Intercom', href: '/admin-guides/whiteout-ai-connector/intercom' },
    ],
  },
  {
    title: 'Data Integrations',
    items: [
      { title: 'GitHub', href: '/admin-guides/integrations/github' },
      { title: 'Confluence', href: '/admin-guides/integrations/confluence' },
      { title: 'Jira', href: '/admin-guides/integrations/jira' },
      { title: 'Notion', href: '/admin-guides/integrations/notion' },
      { title: 'Slack', href: '/admin-guides/integrations/slack' },
      { title: 'Microsoft Teams', href: '/admin-guides/integrations/microsoft-teams' },
      { title: 'Google Drive', href: '/admin-guides/integrations/google-drive' },
      { title: 'Trello', href: '/admin-guides/integrations/trello' },
      { title: 'Linear', href: '/admin-guides/integrations/linear' },
      { title: 'Asana', href: '/admin-guides/integrations/asana' },
      { title: 'SharePoint', href: '/admin-guides/integrations/sharepoint' },
      { title: 'AWS Bedrock', href: '/admin-guides/integrations/aws-bedrock' },
      { title: 'Custom Integration', href: '/admin-guides/integrations/custom-integration' },
    ],
  },
  {
    title: 'SSO & Identity',
    items: [
      { title: 'Microsoft Entra ID', href: '/admin-guides/sso-providers/microsoft-entra-id' },
      { title: 'Okta', href: '/admin-guides/sso-providers/okta' },
      { title: 'Google Workspace', href: '/admin-guides/sso-providers/google-workspace' },
      { title: 'OneLogin', href: '/admin-guides/sso-providers/onelogin' },
      { title: 'Ping Identity', href: '/admin-guides/sso-providers/ping-identity' },
      { title: 'JumpCloud', href: '/admin-guides/sso-providers/jumpcloud' },
      { title: 'Auth0', href: '/admin-guides/sso-providers/auth0' },
      { title: 'Generic OIDC', href: '/admin-guides/sso-providers/generic-oidc' },
      { title: 'Generic SAML (not available)', href: '/admin-guides/sso-providers/generic-saml' },
      { title: 'Groups, Users & SCIM', href: '/admin-guides/sso-providers/groups-users-scim' },
    ],
  },
  {
    title: 'Governance',
    items: [
      { title: 'Audit-Only Mode', href: '/admin-guides/governance/audit-only-mode' },
      { title: 'When Whiteout Is Unavailable', href: '/admin-guides/governance/when-whiteout-is-unavailable' },
      { title: 'Folders in AI Tools', href: '/admin-guides/governance/folders' },
      { title: 'Account Rules for AI Apps', href: '/admin-guides/governance/account-rules' },
      { title: 'Policy Exceptions for AI Apps', href: '/admin-guides/governance/policy-exceptions' },
    ],
  },
  {
    title: 'AI Footprint',
    items: [
      { title: 'Overview', href: '/admin-guides/ai-footprint/overview' },
      { title: 'Review and Triage', href: '/admin-guides/ai-footprint/review-and-triage' },
      { title: 'Shadow AI Findings', href: '/admin-guides/ai-footprint/shadow-ai' },
      { title: 'Get Coverage', href: '/admin-guides/ai-footprint/get-coverage' },
      { title: 'Browser Coverage', href: '/admin-guides/ai-footprint/browser-coverage' },
      { title: 'Third-Party AI Extensions', href: '/admin-guides/ai-footprint/ai-browser-extensions' },
      { title: 'Web AI Sites', href: '/admin-guides/ai-footprint/web-ai-sites' },
      { title: 'Personal and Work Accounts', href: '/admin-guides/ai-footprint/account-types' },
      { title: 'Built-In Browser AI', href: '/admin-guides/ai-footprint/built-in-browser-ai' },
      { title: 'AI Inside Work Apps', href: '/admin-guides/ai-footprint/ai-in-work-apps' },
      { title: 'AI Apps Connected With Work Accounts', href: '/admin-guides/ai-footprint/connected-ai-apps' },
      { title: 'Vendor Audit Logs', href: '/admin-guides/ai-footprint/vendor-audit-logs' },
      { title: 'Network Visibility', href: '/admin-guides/ai-footprint/network-visibility' },
      { title: 'Importing Network Logs', href: '/admin-guides/ai-footprint/network-logs' },
      { title: 'The Hard Layer', href: '/admin-guides/ai-footprint/hard-layer' },
      { title: 'Hard Layer: Chrome and Edge', href: '/admin-guides/ai-footprint/hard-layer-browser-policy' },
      { title: 'Hard Layer: VS Code Extensions', href: '/admin-guides/ai-footprint/hard-layer-vscode-extensions' },
      { title: 'Hard Layer: Jamf Pro', href: '/admin-guides/ai-footprint/hard-layer-jamf-restricted-software' },
      { title: 'Hard Layer: Intune App Control', href: '/admin-guides/ai-footprint/hard-layer-intune-app-control' },
      { title: 'Hard Layer: Microsoft Entra ID', href: '/admin-guides/ai-footprint/hard-layer-entra-app-signin' },
      { title: 'Hard Layer: Defender for Endpoint', href: '/admin-guides/ai-footprint/hard-layer-defender-indicators' },
    ],
  },
  {
    title: 'Compliance Evidence',
    items: [
      { title: 'Overview', href: '/admin-guides/compliance-evidence/overview' },
      { title: 'Frameworks and Controls', href: '/admin-guides/compliance-evidence/frameworks-and-controls' },
      { title: 'AI System Register', href: '/admin-guides/compliance-evidence/ai-system-register' },
      { title: 'Evidence Packs', href: '/admin-guides/compliance-evidence/evidence-packs' },
      { title: 'GRC Connections (Vanta, Drata)', href: '/admin-guides/compliance-evidence/grc-connections' },
      { title: 'Preparing for an Audit', href: '/admin-guides/compliance-evidence/audit-preparation' },
      { title: 'Evidence Sources', href: '/admin-guides/compliance-evidence/evidence-sources' },
      { title: 'Control Catalog', href: '/admin-guides/compliance-evidence/control-catalog' },
    ],
  },
  {
    title: 'Injection Defense',
    items: [
      { title: 'Overview', href: '/admin-guides/injection-defense/overview' },
      { title: 'The Console', href: '/admin-guides/injection-defense/console' },
      { title: 'Configuration & Rollout', href: '/admin-guides/injection-defense/configuration' },
      { title: 'Investigating Detections', href: '/admin-guides/injection-defense/investigating-events' },
      { title: 'FAQ & Troubleshooting', href: '/admin-guides/injection-defense/troubleshooting' },
    ],
  },
  {
    title: 'Custom AI Apps',
    items: [
      { title: 'Overview', href: '/admin-guides/custom-ai-apps/overview' },
      { title: 'Register an App', href: '/admin-guides/custom-ai-apps/setup-wizard' },
      { title: 'Policies, Identity and Verdicts', href: '/admin-guides/custom-ai-apps/policies-and-identity' },
      { title: 'Guard API Reference', href: '/admin-guides/custom-ai-apps/guard-api' },
      { title: 'SDK Integration', href: '/admin-guides/custom-ai-apps/sdk-integration' },
      { title: 'Zero-Code Coverage', href: '/admin-guides/custom-ai-apps/zero-code-coverage' },
      { title: 'Gateways', href: '/admin-guides/custom-ai-apps/gateways' },
      { title: 'Browser, Bedrock and Infrastructure', href: '/admin-guides/custom-ai-apps/browser-bedrock-infrastructure' },
      { title: 'Monitoring and Troubleshooting', href: '/admin-guides/custom-ai-apps/monitoring-and-troubleshooting' },
    ],
  },
  {
    title: 'SOC/SIEM Destinations',
    items: [
      { title: 'Webhook', href: '/admin-guides/soc-destinations/webhook' },
      { title: 'Splunk HEC', href: '/admin-guides/soc-destinations/splunk-hec' },
      { title: 'Azure Sentinel', href: '/admin-guides/soc-destinations/azure-sentinel' },
      { title: 'Elasticsearch', href: '/admin-guides/soc-destinations/elasticsearch' },
      { title: 'IBM QRadar', href: '/admin-guides/soc-destinations/ibm-qradar' },
      { title: 'AWS S3', href: '/admin-guides/soc-destinations/aws-s3' },
      { title: 'Admin Audit Hash Chain', href: '/admin-guides/soc-destinations/admin-audit-integrity' },
    ],
  },
  {
    title: 'MDM Providers',
    items: [
      { title: 'Microsoft Intune', href: '/admin-guides/mdm-providers/microsoft-intune' },
      { title: 'Jamf', href: '/admin-guides/mdm-providers/jamf' },
      { title: 'NinjaOne', href: '/admin-guides/mdm-providers/ninjaone' },
      { title: 'VMware Workspace ONE', href: '/admin-guides/mdm-providers/vmware-workspace-one' },
      { title: 'Kandji', href: '/admin-guides/mdm-providers/kandji' },
      { title: 'Mosyle', href: '/admin-guides/mdm-providers/mosyle' },
    ],
  },
  {
    title: 'Security & Encryption',
    items: [
      { title: 'BYOK Encryption', href: '/admin-guides/security/byok' },
      { title: 'BYOK Terraform Module', href: '/admin-guides/security/byok-terraform-module' },
      { title: 'Service Status and Notices', href: '/admin-guides/security/service-status' },
    ],
  },
  {
    title: 'Developers',
    items: [
      { title: 'Python SDK', href: '/admin-guides/developers/python-sdk' },
      { title: 'Node.js SDK', href: '/admin-guides/developers/node-sdk' },
      { title: 'AWS Lambda Layer', href: '/admin-guides/developers/lambda-layer' },
    ],
  },
];
