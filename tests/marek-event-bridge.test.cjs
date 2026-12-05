const test = require('node:test');
const assert = require('node:assert/strict');
const {routeEvent, dispatchEvent} = require('../scripts/marek-event-bridge.cjs');
const repository = {full_name: 'vitakrcek/agrapp_app_demo', id: 1475141364};
const payload = () => ({repository, sender: {login: 'vitakrcek'}, action: 'opened', pull_request: {number: 1}});

test('demo bridge dispatches to canonical reviewer without following old repository redirects', async () => {
  const event = routeEvent('pull_request_target', payload(), '1');
  const calls = [];
  const result = await dispatchEvent({event, sourceToken: 'SOURCE', dispatchToken: 'TARGET', transport: async (url, opts) => {
    calls.push({url, opts});
    return {ok: true, json: async () => url.endsWith('/permission') ? {permission: 'write'} :
      {state: 'open', draft: false, head: {repo: repository}, base: {repo: repository}}};
  }});
  assert.equal(result.status, 'dispatched');
  assert.equal(calls.length, 3);
  assert.equal(calls[2].url, 'https://api.github.com/repos/vitakrcek/pr-reviewer/actions/workflows/review.yaml/dispatches');
  assert.equal(calls[2].opts.redirect, 'error');
  assert.equal(calls[2].opts.method, 'POST');
  assert.deepEqual(JSON.parse(calls[2].opts.body), {ref: 'main', inputs: {pr_number: '1', review_event: JSON.stringify(event)}});
});

test('renaming the repository does not change demo identity or the reviewer bot exclusion', () => {
  assert.equal(routeEvent('pull_request_target', payload(), '1').repository, repository.full_name);
  assert.equal(routeEvent('pull_request_target', {...payload(), repository: {...repository, id: 1}}, '1'), undefined);
  assert.equal(routeEvent('pull_request_target', {...payload(), sender: {login: 'marek-pr-reviewer[bot]'}}, '1'), undefined);
});

test('a fork still cannot dispatch a review', async () => {
  const result = await dispatchEvent({event: routeEvent('pull_request_target', payload(), '1'), sourceToken: 'SOURCE', dispatchToken: 'TARGET', transport: async (url, opts) => {
    assert.equal(opts.method, 'GET');
    return {ok: true, json: async () => ({state: 'open', draft: false,
      base: {repo: repository}, head: {repo: {full_name: 'someone/fork', id: 1}}})};
  }});
  assert.equal(result.status, 'ignored');
});
