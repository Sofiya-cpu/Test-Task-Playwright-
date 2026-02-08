## BUG: [No option to add Feature to Release]

**Environment:**

- Browser: Chrome 144.0.7559.133
- OS: macOS 15.6.1
- App Version: 1.2.3

**Severity:** High // core feature missing, blocks Release Management testing
**Priority:** High // required for test plan completion, blocking QA

**Steps to Reproduce:**

1. Navigate to Releases page
2. Click "+New Release" button
3. Observe the modal window fields
4. Verify there is no "Features" field or option to add features

**Expected:**
Modal should include option to add/select features for the release (e.g., dropdown, multi-select, or "Add Feature" button)

**Actual:**
No feature-related fields present in the release creation modal

**Additional Context:**

- Test plan explicitly requires testing "Adding features to releases"
- Backend API may lack `features` parameter in /release
- Possible incomplete implementation of Release Management feature
- **Blocks testing:** Cannot complete test plan item "Adding features to releases"
- **TBU:** On the contrary, /feature endpoint has "releaseId": "string". So is it expected that release is added to the feature?

**Evidence:**
![Dashboard Redirect](app/tests/evidence/viewer.png)
