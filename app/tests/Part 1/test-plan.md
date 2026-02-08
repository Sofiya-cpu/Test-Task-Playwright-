# Test Plan for Launchpad Application

## 1. Document Information

- **Project**: Launchpad QA Test Task
- **Version**: 1.0
- **Date**: February 7, 2026
- **Author**: Sofiya Firman
- **Test Environment**:
  - Frontend: http://localhost:3000
  - API: http://localhost:3001
  - API Documentation: http://localhost:3001/api/docs

## 2. Objectives

- Verify core functionality of the Launchpad application
- Verify authentication and authorization mechanisms
- Test feature and release management workflows
- API endpoints work
- Identify bugs before production

## 3. Scope

### In Scope

- Authentication and authorization (login/logout, role-based access)
- Feature management (CRUD operations, status transitions)
- Release management (creating releases, deployment workflow)
- API endpoint testing

### Out of Scope

- Performance testing
- Security testing
- Browser compatibility
- Mobile responsive design

## 4. Test Environment

### Test Users

| Role      | Email                 | Password  |
| --------- | --------------------- | --------- |
| Admin     | admin@launchpad.test  | admin123  |
| Developer | dev@launchpad.test    | dev123    |
| Viewer    | viewer@launchpad.test | viewer123 |

### Technology Stack

- Frontend: Nuxt.js
- Backend: NestJS
- Database: PostgreSQL
- Cache: Redis

## 5. Test Cases

---

## 1. Authentication & Authorization

### AUTH-001: Role-Based Access - Admin role access verification

**Priority:** Critical  
**Preconditions:**

- User is logged in as **Admin**
- Features page is opened

### Steps:

1. Click "+ New Feature"
2. Fill in all required fields
3. Submit the form

### Expected Result:

- Feature is successfully created
- Feature appears in the list
- Admin can see **Edit** and **Delete** actions
- Changes are saved after page refresh

### AUTH-002: TBU - Role-Based Access - Viewer Restrictions

**Priority:** Critical  
**Preconditions:**

- User is logged in as **Viewer**
- Features page is opened

### Steps:

1. Check the Features page UI
2. Check if the **"+ New Feature"** button is visible
3. Check available actions for each feature
4. Check if the Releases page is present

### Expected Result:

Step 1:

- Viewer can see the list of features
- Viewer can use filters and search

Step 2:

- Viewer **cannot see** the "+ New Feature" button

Step 3:

- Viewer **cannot see** "Edit" or "Delete" actions
- Viewer has **read-only access**

Step 4:

- TBU - Release page either absent or available in read-only mode

### AUTH-003: Login with invalid password

- **Priority**: High
- **Preconditions**: User exists in database
- **Test Steps**:
  1. Navigate to http://localhost:3000
  2. Enter email
  3. Enter invalid password
  4. Click "Login" button
- **Expected Result**:
  - Error message displayed: "Invalid credentials". User remains on login page

### AUTH-004: Logout functionality

- **Priority**: Critical
- **Preconditions**: User is logged in
- **Test Steps**:
  1. Log in to the dashboard
  2. Click "Logout" button
- **Expected Result**:
  - User is redirected to login page

### AUTH-005: JWT token expiry

- **Priority**: High
- **Preconditions**: User is logged in, JWT_EXPIRY=15m
- **Test Steps**:
  1. Log in
  2. Wait 16 minutes (or expire token manually)
  3. Try to perform an action (e.g., create feature)
- **Expected Result**:
  - User is prompted to login page (or token is refreshed automatically). Action fails with 401 Unauthorized

---

## 2. Feature Management

### FEAT-001: Create new feature with valid data

- **Priority**: Critical
- **Preconditions**: User logged in as Admin or Developer
- **Test Steps**:
  1. Navigate to Features page
  2. Click "+ New Feature" button
  3. Enter any title
  4. Enter any description
  5. Select any status, e.g. "Draft"
  6. Click "Save"
- **Expected Result**:
  - Feature is created successfully with the corresponing data the user entered
  - Feature appears in features list
  - Success message is displayed

### FEAT-002: Create feature with empty name

- **Priority**: High
- **Preconditions**: User logged in as Admin or Developer
- **Test Steps**:
  1. Navigate to Features page
  2. Click "+ New Feature" button
  3. Leave name field empty
  4. Click "Save"
  5. Verify the error in the title field
- **Expected Result**:
  Validation error is displayed

### FEAT-003: Edit existing feature

- **Priority**: Critical
- **Preconditions**:
  - User logged in as Admin or Developer
  - At least one feature is creatde
