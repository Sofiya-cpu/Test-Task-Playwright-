## BUG: [Releases - New Release - Target Date can be set in the past]

**Environment:**

- Browser: Chrome 144.0.7559.133
- OS: macOS 15.6.1
- App Version: 1.2.3

**Severity:** Low
**Priority:** Low

**Steps to Reproduce:**

1. Open the releases page
2. Click +New Release
3. Set Target Date in the past (enter manually or via the calendar picker)
4. Enter the required fileds
5. Save the release

**Expected:** Only future dates can be set
**Actual:** User can set past dates

**Evidence:**
![Dashboard View Permissions](app/tests/evidence/pastDate.png)
