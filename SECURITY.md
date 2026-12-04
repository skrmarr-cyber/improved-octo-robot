# Security and privacy

This app has a read-only public server and local browser editing, not a secure private data store. The default server binds to 127.0.0.1; setting HOST=0.0.0.0 exposes it to the network. Keep Codespaces ports private. No authentication is provided; never host confidential material in this version.

Controls: explicit static-file allowlist, GET/HEAD only, restrictive CSP, MIME sniffing protection, frame denial, no-referrer, no camera/microphone/location permission, escaped DOM text via textContent, no third-party runtime packages or API calls. Search runs in memory; browser localStorage stores favourite IDs and personal prompt, project and character records. Imports are size-limited and schema-validated, and replacement requires confirmation. Content is inserted as text, never HTML. Local storage and JSON backups are plaintext, not encrypted, and can be accessed by someone with access to the browser profile. No secrets are required. .gitignore excludes common secret/private paths but is not a secret scanner; review commits before pushing.

Limitations: no TLS termination, authentication, user accounts, server-side rate limiting, browser automation tests, or independent penetration testing. Use HTTPS via a trusted reverse proxy and appropriate authentication before extending to private/server-side workflows. Never store disability participant records or personal health information in a public repository.

If a vulnerability is found, use GitHub's private vulnerability reporting if enabled or contact the maintainer privately. Do not post credentials or exploit details in public issues. If a secret is committed, revoke/rotate it immediately; deletion alone is insufficient.
