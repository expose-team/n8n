# @expose-team/n8n-nodes-expose

n8n community node for [Expose](https://expose.team). It searches a person, company, or school and returns the report as workflow data.

One search uses one credit on the Expose account that owns the API key.

## Operations

- **Find Person.** Email, phone number with country code, or profile URL.
- **Find Company.** Domain or profile URL.
- **Find School.** Domain or profile URL.

A name alone is not a search. Each run sends one identifier. To search a second email or domain, add another Expose node. That second search uses another credit.

The node calls `GET https://expose.team/api/search` and outputs the `data` object from the response. A list of matches becomes one item per match.

## Credentials

1. Sign in to Expose and copy the API key from [Integrations](https://expose.team/platform/integrations).
2. In n8n, create an **Expose API** credential and paste the key.

n8n stores the key with the credential. The node sends it as the `x-api-key` header. Saving the credential calls `GET /api/api-key` to confirm the key.

An invalid key fails the node with HTTP 401. An account with no credits fails with HTTP 402. Expose charges the credit when the search is accepted.

## Install

This package is not on npm yet. To try it locally:

```bash
npm install
npm test
npm run dev
```

`npm run dev` starts n8n with this node loaded. Open the editor, add the Expose node, and connect the credential.

After the package is published, install it from the n8n community nodes panel as `@expose-team/n8n-nodes-expose`.

## Compatibility

Built with the n8n node CLI and declarative routing. Tested against the node CLI that ships with `@n8n/node-cli` in this package.
