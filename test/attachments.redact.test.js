import {afterEach, describe, expect, it} from 'vitest';
import nock from 'nock';
import {createClient} from '../src/index.js';

describe('attachments.redactAttachmentComment', () => {
  const client = createClient({
    username: 'user@example.com',
    token: 'token',
    subdomain: 'example',
  });

  afterEach(() => {
    nock.cleanAll();
  });

  it('redacts a comment attachment with PUT', async () => {
    const scope = nock('https://example.zendesk.com')
      .put('/api/v2/tickets/1/comments/2/attachments/3/redact.json', {})
      .reply(200, {attachment: {id: 3}});

    await client.attachments.redactAttachmentComment(1, 2, 3);

    expect(scope.isDone()).toBe(true);
  });
});
