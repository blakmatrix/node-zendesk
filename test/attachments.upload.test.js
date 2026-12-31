import {createReadStream, mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {Readable} from 'node:stream';
import {afterEach, describe, expect, it} from 'vitest';
import nock from 'nock';
import {createClient} from '../src/index.js';

describe('attachments.upload', () => {
  const client = createClient({
    username: 'user@example.com',
    token: 'token',
    subdomain: 'example',
  });

  afterEach(() => {
    nock.cleanAll();
  });

  const expectUpload = (expectedBody) =>
    nock('https://example.zendesk.com')
      .post('/api/v2/uploads.json', (body) => {
        const actual = Buffer.isBuffer(body)
          ? body.toString()
          : Buffer.from(body).toString();
        return actual === expectedBody;
      })
      .query({filename: 'example-file.json', binary: 'true'})
      .reply(201, {upload: {token: 'upload-token'}});

  it('uploads a Buffer as the request body', async () => {
    const contents = 'example-buffer-bytes';
    const scope = expectUpload(contents);

    await client.attachments.upload(Buffer.from(contents), {
      filename: 'example-file.json',
      binary: true,
    });

    expect(scope.isDone()).toBe(true);
  });

  it('uploads a Uint8Array as the request body', async () => {
    const contents = 'typed-array-bytes';
    const scope = expectUpload(contents);

    await client.attachments.upload(new TextEncoder().encode(contents), {
      filename: 'example-file.json',
      binary: true,
    });

    expect(scope.isDone()).toBe(true);
  });

  it('uploads a file from disk', async () => {
    const contents = 'hello path';
    const directory = mkdtempSync(path.join(tmpdir(), 'node-zendesk-'));
    const filePath = path.join(directory, 'example-file.json');
    writeFileSync(filePath, contents);
    const scope = expectUpload(contents);

    await client.attachments.upload(filePath, {
      filename: 'example-file.json',
      binary: true,
    });

    expect(scope.isDone()).toBe(true);
  });

  it('uploads a readable stream', async () => {
    const contents = 'hello stream';
    const scope = expectUpload(contents);

    await client.attachments.upload(Readable.from([contents]), {
      filename: 'example-file.json',
      binary: true,
    });

    expect(scope.isDone()).toBe(true);
  });

  it('uploads a file read stream', async () => {
    const contents = 'hello read stream';
    const directory = mkdtempSync(path.join(tmpdir(), 'node-zendesk-'));
    const filePath = path.join(directory, 'example-file.json');
    writeFileSync(filePath, contents);
    const scope = expectUpload(contents);

    await client.attachments.upload(createReadStream(filePath), {
      filename: 'example-file.json',
      binary: true,
    });

    expect(scope.isDone()).toBe(true);
  });
});
