const sample = [
  ['Orbit','Fix timezone drift in weekly exports','review_requested','pulls',42,27],
  ['Relay','Verify workflow run failed on main','ci_activity','actions/runs',923,3],
  ['Orbit','Should paused accounts receive reminders?','mention','issues',87,6],
  ['Parcel','Rework onboarding copy','subscribed','issues',24,15],
  ['Relay','Retries after an interrupted upload','comment','discussions',19,2],
  ['Parcel','Handle missing apartment numbers','assign','issues',56,18],
  ['Orbit','Add a migration guide','subscribed','issues',75,8],
  ['Parcel','Improve keyboard navigation','author','pulls',64,48],
  ['Relay','Weekly maintenance notes','subscribed','discussions',90,12]
].map(([name,title,reason,path,num,hours],i)=>{
  const repo='example-lab/'+name
  return {id:String(i+1),updated_at:new Date(Date.now()-hours*3600000).toISOString(),unread:true,reason,
    repository:{full_name:repo},subject:{title,type:reason==='ci_activity'?'CheckSuite':'Issue',url:'https://api.github.com/repos/'+repo+'/'+path+'/'+num}}
})
if (typeof module !== 'undefined') module.exports = sample
