## BUG: [Viewer role incorrectly granted CRUD permissions on Features and Releases]

**Environment:**

- Browser: Chrome 144.0.7559.133
- OS: macOS 15.6.1
- App Version: 1.2.3

**Severity:** High // because viewer can unintentionally remove features or deploy smth
**Priority:** Medium // because the dashboard is for internal users(employees, stakeholders, .etc), not consumers from the outer world

**Steps to Reproduce:**

0. A test release exists
1. Log in as a viewer
2. Navigate to Releases page
3. Click "Deploy" for a release
4. Verify the result

**Expected:** TBU - the 'Deploy' button is disabled or the Releases page is not displayed for the viewer

**Actual:** Viewer has the same rights as Admin/Dev

**Evidence:**
![Dashboard View Permissions](app/tests/evidence/viewer.png)

**Additional Context:**

- Permissions should be read-only only
- Viewer **can CRUD Features** as well (read-only only should be expected)
