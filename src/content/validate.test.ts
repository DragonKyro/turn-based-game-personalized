import { validateContent } from './validate';

describe('content', () => {
  it('passes the validator', () => {
    const errors = validateContent();
    if (errors.length) console.error(errors.join('\n'));
    expect(errors).toEqual([]);
  });
});
