const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

async function main() {
  const [gymsResponse, anomaliesResponse, crossGymResponse] = await Promise.all([
    fetch(`${apiBaseUrl}/api/gyms`),
    fetch(`${apiBaseUrl}/api/anomalies`),
    fetch(`${apiBaseUrl}/api/analytics/cross-gym`)
  ]);

  const gyms = await gymsResponse.json();
  const anomalies = await anomaliesResponse.json();
  const crossGym = await crossGymResponse.json();

  console.log(JSON.stringify({
    gyms: gyms.data.length,
    anomalies: anomalies.data.length,
    crossGym: crossGym.data.length
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});