- **Test Steps**:
  1. Navigate to Features page
  2. Click "Edit" on the existing feature
  3. Modify name, e.g. to "Updated feature name"
  4. Modify description
  5. Click "Save"
- **Expected Result**:
  - Changes are reflected in features list
  - Success message is displayed

### FEAT-004: Delete feature

- **Priority**: High
- **Preconditions**:
  - User logged in as Admin or Developer
  - At least one feature exists
- **Test Steps**:
  1. Navigate to Features page
  2. Click "Delete" on a feature
  3. Confirm deletion
  4. Verify the result
- **Expected Result**:
  - Feature is removed from list
  - Success message is displayed

### FEAT-005: Status transition verification

- **Priority**: Medium
- **Preconditions**:
  - At least one feature exists in the Draft status
  - Log in as Admin or Developer
- **Test Steps**:
  1. Navigate to Features page
  2. Follow the table below to verify statuses:

| Current Status | Change to Status | Expected Result                                 |
| -------------- | ---------------- | ----------------------------------------------- |
| Draft          | In Progress      | Transition allowed, status updated successfully |
| In Progress    | Ready            | Transition allowed, status updated successfully |
| Ready          | Released         | Transition allowed, status updated successfully |

- **Expected Result**:
  The statuses change according to the table

### FEAT-006: View feature details

- **Priority**: Medium
- **Preconditions**: At least one feature exists
- **Test Steps**:
  1. Log in as any user
  2. Navigate to Features page
  3. Click on a feature to view details
- **Expected Result**:
  - Feature detail page opens
  - All feature information is displayed (name, description, status, dates) with the corresponding data

---

## 3. Release Management

### REL-001: Create new release with valid data

- **Priority**: Critical
- **Preconditions**:
  - User logged in as Admin or Developer
- **Test Steps**:
  1. Navigate to Releases page
  2. Click "+ New Release" button
  3. Enter release name, e.g. "Test Release"
  4. Enter description, e.g. "Release 1.0.0 - Change permissions for the Viewer role."
  5. Enter future release date
  6. Click "Create"
- **Expected Result**:
  - Release appears in releases list
  - Success message is displayed
  - Release status is "Pending"

### REL-002: Deploy release (trigger async job)

- **Priority**: Critical
- **Preconditions**:
  - User logged in as Admin
  - Release exists with at least one feature
  - Release status is "Pending"
- **Test Steps**:
  1. Navigate to Releases page
  2. Click "Deploy" button
  3. Confirm deployment
- **Expected Result**:
  - Deployment job is triggered
  - Release status changes to "Deploying" or "In Progress"
  - After job completes: status changes to "Deployed"
  - TBU - Features in release change status to "Released"
  - Notification appears when deployment completes

### REL-003: Deploy release with no features

- **Priority**: Medium
- **Preconditions**:
  - User logged in as Admin
  - Release exists with NO features
- **Test Steps**:
  1. Navigate to Releases page
  2. Open release with no features
  3. Try to click "Deploy" button
- **Expected Result**:
  - TBU - Either: Deploy button is disabled OR: Validation error
  - Release is NOT deployed

### REL-004: Leave Target Date empty

- **Priority**: Medium
- **Preconditions**:
  - User logged in as Admin
- **Test Steps**:
  1. Navigate to Releases page
  2. Click "+ New Release"
  3. Enter Title and Description fields
  4. Click "Create"
- **Expected Result**:
  - Validation error appeard for the Target Date field. The Release is not created.

---

## 4. API Testing

### API-001: POST /auth/refresh - Valid refresh token

- **Priority**: High
- **Endpoint**: POST /api/auth/refresh
- **Preconditions**: User has valid refresh token from login
- **Test Steps**:
  1. Log in as admin@launchpad.test to get refresh token
  2. Send POST request to /api/auth/refresh
  3. Headers:
     - `Authorization: Bearer {access_token}`
     - `Content-Type: application/json`
  4. Body:
  ```json
  {
    "refreshToken": "{valid_refresh_token}"
  }
  ```
  5. Check response status and body
- **Expected Result**:
  - Status: 200 OK
  - Response contains new `access_token` and `refresh_token`
  - Old refresh token is invalidated

### API-002: GET /features/{id} - Valid feature ID

- **Priority**: High
- **Endpoint**: GET /api/features/{id}
- **Preconditions**:
  - User is authenticated (as any user)
  - At least one feature exists
