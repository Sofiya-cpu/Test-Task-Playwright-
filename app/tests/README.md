# Time spent on each part:

## Test plan - ~1h

## Bug Report - ~40 min

## Test Automation - ~2h

## AI-Assisted Testing - ~2h

# My assumptions:

1. Viewer must have restricted rights (read-only)
2. There must be an option to add Feature to Release
3. Some Endpoints are poorely named, e.g.: /features/{id} can be get/patch/delete.
   Recommendation: use different paths, e.g. get/features/{id}, update/features/{id}, delete/features/{id}
4. CSV button does not work (but it's maybe it's ok because I see the 'Export to CSV' feature on its)

# My questions:

The questions were also provided in the test-plan. Let me duplicate them here:

1. **Feature Status Transitions**:

   - Can features move backwards in status (e.g., Ready → In Progress or "Released" back to "Draft")?
   - Can features skip statuses (e.g., Draft → Released directly)?
   - Is Released a final/locked state?

2. **Role Permissions**:

   - Currently, Viewer appears to have the same rights as Admin/Developer
   - Can Viewer create/edit/delete features? (UI suggests yes, but should be restricted according to logic)
   - Recommendation: Admin and Developer should have similar rights, but Viewer must be read-only

3. **Deployment Duration**:

   - How long should the async deployment job take? Is there a timeout?

4. **Notifications**:

   - How may notifications can be shown at a time?
   - Is there notification history?
   - Only deployments are present in notifications?

5. **Data Validation**: What are the exact validation rules for:

   - Feature name (min/max length?)
   - Description fields (max length?)
   - Target Date - can it be in the past? (Currently allowed)

6. **Release Management**:

   - Why are "Ready" features not visible in the Releases section for adding to releases?
   - Can releases be updated after creation? (Currently no update option in UI, but PATCH works via API)
   - "Adding features to releases" - should this allow selecting existing features from a list, not just entering description?
     On the contrary, /feature endpoint has "releaseId": "string". So is it expected that release is added to the feature?
   - Can release be deleted? (Currently, no option via API)

7. **UI/UX Improvements**:

   - Dashboard cards (Total Features, Pending Releases, etc.) - should these be clickable and navigate to corresponding lists?
   - Add username display on dashboard (e.g., "Hi, username") to show which account is logged in
   - Clicking "Launchpad" logo briefly shows /login page before redirecting
   - Are released build notifications personal? E.g. Admin released -> the notification is present. But not present for dev, for example

8. **Missing Functionality**:
   - Recent Activity section - no logs for deleted features or status change history
   - Search functionality - does it search by title only, or also by description?
   - No option to edit/delete releases in UI (though PATCH endpoint exists in API)
