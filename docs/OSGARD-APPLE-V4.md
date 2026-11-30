# OSGARD Apple V4 — integration candidate

Public landing and signed-in home updated against the approved HTML V4. Existing /auth/me, referral capture, project brief, generation, project wizard, project API and all routes remain in the original application. The home uses real projects and artifact/sale totals; no sample project records or simulated status changes.

## Assets
Local copies from scikit-image v0.25.2 sample data:
- rocket.jpg: SpaceX DSCOVR / Falcon 9 launch photograph (https://www.flickr.com/photos/spacexphotos/16511594820/), public domain per scikit-image documentation.
- hubble.jpg: NASA Hubble eXtreme Deep Field (HubbleSite release 2012-37), public domain per scikit-image documentation.

## Before deployment
Run the repository's existing lint, type-check, build and E2E suite. Check both guest and authenticated root, brief submission, new project wizard, real project list, all section links, admin-only visibility, search, mobile navigation, and theme. Existing secondary pages keep their styling in this change. Deploy to staging first. No production deployment is part of this branch.
