import {describe, expect, it} from 'vitest';
import nock from 'nock';
import {createClient} from '../src/index.js';

describe('users.destroyMany', () => {
  const client = createClient({
    username: 'user@example.com',
    token: 'token',
    subdomain: 'example',
  });

  const expectDelete = (query) =>
    nock('https://example.zendesk.com')
      .delete('/api/v2/users/destroy_many.json')
      .query(query)
      .reply(200, {job_status: {id: 'job'}});

  it.each([
    ['an array', [1, 2], {ids: '1,2'}],
    ['a string', '1,2', {ids: '1,2'}],
    ['an ids object', {ids: [1, 2]}, {ids: '1,2'}],
    [
      'an external_ids object',
      {external_ids: ['a', 'b']},
      {external_ids: 'a,b'},
    ],
  ])('accepts %s as the only argument', async (_name, argument, query) => {
    const scope = expectDelete(query);
    await client.users.destroyMany(argument);
    expect(scope.isDone()).toBe(true);
  });
});
