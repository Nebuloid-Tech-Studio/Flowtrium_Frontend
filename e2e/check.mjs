import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";

const s = JSON.parse(fs.readFileSync(process.env.E2E_STATE, "utf8"));
const WEB = "http://localhost:3000", API = "http://localhost:4000/api";
fs.mkdirSync("shots", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const problems = [];
const tokens = {}, pages = {};
let shot = 0;
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

async function api(who, method, path, body, expected = [200, 201]) {
  const res = await fetch(API + path, { method, headers: { authorization: `Bearer ${tokens[who]}`, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  assert.ok(expected.includes(res.status), `${who} ${method} ${path}: ${res.status} ${JSON.stringify(json)}`);
  return json.data;
}
async function signIn(who) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 2300 } });
  const page = await context.newPage();
  // Production serves the API on the site's own address too; nginx does that there.
  await page.route(`${WEB}/api/**`, (r) => r.continue({ url: r.request().url().replace(WEB, "http://localhost:4000") }));
  page.on("pageerror", (e) => problems.push(`${who} page error: ${e.message}`));
  page.on("response", (r) => { if (r.status() >= 500) problems.push(`${who} ${r.status()} ${r.url()}`); });
  page.on("dialog", (d) => d.accept());
  await page.goto(`${WEB}/auth`);
  await page.getByLabel("Email").fill(`${who}@browser.test`);
  await page.getByPlaceholder("Enter your password").fill("Browser-check-1");
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await page.waitForFunction(() => !!localStorage.getItem("accessToken"));
  await page.waitForURL((u) => !u.pathname.startsWith("/auth"));
  tokens[who] = await page.evaluate(() => localStorage.getItem("accessToken"));
  pages[who] = page;
}
const snap = (page, name) => page.screenshot({ path: `shots/${String(++shot).padStart(2, "0")}-${name}.png`, fullPage: true });
const taskUrl = (id) => `/tasks/${id}`;
const subUrl = `/tasks/${s.parentId}/subtasks/${s.subId}`;
async function open(who, path, ready = "Assignment & Revision History") {
  await pages[who].goto(WEB + path);
  await pages[who].getByText(ready).first().waitFor({ timeout: 20000 });
  return pages[who];
}
async function uploadVia(page, button, file) {
  await page.getByRole("button", { name: button, exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.locator('input[type="file"]').setInputFiles({ name: file, mimeType: "image/png", buffer: PNG });
  await dialog.getByRole("button", { name: "Upload", exact: true }).click();
  await dialog.waitFor({ state: "detached" });
}
async function submitVia(page) {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith("/review")),
    page.getByRole("button", { name: "Submit For Review" }).click(),
  ]);
  assert.ok(res.ok(), `submit: ${res.status()}`);
  await page.getByText("Under Review", { exact: true }).first().waitFor();
}
const fact = (page, label, value) => page.locator("dl > div", { hasText: label }).getByText(value, { exact: true }).waitFor();
async function reviseVia(page, scope, assignee, instructions) {
  await scope.getByRole("button", { name: "Request Revision", exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText(/Retain current assignee/).waitFor();
  assert.ok(await dialog.getByRole("radio", { name: /Retain current assignee/ }).isChecked());
  await dialog.getByRole("radio", { name: "Reassign to someone else" }).check();
  assert.ok(await dialog.getByRole("button", { name: "Request Revision" }).isDisabled());
  await dialog.getByLabel("New assignee").selectOption({ label: assignee });
  await dialog.getByLabel(/Instructions/).fill(instructions);
  await snap(page, "revision-dialog");
  await dialog.getByRole("button", { name: "Request Revision" }).click();
  await dialog.waitFor({ state: "detached" });
}
const designsOf = (who, id) => api(who, "GET", `/tasks/${id}/deliverables`);
const decide = async (who, id, what, comment) => {
  const [d] = await designsOf(who, id);
  await api(who, "POST", `/tasks/${id}/deliverables/${d.id}/versions/${d.latestVersion.id}/${what}`, comment ? { comment, decisionComment: comment } : {});
};
const step = (t) => console.log("ok:", t);

try {
  for (const who of ["owner", "manager", "employee", "colleague", "recipient"]) await signIn(who);
  step("everyone signs in");

  // A normal task
  let p = await open("employee", taskUrl(s.taskId));
  await uploadVia(p, "Add Design", "poster-v1.png");
  await submitVia(p);
  step("task: first version uploaded and submitted");
  const [poster] = await designsOf("owner", s.taskId);
  p = await open("owner", `/approvals/${s.taskId}/${poster.id}`, "Request Changes");
  await p.getByRole("button", { name: "Request Changes", exact: true }).click();
  await p.getByRole("dialog").getByPlaceholder("Provide your feedback...").fill("Use the brand red");
  await p.getByRole("dialog").getByRole("button", { name: "Request Changes", exact: true }).click();
  await p.getByRole("dialog").waitFor({ state: "detached" });
  step("task: the Owner asks for changes on the review page");
  p = await open("manager", taskUrl(s.taskId));
  await snap(p, "task-sent-back");
  await reviseVia(p, p, "Cole Colleague", "Keep the layout");
  await fact(p, "Current Assignee", "Cole Colleague");
  await snap(p, "task-revision-requested");
  step("task: the manager requests a revision and reassigns it");
  p = await open("employee", taskUrl(s.taskId), "Submission and Review History");
  assert.equal(await p.getByRole("button", { name: /Upload New Version|Add Design|Submit For Review/ }).count(), 0);
  await api("employee", "POST", `/tasks/${s.taskId}/deliverables`, { name: "late" }, [403]);
  await snap(p, "task-former-assignee");
  step("task: the former assignee reads only, on the page and through the API");
  p = await open("colleague", taskUrl(s.taskId));
  await uploadVia(p, "Upload New Version", "poster-v2.png");
  await submitVia(p);
  await decide("owner", s.taskId, "approve");
  p = await open("owner", taskUrl(s.taskId));
  await p.getByRole("button", { name: "Approve", exact: true }).click();
  await p.getByText("Task completed").waitFor();
  p = await open("owner", taskUrl(s.taskId));
  await fact(p, "Original Contributor", "Erin Employee");
  await fact(p, "Latest Contributor", "Cole Colleague");
  await p.getByText(/Assignment History \(/).click();
  await snap(p, "task-history");
  assert.equal((await designsOf("owner", s.taskId)).length, 1);
  const [download] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: /^Download .* of / }).first().click()]);
  assert.match(download.suggestedFilename(), /poster-v/);
  step("task: version 2 approved; contributors, history and download shown");

  // Reassigning without a revision
  p = await open("manager", taskUrl(s.plainId));
  await p.getByRole("button", { name: "Reassign", exact: true }).click();
  await p.getByRole("dialog").getByLabel("New assignee").selectOption({ label: "Cole Colleague" });
  await p.getByRole("dialog").getByRole("button", { name: "Reassign", exact: true }).click();
  await p.getByRole("dialog").waitFor({ state: "detached" });
  await fact(p, "Current Assignee", "Cole Colleague");
  step("task without designs: reassigned");

  // Subtask and parent
  p = await open("recipient", subUrl);
  await uploadVia(p, "Add Design", "hero-v1.png");
  await submitVia(p);
  await decide("employee", s.subId, "approve");
  await api("employee", "POST", `/tasks/${s.subId}/approve`);
  p = await open("employee", subUrl);
  await p.getByRole("button", { name: "Integrate into task" }).click();
  await p.getByText("Added to task as draft").waitFor();
  p = await open("employee", taskUrl(s.parentId));
  await submitVia(p);
  await decide("owner", s.parentId, "request-changes", "Logo too small");
  step("subtask: approved by the parent assignee, integrated, then the Owner asks for changes");
  p = await open("employee", taskUrl(s.parentId));
  await snap(p, "parent-sent-back");
  assert.equal(await p.getByRole("button", { name: "Upload New Version" }).count(), 0);
  await reviseVia(p, p, "Cole Colleague", "Bigger logo");
  await p.getByText(/It is being corrected on the subtask/).waitFor();
  await snap(p, "parent-revision-requested");
  p = await open("recipient", subUrl, "This work was reassigned");
  await snap(p, "subtask-former-assignee");
  step("subtask: reassigned from the parent; the former assignee sees only their contribution");
  p = await open("employee", taskUrl(s.parentId));
  await p.getByRole("link", { name: "Open the subtask" }).click();
  await p.waitForURL(`**${subUrl}`);
  await fact(p, "Current Assignee", "Cole Colleague");
  p = await open("colleague", subUrl);
  await snap(p, "subtask-new-assignee");
  await uploadVia(p, "Upload New Version", "hero-v2.png");
  await submitVia(p);
  await decide("employee", s.subId, "approve");
  await api("employee", "POST", `/tasks/${s.subId}/approve`);
  p = await open("employee", subUrl);
  await p.getByRole("button", { name: "Integrate into task" }).click();
  await p.getByText("Added to task as draft").waitFor();
  p = await open("employee", taskUrl(s.parentId));
  await submitVia(p);
  const onParent = await designsOf("owner", s.parentId);
  assert.equal(onParent.length, 1);
  assert.equal(onParent[0].latestVersion.versionNumber, 2);
  await decide("owner", s.parentId, "approve");
  p = await open("owner", taskUrl(s.parentId));
  await p.getByRole("button", { name: "Approve", exact: true }).click();
  await p.getByText("Task completed").waitFor();
  step("subtask: version 2 passes both approvals on the same parent design; the parent completes");
  const told = [];
  for (const path of [taskUrl(s.parentId), subUrl]) {
    p = await open("owner", path);
    told.push(await p.locator("details", { hasText: "Submission and Review History" }).locator("section").first().innerText());
    await snap(p, path === subUrl ? "subtask-history" : "parent-history");
  }
  assert.equal(told[0], told[1]);
  console.log(told[0]);
  step("parent and subtask pages show the same design history");
  assert.deepEqual(problems, []);
  step("no page errors and no server errors");
} catch (e) {
  for (const [who, page] of Object.entries(pages)) await snap(page, `failure-${who}`).catch(() => {});
  console.error(e, problems);
  process.exitCode = 1;
} finally {
  await browser.close();
}
