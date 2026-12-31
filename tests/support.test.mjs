import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaults, paymentLink, parseAmounts, validSettings } from '../src/lib/support.ts';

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
