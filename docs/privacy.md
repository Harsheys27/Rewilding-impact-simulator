# Privacy and Anonymous Workspaces

## Accounts

The application does not require registration,
email addresses or passwords.

## Workspace Cookie

An anonymous workspace identifier is stored in an
HTTP-only browser cookie.

The cookie uses SameSite=Lax and is marked Secure
in production.

The cookie lifetime is 30 days from issuance.

A cryptographic hash of the workspace identifier is
associated with stored experiments.

## Stored Information

The application stores experiment configurations,
simulation results, execution status, timestamps and
scientific provenance.

Infrastructure may process IP addresses and technical
request information for security and rate limiting.

## Workspace Access

Experiments are associated with the anonymous browser
workspace.

Clearing cookies, using another browser or allowing
the cookie to expire may prevent access to earlier
experiments.

Export important results before clearing browser data.

## Retention

Cookie expiration does not automatically delete stored
experiments.

An automatic database retention policy has not yet
been implemented.

## Deployment Notice

This document describes the current implementation.
A deployment-specific privacy notice, operator contact
details and retention policy must be established
before public launch.
