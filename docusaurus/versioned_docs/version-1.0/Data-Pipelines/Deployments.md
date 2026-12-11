Pipeline and notebook changes deploy through GitHub Actions.

```mermaid
sequenceDiagram
    participant Dev as Engineer
    participant GH as GitHub
    participant QA as QA workspace
    participant Prod as Production workspace
    Dev->>GH: Pull request (code + docs)
    GH->>GH: Review and checks
    GH->>QA: Deploy on merge
    QA-->>GH: Smoke tests pass
    GH->>Prod: Deploy after approval
```

Docs changes ride in the same pull request as the code they describe.
