## BUG: [No truncation for long feature names in lists causes layout issues]

**Environment:**

- Browser: Chrome 144.0.7559.133
- OS: macOS 15.6.1
- App Version: 1.2.3

**Severity:** Low
**Priority:** High

**Steps to Reproduce:**

1. Open the Features page
2. Click +New Feature
3. Set Very long title (e.g. 300 characters)
4. Save it

**Expected:** Long titles are truncated
**Actual:** The title is scrollable and visually breaks UI

**Evidence:**
![Dashboard View Permissions](app/tests/evidence/longTitle.png)
