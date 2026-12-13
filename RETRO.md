# Project Retrospective

## Progress
The first working version includes a landing page, workload analysis interface, pricing catalog and deterministic cost engine.

## What went well
- TypeScript provides explicit workload and pricing types.
- Cost calculations are separated from UI components.
- Batch and regular traffic are separated to avoid applying both discounts to the same requests.
- Automated tests cover the core cost calculations.
- Production build works with Webpack on the development device.

## Challenges
- Android Termux does not support the native Turbopack build.
- Dependency peer warnings appeared during Vitest installation.
- Public benchmark evidence is not yet sufficient for reliable model quality recommendations.

## Improvements
- Verify every model price against current official provider documentation.
- Add schema validation and edge case tests.
- Add backend security and server side API integrations.
- Conduct real customer interviews before making product market claims.

## Current limitations
This is an in progress MVP. Deployment, customer validation and backend integrations are not yet confirmed.
