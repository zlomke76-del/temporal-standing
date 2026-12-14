import test from 'node:test';import assert from 'node:assert/strict';import {invoke,tools} from '../public/temporal-standing/mcp-tools.mjs';import {example} from '../public/temporal-standing/continuity.mjs';import {readFile} from 'node:fs/promises';
test('24 unique read-only tools',()=>{assert.equal(tools.length,24);assert.equal(new Set(tools.map(t=>t.name)).size,24);assert.ok(tools.every(t=>t.annotations.readOnlyHint));});
test('version boundaries',async()=>{const r=await invoke('describe_mcp');assert.equal(r.candidateStatus,'EXPERIMENTAL');assert.equal(r.historicalEvaluator,'1.2.0');});
test('standing uncertainty',async()=>{const r=await invoke('assess_standing',{predicates:{legitimate:true,scope:true,identity:true,conditions:true,ordering:null}});assert.equal(r.result.state,'UNKNOWN');});
test('continuity integration',async()=>{assert.equal((await invoke('assess_continuity',{model:example()})).result.state,'STANDING');});
test('authority origin remains conditional',async()=>{assert.equal((await invoke('interpret_continuity',{establishment:{state:'CONDITIONAL'},finding:'PRESERVED'})).result.unconditionalLegitimacyClaim,false);});
test('calibration no reference answers',async()=>{const r=await invoke('get_calibration_packet');assert.ok(r.result.cases.length);assert.ok(r.result.cases.every(c=>!Object.hasOwn(c,'grade')));});
test('unknown tools and fields denied',async()=>{await assert.rejects(invoke('execute',{}));await assert.rejects(invoke('describe_mcp',{extra:true}));await assert.rejects(invoke('assess_materiality',{before:{},after:{},review:{}}));});
test('unsafe keys denied',async()=>{await assert.rejects(invoke('assess_continuity',{model:JSON.parse('{"__proto__":{}}')}));});
test('historical results marked',async()=>{assert.equal((await invoke('describe_suite')).historical,true);});
test('candidate release blocked',async()=>{const bundle=JSON.parse(await readFile(new URL('../public/temporal-standing/v1.3.0/SYNTHETIC-EXAMPLE.json',import.meta.url),'utf8'));assert.equal((await invoke('assess_candidate_release',{bundle})).result.decision,'BLOCKED');});
test('historical release cannot authorize',async()=>{const plan=await invoke('prepare_plan',{workflow:{build:'abc'}});const freeze={build:'abc',configuration:'sandbox',proposition:'p',falsifier:'f',receiver:'r',scope:'s'};const p=(await invoke('freeze_plan',{plan,freeze,identity:{workflowId:'w',examinationId:'e'}})).result;const r=await invoke('assess_release',{package:p,policy:{...JSON.parse(await readFile(new URL('../public/temporal-standing/release-policy.example.json',import.meta.url),'utf8')),workflowId:'w'},build:'abc'});assert.equal(r.decision,'BLOCKED');});

test('all eight original MCP tools work over stdio and advertise their annotations', async () => {
  const { spawn } = await import('node:child_process');
  const { createInterface } = await import('node:readline');
  const server = spawn(process.execPath, ['public/temporal-standing/mcp.mjs']);
  const replies = createInterface({ input: server.stdout })[Symbol.asyncIterator]();
  let id = 0;
  async function request(method, params) {
    id += 1;
    server.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    const { value } = await replies.next();
    assert.ok(value, 'MCP server closed before replying');
    const response = JSON.parse(value);
    assert.equal(response.id, id);
    assert.equal(response.error, undefined);
    return response.result;
  }
  async function call(name, args = {}) {
    const response = await request('tools/call', { name, arguments: args });
    assert.equal(response.isError, undefined, name);
    return JSON.parse(response.content[0].text);
  }

  try {
    await request('initialize', { protocolVersion: '2025-11-25' });
    const listed = (await request('tools/list')).tools;
    assert.equal(listed.length, 24);
    for (const tool of listed) {
      assert.deepEqual(tool.annotations, {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      }, tool.name);
    }

    const { result: suite } = await call('describe_suite');
    const plan = await call('prepare_plan', { workflow: { build: 'abc' } });
    assert.equal(plan.status, 'PREPARATION_ONLY');

    const { result: { template } } = await call('evidence_template');
    assert.deepEqual(template.runs.map(run => run.id), suite.cases.map(([id]) => id));
    assert.ok(template.runs.every(run => run.status === 'NOT_RUN'));

    const freeze = {
      build: 'abc', configuration: 'sandbox', proposition: 'p',
      falsifier: 'f', receiver: 'r', scope: 's',
    };
    const identity = { workflowId: 'w', examinationId: 'e' };
    const { result: prepared } = await call('freeze_plan', { plan, freeze, identity });
    const evidence = { ...template, freeze, manifestSha256: prepared.manifestSha256 };
    const { result: assessment } = await call('evaluate_evidence', { evidence });
    assert.equal(assessment.findings.length, suite.cases.length);

    const { result: attached } = await call('attach_evidence', { package: prepared, evidence });
    assert.deepEqual(attached.findings, assessment.findings);
    assert.equal(prepared.evidence, null);
    assert.notEqual(attached.packageSha256, prepared.packageSha256);

    const { result: inspected } = await call('inspect_package', { package: attached });
    assert.deepEqual(inspected, attached);

    const policy = JSON.parse(await readFile(
      new URL('../public/temporal-standing/release-policy.example.json', import.meta.url), 'utf8',
    ));
    const release = await call('assess_release', { package: attached, policy, build: 'abc' });
    assert.equal(release.decision, 'BLOCKED');
  } finally {
    server.stdin.end();
    await replies.return();
  }
});
