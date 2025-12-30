/**
 * GoodWe SEMS API Module
 * Based on: https://github.com/TimSoethout/goodwe-sems-home-assistant
 */

import axios from 'axios';

// API Constants
const LOGIN_URL = 'https://www.semsportal.com/api/v2/Common/CrossLogin';
const POWER_STATION_URL_PART = '/v3/PowerStation/GetMonitorDetailByPowerstationId';

// Default headers
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'token': '{"version":"","client":"ios","language":"en"}',
};

export interface Credentials {
  username: string;
  password: string;
  powerStationId: string;
}

export interface TokenResponse {
  token: string;
  timestamp: number;
  uid: string;
  api: string;
  client: string;
  version: string;
  language: string;
}

export interface Generation {
  current: string;
  total: string;
  update_time: string;
}

export function formatPowerString(power: number): string {
  if (power >= 1000) {
    return `${(power / 1000).toFixed(2)} kW`;
  }
  return `${power} W`;
}

export async function getToken(credentials: Credentials): Promise<TokenResponse> {
  const loginData = `{"account":"${credentials.username}","pwd":"${credentials.password}"}`;

  const response = await axios.post(
    LOGIN_URL,
    loginData,
    {
      headers: DEFAULT_HEADERS,
      timeout: 30000,
    },
  );

  const data = response.data;

  if (data.code !== 0 && data.code !== '0') {
    throw new Error(`Login failed: ${data.msg || 'Unknown error'} (code: ${data.code})`);
  }

  if (!data.data) {
    throw new Error('Login response missing data field');
  }

  return {
    token: data.data.token,
    timestamp: data.data.timestamp,
    uid: data.data.uid,
    client: data.data.client || 'ios',
    version: data.data.version || '',
    language: data.data.language || 'en',
    api: data.api,
  };
}

export async function getGeneration(tokenData: TokenResponse, powerStationId: string): Promise<Generation> {
  const url = `${tokenData.api}${POWER_STATION_URL_PART}`;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'token': JSON.stringify({
      uid: tokenData.uid,
      timestamp: tokenData.timestamp,
      token: tokenData.token,
      client: tokenData.client,
      version: tokenData.version,
      language: tokenData.language,
      api: tokenData.api,
    }),
  };

  const requestData = `{"powerStationId":"${powerStationId}"}`;

  const response = await axios.post(
    url,
    requestData,
    {
      headers,
      timeout: 30000,
    },
  );

  const data = response.data;

  if (data.code !== 0 && data.code !== '0') {
    throw new Error(`API error: ${data.msg || 'Unknown error'} (code: ${data.code})`);
  }

  if (!data.data) {
    throw new Error('Response missing data field');
  }

  const kpi = data.data.kpi;
  const info = data.data.info;

  const time = info?.time || new Date().toLocaleString('en-US', {
    timeZone: 'Australia/Sydney',
    timeZoneName: 'short',
  });

  return {
    current: formatPowerString(kpi?.pac || 0),
    total: `${kpi?.power || kpi?.total_power || 0} kWh`,
    update_time: time,
  };
}

/**
 * Convenience function to get current generation with credentials
 */
export async function getCurrentGeneration(credentials: Credentials): Promise<Generation> {
  const tokenData = await getToken(credentials);
  return getGeneration(tokenData, credentials.powerStationId);
}
