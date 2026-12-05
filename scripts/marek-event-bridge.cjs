/* Minimal AGRA routing adapter. Never checks out or executes PR code. */
const {readFileSync} = require('node:fs');
const SOURCE = "vitakrcek/agrapp_app_demo";
const REPOSITORY_ID = 1475141364;
const TARGET = "vitakrcek/marek-pr-reviewer";
const BOT = "marek-pr-reviewer[bot]";
const ACTIONS = {
  pull_request_target: ['opened', 'reopened', 'synchronize', 'edited', 'ready_for_review', 'review_requested'],
  issue_comment: ['created', 'edited'],
  pull_request_review_comment: ['created', 'edited'],
  pull_request_review: ['submitted', 'edited'],
};
function routeEvent(name, payload, runId) {
  if (payload.repository?.full_name !== SOURCE || payload.repository.id !== REPOSITORY_ID || !Object.hasOwn(ACTIONS, name) ||
    !ACTIONS[name].includes(payload.action)) return undefined;
  if ([payload.sender?.login, payload.comment?.user?.login, payload.review?.user?.login]
    .some(login => login?.toLowerCase() === BOT)) return undefined;
  if (name === 'issue_comment' && !payload.issue?.pull_request) return undefined;
  if (name === 'pull_request_target' && payload.action === 'review_requested' &&
    payload.requested_reviewer?.login?.toLowerCase() !== BOT) return undefined;
  const number = payload.pull_request?.number || payload.issue?.number;
  if (!Number.isSafeInteger(number) || number < 1 || !/^[1-9][0-9]{0,19}$/.test(runId) ||
    !/^[a-zA-Z0-9-]+(?:\[bot\])?$/.test(payload.sender?.login || '')) throw new Error('Invalid event routing data.');
  return {repository: SOURCE, pr_number: number, event_name: name,
    action: payload.action, event_key: runId, actor: payload.sender.login};
}
async function dispatchEvent({event, sourceToken, dispatchToken, transport = fetch}) {
  const call = async (path, token, body) => {
    if (!token) throw new Error('Missing configured event credential.');
    const response = await transport('https://api.github.com' + path, {
      method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: {Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token,
        'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json'},
      ...(body ? {body: JSON.stringify(body)} : {}),
    });
    if (!response.ok) throw new Error(`Event bridge HTTP ${response.status}; response body omitted.`);
    return body ? undefined : response.json();
  };
  const pr = await call(`/repos/${SOURCE}/pulls/${event.pr_number}`, sourceToken);
  if (pr.state !== 'open' || pr.draft || pr.head?.repo?.full_name !== SOURCE ||
    pr.base?.repo?.full_name !== SOURCE || pr.base.repo.id !== REPOSITORY_ID || pr.head.repo.id !== REPOSITORY_ID) return {status: 'ignored'};
  const permission = await call(`/repos/${SOURCE}/collaborators/${encodeURIComponent(event.actor)}/permission`, sourceToken);
  if (!['admin', 'maintain', 'write'].includes(permission.permission)) return {status: 'ignored'};
  await call(`/repos/${TARGET}/actions/workflows/review.yaml/dispatches`, dispatchToken, {
    ref: 'main', inputs: {pr_number: String(event.pr_number), review_event: JSON.stringify(event)},
  });
  return {status: 'dispatched', number: event.pr_number};
}
async function main() {
  const event = routeEvent(process.env.GITHUB_EVENT_NAME,
    JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')), process.env.GITHUB_RUN_ID);
  if (!event) { console.log('Event outside the configured review scope.'); return; }
  console.log(JSON.stringify(await dispatchEvent({event, sourceToken: process.env.GITHUB_TOKEN,
    dispatchToken: process.env.MAREK_DISPATCH_TOKEN})));
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = {routeEvent, dispatchEvent};
