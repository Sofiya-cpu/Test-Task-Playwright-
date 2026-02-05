# QA Engineer Test Task: Feature Release Tracker

## Overview

You've joined a team working on **Launchpad**, an internal feature release tracking application. The app helps teams plan features, track development progress, and coordinate releases. Your task is to evaluate the application's quality and demonstrate your QA skills.

**Time budget:** ~2-3 hours (do not exceed 4 hours)

**Tech stack:**
- Frontend: Nuxt 3 (Vue.js)
- Backend: NestJS (Node.js)
- Database: PostgreSQL
- Background jobs: Redis + BullMQ
- Auth: JWT tokens

---

## Setup

### Prerequisites
- Docker and Docker Compose installed
- Node.js 18+ (for running automation tests)
- Git

### Running the Application

```bash
# Clone the repository
git clone <repository-url>
cd app

# Start all services
docker-compose up -d

# Wait for services to be healthy (~30 seconds)
docker-compose ps

# Application URLs
# Frontend: http://localhost:3000
# API: http://localhost:3001
# API Docs (Swagger): http://localhost:3001/api/docs
```

### Test Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@launchpad.test | admin123 |
| Developer | dev@launchpad.test | dev123 |
| Viewer | viewer@launchpad.test | viewer123 |

---

## Part 1: Test Plan (Written)

**Deliverable:** A test plan document covering the application's core functionality.

### Requirements

Create a test plan that covers:

1. **Authentication & Authorization**
   - Login/logout flows
   - Role-based access (Admin, Developer, Viewer)
   - JWT token handling (expiry, refresh)

2. **Feature Management**
   - CRUD operations for features
   - Status transitions (Draft → In Progress → Ready → Released)
   - Validation rules

3. **Release Management**
   - Creating releases
   - Adding features to releases
   - Deployment workflow (the async job that "deploys" a release)

4. **API Testing**
   - At least 5 API endpoints with test cases
   - Include positive and negative scenarios
   - Consider edge cases

### Format

Structure your test plan with:
- Test case ID
- Description
- Preconditions
- Steps
- Expected result
- Priority (Critical/High/Medium/Low)

**Example:**
| ID | Description | Preconditions | Steps | Expected | Priority |
|----|-------------|---------------|-------|----------|----------|
| AUTH-001 | Login with valid credentials | User exists in system | 1. Navigate to /login 2. Enter email/password 3. Click Submit | User redirected to dashboard, JWT stored | Critical |

---

## Part 2: Bug Report

**Deliverable:** A detailed bug report for an issue you discover during exploratory testing.

### Requirements

Spend 20-30 minutes doing exploratory testing of the application. Find at least one bug and write a report including:

1. **Title:** Clear, concise summary
2. **Environment:** Browser, OS, app version
3. **Severity:** Critical / High / Medium / Low
4. **Steps to Reproduce:** Numbered, specific steps
5. **Expected Behavior:** What should happen
6. **Actual Behavior:** What actually happens
7. **Evidence:** Screenshots, console logs, network requests
8. **Additional Context:** Any patterns, related issues, or hypotheses

### Example Format

```markdown
## BUG: [Title]

**Environment:**
- Browser: Chrome 120
- OS: macOS 14.2
- App Version: 1.2.3

**Severity:** High

**Steps to Reproduce:**
1. Log in as admin@launchpad.test
2. Navigate to Features page
3. Click "Create Feature"
4. Leave title empty, fill other fields
5. Click Submit

**Expected:** Form validation prevents submission, shows error

**Actual:** Feature created with empty title, causes display issues

**Evidence:**
[Screenshot/video]
[Network request showing empty title accepted]

**Additional Context:**
Frontend validates title, but API accepts empty string. Likely missing backend validation.
```

---

## Part 3: Test Automation

**Deliverable:** Automated tests for two scenarios.

### Requirements

Write automated tests using **Playwright** (preferred) or **Cypress**:

#### Scenario A: API Test
Test the `/api/features` endpoint:
- Authentication required (401 without token)
- Create a feature (POST)
- Retrieve the created feature (GET)
- Verify response structure and data

#### Scenario B: E2E Test
Test the feature creation flow:
- Log in as a developer
- Navigate to Features
- Create a new feature with title, description, and priority
- Verify the feature appears in the list
- Clean up (delete the feature)

### Evaluation Criteria for Code
- Clean, readable code
- Proper assertions
- Error handling
- Test isolation (no dependencies between tests)
- Realistic selectors (prefer data-testid over fragile CSS)

### Starter Template (Playwright)

```typescript
// tests/api/features.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Features API', () => {
  let authToken: string;

  test.beforeAll(async ({ request }) => {
    // TODO: Get auth token
  });

  test('should require authentication', async ({ request }) => {
    // TODO: Verify 401 without token
  });

  test('should create and retrieve a feature', async ({ request }) => {
    // TODO: POST to create, GET to verify
  });
});
```

---

## Part 4: AI-Assisted Testing

**Deliverable:** Demonstrate effective use of AI tools (Claude, ChatGPT, or similar).

### Requirements

Choose ONE of the following tasks and document your process:

#### Option A: Generate Test Cases
Use an AI assistant to generate test cases for the "deployment" feature:
- Provide the AI with context (API spec, requirements)
- Review and refine the generated test cases
- Document: What you prompted, what was generated, what you changed and why

#### Option B: Debug a Failing Test
The repository includes a failing test in `tests/broken/`. Use an AI assistant to:
- Analyze the failure
- Identify the root cause
- Fix the test
- Document: Your prompts, AI responses, your analysis of the AI's suggestions

### Evaluation Criteria
- Quality of prompts (clear context, specific asks)
- Critical evaluation of AI output (not blindly accepting)
- Meaningful improvements or corrections to AI suggestions
- Understanding of when AI helps vs. when manual work is better

---

## Submission

### What to Submit
1. **test-plan.md** — Your test plan (Part 1)
2. **bug-report.md** — Your bug report (Part 2)
3. **tests/** folder — Your automation code (Part 3)
4. **ai-assisted.md** — Your AI usage documentation (Part 4)

### Format
- Submit as a ZIP file or Git repository
- Include a brief README with:
  - Time spent on each part
  - Any assumptions you made
  - Questions you would ask before starting real work

### Questions?
If something is unclear, document your assumption and proceed. We value candidates who can identify ambiguities — note them in your submission.

---

## Evaluation Rubric

| Criteria | Weight | What We're Looking For |
|----------|--------|------------------------|
| Test Coverage | 25% | Identifies edge cases, covers happy and unhappy paths |
| Bug Report Quality | 20% | Clear, reproducible, actionable |
| Automation Code | 25% | Clean, maintainable, reliable |
| AI Usage | 15% | Effective prompting, critical evaluation |
| Communication | 15% | Clear writing, good questions, professional format |

---

## Notes

- **Don't over-engineer.** We want to see your thinking, not a production test suite.
- **Quality over quantity.** 5 excellent test cases beat 50 mediocre ones.
- **Ask questions.** Noting ambiguities shows good QA instincts.
- **Be honest about AI usage.** We use AI tools daily — we want to see you use them well.

Good luck!
