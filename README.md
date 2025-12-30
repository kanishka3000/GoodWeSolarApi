# GoodWe SEMS Solar Generation API

This project fetches current power generation from the SEMS API for the GoodWe solar inverter. It provides a reusable module and AWS Lambda/API Gateway deployment for accessing solar generation data.

## Features

- **Core API Module** (`src/app/goodwe-api.ts`) - Reusable TypeScript module to interact with GoodWe SEMS Portal
- **AWS Lambda Handler** - Serverless function to fetch generation data
- **API Gateway Endpoint** - REST API with GET /generation endpoint
- **Test Script** - Standalone script to test the API locally

## Architecture

The project uses AWS CDK to deploy:
- NodeJS Lambda function bundled with esbuild
- API Gateway REST API with CORS enabled
- Environment variables for secure credential storage

## Usage

### Test Locally

Run the test script to verify the API connection:

```bash
npx ts-node src/app/test-goodwe-api.ts
```

### Deploy to AWS

1. Set environment variables with your GoodWe credentials:
```bash
export GOODWE_USERNAME="your-email@example.com"
export GOODWE_PASSWORD="your-password"
export GOODWE_POWER_STATION_ID="your-station-id"
```

2. Deploy the stack:
```bash
yarn deploy
```

3. The API Gateway URL will be output after deployment. Use it to call:
```bash
curl https://your-api-id.execute-api.region.amazonaws.com/prod/generation
```

### Response Format

```json
{
  "message": "Current Generation is 2.45 kW",
  "details": {
    "currentPower": "2.45 kW",
    "totalEnergy": "1234.5 kWh",
    "updateTime": "12/30/2025, 2:30:00 PM AEDT"
  }
}
```

## Integration

The core module can be used in any Node.js/TypeScript project:

```typescript
import { getCurrentGeneration, Credentials } from './src/app/goodwe-api';

const credentials: Credentials = {
  username: 'your-email@example.com',
  password: 'your-password',
  powerStationId: 'your-station-id',
};

const generation = await getCurrentGeneration(credentials);
console.log(`Current Generation is ${generation.current}`);
```

## Credits

Based on the [Home Assistant GoodWe SEMS integration](https://github.com/TimSoethout/goodwe-sems-home-assistant).