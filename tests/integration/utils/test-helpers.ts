/**
 * Test helper utilities for integration tests
 *
 * Provides common utilities for creating test data, making requests, etc.
 */

/**
 * Example: Create test data in database
 */
// export async function createTestUser(data: { email: string; name: string }) {
//   const db = getTestDb();
//   const result = await db.query(
//     'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
//     [data.email, data.name]
//   );
//   return result.rows[0];
// }

/**
 * Example: Make authenticated API request
 */
// export async function makeAuthenticatedRequest(
//   method: string,
//   url: string,
//   token: string,
//   body?: any
// ) {
//   const response = await fetch(`http://localhost:3000${url}`, {
//     method,
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${token}`,
//     },
//     body: body ? JSON.stringify(body) : undefined,
//   });
//   return response;
// }

/**
 * Example: Wait for async operation
 */
export async function waitFor(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Example: Generate random test data
 */
export function generateTestId(): string {
  return `test-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}
