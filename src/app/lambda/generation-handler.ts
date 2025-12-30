/**
 * Lambda handler for getting current solar generation
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { getCurrentGeneration, Credentials } from '../goodwe-api';

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  console.log('Received event:', JSON.stringify(event, null, 2));

  try {
    // Get credentials from environment variables
    const credentials: Credentials = {
      username: process.env.GOODWE_USERNAME || '',
      password: process.env.GOODWE_PASSWORD || '',
      powerStationId: process.env.GOODWE_POWER_STATION_ID || '',
    };

    // Validate credentials
    if (!credentials.username || !credentials.password || !credentials.powerStationId) {
      return {
        statusCode: 500,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          error: 'Missing required environment variables: GOODWE_USERNAME, GOODWE_PASSWORD, GOODWE_POWER_STATION_ID',
        }),
      };
    }

    // Get current generation
    const generation = await getCurrentGeneration(credentials);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `Current Generation is ${generation.current}`,
        details: {
          currentPower: generation.current,
          totalEnergy: generation.total,
          updateTime: generation.update_time,
        },
      }),
    };
  } catch (error) {
    console.error('Error fetching generation:', error);

    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        error: 'Failed to fetch generation data',
        message: (error as Error).message,
      }),
    };
  }
}