- **Test Steps**:
  1. Get existing feature ID
  2. Send GET request to /api/features/{id}
  3. Headers:
     - `Authorization: Bearer {access_token}`
     - `Content-Type: application/json`
  4. Body:
  ```json
  {
    "id": "{valid_feature_id}"
  }
  ```
  5. Check response status and body
- **Expected Result**:
  - Status: 200 OK
  - Response contains the requested feature object, e.g:

```json
{
  "id": "ee8ff023-1d7e-427a-bafe-55cfed9cb025", // the requested feature ID
  "title": "test",
  "description": "",
  "status": "DRAFT",
  "priority": "MEDIUM",
  "createdAt": "2026-02-07T21:38:30.247Z",
  "updatedAt": "2026-02-07T21:38:30.247Z",
  "deletedAt": null,
  "userId": "70c70e18-26fb-481e-9548-c8e70a37c9c6", // the corresponding used ID
  "releaseId": null,
  "user": {
    "id": "70c70e18-26fb-481e-9548-c8e70a37c9c6", // the corresponding user data
    "name": "Viewer User",
    "email": "viewer@launchpad.test"
  },
  "release": null
}
```

- All data matches the requested feature

### API-003: PATCH /releases/{id} - Update with valid data

- **Priority**: Critical
- **Endpoint**: PATCH /api/releases/{id}
- **Preconditions**:
  - User logged in as Admin or Developer
  - Release exists and is not deployed
- **Test Steps**:
  1. Get existing release ID
  2. Send PATCH request to /api/releases/{id}
  3. Headers:
     - `Authorization: Bearer {access_token}`
     - `Content-Type: application/json`
  4. Body:
  ```json
  {
    "name": "2.0.1",
    "description": "Updated description",
    "targetDate": "{valid_feature_date}"
  }
  ```
  5. Check response status and body
  6. Verify changes in database (GET /api/releases/{id})
- **Expected Result**:
  Step 5:
  - Status: 200 OK
  - Response contains updated release object:

```json
{
  "id": "8d353805-8917-4029-8559-105593994f49", // the release ID
  "name": "2.0.1", // Updated name
  "description": "Updated via api", // Updated description
  "targetDate": "2026-02-08T21:30:00.000Z", // Updated date
  "deployedAt": null,
  "status": "PENDING",
  "createdAt": "2026-02-07T21:41:16.649Z",
  "updatedAt": "2026-02-08T08:44:27.498Z",
  "userId": "70c70e18-26fb-481e-9548-c8e70a37c9c6",
  "features": [],
  "user": {
    "id": "70c70e18-26fb-481e-9548-c8e70a37c9c6",
    "name": "Viewer User",
    "email": "viewer@launchpad.test"
  }
}
```

    Step 6:

- /get returns the updated data for the requested release id

### API-004: POST /auth/login - Invalid password (negative)

- **Priority**: Critical
- **Endpoint**: POST /api/auth/login
- **Preconditions**: User exists in database
- **Test Steps**:
  1. Send POST request to /api/auth/login
  2. Headers: `Content-Type: application/json`
  3. Body:
  ```json
  {
    "email": "admin@launchpad.test",
    "password": "wrongpassword"
  }
  ```
  4. Check response status and body
- **Expected Result**:
  - Status: 401 Unauthorized
  - Response:
  ```json
  {
    "message": "Invalid credentials",
    "error": "Unauthorized",
    "statusCode": 401
  }
  ```

### API-005: POST /auth/login - SQL injection attempt (edge case)

- **Priority**: High
- **Endpoint**: POST /api/auth/login
- **Preconditions**: None
- **Test Steps**:
  1. Send POST request to /api/auth/login
  2. Headers: `Content-Type: application/json`
  3. Body:
  ```json
  {
    "email": "admin' OR '1'='1",
    "password": "anything"
  }
  ```
  4. Check response status and body
- **Expected Result**:
  - Status: 401 Unauthorized
  - Response:
  ```json
  {
    "message": [
      "email must be an email",
      "password must be longer than or equal to 6 characters"
    ],
    "error": "Bad Request",
    "statusCode": 400
  }
  ```
  - No SQL injection vulnerability

### API-006: TBU - POST /releases/{id}/deploy - Deploy release without features (edge case)

- **Priority**: Medium
- **Endpoint**: POST /api/releases/{id}/deploy
- **Preconditions**:
  - User logged in as Admin
  - Release exists with NO features added
- **Test Steps**:
  1. Create a release without adding any features
  2. Send POST request to /api/releases/{id}/deploy
  3. Headers:
     - `Authorization: Bearer {access_token}`
     - `Content-Type: application/json`
  4. Check response status and body
