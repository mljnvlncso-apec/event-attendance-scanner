'use strict';
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const html = fs.readFileSync('/mnt/data/apec-companion-audit/APEC_Gala_Stability_Release_V15_5_Dress_Code_Gallery_extract/APEC_Gala_Stability_Release_V15_5_Dress_Code_Gallery/index.html','utf8');

function extract(start, end) {
  const a = html.indexOf(start);
  const b = html.indexOf(end, a);
  assert(a >= 0 && b > a, 'Could not locate ' + start);
  return html.slice(a, b);
}

class FakeElement {
  constructor(tag='div') { this.tagName=tag; this.children=[]; this.dataset={}; this.style={}; this.attributes={}; this.textContent=''; this.value=''; this.disabled=false; this.className=''; this.parentNode=null; }
  append(...nodes) { nodes.forEach(n=>this.appendChild(n)); }
  appendChild(node) { node.parentNode=this; this.children.push(node); return node; }
  replaceChildren(...nodes) { this.children=[]; nodes.forEach(n=>this.appendChild(n)); }
  setAttribute(k,v) { this.attributes[k]=v; }
  addEventListener(k,fn) { this['on_'+k]=fn; }
  focus() {}
  remove() { if(this.parentNode) this.parentNode.children=this.parentNode.children.filter(n=>n!==this); }
  click() { if(typeof this.onclick==='function') this.onclick(); }
}
function collectInputs(node,out=[]) { if(node.tagName==='input') out.push(node); node.children.forEach(c=>collectInputs(c,out)); return out; }
const ids=['registrantType','registrantName','registrantAssociation','committeeTeamLine','provisionalLine','companionRows','companionInputSection','companionRosterHint','companionCountLine','addCompanionButton','confirmButton','groupTitle','groupPanel','scanButton'];
const nodes=Object.fromEntries(ids.map(id=>[id,new FakeElement()]));
const document={createElement(tag){return new FakeElement(tag);},querySelectorAll(selector){return selector==='#companionRows input'?collectInputs(nodes.companionRows):[];}};
const results=[];
const context={document,byId:id=>nodes[id],setResult:(...args)=>results.push(args),activeRecord:null,activeMode:'ONLINE',activeMethod:'QR',activeQueueId:'',busy:false,cameraRunning:true,authenticated:true,navigator:{onLine:true}};
const code=[
  extract('function renderRegistrant(record,mode,method){','function clearActive()'),
  extract('function showAlready(response){','async function resolveOfflineQr'),
  extract('function addCompanionRow(value,source){','function readCompanions()')
].join('\n');
vm.runInNewContext(code,context);

context.renderRegistrant({registrationType:'CONTRACTOR',name:'Demo Representative',company:'Demo Company',reservedSeats:3,maxCompanions:2,preRegisteredCompanionNames:['Companion A','Companion B']},'ONLINE','QR');
let inputs=collectInputs(nodes.companionRows);
assert.deepStrictEqual(inputs.map(x=>x.value),['Companion A','Companion B']);
assert.strictEqual(nodes.companionInputSection.style.display,'block');
assert.strictEqual(nodes.addCompanionButton.disabled,true);
assert.match(nodes.companionCountLine.textContent,/2 companion name\(s\)/);

nodes.companionRows.children[0].children[1].click();
assert.deepStrictEqual(collectInputs(nodes.companionRows).map(x=>x.value),['Companion B']);
assert.strictEqual(nodes.addCompanionButton.disabled,false);

context.addCompanionRow('Door-approved guest','ENTRANCE');
assert.deepStrictEqual(collectInputs(nodes.companionRows).map(x=>x.value),['Companion B','Door-approved guest']);
assert.strictEqual(nodes.addCompanionButton.disabled,true);

context.renderRegistrant({registrationType:'COMMITTEE',name:'Committee Member',committeeTeam:'Program',reservedSeats:1,maxCompanions:0,preRegisteredCompanionNames:[]},'ONLINE','QR');
assert.strictEqual(nodes.companionInputSection.style.display,'none');
assert.strictEqual(nodes.companionRows.children.length,0);

context.showAlready({registrationType:'CONTRACTOR',name:'Demo Representative',company:'Demo Company',timestamp:'10:00 AM',companions:['Companion A'],preRegisteredCompanionNames:['Companion A','Companion B']});
assert.match(results[0][2],/Companions actually checked in: Companion A/);
assert.match(results[0][2],/Companions listed during RSVP: Companion A, Companion B/);

console.log('V15.6 companion UI tests passed: prefill, remove absent, add within seat cap, committee suppression, and already-checked-in companion display.');
