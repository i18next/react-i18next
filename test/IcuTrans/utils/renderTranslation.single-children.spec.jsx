import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { renderTranslation } from '../../../src/IcuTransUtils';

const html = (translation, declarations) =>
  renderToStaticMarkup(<>{renderTranslation(translation, declarations)}</>);

describe('renderTranslation with a single child declaration (not an array)', () => {
  it('uses it for the nested tag, like a one-element array', () => {
    const single = [{ type: 'ul', props: { className: 'x', children: { type: 'li' } } }];
    expect(html('<0><0>a</0></0>', single)).toBe('<ul class="x"><li>a</li></ul>');
  });

  it('renders an empty tag without rendering the declaration itself', () => {
    expect(html('<0></0>', [{ type: 'ul', props: { children: { type: 'li' } } }])).toBe(
      '<ul></ul>',
    );
  });

  it('works at every level: single in single, single in an array, with props', () => {
    const singleInSingle = [
      { type: 'ul', props: { children: { type: 'li', props: { children: { type: 'b' } } } } },
    ];
    expect(html('<0><0><0>z</0></0></0>', singleInSingle)).toBe('<ul><li><b>z</b></li></ul>');

    const singleInArray = [
      { type: 'ul', props: { children: [{ type: 'li', props: { children: { type: 'b' } } }] } },
    ];
    expect(html('<0><0><0>z</0></0></0>', singleInArray)).toBe('<ul><li><b>z</b></li></ul>');
    expect(html('<0><0></0></0>', singleInArray)).toBe('<ul><li></li></ul>');

    const withProps = [{ type: 'ul', props: { children: { type: 'li', props: { id: 'y' } } } }];
    expect(html('<0><0>a</0></0>', withProps)).toBe('<ul><li id="y">a</li></ul>');
  });

  it('keeps a React element in props.children as it was (no declaration)', () => {
    const decl = [{ type: 'a', props: { children: <b>el</b> } }];
    expect(html('<0></0>', decl)).toBe('<a><b>el</b></a>');
    expect(html('<0>x</0>', decl)).toBe('<a>x</a>');
  });

  it('keeps an object without a `type` in props.children as it was (no declaration)', () => {
    const decl = [{ type: 'a', props: { children: new Set(['s1', 's2']) } }];
    expect(html('<0></0>', decl)).toBe('<a>s1s2</a>');
    expect(html('<0><0>y</0></0>', decl)).toBe('<a><a>y</a></a>');
  });
});