- **Expected Result**:
  - Status: 400 Bad Request
  - TBU - Response:

```json
{
  "message": "Cannot deploy release with no features",
  "statusCode": 400
}
```

- No deployment job is triggered

### API-007: TBU - POST /releases/{id}/deploy - Deploy as Viewer role (negative)

- **Priority**: High
- **Endpoint**: POST /api/releases/{id}/deploy
- **Preconditions**:
  - User logged in as Viewer
  - Release exists with features
- **Test Steps**:
  1. Get existing release ID that has features
  2. Send POST request to /api/releases/{id}/deploy
  3. Headers:
  - `Authorization: Bearer {access_token}`
  - `Content-Type: application/json`
  4. Check response status and body
- **Expected Result**:
  - Status: 403 Forbidden
  - Response:
  ```json
  {
    "message": "Forbidden",
    "statusCode": 403
  }
  ```
  - Deployment job is NOT triggered
  - Viewer does not have permission to deploy

---

## 6. Test Execution Summary

| Category                       | Total Cases | Critical | High  | Medium | Low   |
| ------------------------------ | ----------- | -------- | ----- | ------ | ----- |
| Authentication & Authorization | 5           | 3        | 2     | 0      | 0     |
| Feature Management             | 6           | 3        | 1     | 2      | 0     |
| Release Management             | 4           | 2        | 0     | 2      | 0     |
| API Testing                    | 7           | 3        | 4     | 0      | 0     |
| **TOTAL**                      | **22**      | **11**   | **7** | **4**  | **0** |

---

## 7. Entry & Exit Criteria

### Entry Criteria

- All services (frontend, backend, postgres, redis) are running
- Database is seeded with test users
- Test environment is accessible at http://localhost:3000 and http://localhost:3001

### Exit Criteria

- All Critical priority test cases pass
- At least 90% of High priority test cases pass
- All blocking bugs are fixed or documented
- Test execution report is completed

---

## 8. Risks & Assumptions

### Risks

| Risk                                        | Impact | Mitigation                                   |
| ------------------------------------------- | ------ | -------------------------------------------- |
| Backend service crashes during testing      | High   | Restart containers, check logs               |
| Database data corruption                    | Medium | Use docker volumes, can recreate easily      |
| JWT tokens expire during long test sessions | Low    | Re-login as needed                           |
| Async deployment job fails                  | Medium | Check backend logs, verify job configuration |

### Assumptions

- JWT access token expires after 15 minutes
- JWT refresh token expires after 7 days
- Tests will be run on localhost environment

---

## 9. Notes & Observations

### Areas Needing Clarification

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

4. **Data Validation**: What are the exact validation rules for:

   - Feature name (min/max length?)
   - Description fields (max length?)
   - Target Date - can it be in the past? (Currently allowed)

5. **Release Management**:

   - Why are "Ready" features not visible in the Releases section for adding to releases?
   - Can releases be updated after creation? (Currently no update option in UI, but PATCH works via API)
   - "Adding features to releases" - should this allow selecting existing features from a list, not just entering description?
     On the contrary, /feature endpoint has "releaseId": "string". So is it expected that release is added to the feature?
   - Can release be deleted? (Currently, no option via API)

6. **UI/UX Improvements**:

   - Dashboard cards (Total Features, Pending Releases, .etc) - should these be clickable and navigate to corresponding lists?
   - Add username display on dashboard (e.g., "Hi, username") to show which account is logged in

7. **Missing Functionality**:
   - Recent Activity section - no logs for deleted features or status change history
   - Search functionality - does it search by title only, or also by description?
   - No option to edit/delete releases in UI (though PATCH endpoint exists in API)
   - Are released build notifications personal? E.g. Admin released -> the notification is present. But not present for dev, for example

### AI Tool Usage

This test plan was created with assistance from Claude AI for:

- Structuring the test plan format
- Formatting and organizing the document

---

## 10. Appendix

### Useful Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Check service status
docker-compose ps

# Restart a service
docker-compose restart backend

# Stop all services
docker-compose down

# Seed database with test users
docker-compose exec backend npx ts-node prisma/seed.ts

# Access Postgres database
docker-compose exec postgres psql -U launchpad -d launchpad
```

### API Testing with curl

```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@launchpad.test","password":"admin123"}'

# Get features (replace TOKEN)
curl http://localhost:3001/api/features \
  -H "Authorization: Bearer TOKEN"

# Create feature
curl -X POST http://localhost:3001/api/features \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"title":"Test Feature","description":"Test","status":"DRAFT","priority":"MEDIUM","releaseId":"{release_id}"}'
```
