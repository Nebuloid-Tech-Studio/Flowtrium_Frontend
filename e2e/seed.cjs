// Synthetic data for the browser check. Runs in the built backend's folder, against the CI job's own database.
const fs = require('fs');
const path = require('path');
if (process.env.DB_NAME !== 'flowtrium_e2e' || process.env.DB_HOST !== 'localhost') throw new Error('CI database only');
const dist = (p) => require(path.join(process.cwd(), 'dist', p));
require(path.join(process.cwd(), 'node_modules/reflect-metadata'));
const bcrypt = require(path.join(process.cwd(), 'node_modules/bcryptjs'));
(async () => {
  const db = dist('config/database').default;
  await db.sync();
  await dist('bootstrap').bootstrapData();
  const m = (file, name) => dist(`models/${file}.model`)[name];
  const Role = m('role', 'Role'), User = m('user', 'User'), Task = m('task', 'Task');
  const org = await m('organization', 'OrganizationSetting').create({ companyName: 'Browser Check', businessAddress: 'Test' });
  const password = await bcrypt.hash('Browser-check-1', 10);
  const ids = {};
  for (const [who, name, role] of [
    ['owner', 'Olivia Owner', 'Owner'], ['manager', 'Max Manager', 'Manager'], ['employee', 'Erin Employee', 'Employee'],
    ['colleague', 'Cole Colleague', 'Employee'], ['recipient', 'Rita Recipient', 'Employee'],
  ]) {
    const r = await Role.findOne({ where: { name: role, isSystem: true } });
    const [firstName, lastName] = name.split(' ');
    ids[who] = (await User.create({ firstName, lastName, name, phoneNumber: `+1000000${Object.keys(ids).length}`, email: `${who}@browser.test`, password, organizationId: org.id, roleId: r.id, status: 'ACTIVE' })).id;
  }
  const statuses = await dist('services/task-status.service').createDefaultTaskStatuses(org.id, ids.owner);
  const assigned = statuses.find((s) => s.name === 'Assigned').id;
  const ps = await m('project-status', 'ProjectStatus').create({ organizationId: org.id, name: 'Active', color: '#000000', sortOrder: 1, isDefault: true, createdBy: ids.owner });
  const project = await m('project', 'Project').create({ organizationId: org.id, projectCode: 'PRJ-E2E', name: 'Website', statusId: ps.id, status: 'ACTIVE', ownerId: ids.owner, managerId: ids.manager, createdBy: ids.owner });
  for (const [who, roleInProject] of [['manager', 'MANAGER'], ['employee', 'MEMBER'], ['colleague', 'MEMBER'], ['recipient', 'MEMBER']]) {
    await m('project-member', 'ProjectMember').create({ organizationId: org.id, projectId: project.id, userId: ids[who], roleInProject });
  }
  const task = async (title, assignee, by, parentTaskId = null) =>
    (await Task.create({ organizationId: org.id, projectId: project.id, title, statusId: assigned, assigneeId: ids[assignee], assignedBy: ids[by], createdBy: ids[by], parentTaskId, taskType: parentTaskId ? 'SUBTASK' : 'TASK', priority: 'MEDIUM', progress: 0 })).id;
  const taskId = await task('Poster task', 'employee', 'manager');
  const plainId = await task('Plain task', 'employee', 'manager');
  const parentId = await task('Landing page', 'employee', 'manager');
  const subId = await task('Landing page hero', 'recipient', 'employee', parentId);
  fs.writeFileSync(process.env.E2E_STATE, JSON.stringify({ ids, taskId, plainId, parentId, subId }));
  await db.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
