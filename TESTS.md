# Test Strategy

## Automated tests

Run tests:
```bash
npm run test
```

## Current coverage
1. Input and output token costs
2. Prompt caching savings
3. Batch discount
4. Committed capacity discount
5. Annual savings
6. No discount stacking on batch traffic

## Additional checks
```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Remaining tests
- Invalid workload inputs
- Unknown model pricing
- AI intake schema validation
- Rate limits and daily spend cap
