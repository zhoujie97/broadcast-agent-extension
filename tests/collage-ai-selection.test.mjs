import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs/promises';
const read = name => fs.readFile(new URL(`../extension/${name}`, import.meta.url), 'utf8');
const [background, panel, prompts] = await Promise.all([read('background.js'), read('sidepanel.js'), read('prompts.js')]);
const backend = background.slice(background.indexOf('async function selectCollageSubtitles('), background.indexOf('async function identifyInterviewPeople('));
const frontend = panel.slice(panel.indexOf('async function selectCollageSubtitlesWithAi('), panel.indexOf('function renderCollageSubtitleSelection('));
const segments = Array.from({length:8}, (_,i) => ({id:`s${i}`,from:i,text:`真实字幕 ${i}`}));
test('AI selection returns only existing original IDs in chronological order and validates five unique choices', async () => {
 let request;
 const context = vm.createContext({ requireTranscriptSegments: value=>value, createError: (_code,text)=>new Error(text), callAiJson: async options=>{request=options;return {selectedIds:['s6','s0','s5','s2','s3']};} });
 vm.runInContext(prompts+backend,context);
 const result=await context.selectCollageSubtitles({segments});
 assert.deepEqual(Array.from(result.selectedIds),['s0','s2','s3','s5','s6']);
 assert.equal(request.validateResult({selectedIds:['s0','s2','s3','s5','s6']}).length,0);
 for(const ids of [['s0','s0','s2','s3','s4'],['s0','s1'],['s0','s1','s2','s3','invented']]) assert(request.validateResult({selectedIds:ids}).length>0);
 assert.match(request.instructions,/不要为了覆盖时间而均匀抽样/);
});
function frontendFixture() {
 const status={textContent:''}, retry={hidden:true};
 const draft={clip:{title:'测试'},subtitles:segments,selectedIds:new Set(),selectionRevision:0,selectingWithAi:false};
 let finish;
 const response=new Promise(resolve=>finish=resolve);
 const context=vm.createContext({collageDraft:draft,document:{querySelector:id=>id.includes('status')?status:retry},elements:{collageDialog:{open:true},collageWorkspace:{hidden:true}},ensureAiConsent:async()=>true,sendRecoverableAiRequest:()=>response,renderCollageSubtitleSelection(){}});
 vm.runInContext(frontend,context);
 return {context,draft,status,retry,finish};
}
test('late AI selection cannot overwrite manual edits', async()=>{
 const f=frontendFixture(); const pending=f.context.selectCollageSubtitlesWithAi();
 await Promise.resolve(); f.draft.selectedIds=new Set(['s7']);f.draft.selectionRevision++;
 f.finish({selectedIds:['s0','s1','s2','s3','s4']});await pending;
 assert.deepEqual([...f.draft.selectedIds],['s7']);assert.match(f.status.textContent,/保留你的手动选择/);
});
test('late AI selection is discarded when a different collage is opened', async()=>{
 const f=frontendFixture();const pending=f.context.selectCollageSubtitlesWithAi();await Promise.resolve();
 const replacement={selectedIds:new Set(['new'])};f.context.collageDraft=replacement;
 f.finish({selectedIds:['s0','s1','s2','s3','s4']});await pending;
 assert.deepEqual([...replacement.selectedIds],['new']);
});
