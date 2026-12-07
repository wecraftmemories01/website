const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/lib/stalls.ts'), 'utf8');
const code = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
const mod = {exports: {}};
new Function('require', 'module', 'exports', code)(key => {
    assert.equal(key, './seo');
    return {PublicApiError: Error};
}, mod, mod.exports);
const {withCalendarStatus, formatStallRange, fetchPublicStalls, fetchPublicStall} = mod.exports;
const make = (dates, status = 'ongoing') => ({id:'stall', status, schedule: dates.map(date => ({date,startTime:'11:00',endTime:'21:00'})), startDate: dates[0], endDate:dates.at(-1), dayCount: dates.length});
const at = date => new Date(`${date}T12:00:00Z`);
const mixed = make(['2025-12-25','2026-12-26','2026-12-27']);
test('mixed-year dates and gap days do not show happening today', () => {
    assert.equal(withCalendarStatus(mixed,at('2026-12-07')).status,'upcoming');
    assert.equal(withCalendarStatus(mixed,at('2026-12-26')).status,'ongoing');
    assert.equal(withCalendarStatus(mixed,at('2026-12-27')).status,'ongoing');
    assert.equal(withCalendarStatus(mixed,at('2026-12-28')).status,'completed');
    assert.equal(withCalendarStatus(make(['2026-12-25','2026-12-26','2026-12-27']),at('2026-12-07')).status,'upcoming');
});
test('actual schedule is authoritative even if summary dates are stale', () => {
    const result = withCalendarStatus({...make(['2026-12-27','2026-12-25','2026-12-25']),startDate:'2025-12-25',dayCount:99},at('2026-12-07'));
    assert.equal(result.status,'upcoming');assert.equal(result.startDate,'2026-12-25');assert.equal(result.endDate,'2026-12-27');assert.equal(result.dayCount,2);
});
test('classification switches at India midnight, not UTC midnight or opening hour', () => {
    const stall = make(['2026-12-25']);
    assert.equal(withCalendarStatus(stall,new Date('2026-12-24T18:29:59Z')).status,'upcoming');
    assert.equal(withCalendarStatus(stall,new Date('2026-12-24T18:30:00Z')).status,'ongoing');
    assert.equal(withCalendarStatus(stall,new Date('2026-12-25T18:29:59Z')).status,'ongoing');
    assert.equal(withCalendarStatus(stall,new Date('2026-12-25T18:30:00Z')).status,'completed');
});
test('explicit completion stays completed; missing or invalid dates never become ongoing', () => {
    assert.equal(withCalendarStatus(make(['2026-12-25'],'completed'),at('2026-12-25')).status,'completed');
    assert.notEqual(withCalendarStatus(make([]),at('2026-12-25')).status,'ongoing');
    assert.notEqual(withCalendarStatus(make(['2026-02-30']),at('2026-03-02')).status,'ongoing');
});
test('date display groups consecutive days but lists gaps and different years explicitly', () => {
    assert.equal(formatStallRange(mixed),'25 Dec 2025, 26 Dec 2026 – 27 Dec 2026');
    assert.equal(formatStallRange(make(['2026-12-27','2026-12-25','2026-12-26'])),'25 Dec 2026 – 27 Dec 2026');
    assert.equal(formatStallRange(make(['2026-12-25','2026-12-25'])),'25 Dec 2026');
});
test('list and detail fetches both normalize API status, including stale ongoing', async () => {
    const original = global.fetch;
    const future = make(['2099-12-25','2099-12-27']);
    try {
        global.fetch = async url => ({ok:true, json:async () => url.endsWith('/stalls') ? {ack:'success',stalls:[future]} : {ack:'success',stall:future}});
        assert.equal((await fetchPublicStalls())[0].status,'upcoming');
        assert.equal((await fetchPublicStall('stall')).status,'upcoming');
    } finally { global.fetch = original; }
});
