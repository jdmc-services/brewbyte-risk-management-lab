# BrewByte Executive Risk Recommendation Simulator

Advise the Business Owner of two fictional coffee shops. Allow 30–45 minutes. The app uses structured choices only. All data, budgets, roles and events are synthetic. No upload, analytics, external service, user text entry or persistent storage is required.

From the repository root run `python -m http.server 8000`, then visit [the exercise](http://localhost:8000/modules/executive-risk-recommendation/). On a static host use [index.html](index.html). JavaScript and HTTP access to the sibling maintenance module are required. Refresh to clear the exercise. Download the text or use the browser print dialog to retain a copy.

## Assignment

1. As an analyst, distinguish completed backups, a test of an earlier version and a tabletop estimate. Explain the difference between time to recover and the age of recovered data.
2. As an advisor, calculate exposed order value. Compare one, two and four hours. Explain why gross exposure cannot predict lost profit.
3. As a manager, choose one alternative within the $12,000 allocation or identify the additional authorization required. Commit your first recommendation before opening the new evidence.
4. As a risk lead, reconsider the request after a separate fictional test. No proposed investment has been implemented. The results cannot establish that any particular investment works.
5. As an executive sponsor, identify who can accept the remaining risk, when to reconsider and how to verify closure. Download the decision record and defend your recommendation to a peer. Ask the peer to challenge one assumption and identify what would change your decision.

## Scoring and limits

Evidence earns 20 points, impact 15, funding and reasoning 15, remaining exposure and verification 15, governance 15, revised evidence 10 and request completeness 10. Alternatives can earn equal credit. The rubric checks consistency with the supplied options. It cannot grade independent writing, predict outages or authorize changes. The 30-day exception limit, costs, volumes and follow-up test are invented for this exercise.

## Case sources

The [scenario](../cybersecurity-maintenance/SCENARIO.md) supplies recovery targets and roles. The [asset inventory](../cybersecurity-maintenance/data/asset-inventory-current.csv) identifies BB-004. The app reads the fixed-format [recovery records](../cybersecurity-maintenance/data/backup-and-recovery.csv) without changing them. Review the parser and scoring if the source schema or assumptions change.

For discussion use the [risk assessment](../cybersecurity-maintenance/activities/04-risk-assessment.md), [readiness review](../cybersecurity-maintenance/activities/07-readiness-review.md) and [owner update template](../cybersecurity-maintenance/templates/08-capstone.md). The diagram, new teaching prompts and investment scenarios were created for this module.
