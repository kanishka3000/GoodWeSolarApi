/**
 * Standalone script to test GoodWe API
 * Run with: npx ts-node src/app/test-goodwe-api.ts
 *
 * Or add to package.json scripts:
 * "test:goodwe": "npx ts-node src/app/test-goodwe-api.ts"
 *
 * Updated based on: https://github.com/TimSoethout/goodwe-sems-home-assistant
 */

import { getCurrentGeneration, Credentials } from './goodwe-api';

// Hardcoded credentials for testing
const CREDENTIALS: Credentials = {
  username: 'kkgweerasekara@gmail.com',
  password: 'mit12345',
  powerStationId: '33f1e540-2922-405d-aae2-3772ea63a632',
};

async function main() {
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║       GoodWe API Test Script                       ║');
  console.log('║  (Based on Home Assistant integration)             ║');
  console.log('╚════════════════════════════════════════════════════╝\n');

  try {
    console.log('🔐 Authenticating and fetching generation data...');

    // Use the shared module to get generation data
    const generation = await getCurrentGeneration(CREDENTIALS);

    // Display results
    console.log('\n╔════════════════════════════════════════════════════╗');
    console.log('║       Solar Generation Summary                     ║');
    console.log('╠════════════════════════════════════════════════════╣');
    console.log(`║ Current Power:  ${generation.current.padEnd(33)}║`);
    console.log(`║ Total Energy:   ${generation.total.padEnd(33)}║`);
    console.log(`║ Update Time:    ${generation.update_time.padEnd(33)}║`);
    console.log('╚════════════════════════════════════════════════════╝');

    // Also show the Lambda response format
    console.log('\n📦 Lambda Response Format:');
    console.log(JSON.stringify({
      message: `Current Generation is ${generation.current}`,
      details: {
        currentPower: generation.current,
        totalEnergy: generation.total,
        updateTime: generation.update_time,
      },
    }, null, 2));

    console.log('\n✅ Script completed successfully!');

  } catch (error) {
    console.error('\n❌ Error:', (error as Error).message);
    process.exit(1);
  }
}

main();
