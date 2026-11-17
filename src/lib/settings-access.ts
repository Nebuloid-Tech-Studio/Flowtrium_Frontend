/**
 * Settings sections that only some roles may open. They mirror the server, which refuses
 * changes from anyone else: organization details, holidays and schedules are the Owner's;
 * project templates, statuses, defaults and approval rules are the Owner's and Admins';
 * inviting people and managing roles is for Owners, Admins and Managers.
 * Sections not listed (profile, preferences, notifications, integrations) are open to everyone.
 */
const SETTINGS_ROLE_ROUTES: { route: string; roles: string[] }[] = [
  { route: "/settings/organization", roles: ["OWNER"] },
  { route: "/settings/projects", roles: ["OWNER", "ADMIN"] },
  { route: "/settings/users-permissions", roles: ["OWNER", "ADMIN", "MANAGER"] },
];

function matches(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

/** Whether someone with this role may open this settings page. */
export function canOpenSettingsRoute(pathname: string, role: string | undefined): boolean {
  const rule = SETTINGS_ROLE_ROUTES.find((r) => matches(pathname, r.route));
  return !rule || (!!role && rule.roles.includes(role));
}
