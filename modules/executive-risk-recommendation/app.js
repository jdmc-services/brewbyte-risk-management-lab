'use strict';
const $ = id => document.getElementById(id);
const form = document.querySelector('form');
const money = n => '$' + n.toLocaleString('en-US');
const prompts = [];
const answers = {};
const selections = {};
const feedback = [];
let offers, scenario, estimate, stage = 0, points = 0;

async function read(path) {
  const response = await fetch(path);
  if (!response.ok) throw Error('Missing resource');
  return response.text();
}

async function start() {
  const [options, cases, records] = await Promise.all([
    read('data/investment-options.json'), read('data/decision-scenarios.json'),
    read('../cybersecurity-maintenance/data/backup-and-recovery.csv')
  ]);
  offers = JSON.parse(options);
  scenario = JSON.parse(cases);
  // Only use the numeric fields from the known synthetic records.
  const rows = records.trim().split(/\r?\n/).map(line => line.split(','));
  const record = id => rows.find(row => row[0] === id && row[2] === 'BB-004');
  const old = record('RT-01');
  const current = record('RT-02');
  if (old[5] !== '38' || old[6] !== '45' || current[4] !== 'Estimate only' ||
      current[5] !== '120' || current[6] !== '1440' ||
      !['BK-01','BK-02','BK-03'].every(id => record(id)[4] === 'Success') ||
      offers.map(o => o.id).join('') !== 'ABCDE' || scenario.targetMinutes !== 60)
    throw Error('Review case data');
  estimate = current.slice(5,7).map(Number);
  render();
  form.hidden = false;
}

function add(parent, tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}

function ask(key, label, choices, correct, weight, why) {
  add($('fields'),'label',label).htmlFor = key;
  const input = add($('fields'),'select','');
  input.id = key;
  input.required = true;
  input.add(new Option('Choose an answer',''));
  choices.forEach((choice,i) => input.add(new Option(choice,String(i))));
  prompts.push({key,label,choices,correct,weight,why,input});
  return input;
}

function balance(o) {
  const left = scenario.budget - o.cost;
  return left < 0 ? money(-left) + ' funding gap' : money(left) + ' remaining';
}
function compare(key,label) {
  const list = add($('brief'),'ul','');
  for (const o of offers) {
    add(list,'li',o.id + ' · ' + money(o.cost) + ' — ' + o.name + '. ' + o.limit);
  }
  return ask(key,label,offers.map(o => o.id + ' · ' + o.name));
}

const titles = ['Beginner · Read the evidence','Intermediate · Estimate exposure',
  'Intermediate · Make your case','Advanced · Review new evidence','Executive · Request a decision'];

function render() {
  prompts.length = 0;
  $('fields').replaceChildren();
  $('brief').replaceChildren();
  $('status').textContent = 'Step ' + (stage+1) + ' of 5 · Selections lock when you continue.';
  $('title').textContent = titles[stage];
  const say = text => add($('brief'),'p',text);
  const s = scenario;
  const target = s.targetMinutes;
  if (stage === 0) {
    const diagram = add($('brief'),'img','');
    diagram.src = 'assets/recovery-dependencies.svg';
    diagram.alt = 'ORDER-01 depends on DB-01. Testing restoration from BKP-01 informs the owner’s decision.';
    say('The recovery time objective (RTO) allows 60 minutes to resume ordering. The recovery point objective (RPO) allows up to 60 minutes of lost updates.');
    say('BK-01 to BK-03 completed successfully. RT-01 restored an older version in 38 minutes with 45-minute data age. RT-02 estimates ' + estimate[0] + ' minutes to restore and ' + estimate[1] + ' minutes of data age.');
    ask('proof','What do the backup records establish?', ['Current recovery meets both targets','Three jobs completed, recovery remains unverified','Ordering is offline'],1,10,'Job completion cannot establish current restore performance.');
    ask('gap','How far do the estimates exceed the targets?', ['60 and 1,380 minutes','120 and 1,440 minutes','Neither exceeds its target'],0,10,'Subtract 60 minutes from each RT-02 estimate. The earlier test used another version.');
  } else if (stage === 1) {
    say('Assume 40 orders per hour at $15 each. Some customers may order later. Calculate the two-hour base case before exploring alternatives.');
    ask('volume','Orders exposed in two hours', ['40','120','80'],2,5,'40 orders per hour × 2 hours gives 80 orders.');
    ask('gross','Gross order value exposed', ['$1,200','$600','$2,400'],0,5,'80 orders × $15 gives $1,200.');
    ask('meaning','What does this amount represent?', ['Confirmed lost profit','Potentially affected sales'],1,5,'Actual loss depends on delayed purchases, margins and other costs.');
  } else if (stage === 2) {
    say('Budget: ' + money(s.budget) + '. Explore interruption lengths. Each investment is an alternative. No money has been spent.');
    const investment = compare('initial','Initial recommendation');
    const duration = ask('duration','Sensitivity case · interruption length',s.hours.map(h => h + (h === 1 ? ' hour' : ' hours')));
    duration.value = '1';
    const preview = add($('fields'),'output','');
    const update = () => {
      const count = s.hours[Number(duration.value)] * s.ordersPerHour;
      const selected = offers[investment.value];
      preview.textContent = count + ' orders · ' + money(count*s.averageOrder) + ' exposed' + (selected ? ' · ' + balance(selected) : '');
    };
    investment.onchange = duration.onchange = update;
    update();
    ask('rationale','Which rationale fits your initial choice?',offers.map(o => o.reason),() => answers.initial,10,'Match the spending request to what the selected option can deliver.');
    ask('funding','What funding action does it require?', ['Seek approval within budget','Request an additional $4,000','Request a temporary deferral'],() => [0,0,0,1,2][answers.initial],5,'D exceeds the allocation by $4,000. E requires an exception. A–C need owner approval within budget.');
    $('advance').textContent = 'Record recommendation and reveal test';
  } else if (stage === 3) {
    say('Initial request: ' + offers[answers.initial].name + '. Before approval, the team performs a separate synthetic restore test.');
    say('New result · ' + s.followUp.duration + ' minutes to recover · ' + s.followUp.age + ' minutes of data age. Both limits remain ' + target + ' minutes.');
    ask('result','What changed?', ['Both targets passed','Only recovery time passed','Only data age passed'],2,10,'85 minutes exceeds the time limit by 25. Data age is 25 minutes inside the limit.');
    compare('final','Keep or revise the investment');
    ask('risk','What exposure remains?', ['Orders may be unavailable too long','No risk remains','Data age exceeded the target'],0,10,'The service interruption breached the time target in this test.');
    ask('verify','What evidence should close the gap?', ['A paid invoice','A representative retest meeting both targets'],1,5,'Verify service usability and recovered data after improvements.');
    $('advance').textContent = 'Prepare owner request';
  } else {
    const choice = offers[answers.final];
    say(choice.name + ' · ' + money(choice.cost) + ' · ' + balance(choice) + '. ' + choice.limit);
    say('For this simulation, any temporary exception expires within 30 days. Escalate a missed target immediately.');
    ask('owner','Who may accept material remaining risk?', ['IT Lead','Business Owner','Application Owner'],1,5,'The Business Owner holds funding and acceptance authority.');
    ask('review','When should an exception expire?', ['After 14 days','After 30 days','Automatically renew indefinitely'],[0,1],5,'Use a fixed expiry and seek a fresh decision if exposure remains.');
    ask('trigger','When should the team reopen the decision?', ['At annual planning only','Immediately on a missed target or service disruption'],1,5,'A missed target warrants escalation before the deadline.');
    ask('request','Which decision belongs in the memo?', ['Authorize the proposed amount within budget','Approve extra funding before work begins','Authorize temporary deferral with interim monitoring'],[0,0,0,1,2][answers.final],5,'State the authority needed for the final proposal, including any funding gap or exception.');
    ask('action','Who should verify recovery?', ['IT Lead and Application Owner jointly','Finance alone'],0,5,'IT verifies restoration and the Application Owner checks usable ordering and data age.');
    $('advance').textContent = 'Generate decision report';
  }
}

