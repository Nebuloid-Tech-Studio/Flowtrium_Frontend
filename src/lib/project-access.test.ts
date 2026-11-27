import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canCreateProject, canDeleteProject, canEditProject } from "./project-access";

const owner = { userId: 1, role: "OWNER" };
const manager = { userId: 2, role: "MANAGER" };
const employee = { userId: 3, role: "EMPLOYEE" };

describe("project controls", () => {
  it("offers an employee no project creation, editing or deletion", () => {
    assert.equal(canCreateProject(employee), false);
    assert.equal(canDeleteProject(employee), false);
    // Not even where an old record still names them as the manager.
    assert.equal(canEditProject(employee, employee.userId), false);
  });

  it("lets a manager create projects and edit only the ones they run", () => {
    assert.equal(canCreateProject(manager), true);
    assert.equal(canEditProject(manager, manager.userId), true);
    assert.equal(canEditProject(manager, 99), false);
    assert.equal(canDeleteProject(manager), false);
  });

  it("lets the Owner do all three", () => {
    assert.equal(canCreateProject(owner), true);
    assert.equal(canEditProject(owner, 99), true);
    assert.equal(canDeleteProject(owner), true);
  });

  it("offers nothing before the viewer is known", () => {
    assert.equal(canCreateProject(null), false);
    assert.equal(canEditProject(null, 1), false);
  });
});
