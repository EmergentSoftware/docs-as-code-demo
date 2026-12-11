Customer lifetime value (CLV) estimates the margin a customer brings over their relationship with Contoso.

$$
\text{CLV} = \sum_{t=1}^{T} \frac{m \cdot r^{t-1}}{(1 + d)^{t}}
$$

where $m$ is the average annual margin, $r$ is the retention rate and $d$ is the discount rate.

| Input | Source table | Default |
|---|---|---|
| $m$ | `gold.customer_margin` | Trailing 12 months |
| $r$ | `gold.retention_by_cohort` | Cohort average |
| $d$ | Finance assumption | 8% |
