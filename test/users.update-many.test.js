import {afterEach, describe, expect, it} from 'vitest';
import nock from 'nock';
import {createClient} from '../src/index.js';

describe('users.updateMany', () => {
  const client = createClient({
    username: 'user@example.com',
    token: 'token',
    subdomain: 'example',
  });

  afterEach(() => {
    nock.cleanAll();
  });

  const expectPut = ({query, body} = {}) => {
    const interceptor = nock('https://example.zendesk.com').put(
      '/api/v2/users/update_many.json',
      body,
    );

    return (query ? interceptor.query(query) : interceptor).reply(200, {
      job_status: {id: 'job'},
    });
  };

  it('zips the documented ID and update arrays into a batch payload', async () => {
    const scope = expectPut({
      body: {
        users: [
          {id: 12_345, name: 'John Doe'},
          {id: 67_890, name: 'Jane Smith'},
        ],
      },
    });

    await client.users.updateMany(
      [12_345, 67_890],
      [{name: 'John Doe'}, {name: 'Jane Smith'}],
    );

    expect(scope.isDone()).toBe(true);
  });

  it('applies one user object to every listed ID', async () => {
    const scope = expectPut({
      query: {ids: '12345,67890'},
      body: {user: {tags: ['vip']}},
    });

    await client.users.updateMany([12_345, 67_890], {tags: ['vip']});

    expect(scope.isDone()).toBe(true);
  });

  it('accepts a batch payload with identified users', async () => {
    const body = {
      users: [
        {id: 12_345, name: 'John Doe'},
        {id: 67_890, name: 'Jane Smith'},
      ],
    };
    const scope = expectPut({body});

    await client.users.updateMany(body);

    expect(scope.isDone()).toBe(true);
  });

  it('keeps the workaround that passed a dummy second argument', async () => {
    const body = {users: [{id: 123_456, tags: ['my_tag']}]};
    const scope = expectPut({body});

    await client.users.updateMany(body, []);

    expect(scope.isDone()).toBe(true);
  });

  it('accepts string IDs with a wrapped user payload', async () => {
    const scope = expectPut({
      query: {ids: '1,2'},
      body: {user: {verified: true}},
    });

    await client.users.updateMany('1,2', {user: {verified: true}});

    expect(scope.isDone()).toBe(true);
  });
});
