import { test, describe } from 'node:test';
import assert from 'node:assert';
import { sendRegisteredMessageAndClose, REGISTERED_CHAT_MESSAGE } from '../lib/liffChat.ts';

function fakeLiff({ inClient = true, sendError = null, closeError = null } = {}) {
  const calls = { sent: [], closed: 0 };
  return {
    calls,
    isInClient: () => inClient,
    sendMessages: async (messages) => {
      if (sendError) throw sendError;
      calls.sent.push(messages);
    },
    closeWindow: () => {
      calls.closed += 1;
      if (closeError) throw closeError;
    },
  };
}

describe('sendRegisteredMessageAndClose', () => {
  test('in LINE app: sends the agreed text then closes', async () => {
    const liff = fakeLiff();
    assert.strictEqual(await sendRegisteredMessageAndClose(liff), true);
    assert.deepStrictEqual(liff.calls.sent, [[{ type: 'text', text: REGISTERED_CHAT_MESSAGE }]]);
    assert.strictEqual(liff.calls.closed, 1);
  });

  test('outside LINE app: sends nothing and keeps the window open', async () => {
    const liff = fakeLiff({ inClient: false });
    assert.strictEqual(await sendRegisteredMessageAndClose(liff), false);
    assert.strictEqual(liff.calls.sent.length, 0);
    assert.strictEqual(liff.calls.closed, 0);
  });

  test('send fails (e.g. scope not granted): no throw, window stays open', async () => {
    const liff = fakeLiff({ sendError: new Error('403 permission') });
    assert.strictEqual(await sendRegisteredMessageAndClose(liff), false);
    assert.strictEqual(liff.calls.closed, 0);
  });

  test('close fails after a successful send: still reports sent', async () => {
    const liff = fakeLiff({ closeError: new Error('not in client') });
    assert.strictEqual(await sendRegisteredMessageAndClose(liff), true);
  });

  test('agreed message text', () => {
    assert.strictEqual(REGISTERED_CHAT_MESSAGE, 'ลงทะเบียนแล้ว');
  });
});
