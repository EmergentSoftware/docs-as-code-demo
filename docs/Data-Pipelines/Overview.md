Two kinds of pipelines feed Bronze:

| Pipeline | Schedule | Sources |
|---|---|---|
| Nightly batch | 01:00 UTC | CRM, ERP, finance exports |
| Near real time | Every 5 minutes | Web and app events |

See [Ingestion](Ingestion.md) for the details and [Deployments](Deployments.md) for how changes ship.
