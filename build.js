const fs = require('node:fs')
const source = name => fs.readFileSync('docs/'+name+'.js','utf8').split('if (typeof module')[0]
const node = (name,type,typeVersion,x,y,parameters,extra={}) => ({
  id:name.toLowerCase().replaceAll(' ','-'),name,type:'n8n-nodes-base.'+type,typeVersion,position:[x,y],parameters,...extra
})
const edge = name => ({main:[[{node:name,type:'main',index:0}]]})
for (const demo of [true,false]) {
  const start = node('Run now','manualTrigger',1,0,0,{})
  const clock = node('Every morning','scheduleTrigger',1.2,0,200,{rule:{interval:[{field:'days',triggerAtHour:9}]}})
  const input = demo ? node('Sample inbox','code',2,240,0,{jsCode:source('sample')+'\nreturn [{json:{body:sample}}]'}) :
    node('Unread notifications','httpRequest',4.2,240,0,{
      url:'https://api.github.com/notifications?per_page=100',authentication:'genericCredentialType',
      genericAuthType:'httpHeaderAuth',sendHeaders:true,headerParameters:{parameters:[{name:'Accept',value:'application/vnd.github+json'}]},
      options:{timeout:20000,redirect:{redirect:{followRedirects:false}},response:{response:{fullResponse:true,responseFormat:'json'}}}
    })
  const digest = node('Build brief','code',2,490,0,{jsCode:source('triage')+'\nreturn [{json:triage($input.first().json.body)}]'})
  const email = node('Optional private email','emailSend',2.1,750,0,{
    fromEmail:'',toEmail:'',subject:'ThreadBrief daily inbox',emailFormat:'text',text:'={{ $json.text }}',options:{appendAttribution:false}
  },{disabled:true})
  const connections = {[start.name]:edge(input.name),[input.name]:edge(digest.name)}
  if (!demo) Object.assign(connections,{[clock.name]:edge(input.name),[digest.name]:edge(email.name)})
  const workflow = {name:'ThreadBrief '+(demo?'sample':'daily'),active:false,
    nodes:demo?[start,input,digest]:[start,clock,input,digest,email],connections,
    settings:{executionOrder:'v1',saveDataSuccessExecution:'none',saveDataErrorExecution:'none',saveManualExecutions:false}}
  fs.writeFileSync(demo?'sample.json':'threadbrief.json',JSON.stringify(workflow,null,2)+'\n')
}
