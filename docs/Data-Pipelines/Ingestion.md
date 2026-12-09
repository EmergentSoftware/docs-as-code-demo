Every ingestion pipeline follows the same steps.

```mermaid
flowchart TD
    a[Extract from source] --> b{Schema changed?}
    b -- No --> c[Append to Bronze]
    b -- Yes --> d[Fail and alert the owner]
    c --> e[Trigger Silver refresh]
```

Schema changes stop the load on purpose. A silent schema change is the most common cause of a broken Gold table.