form.onsubmit = event => {
  event.preventDefault();
  for (const q of prompts) {
    const i = Number(q.input.value);
    answers[q.key] = i;
    selections[q.key] = q.choices[i];
    if (!q.weight) continue;
    const expected = typeof q.correct === 'function' ? q.correct() : q.correct;
    const pass = Array.isArray(expected) ? expected.includes(i) : expected === i;
    points += pass ? q.weight : 0;
    feedback.push(q.label + ' — ' + q.choices[i] + '\n' + (pass ? q.weight : 0) + '/' + q.weight + ' · ' + q.why);
  }
  if (++stage < titles.length) {
    render();
    $('title').focus();
  } else finish();
};

function finish() {
  const first = offers[answers.initial], last = offers[answers.final];
  const hours = scenario.hours[answers.duration];
  const volume = hours * scenario.ordersPerHour;
  const describe = o => o.id + ' · ' + o.name + ' · ' + money(o.cost) + ' · ' + balance(o);
  const expiry = ['14 days','30 days','No valid expiry proposed'][answers.review];
  const report = [
    'BREWBYTE / SYNTHETIC TRAINING ONLY · No authorization granted',
    'To the Business Owner — Online ordering resilience',
    'Initial: ' + describe(first),
    'Final: ' + describe(last),
    'Selected rationale for initial request: ' + offers[answers.rationale].reason,
    'Final option trade-off: ' + last.reason + '. ' + last.limit,
    'Base case: 80 orders / $1,200 gross exposure over two hours.',
    'Sensitivity: ' + hours + ' h · ' + volume + ' orders · ' + money(volume*scenario.averageOrder) + ' exposed. Actual loss unknown.',
    'Retest: 85 minutes to restore, 35 minutes of data age. Ordering exceeded its 60-minute limit by 25 minutes.',
    'Learner proposal (subject to review)',
    'Decision requested: ' + selections.request,
    'Proposed authority: ' + selections.owner,
    'Proposed exception period: ' + expiry,
    'Reopen: ' + selections.trigger,
    'Verification: ' + selections.action + ' — ' + selections.verify,
    'Decision checklist · Business Owner approval required. Monitor ordering, escalate disruptions and verify both targets before closure.',
    'INVESTMENT COMPARISON', offers.map(describe).join('\n'),
    'LEARNER DECISIONS AND FEEDBACK · ' + points + '/100', ...feedback
  ].join('\n\n');
  form.hidden = true;
  $('status').textContent = 'Review your choices below. The score covers structured decisions only.';
  $('memo').textContent = report;
  $('total').textContent = 'Decision report · ' + points + '/100';
  $('result').hidden = false;
  $('total').focus();
  $('print').onclick = () => window.print();
  $('download').onclick = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
    link.download = 'brewbyte-synthetic-decision.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),30000);
  };
}

start().catch(() => {
  form.hidden = true;
  $('status').textContent = 'Case unavailable. Check the supplied records and HTTP connection, then refresh.';
});
