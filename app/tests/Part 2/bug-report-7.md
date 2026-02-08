## BUG: [API resolves 500 error on POST /releases when missing key:value pair]

**Environment:**

- OS: macOS 15.6.1
- App Version: 1.2.3

**Severity:** High
**Priority:** High

**Steps to Reproduce:**

1. Execute POST /releases with the following body:

```json
{
  "name": "v1.0.0",
  "description": "Initial release with core features"
  // miss "targetDate": "2026-03-01T00:00:00.000Z" pair
}
```

2. Veirfy the result

**Expected:** The following response is received:

```json
{
  "statusCode": 500,
  "message": "Internal server error"
}
```

**Actual:** 200 OK and Business exception should occur (e.g. warn or info that obligatory field is missed)

**Evidence:**
![500 error](app/tests/evidence/500.png)

**Additional Context:**

- The same error when missing key:value pairs can be faced across all endpoints where json is used in body request, e.g.: POST /features, POST /auth/login, .etc.
