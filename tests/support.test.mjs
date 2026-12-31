import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaults, normalizeSettings, paymentLink, parseAmounts, validSettings } from '../src/lib/support.ts';

test('payment disabled by default and without a valid handle', () => {
  for (const handle of ['', 'Example', 'evil.com', 'abc?x', 'abc/1']) {
    assert.equal(paymentLink({...defaults, handle}, '50'), '');
    if (handle !== 'Example') assert.equal(paymentLink({...defaults, enabled:true, handle}, '50'), '');
  }
});
test('editable euro amounts and custom amount', () => {
  const settings = {...defaults, enabled:true, handle:'Example'};
  assert.deepEqual(parseAmounts('5، 10,20,20'), [5,10,20]);
  assert.equal(paymentLink(settings, '37'), 'https://paypal.me/Example/37EUR');
  for (const value of ['0','-1','1.2','10000','1e3','1USD','']) {
    assert.equal(paymentLink(settings, value), '');
    assert.equal(validSettings({...settings, people:value}), false);
  }
});
test('canonical settings and no preselected amount', () => {
  const s = normalizeSettings({...defaults, enabled:true,handle:'Example',mosques:' 50، 100, 100,250 '});
  assert.equal(s.mosques,'50,100,250');
  assert.equal(paymentLink(s,''),'');
  assert.equal(validSettings({...s,people:'1,2,3,4,5,6,7'}),false);
});
