/**
 * After a successful registration, send a message into the OA chat as the
 * user, so the bot can *reply* (free) instead of *push* (counts against the
 * message quota). See frontend-handoff.md section 3 "ข้อตกลง".
 *
 * Requires the `chat_message.write` scope on the LIFF app, and only works when
 * the LIFF is opened from a chat inside the LINE app.
 */

/** The bot replies by registration status, not by text; keep this agreed text. */
export const REGISTERED_CHAT_MESSAGE = 'ลงทะเบียนแล้ว';

export interface LiffChatClient {
  isInClient(): boolean;
  sendMessages(messages: { type: 'text'; text: string }[]): Promise<void>;
  closeWindow(): void;
}

/**
 * Send the agreed message and close the LIFF window.
 * @returns true if the message was sent (window is closing), false if it could
 *   not be sent (outside the LINE app, scope not granted, not opened from a
 *   chat...). On false the caller keeps showing its own success screen.
 */
export async function sendRegisteredMessageAndClose(client: LiffChatClient): Promise<boolean> {
  try {
    if (!client.isInClient()) return false;
    await client.sendMessages([{ type: 'text', text: REGISTERED_CHAT_MESSAGE }]);
  } catch (err) {
    console.warn('Could not send registration message to chat:', err);
    return false;
  }

  try {
    client.closeWindow();
  } catch (err) {
    console.warn('Could not close LIFF window:', err);
  }
  return true;
}
