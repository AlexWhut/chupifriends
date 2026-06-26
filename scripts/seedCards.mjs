import { execFileSync } from 'node:child_process';
import { buildSeedCards } from '../src/data/cardDeck.js';

const projectId = process.env.VITE_FIREBASE_PROJECT_ID || 'chupifriends';
const databaseId = '(default)';
const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${encodeURIComponent(databaseId)}/documents:commit`;

function cardFields(card) {
  return {
    text: { stringValue: card.text },
    type: { stringValue: card.type },
    level: { integerValue: String(card.level) },
    streamSafe: { booleanValue: card.streamSafe },
    nudity: { booleanValue: card.nudity },
    screenShare: { booleanValue: card.screenShare },
    phone: { booleanValue: card.phone },
    alcohol: { booleanValue: card.alcohol },
    language: { stringValue: 'es' },
    enabled: { booleanValue: true },
    tags: {
      arrayValue: {
        values: card.tags.map((tag) => ({ stringValue: tag })),
      },
    },
    createdAt: { timestampValue: new Date().toISOString() },
  };
}

function getAccessToken() {
  if (process.env.GOOGLE_OAUTH_ACCESS_TOKEN) {
    return process.env.GOOGLE_OAUTH_ACCESS_TOKEN;
  }

  return execFileSync('gcloud.cmd', ['auth', 'print-access-token'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();
}

async function commitBatch(writes, token) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ writes }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Firestore commit failed: ${response.status} ${body}`);
  }
}

async function main() {
  const token = getAccessToken();
  const cards = buildSeedCards();
  const writes = cards.map((card) => ({
    update: {
      name: `projects/${projectId}/databases/${databaseId}/documents/cards/${card.id}`,
      fields: cardFields(card),
    },
  }));

  for (let i = 0; i < writes.length; i += 50) {
    await commitBatch(writes.slice(i, i + 50), token);
  }

  console.log(`Seeded ${cards.length} cards into ${projectId}.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
