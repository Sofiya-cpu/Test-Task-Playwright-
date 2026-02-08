## BUG: [Concurrent deployments are allowed for the same release]

**Environment:**

- OS: macOS 15.6.1
- App Version: 1.2.3

**Severity:** High
**Priority:** High

**Steps to Reproduce:**

1. Create two concurrent releases via apui endpoint (POST /releases)
2. Deploy them both at the same time (/releases/${releaseId}/deploy)
3. Verify the result, e.g.:

```Typescript
    expect(response1.ok() || response2.ok()).toBe(true);
    expect(response1.ok() && response2.ok()).toBe(true); // One should fail
```

**Expected:** The result is successful (both of the releases are deployed)

**Actual:** One of the deployments must fail (concurrent deploy not allowed)
