export const meta = {
  name: 'planning-table',
  description: 'The roles write their parts, a reviewer checks them, they fix them, and the reviewer checks again',
  phases: [{ title: 'Draft' }, { title: 'Review' }, { title: 'Revise' }],
}
// args: { dir, brief, team }. The team is what team.json holds: roles, reviewer, docs, rounds, rules. Nothing about the subject or the roles is fixed here.
// The labels "draft: NAME", "revise: NAME" and "review: round N" are what the live page looks for. Don't change them.
const { dir: D, brief, team } = args, { roles, docs, rounds, rules = '' } = team, judge = { name: 'Critic', job: 'Read it as somebody who is hard to please and knows the subject.', ...team.reviewer }
const mine = r => docs.filter(d => d.owner === r.id).map(d => `${D}/${d.file}`).join(' and ')
const BRIEF = `${brief}

THE TEAM: ${roles.map(r => `${r.name} (${r.id}) writes ${docs.filter(d => d.owner === r.id).map(d => d.file).join(', ')}`).join('. ')}. ${judge.name} reviews everything.
RULES FOR EVERYONE: Write only the files named for you, in ${D}. Everything else is read only. Be concrete: real names, amounts and numbers. Check claims against the sources that the brief names, and say where each one is from (file:line for code). Say what you could not check. Mark anything invented as a sample. Mark each requirement Must, Should or Could. Plain English, tables where they help, no filler. Cut what isn't worth its place.${rules ? `\nALSO: ${rules}` : ''}`
const SUM = { type: 'object', required: ['decisions', 'open'], properties: { decisions: { type: 'array', items: { type: 'string' } }, refused: { type: 'array', items: { type: 'string' } }, open: { type: 'array', items: { type: 'string' } } } }
const CRIT = { type: 'object', required: ['ready', 'verdict', 'issues', 'ownerQuestions'], properties: { ready: { type: 'boolean' }, verdict: { type: 'string' }, ownerQuestions: { type: 'array', items: { type: 'string' } }, issues: { type: 'array', items: { type: 'object', required: ['id', 'owner', 'severity', 'where', 'problem', 'fix'], properties: { id: { type: 'string' }, owner: { type: 'string', enum: [...roles.map(r => r.id), 'all'] }, severity: { type: 'string', enum: ['blocker', 'major', 'minor'] }, where: { type: 'string', description: 'file name first, such as 01-product.md §3' }, problem: { type: 'string' }, fix: { type: 'string' } } } } } }
const history = []
let said = [], last = null
for (let n = 1; n <= rounds; n++) {
  phase(n === 1 ? 'Draft' : 'Revise')
  const got = await parallel(roles.map(r => () => agent(n === 1
    ? `${BRIEF}\n\nYOU ARE THE ${r.name.toUpperCase()}. Your job: ${r.job || 'What somebody in this role would look after.'}\nWrite ${mine(r)}. Return your main decisions and what is open for the others.`
    : `${BRIEF}\n\nYOU ARE THE ${r.name.toUpperCase()}, revising. Your job: ${r.job || 'What somebody in this role would look after.'}\nRead every file in ${D}, so that names, numbers and phases agree. ${judge.name} raised these:\n${JSON.stringify(last.issues)}\nAnswer each one owned by "${r.id}" or "all": fix it, or refuse it with a reason. Check the others for effects on your files. Edit only ${mine(r)}, in place: replace text, don't add a second version. Add a part "Round ${n}" to ${D}/answers-${r.id}.md.`,
    { label: `${n === 1 ? 'draft' : 'revise'}: ${r.name}`, phase: n === 1 ? 'Draft' : 'Revise', schema: SUM })))
  said = got.map((g, i) => `${roles[i].name}: ${g ? JSON.stringify(g) : 'GAVE NO ANSWER. Check whether the files are complete.'}`)
  got.forEach((g, i) => { if (!g) log(`${roles[i].name} gave no answer in round ${n}`) })
  if (!got.some(Boolean)) return { stopped: `nobody answered in round ${n}`, history }
  phase('Review')
  const c = await agent(`${BRIEF}\n\nYOU ARE THE REVIEWER, ${judge.name.toUpperCase()}. Your job: ${judge.job}\nThis is round ${n} of at most ${rounds}. Don't edit the plan files. Read all of them in ${D}. The team reports:\n${said.join('\n')}\n${last ? `Your last notes: ${JSON.stringify(last.issues)}\nCheck in the files that each one is really fixed, and decide every refusal. Look for new contradictions.` : 'Look hard for what is wrong.'}
Look for: contradictions between files, things the brief asks for that are missing or vague, false claims (check them), steps that can't work in that order, cases nobody thought of, and text that isn't plain. Settle disagreements with a decision. At most 25 notes, only what is worth fixing. ${n === rounds ? 'This is the last round: give each fix as exact text (file, old text, new text), so that it can be applied without another round.' : 'Give each note one owner and a specific fix.'}
"ready" is true only when no blocker and no major note is left. In the verdict, say in plain words whether somebody can act on this. In ownerQuestions put only what the person who asked for this can decide. Write the notes also to ${D}/review-${n}.md.`, { label: `review: round ${n}`, phase: 'Review', schema: CRIT })
  if (!c) return { stopped: `the reviewer gave no answer in round ${n}`, history }
  last = c; history.push({ round: n, ready: c.ready, notes: c.issues.length })
  log(`Round ${n}: ${c.issues.filter(i => i.severity === 'blocker').length} blockers, ${c.issues.filter(i => i.severity === 'major').length} major, ${c.issues.filter(i => i.severity === 'minor').length} minor`)
  if (c.ready) break
}
return { ready: last.ready, verdict: last.verdict, leftToFix: last.issues, ownerQuestions: last.ownerQuestions, history }
