# RASPEHR Country Dashboard — Light Theme Fix V2.1.3

This ZIP is a single-file patch against the V2.1.2 staged version.
File to replace in repository root:
- assets/css/raspehr-country-dashboard.css

Fixes text and KPI contrast, donut center, filters, input controls, comparison and explorer styles in light mode only. Does not change dashboard logic, counts, or dark theme.

IMPORTANT: A/A2 country dashboard scripts must already be installed for this CSS file to have any visible effect. Applying the patch alone to an older GitHub base that lacks A/A2 will NOT install the dashboard. Keep all newer unrelated files and merge instead of overwriting changed CSS. Browser cache may need invalidation when the full rollout happens.

Rendering on real hosted site has not been verified.
