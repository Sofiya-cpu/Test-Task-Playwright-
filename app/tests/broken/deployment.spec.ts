/**
 * BROKEN TEST - Part 4 of QA Test Task
 *
 * This test is intentionally broken. Use an AI assistant (Claude, ChatGPT, etc.)
 * to help you:
 * 1. Identify why it's failing
 * 2. Fix the issues
 * 3. Document your process
 *
 * Submit your fixed test along with documentation of how you used AI to debug it.
 */

import { test, expect } from '@playwright/test';

const API_URL = 'http://localhost:3001';

// Test credentials documented in app/README.md - placeholder values for local testing
const TEST_ADMIN_EMAIL = 'admin@launchpad.test';
const TEST_ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD || 'admin123';

// Helper to get auth token
async function getAuthToken(request: any): Promise<string> {
  const response = await request.post(`${API_URL}/auth/login`, {
    data: {
      email: TEST_ADMIN_EMAIL,
      password: TEST_ADMIN_PASSWORD,
    },
  });

  const body = await response.json();
  return body.accessToken;
}

test.describe('Deployment Flow', () => {
  let authToken: string;
  let releaseId: string;

  test.beforeAll(async ({ request }) => {
    // BUG 1: This runs before each test file, not before each test
    // Should use test.beforeEach or handle token per test
    authToken = await getAuthToken(request);
  });

  test('should create a release and deploy it', async ({ request }) => {
    // Create a release
    const createResponse = await request.post(`${API_URL}/releases`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        name: 'Test Release v1.0.0',
        description: 'Test deployment',
        targetDate: '2026-03-01', // BUG 2: API expects ISO string, not date string
      },
    });

    // BUG 3: Not checking response status before parsing
    const release = await createResponse.json();
    releaseId = release.id;

    expect(release.name).toBe('Test Release v1.0.0');

    // Deploy the release
    const deployResponse = await request.post(
      `${API_URL}/releases/${releaseId}/deploy`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    expect(deployResponse.status()).toBe(200); // BUG 4: Should be 201 for created resource

    // Wait for deployment to complete
    // BUG 5: Using arbitrary sleep instead of polling for actual completion
    await new Promise((resolve) => setTimeout(resolve, 3000));

    // Check deployment status
    const statusResponse = await request.get(`${API_URL}/releases/${releaseId}`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const updatedRelease = await statusResponse.json();

    // BUG 6: Deployment might still be in progress or could have failed
    // This assertion is flaky
    expect(updatedRelease.status).toBe('SUCCESS');
  });

  test('should not allow concurrent deployments', async ({ request }) => {
    // BUG 7: This test depends on the previous test's releaseId
    // but releaseId might not be set if previous test failed

    // Try to deploy twice rapidly
    const [response1, response2] = await Promise.all([
      request.post(`${API_URL}/releases/${releaseId}/deploy`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }),
      request.post(`${API_URL}/releases/${releaseId}/deploy`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }),
    ]);

    // BUG 8: The application actually HAS a bug here - it allows concurrent deploys
    // This test is "correct" in what it's testing for, but will fail because the app is buggy
    // The candidate should identify this is testing a real bug in the application
    expect(response1.ok() || response2.ok()).toBe(true);
    expect(response1.ok() && response2.ok()).toBe(false); // One should fail
  });

  // BUG 9: No cleanup - test data persists and could affect other tests
});
