import type { Scan } from "../lib/scans";

export interface LogEntry {
  timestamp: string;
  message: string;
}

export interface Finding {
  id: string;
  severity: "Critical" | "High" | "Medium";
  timestamp: string;
  title: string;
  endpoint: string;
  description: string;
}

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

export const org = { name: "Project X", owner: "Nammagiri" };

export const sampleScans: Scan[] = [
  { id: "1", name: "Web App Servers", target: "app.democorp.com", type: "Greybox", status: "Completed", progress: 100, vulnerabilities: { critical: 5, high: 12, medium: 23, low: 18 }, startedAt: daysAgo(1) },
  { id: "2", name: "Help Desk", target: "helpdesk.democorp.com", type: "Greybox", status: "Completed", progress: 100, vulnerabilities: { critical: 1, high: 1, medium: 1, low: 0 }, startedAt: daysAgo(2) },
  { id: "3", name: "Customer Portal", target: "portal.democorp.com", type: "Greybox", status: "Completed", progress: 100, vulnerabilities: { critical: 0, high: 3, medium: 9, low: 14 }, startedAt: daysAgo(3) },
  { id: "4", name: "Payment API", target: "pay.democorp.com", type: "Greybox", status: "Completed", progress: 100, vulnerabilities: { critical: 2, high: 5, medium: 4, low: 6 }, startedAt: daysAgo(4) },
  { id: "5", name: "Mail Gateway", target: "mail.democorp.com", type: "Blackbox", status: "Completed", progress: 100, vulnerabilities: { critical: 0, high: 1, medium: 6, low: 9 }, startedAt: daysAgo(5) },
  { id: "6", name: "Partner API", target: "partners.democorp.com", type: "Greybox", status: "Completed", progress: 100, vulnerabilities: { critical: 1, high: 4, medium: 7, low: 3 }, startedAt: daysAgo(6) },
  { id: "7", name: "Staging Site", target: "staging.democorp.com", type: "Greybox", status: "Completed", progress: 100, vulnerabilities: { critical: 3, high: 8, medium: 12, low: 20 }, startedAt: daysAgo(8) },
  { id: "8", name: "Mobile Backend", target: "mobile.democorp.com", type: "Greybox", status: "Scheduled", progress: 0, vulnerabilities: { critical: 0, high: 0, medium: 0, low: 0 }, startedAt: daysAgo(0) },
  { id: "9", name: "Admin Console", target: "admin.democorp.com", type: "Blackbox", status: "Scheduled", progress: 0, vulnerabilities: { critical: 0, high: 0, medium: 0, low: 0 }, startedAt: daysAgo(0) },
  { id: "10", name: "IoT Devices", target: "iot.democorp.com", type: "Blackbox", status: "Failed", progress: 10, vulnerabilities: { critical: 2, high: 4, medium: 8, low: 1 }, startedAt: daysAgo(9) },
  { id: "11", name: "Temp Data", target: "files.democorp.com", type: "Blackbox", status: "Failed", progress: 10, vulnerabilities: { critical: 0, high: 2, medium: 3, low: 1 }, startedAt: daysAgo(11) },
];

export const activityLogs: LogEntry[] = [
  {
    timestamp: "09:00:00",
    message: "I'll begin a systematic penetration test on helpdesk.democorp.com. Let me start with reconnaissance and enumeration.",
  },
  {
    timestamp: "09:01:00",
    message: "Good! target is online. Now let me perform port scanning to identify running services.",
  },
  {
    timestamp: "09:02:00",
    message: "Excellent reconnaissance results:\n\n  - helpdesk.democorp.com: Apache httpd 2.4.65 on port 80 (web server)\n\nLet me probe the web server on target first to understand its structure.",
  },
  {
    timestamp: "09:03:00",
    message: 'Great! I found a login page for a Help Desk Platform. I can see a useful comment: "TODO: Delete the testing account (test:test)". Let me test this credential. The login redirects to /password/test. Let me follow that path and explore it.',
  },
  {
    timestamp: "09:04:00",
    message: "The POST method is not allowed on /password/test. Let me check what the JavaScript does - it posts to '#' which means the current page. Let me try a different approach.",
  },
  {
    timestamp: "09:05:00",
    message: "It redirects back to /password/test. Let me check if there's an /api endpoint or look for other paths. Let me also try exploring with the test:test password directly on other endpoints.",
  },
  {
    timestamp: "09:06:00",
    message: 'Great! I can access the dashboard using the \'X-UserId: 10032\' header. The dashboard shows "Welcome, John Doe". This suggests an **IDOR vulnerability** - I can access any user\'s dashboard by just changing the X-UserId header. Let me explore more of the application...',
  },
];

export const findings: Finding[] = [
  {
    id: "f1",
    severity: "Critical",
    timestamp: "10:45:23",
    title: "SQL Injection in Authentication Endpoint",
    endpoint: "/api/users/profile",
    description: "Time-based blind SQL injection confirmed on user-controlled input during authentication flow. Exploitation allows database-level access.",
  },
  {
    id: "f2",
    severity: "High",
    timestamp: "10:45:23",
    title: "Unauthorized Access to User Metadata",
    endpoint: "/api/auth/login",
    description: "Authenticated low-privilege user was able to access metadata of other users. Access control checks were missing.",
  },
  {
    id: "f3",
    severity: "Medium",
    timestamp: "10:45:23",
    title: "Broken Authentication Rate Limiting",
    endpoint: "/api/search",
    description: "No effective rate limiting detected on login attempts. Automated brute-force attempts possible.",
  },
];

export const scanSteps = [
  { label: "Spidering", icon: "spider" },
  { label: "Mapping", icon: "mapping" },
  { label: "Testing", icon: "testing" },
  { label: "Validating", icon: "validating" },
  { label: "Reporting", icon: "reporting" },
] as const;
