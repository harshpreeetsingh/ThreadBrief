// Shared by the interactive demo, tests and n8n Code node.
function triage(rows, now = Date.now()) {
  if (!Array.isArray(rows)) throw new Error('Expected an array of GitHub notifications')
  const latest = new Map()
  let skipped = 0
  for (const row of rows) {
    const time = Date.parse(row?.updated_at)
    const repo = row?.repository?.full_name
    if (!row?.id || !Number.isFinite(time) || typeof repo !== 'string' ||
        !/^[a-z0-9-]+\/[\w.-]+$/i.test(repo) || /\/(\.|\.\.)$/.test(repo) ||
        typeof row.subject?.title !== 'string') {
      skipped++
      continue
    }
    const key = String(row.id)
    if (!latest.has(key) || latest.get(key).time < time) latest.set(key, {row, time})
  }
  const items = []
  for (const {row, time} of latest.values()) {
    if (row.unread === false) continue
    const repo = row.repository.full_name
    const {type, url} = row.subject
    const title = row.subject.title.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,180)
    const path = typeof url === 'string' && url.startsWith('https://api.github.com/repos/'+repo+'/')
      ? url.slice(('https://api.github.com/repos/'+repo+'/').length) : ''
    const match = /^(issues|pulls|discussions|actions\/runs)\/(\d+)$/.exec(path)
    const base = 'https://github.com/'+repo
    const link = match ? base+'/'+match[1].replace('pulls','pull')+'/'+match[2] :
      type === 'CheckSuite' || row.reason === 'ci_activity' ? base+'/actions' : 'https://github.com/notifications'
    let rank = 4, reason = 'Other activity'
    if (row.reason === 'review_requested') [rank,reason] = [0,'Review requested']
    else if (['mention','team_mention','assign'].includes(row.reason))
      [rank,reason] = [1, {mention:'Direct mention',team_mention:'Team mention',assign:'Assigned to you'}[row.reason]]
    else if (row.reason === 'ci_activity' && /\b(failed|failure|failing)\b/i.test(title))
      [rank,reason] = [2,'Check failure reported']
    else if (['comment','author'].includes(row.reason))
      [rank,reason] = [3,'Conversation updated']
    items.push({id:String(row.id),repo,title,link,reason,rank,time,hours:Math.max(0,Math.floor((now-time)/3600000))})
  }
  items.sort((a,b)=>a.rank-b.rank || a.time-b.time || a.id.localeCompare(b.id))
  const direct = items.filter(x=>x.rank<2).length
  const failures = items.filter(x=>x.rank===2).length
  const summary = items.length+' unread · '+direct+' requests or mentions · '+failures+' CI alert'+(failures===1?'':'s')
  const note = [rows.length>=100?'First 100 threads only.':'', skipped?skipped+' malformed rows skipped.':'',
    failures?'CI alerts reflect notifications. Check the latest run before acting.':''].filter(Boolean).join(' ')
  const text = [summary, note, ...items.map(i=>i.reason+' · '+i.repo+' · '+i.hours+'h\n'+i.title+'\n'+i.link)].join('\n\n')
  return {summary, direct, failures, skipped, note, items, text}
}
if (typeof module !== 'undefined') module.exports = triage
