// Only the external service may be skipped. Malformed responses, TLS errors,
// version drift, local failures and assertion errors must still fail CI.
const network = new Set([
  'EAI_AGAIN', 'ENOTFOUND', 'ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED',
  'ENETUNREACH', 'EHOSTUNREACH', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_SOCKET',
])
export async function live(t, check) {
  try {
    await check()
  } catch (error) {
    if (network.has(error.cause?.code) || error.name === 'TimeoutError' ||
        /^Knowledge HTTP (429|5\d\d)$/.test(error.message)) {
      t.skip('Knowledge service unavailable: ' + (error.cause?.code || error.message))
      return
    }
    throw error
  }
}
