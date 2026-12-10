---
name: Resend sender domain
description: The current Resend connection rejects the Suply domain as an email sender.
---

The connected Resend account has not verified the Suply sender domain. The default Resend sender is only suitable for owner-only testing, not notifications to multiple team recipients. Do not assume a sender used elsewhere in the codebase works.

**Why:** Live checks rejected the Suply sender as unverified. A separate check using Resend's default sender rejected a two-recipient notification because test emails may only go to the account owner's address. An email path that compiles is not evidence of delivery.

**How to apply:** For multi-recipient notifications, retain all intended recipients and require sender-domain verification. Do not silently fall back to owner-only delivery. Verify with a clearly labelled non-customer test, and return an explicit form failure until the provider accepts the complete notification.

The user explicitly approved owner-only delivery for partner applications using Resend instead of waiting for multi-recipient sender verification.

**Why:** The user said to send partner applications only to the account owner if that allows Resend to work.

**How to apply:** Keep this exception scoped to partner applications. Do not add other recipients or change unrelated forms without a new request.