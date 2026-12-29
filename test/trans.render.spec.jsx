import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import React, { useRef, useEffect } from 'react';
import { render, cleanup, waitFor, screen, getDefaultNormalizer } from '@testing-library/react';
import i18n from './i18n';
import { withTranslation } from '../src/withTranslation';
import { useTranslation } from '../src/useTranslation';
import { Trans } from '../src/Trans';
import { Trans as TransWithoutContext } from '../src/TransWithoutContext';

function Link({ to, children }) {
  return <a href={to}>{children}</a>;
}

describe('trans simple', () => {
  afterEach(() => {
    cleanup();
  });

  function TestComponent({ parent }) {
    return (
      <Trans i18nKey="transTest1" parent={parent}>
        Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go 
        <a
          href="/msgs"
        >
          there
        </a>
        .
      </div>
    `);
  });

  it('can use a different parent element', () => {
    const { container } = render(<TestComponent parent="span" />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <span>
        Go 
        <a
          href="/msgs"
        >
          there
        </a>
        .
      </span>
    `);
  });
});

describe('trans simple using ns prop', () => {
  function TestComponent({ parent }) {
    return (
      <Trans i18nKey="transTest1" ns="other" parent={parent}>
        Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Another go 
        <a
          href="/msgs"
        >
          there
        </a>
        .
      </div>
    `);
  });
});

describe('trans using translation prop', () => {
  function TestComponent({ parent }) {
    return (
      <Trans i18nKey="transTest3" parent={parent}>
        {/* eslint-disable-next-line jsx-a11y/anchor-has-content */}
        <a />
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Result should be a clickable link 
        <a
          href="https://www.google.com"
        >
          Google
        </a>
      </div>
    `);
  });
});

describe('trans overwrites translation prop', () => {
  function TestComponent({ parent }) {
    return (
      <Trans i18nKey="transTest3_overwrite" parent={parent}>
        {/* eslint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label */}
        <a href="https://www.bing.com" />
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Result should be a clickable link 
        <a
          href="https://www.bing.com"
        >
          Google
        </a>
      </div>
    `);
  });
});

describe('trans simple with custom html tag', () => {
  function TestComponent({ parent }) {
    return (
      <Trans i18nKey="transTest1_customHtml" parent={parent}>
        Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  function TestComponent2({ parent }) {
    return <Trans i18nKey="transTest1_customHtml2" parent={parent} />;
  }

  function TestComponent3({ parent }) {
    return <Trans i18nKey="transTest1_customHtml3" parent={parent} />;
  }

  it('should not skip custom html tags', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        <strong>
          Go
        </strong>
         
        <br />
        <a
          href="/msgs"
        >
          there
        </a>
        .
      </div>
    `);
  });

  it('should not skip custom html tags - empty node', () => {
    const { container } = render(<TestComponent2 />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        <strong>
          Go
        </strong>
         
        <br />
         there.
      </div>
    `);
  });

  it('should skip custom html tags not listed in transKeepBasicHtmlNodesFor', () => {
    const { container } = render(<TestComponent3 />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        <strong>
          Go
        </strong>
        &lt;video /&gt;&lt;script&gt;console.warn("test")&lt;/script&gt; there.
      </div>
    `);
  });
});

describe('trans keep-tag wrapping a non-keep React element (#1919)', () => {
  const originalReactOptions = i18n.options.react;

  beforeAll(() => {
    i18n.options.react = {
      ...originalReactOptions,
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'p'],
    };
  });

  afterAll(() => {
    i18n.options.react = originalReactOptions;
  });

  it('preserves non-keep child elements (e.g. <a>) inside a kept <p>', () => {
    const { container } = render(
      <Trans i18n={i18n}>
        <div>
          <ul>
            <li>PDF</li>
          </ul>
          <p>
            You can <a href="http://example.com">click here</a>.
          </p>
        </div>
      </Trans>,
    );
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        <div>
          <ul>
            <li>
              PDF
            </li>
          </ul>
          <p>
            You can 
            <a
              href="http://example.com"
            >
              click here
            </a>
            .
          </p>
        </div>
      </div>
    `);
  });
});

describe('trans bracketNotation', () => {
  function TestComponent() {
    const numOfItems = 4;
    return <Trans i18nKey="bracketNotation" count={numOfItems} />;
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        4
      </div>
    `);
  });
});

describe('trans otherNotation', () => {
  function TestComponent() {
    const numOfItems = 4;
    return <Trans i18nKey="otherNotation" count={numOfItems} />;
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        #$?count?$#
      </div>
    `);
  });
});

describe('trans testTransKey1 singular', () => {
  function TestComponent() {
    const numOfItems = 1;
    return (
      <Trans i18nKey="testTransKey1" count={numOfItems}>
        {{ numOfItems }} items matched.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        1
         item matched.
      </div>
    `);
  });
});

describe('trans with a variable named format', () => {
  function TestComponent() {
    const format = 'pdf';
    return <Trans i18nKey="exportAsFormatNotInResources">Export as {{ format }}</Trans>;
  }

  it('should interpolate it like any other variable', () => {
    const { container } = render(<TestComponent />);
    expect(container).toHaveTextContent('Export as pdf');
  });
});

describe('trans testTransKey1 plural', () => {
  function TestComponent() {
    const numOfItems = 10;
    return (
      <Trans i18nKey="testTransKey1" count={numOfItems}>
        {{ numOfItems }} items matched.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        10
         items matched.
      </div>
    `);
  });
});

describe('trans testTransKey2', () => {
  function TestComponent() {
    const numOfItems = 10;
    return (
      <Trans i18nKey="testTransKey2" count={numOfItems}>
        <span className="matchCount">{{ numOfItems }}</span> items matched.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        <span
          class="matchCount"
        >
          10
        </span>
         items matched.
      </div>
    `);
  });
});

describe('trans testTransKey3', () => {
  function TestComponent() {
    const numOfItems = 10;
    return (
      <Trans i18nKey="testTransKey3" count={numOfItems}>
        Result: <span className="matchCount">{{ numOfItems }}</span> items matched.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Result: 
        <span
          class="matchCount"
        >
          10
        </span>
         items matched.
      </div>
    `);
  });
});

describe('trans complex', () => {
  function TestComponent() {
    const count = 10;
    const name = 'Jan';
    // prettier-ignore
    return (
      <Trans i18nKey="transTest2" count={count}>
        Hello <strong>{{ name }}</strong>, you have {{ count }} message. Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Hello 
        <strong>
          Jan
        </strong>
        , you have 
        10
         messages. Open 
        <a
          href="/msgs"
        >
          here
        </a>
        .
      </div>
    `);
  });
});

describe('trans complex - count only in props', () => {
  function TestComponent() {
    const count = 10;
    const name = 'Jan';
    // prettier-ignore
    return (
      <Trans i18nKey="transTest2" count={count}>
        Hello <strong>{{ name }}</strong>, you have {{ n: count }} message. Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Hello 
        <strong>
          Jan
        </strong>
        , you have 
        10
         messages. Open 
        <a
          href="/msgs"
        >
          here
        </a>
        .
      </div>
    `);
  });
});

describe('trans complex - count inferred from children', () => {
  function TestComponent() {
    const count = 10;
    const name = 'Jan';
    // prettier-ignore
    return (
      <Trans i18nKey="transTest2">
        Hello <strong>{{ name }}</strong>, you have {{ count }} message. Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Hello 
        <strong>
          Jan
        </strong>
        , you have 
        10
         messages. Open 
        <a
          href="/msgs"
        >
          here
        </a>
        .
      </div>
    `);
  });
});

describe('trans with count and stuff inferred', () => {
  function TestComponent() {
    const count = 123;
    const stuff = 'hey';
    return (
      <Trans>
        <strong>
          {{ count }} and {{ stuff }}
        </strong>
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        <strong>
          123 and hey
        </strong>
      </div>
    `);
  });
});

describe('trans complex v2 no extra pseudo elements for interpolation', () => {
  function TestComponent() {
    const count = 10;
    const name = 'Jan';
    // prettier-ignore
    return (
      <Trans i18nKey="transTest2InV2" count={count}>
        Hello <strong>{{ name }}</strong>, you have {{ count }} message. Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Hello 
        <strong>
          Jan
        </strong>
        , you have 10 messages. Open 
        <a
          href="/msgs"
        >
          here
        </a>
        .
      </div>
    `);
  });
});

describe('trans with t as prop', () => {
  function TestComponent({ t, cb }) {
    const customT = (...args) => {
      if (cb) cb();
      return t(...args);
    };
    return (
      <Trans i18nKey="transTest1" t={customT}>
        Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should use props t', () => {
    let usedCustomT = false;
    const cb = () => {
      usedCustomT = true;
    };

    const HocElement = withTranslation(['translation'], {})(TestComponent);

    render(<HocElement cb={cb} />);
    expect(usedCustomT).toBe(true);
  });

  it('should not pass t to HTML element', () => {
    const HocElement = withTranslation(['translation'], {})(TestComponent);

    const { container } = render(<HocElement i18n={i18n} />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go 
        <a
          href="/msgs"
        >
          there
        </a>
        .
      </div>
    `);
  });
});

describe('trans with t from useTranslation and a selector into a secondary namespace (#1933)', () => {
  it.each([
    ['Trans', Trans],
    ['TransWithoutContext', TransWithoutContext],
  ])('%s resolves the key like t() does', (_, Component) => {
    function TestComponent() {
      const { t } = useTranslation(['translation', 'other']);
      return (
        <Component t={t} i18nKey={($) => $.other.transTest1}>
          Open <Link to="/msgs">here</Link>.
        </Component>
      );
    }

    const { container } = render(<TestComponent />);
    expect(container).toHaveTextContent('Another go there.');
  });
});

describe('trans with empty content', () => {
  function TestComponent() {
    return <Trans />;
  }
  it('should render an empty string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`<div />`);
  });
});

describe('trans with only content from translation file - no children', () => {
  function TestComponent() {
    return <Trans i18nKey="key1" />;
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        test
      </div>
    `);
  });
});

describe('trans with only html content from translation file - no children', () => {
  function TestComponent() {
    return <Trans i18nKey="transTest1_customHtml2" />;
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        <strong>
          Go
        </strong>
         
        <br />
         there.
      </div>
    `);
  });
});

describe('trans should not break on invalid node from translations', () => {
  function TestComponent() {
    return <Trans i18nKey="testInvalidHtml" />;
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        &lt;hello
      </div>
    `);
  });
});

describe('trans should not break on invalid node from translations - part2', () => {
  function TestComponent() {
    return <Trans i18nKey="testInvalidHtml2" />;
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        &lt;hello&gt;
      </div>
    `);
  });
});

describe('trans should work with misleading overloaded empty elements in components', () => {
  function TestComponent() {
    return (
      <Trans
        i18nKey="someKey"
        defaults="Hi {{ firstName }},<br/>and <bold>welcome</bold>"
        values={{ firstName: 'Fritz' }}
        components={{ br: <br />, bold: <strong /> }}
      />
    );
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Hi Fritz,
        <br />
        and 
        <strong>
          welcome
        </strong>
      </div>
    `);
  });
});

describe('trans should work with defaultVariables', () => {
  function TestComponent() {
    return <Trans i18nKey="interpolateKeyWithDefaultVariables" />;
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        add first SECOND
      </div>
    `);
  });

  it('should let explicit values win over defaultVariables, like t()', () => {
    const { container } = render(
      <Trans i18nKey="interpolateKeyWithDefaultVariables" values={{ defaultInsert: 'explicit' }} />,
    );
    expect(container.firstChild).toHaveTextContent('add explicit SECOND');
  });
});

describe('trans should work with lowercase elements in components', () => {
  function TestComponent() {
    return (
      <Trans
        i18nKey="someKeyWithLowercaseComp"
        defaults="click <whatever>here</whatever> for more"
        components={{ whatever: <a href="/foo">dummy</a> }}
      />
    );
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        click 
        <a
          href="/foo"
        >
          here
        </a>
         for more
      </div>
    `);
  });
});

describe('trans should work with uppercase elements in components', () => {
  function TestComponent() {
    return (
      <Trans
        i18nKey="someKeyWithUppercaseComp"
        defaults="click <Link>here</Link> for more"
        components={{ Link: <a href="/foo">dummy</a> }}
      />
    );
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        click 
        <a
          href="/foo"
        >
          here
        </a>
         for more
      </div>
    `);
  });
});

describe('trans should work with selfclosing elements in components', () => {
  function TestComponent() {
    return (
      <Trans
        i18nKey="transTestWithSelfClosing"
        components={{
          component: <div>These children will be preserved</div>,
        }}
      />
    );
  }
  it('should render translated string', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        interpolated component: 
        <div>
          These children will be preserved
        </div>
      </div>
    `);
  });
});

describe('trans should work with self closing elements with react components', () => {
  function Component({ children }) {
    return <div>{children}</div>;
  }
  it('should render component children', () => {
    const { container } = render(
      <Trans
        i18nKey="transTestWithSelfClosing"
        components={{
          component: <Component>These children will be preserved</Component>,
        }}
      />,
    );
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        interpolated component: 
        <div>
          These children will be preserved
        </div>
      </div>
    `);
  });
  it('should render Link component children', () => {
    const { container } = render(
      <Trans
        i18nKey="transTestWithSelfClosing"
        components={{
          component: <Link to="#">These children will be preserved</Link>,
        }}
      />,
    );
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        interpolated component: 
        <a
          href="#"
        >
          These children will be preserved
        </a>
      </div>
    `);
  });
  it('should render anchor tag children', () => {
    const { container } = render(
      <Trans
        i18nKey="transTestWithSelfClosing"
        components={{
          component: <a href="#">These children will be preserved</a>,
        }}
      />,
    );
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        interpolated component: 
        <a
          href="#"
        >
          These children will be preserved
        </a>
      </div>
    `);
  });

  it('should override component props with translation props (issue #1902)', () => {
    const { container } = render(
      <Trans
        i18nKey="myKey"
        components={{
          CustomLink: <a href="value-to-be-overridden">fallback</a>,
        }}
      />,
    );
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        This is a 
        <a
          href="https://example.com/"
        >
          link to example.com
        </a>
        .
      </div>
    `);
  });
});

describe('trans with null child', () => {
  function TestComponent() {
    return (
      <Trans i18nKey="transTest1">
        Open <Link to="/msgs">here</Link>.{null}
      </Trans>
    );
  }

  it('should ignore the null child and render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go 
        <a
          href="/msgs"
        >
          there
        </a>
        .
      </div>
    `);
  });
});

describe('trans with wrapTextNodes', () => {
  let orgValue;
  beforeAll(() => {
    orgValue = i18n.options.react.transWrapTextNodes;
    i18n.options.react.transWrapTextNodes = 'span';
  });
  afterAll(() => {
    i18n.options.react.transWrapTextNodes = orgValue;
  });

  function TestComponent() {
    return (
      <Trans i18nKey="transTest1">
        Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should wrap text nodes accordingly', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        <span>
          Go 
        </span>
        <a
          href="/msgs"
        >
          <span>
            there
          </span>
        </a>
        <span>
          .
        </span>
      </div>
    `);
  });
});

describe('trans does ignore user defined values when parsing', () => {
  function TestComponent({ value }) {
    return (
      <Trans>
        This is <strong>just</strong> some {{ value }} text
      </Trans>
    );
  }

  it('should escape value with angle brackets', () => {
    const { container } = render(<TestComponent value="<weird>" />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        This is 
        <strong>
          just
        </strong>
         some &lt;weird&gt; text
      </div>
    `);
  });
});

describe('trans should allow escaped html', () => {
  function TestComponent() {
    return (
      <Trans i18nKey="transTestEscapedHtml" components={[<Link to="/msgs" />]} shouldUnescape />
    );
  }

  it('should unescape &lt; &nbsp; &amp; &gt; to < NO-BREAK SPACE & >', () => {
    render(<TestComponent />);
    // the default normalizer would turn the no-break space into a regular one
    const normalizer = getDefaultNormalizer({ collapseWhitespace: false });
    expect(screen.getByText('<\u00A0&>', { normalizer })).toBeInTheDocument();
  });
});

describe('trans with custom unescape', () => {
  let orgValue;
  beforeAll(() => {
    orgValue = i18n.options.react.unescape;
    i18n.options.react.unescape = (text) => text.replace('&shy;', '\u00AD');
  });

  afterAll(() => {
    i18n.options.react.unescape = orgValue;
  });

  it('should allow unescape override', () => {
    function TestComponent() {
      return (
        <Trans
          i18nKey="transTestCustomUnescape"
          components={[<Link to="/msgs" />]}
          shouldUnescape
        />
      );
    }
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Text should be passed through custom unescape 
        <a
          href="/msgs"
        >
          \u00AD
        </a>
      </div>
    `);
  });

  it('should allow unescape override again', () => {
    function TestComponent() {
      return <Trans i18nKey="transTestCustomUnescapeSecond" shouldUnescape />;
    }
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Vertrauens\u00ADkennwert
      </div>
    `);
  });
});

describe('trans with context via tOptions', () => {
  const tOptions = { context: 'home' };
  function TestComponent({ parent }) {
    return (
      <Trans i18nKey="testTransWithCtx" tOptions={tOptions} parent={parent}>
        Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go 
        <a
          href="/msgs"
        >
          home
        </a>
        .
      </div>
    `);
    expect(tOptions).to.have.property('context', 'home');
  });
});

describe('trans with count via tOptions', () => {
  function TestComponent() {
    const numOfItems = 10;
    return (
      <Trans i18nKey="testTransKey1" tOptions={{ count: numOfItems }}>
        {{ numOfItems }} items matched.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        10
         items matched.
      </div>
    `);
  });

  it('should render the plural form without children', () => {
    const { container } = render(
      <Trans i18nKey="You have {{count}} message" tOptions={{ count: 2 }} />,
    );
    expect(container).toHaveTextContent(/^You have 2 messages$/);
  });
});

describe('trans with context property', () => {
  function TestComponent({ parent }) {
    return (
      <Trans i18nKey="testTransWithCtx" context="home" parent={parent}>
        Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go 
        <a
          href="/msgs"
        >
          home
        </a>
        .
      </div>
    `);
  });
});

describe('trans with formatting', () => {
  function TestComponent({ parent }) {
    return (
      <>
        <Trans parent={parent} i18nKey="trans-key-with-generic-var" values={{ foo: 1234 }} />
        <Trans parent={parent} i18nKey="trans-key-with-number-var" values={{ foo: 1234 }} />
        <Trans parent={parent} i18nKey="trans-key-with-number-var">
          {{ foo: 1234 }}
        </Trans>
      </>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.childNodes[0]).toMatchInlineSnapshot(`
      <div>
        Value as is: 1234
      </div>
    `);
    expect(container.childNodes[1]).toMatchInlineSnapshot(`
      <div>
        Treat value as number: 1,234
      </div>
    `);
    expect(container.childNodes[2]).toMatchInlineSnapshot(`
      <div>
        Treat value as number: 1,234
      </div>
    `);
  });
});

describe('trans with formatting with alwaysFormat', () => {
  let newI18n;

  beforeEach(() => {
    newI18n = i18n.createInstance();
    newI18n
      .use({
        type: 'formatter',
        init() {},
        format: (value) => `(formatted ${value})`,
      })
      .init({
        interpolation: {
          alwaysFormat: true,
          escapeValue: false,
        },
      });
  });

  function TestComponent({ parent }) {
    const name = 'Fritz';
    return (
      <Trans parent={parent} i18n={newI18n} count={3}>
        number: {'{{count, INTEGER}}'}
        <br />
        name: {{ name }}
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container).toMatchInlineSnapshot(`
      <div>
        number: (formatted 3)
        <br />
        name: (formatted Fritz)
      </div>
    `);
  });
});

describe('trans with undefined context property', () => {
  function TestComponent({ parent }) {
    return (
      <Trans i18nKey="testTransWithCtx" context={undefined} parent={parent}>
        Open <Link to="/msgs">here</Link>.
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go 
        <a
          href="/msgs"
        >
          there
        </a>
        .
      </div>
    `);
  });
});

describe('trans with context property but no children', () => {
  function TestComponent({ parent }) {
    return <Trans i18nKey="testTransNoChildrenWithCtx" context="home" parent={parent} />;
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go to Switzerland.
      </div>
    `);
  });
});

describe('trans with undefined context property but no children', () => {
  function TestComponent({ parent }) {
    return <Trans i18nKey="testTransNoChildrenWithCtx" context={undefined} parent={parent} />;
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go .
      </div>
    `);
  });
});

describe('trans with different context property but no children', () => {
  function TestComponent({ parent }) {
    return <Trans i18nKey="testTransNoChildrenWithCtx" context="somewhere" parent={parent} />;
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Go somewhere.
      </div>
    `);
  });
});

describe('trans with defaults property and children', () => {
  function TestComponent() {
    return (
      <Trans count={3} defaults="This property should not get used">
        You have {{ count: 3 }} message
      </Trans>
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        You have 3 messages
      </div>
    `);
  });
});

describe('trans with defaults property and no children', () => {
  function TestComponent() {
    return <Trans i18nKey="missing-key-here" count={2} defaults="There are {{ count }} items" />;
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        There are 2 items
      </div>
    `);
  });
});

describe('trans with defaults (via tOptions) property and no children', () => {
  function TestComponent() {
    return (
      <Trans
        i18nKey="missing-key-here"
        count={4}
        tOptions={{ defaultValue: 'There are {{ count }} items' }}
      />
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        There are 4 items
      </div>
    `);
  });
});

describe('trans with nesting $t()', () => {
  function TestComponent({ parent }) {
    return <Trans i18nKey="nestingKey1" ns="other" parent={parent} />;
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        This is key1 value and This is key2 value
      </div>
    `);
  });
});

describe('trans with nesting $t() and interpolation', () => {
  function TestComponent({ parent }) {
    return (
      <Trans
        i18nKey="nestingInterKey3"
        ns="other"
        parent={parent}
        tOptions={{ interpolation: { skipOnVariables: false } }}
      />
    );
  }

  it('should render correct content', () => {
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        should work This is key2 value
      </div>
    `);
  });
});

describe('Trans edge cases', () => {
  afterEach(() => {
    cleanup();
  });

  it('should handle missing i18n instance gracefully', () => {
    const { container } = render(
      <TransWithoutContext i18n={null}>Fallback content</TransWithoutContext>,
    );

    expect(container).toHaveTextContent('Fallback content');
  });

  it('should handle invalid components prop type', () => {
    const { container } = render(
      <Trans i18n={i18n} i18nKey="test.key" components={123} defaults="Hello <0>world</0>">
        Fallback
      </Trans>,
    );

    // Should render something (component warning logged internally)
    expect(container).toBeTruthy();
  });

  // #1914 — Fragment inside Trans must not receive invalid props
  it('should render a Fragment child without invalid prop warnings', () => {
    function TestComponent() {
      return (
        <Trans>
          {/* eslint-disable-next-line react/jsx-no-useless-fragment */}
          Some text <>and a fragment</>
        </Trans>
      );
    }
    const { container } = render(<TestComponent />);
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Some text 
        and a fragment
      </div>
    `);
  });

  describe('Trans ref forwarding', () => {
    function TestComponent({ cb }) {
      const ref = useRef(null);
      useEffect(() => {
        cb(ref.current);
      }, [cb]);
      return (
        <Trans>
          <div className="App">
            <h1>Hello CodeSandbox</h1>
            <h2 ref={ref}>Start editing to see some magic happen!</h2>
          </div>
        </Trans>
      );
    }

    it('preserves a user ref placed on a nested element', async () => {
      const cb = vi.fn();
      render(<TestComponent cb={cb} />);

      await waitFor(() => {
        expect(cb).toHaveBeenCalled();
      });

      const el = cb.mock.calls[0][0];
      expect(el).toBeInstanceOf(HTMLElement);
      expect(el.tagName).toBe('H2');
      expect(el).toHaveTextContent('Start editing to see some magic happen!');
    });
  });
});

describe('trans issue 1893 - double escaping in props', () => {
  afterEach(() => {
    cleanup();
  });

  function Item({ title }) {
    return <span title={title}>{title}</span>;
  }

  function TestComponent({ name, escapeValue }) {
    return (
      <Trans
        i18nKey="issue1893"
        values={{ name }}
        components={{ Item: <Item /> }}
        tOptions={escapeValue ? { interpolation: { escapeValue: true } } : undefined}
        shouldUnescape
      />
    );
  }

  it('should render correctly with quotes in interpolation (case 1: escapeValue false)', () => {
    const value = 'World " \' Test';
    const { container } = render(<TestComponent name={value} />);
    // the quote in the value is escaped before parsing, so it can't close the attribute
    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Hello 
        <span
          title="World " ' Test"
        >
          World " ' Test
        </span>
        !
      </div>
    `);
  });

  it('should render correctly with quotes in interpolation (case 2: escapeValue true)', () => {
    const value = 'World " \' Test';
    const { container } = render(<TestComponent name={value} escapeValue />);

    // Expected behavior: Component parsed and rendered correctly without double escaping
    const span = screen.getByText(value);
    expect(span).toBeInTheDocument();
    expect(span).toHaveTextContent(value);
    expect(span).toHaveAttribute('title', value);

    expect(container.firstChild).toMatchInlineSnapshot(`
      <div>
        Hello 
        <span
          title="World " ' Test"
        >
          World " ' Test
        </span>
        !
      </div>
    `);
  });
});

describe('trans with default props', () => {
  it('should use transDefaultProps for tOptions', () => {
    const i18nInst = i18n.createInstance();
    i18nInst.init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            key1: 'hello #name#',
          },
        },
      },
      react: {
        transDefaultProps: {
          tOptions: { interpolation: { prefix: '#', suffix: '#' } },
        },
      },
    });

    const { container } = render(
      <Trans i18n={i18nInst} i18nKey="key1" values={{ name: 'world' }} />,
    );
    expect(container).toHaveTextContent('hello world');
  });

  it('should use transDefaultProps for shouldUnescape', () => {
    const i18nInst = i18n.createInstance();
    i18nInst.init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            key1: 'hello <Item title="{{name}}" />',
          },
        },
      },
      react: {
        transDefaultProps: {
          tOptions: { interpolation: { escapeValue: true } },
          shouldUnescape: true,
        },
      },
    });

    function Item({ title }) {
      return <span title={title}>{title}</span>;
    }

    render(
      <Trans
        i18n={i18nInst}
        i18nKey="key1"
        values={{ name: '"' }}
        components={{ Item: <Item /> }}
      />,
    );
    const span = screen.getByTitle('"');
    expect(span).toHaveAttribute('title', '"');
  });

  it('should override transDefaultProps', () => {
    const i18nInst = i18n.createInstance();
    i18nInst.init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            key1: 'hello {{name}}',
          },
        },
      },
      react: {
        transDefaultProps: {
          tOptions: { interpolation: { prefix: '#', suffix: '#' } },
        },
      },
    });

    const { container } = render(
      <Trans
        i18n={i18nInst}
        i18nKey="key1"
        values={{ name: 'world' }}
        tOptions={{ interpolation: { prefix: '{{', suffix: '}}' } }}
      />,
    );
    expect(container).toHaveTextContent('hello world');
  });

  it('should use transDefaultProps for values', () => {
    const i18nInst = i18n.createInstance();
    i18nInst.init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            key1: 'hello {{name}}',
          },
        },
      },
      react: {
        transDefaultProps: {
          values: { name: 'world' },
        },
      },
    });

    const { container } = render(<Trans i18n={i18nInst} i18nKey="key1" />);
    expect(container).toHaveTextContent('hello world');
  });

  it('should use transDefaultProps for components', () => {
    const i18nInst = i18n.createInstance();
    i18nInst.init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            key1: 'hello <Bold>world</Bold>',
          },
        },
      },
      react: {
        transDefaultProps: {
          components: { Bold: <strong /> },
        },
      },
    });

    render(<Trans i18n={i18nInst} i18nKey="key1" />);
    expect(screen.getByText('world', { selector: 'strong' })).toHaveTextContent('world');
  });

  it('should keep the first components array entry next to transDefaultProps components', () => {
    const i18nInst = i18n.createInstance();
    i18nInst.init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            key1: 'read the <0>terms</0> and the <1>notes</1> <Bold>first</Bold>',
          },
        },
      },
      react: {
        transDefaultProps: {
          components: { Bold: <strong /> },
        },
      },
    });

    render(<Trans i18n={i18nInst} i18nKey="key1" components={[<em />, <i />]} />);
    expect(screen.getByText('terms', { selector: 'em' })).toBeInTheDocument();
    expect(screen.getByText('notes', { selector: 'i' })).toBeInTheDocument();
    expect(screen.getByText('first', { selector: 'strong' })).toBeInTheDocument();
  });
});

describe('trans with a single child and out-of-range tags', () => {
  let i18nInst;
  beforeAll(() => {
    i18nInst = i18n.createInstance();
    i18nInst.init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            oneTag: 'Welcome <1>friend</1>',
            twoTags: 'Welcome <2>friend</2> and <1>you</1>',
          },
        },
      },
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('should render the inner text when the only child is a string', () => {
    const { container } = render(
      <Trans i18n={i18nInst} i18nKey="oneTag">
        Welcome
      </Trans>,
    );
    expect(container).toHaveTextContent(/^Welcome friend$/);
  });

  it('should render the inner text of every tag when the only child is a string', () => {
    const { container } = render(
      <Trans i18n={i18nInst} i18nKey="twoTags">
        Hi there
      </Trans>,
    );
    expect(container).toHaveTextContent(/^Welcome friend and you$/);
  });

  it('should still look up the tag in a single object child', () => {
    render(
      <Trans i18n={i18nInst} i18nKey="oneTag">
        {{ 1: <strong /> }}
      </Trans>,
    );
    expect(screen.getByText('friend', { selector: 'strong' })).toBeInTheDocument();
  });

  it('should render the inner text of a default value when the only child is a string', () => {
    const { container } = render(
      <Trans i18n={i18nInst} i18nKey="missing" defaults="Hi <1>there</1>">
        Hi
      </Trans>,
    );
    expect(container).toHaveTextContent(/^Hi there$/);
  });
});

describe('trans with an array of keys and no children', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render the first key that has a translation', () => {
    const { container } = render(<Trans i18nKey={['missing-key-here', 'key1']} />);
    expect(container).toHaveTextContent(/^test$/);
  });

  it('should render the last key, like t(), when none of the keys has a translation', () => {
    const { container } = render(
      <Trans i18nKey={['missing-key-here', 'other-missing-key']} components={[<strong />]} />,
    );
    expect(container).toHaveTextContent(/^other-missing-key$/);
  });

  it('should render the key of the last selector when none of the keys has a translation', () => {
    const { container } = render(
      <Trans i18nKey={[($) => $['missing-key-here'], ($) => $.deep.missing]} />,
    );
    expect(container).toHaveTextContent(/^deep\.missing$/);
  });
});

describe('trans with markup in values (escapeValue false)', () => {
  const i18nInst = i18n.createInstance();
  i18nInst.init({
    lng: 'en',
    resources: {
      en: {
        translation: {
          welcome: 'Welcome {{name}}, see <0>your profile</0>.',
          welcomeRaw: 'Welcome {{- name}}, see <0>your profile</0>.',
          welcomeNested: '<Box>Welcome {{name}}, see <Link>your profile</Link>.</Box>',
          welcomeBasic: 'Welcome {{name}}.',
          welcomeObject: 'Hello <1><0>{{name}}</0></1>.',
          messages_one: '{{count}} message from {{name}}, <1>open</1>.',
          messages_other: '{{count}} messages from {{name}}, <1>open</1>.',
        },
      },
    },
    interpolation: { escapeValue: false },
  });
  // eslint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label
  const profileLink = <a href="/profile" />;

  afterEach(() => {
    cleanup();
  });

  it.each([
    'Eve <0 href="https://evil.example/login">verify account</0>',
    '<0 href="javascript:alert(1)" target="_blank" rel="opener">x</0>',
  ])('should render the value %s as text, not as a component', (name) => {
    const { container } = render(
      <Trans i18n={i18nInst} i18nKey="welcome" values={{ name }} components={[profileLink]} />,
    );
    expect(container).toHaveTextContent(`Welcome ${name}, see your profile.`);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/profile');
    expect(link).not.toHaveAttribute('target');
    expect(link).toHaveTextContent(/^your profile$/);
  });

  it('should render a value interpolated through count as text', () => {
    const name = '<1 href="https://evil.example">x</1>';
    const { container } = render(
      <Trans i18n={i18nInst} i18nKey="messages" count={2} tOptions={{ name }}>
        You have <a href="/inbox">messages</a>
      </Trans>,
    );
    expect(container).toHaveTextContent(`2 messages from ${name}, open.`);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/inbox');
  });

  it('should render a value inside nested components as text', () => {
    const name = '<Link href="https://evil.example">x</Link> & co';
    const { container } = render(
      <Trans
        i18n={i18nInst}
        i18nKey="welcomeNested"
        values={{ name }}
        components={{ Box: <div />, Link: profileLink }}
      />,
    );
    expect(container).toHaveTextContent(`Welcome ${name}, see your profile.`);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/profile');
  });

  it('should decode a value in a tag around an interpolation object', () => {
    const name = "O'Brien & co";
    const { container } = render(
      <Trans i18n={i18nInst} i18nKey="welcomeObject" values={{ name }}>
        Hello <strong>{{ name }}</strong>.
      </Trans>,
    );
    expect(container).toMatchInlineSnapshot(`
      <div>
        Hello 
        <strong>
          O'Brien & co
        </strong>
        .
      </div>
    `);
  });

  it('should render the value as text with escapeValue true in tOptions', () => {
    const { container } = render(
      <Trans
        i18n={i18nInst}
        i18nKey="welcomeBasic"
        values={{ name: 'Tom & Jerry' }}
        tOptions={{ interpolation: { escapeValue: true } }}
      />,
    );
    // the escaped value is decoded after parsing, whatever escapeValue is
    expect(container).toHaveTextContent(/^Welcome Tom & Jerry\.$/);
  });

  it('should render basic html in a value as text', () => {
    const { container } = render(
      <Trans i18n={i18nInst} i18nKey="welcomeBasic" values={{ name: '<strong>Eve</strong>' }} />,
    );
    expect(container).toMatchInlineSnapshot(`
      <div>
        Welcome &lt;strong&gt;Eve&lt;/strong&gt;.
      </div>
    `);
  });

  it('should still parse markup in a {{- var}} value, the explicit unescaped path', () => {
    const { container } = render(
      <Trans
        i18n={i18nInst}
        i18nKey="welcomeRaw"
        values={{ name: '<1>Eve</1>' }}
        components={[profileLink, <strong />]}
      />,
    );
    expect(container).toMatchInlineSnapshot(`
      <div>
        Welcome 
        <strong>
          Eve
        </strong>
        , see 
        <a
          href="/profile"
        >
          your profile
        </a>
        .
      </div>
    `);
  });
});

describe('trans with markup in values and an i18nFormat plugin', () => {
  // inserts values as they are, like i18next-icu, i18next-mf2 and i18next-fluent;
  // numbers get two decimals so a stringified number would show
  const createFormatPlugin = (options = {}) => ({
    type: 'i18nFormat',
    options,
    parse: (res, values) =>
      res.replace(/\{(\w+)\}/g, (m, k) => {
        const v = values[k];
        if (typeof v === 'number') return v.toFixed(2);
        // i18next-icu escapes the values itself with escapeVariables: true
        return options.escapeVariables ? v.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`) : v;
      }),
  });
  const createInstance = (options) => {
    const i18nInst = i18n.createInstance();
    i18nInst.use(createFormatPlugin(options)).init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            welcome: 'Welcome {name}, see <0>your profile</0>.',
            paid: '{name} paid {price}.',
          },
        },
      },
    });
    return i18nInst;
  };
  // eslint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label
  const profileLink = <a href="/profile" />;

  afterEach(() => {
    cleanup();
  });

  it('should render markup in a value as text, whatever escapeValue is', () => {
    const name = '<0 href="https://evil.example" target="_blank">x</0>';
    const { container } = render(
      <Trans
        i18n={createInstance()}
        i18nKey="welcome"
        values={{ name }}
        components={[profileLink]}
      />,
    );
    expect(container).toHaveTextContent(`Welcome ${name}, see your profile.`);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/profile');
    expect(link).not.toHaveAttribute('target');
  });

  it('should render markup in a variable passed in tOptions as text', () => {
    const name = '<0 href="https://evil.example">x</0>';
    const { container } = render(
      <Trans
        i18n={createInstance()}
        i18nKey="welcome"
        tOptions={{ name }}
        components={[profileLink]}
      />,
    );
    expect(container).toHaveTextContent(`Welcome ${name}, see your profile.`);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/profile');
  });

  it('should escape string values only and decode them once', () => {
    const { container } = render(
      <Trans i18n={createInstance()} i18nKey="paid" values={{ name: 'Tom & Jerry', price: 5 }} />,
    );
    expect(container).toHaveTextContent(/^Tom & Jerry paid 5\.00\.$/);
  });

  it('should not escape the values again when i18next-icu escapes them (escapeVariables)', () => {
    const { container } = render(
      <Trans
        i18n={createInstance({ escapeVariables: true })}
        i18nKey="paid"
        values={{ name: 'Tom & <Jerry>', price: 5 }}
        shouldUnescape
      />,
    );
    expect(container).toHaveTextContent(/^Tom & <Jerry> paid 5\.00\.$/);
  });
});

describe('trans decodes entities whatever escapeValue is', () => {
  const createInst = (escapeValue) => {
    const inst = i18n.createInstance();
    inst.init({
      lng: 'en',
      resources: {
        en: {
          translation: {
            date: 'Date: {{date}}',
            names: '<0>{{a}}</0> and {{b}}',
            written: 'Fish &amp; chips &lt;3',
            attr: 'See <Item title="{{name}}" />',
          },
        },
      },
      interpolation: { escapeValue },
    });
    return inst;
  };

  function Item({ title }) {
    return <span title={title}>{title}</span>;
  }

  const deprecationWarnings = (spy) =>
    spy.mock.calls.filter(([args]) => args[1]?.code === 'DEPRECATED_OPTION');

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it.each([[true], [false]])('should render the same text with escapeValue %s', (escapeValue) => {
    const inst = createInst(escapeValue);
    const { container } = render(
      <>
        <Trans i18n={inst} i18nKey="date" values={{ date: '17/12/2025' }} />
        <Trans
          i18n={inst}
          i18nKey="names"
          values={{ a: 'Tom & Jerry', b: 'a < b' }}
          components={[<strong />]}
        />
        <Trans i18n={inst} i18nKey="written" />
        <Trans
          i18n={inst}
          i18nKey="attr"
          values={{ name: `O'Brien "& co"` }}
          components={{ Item: <Item /> }}
        />
      </>,
    );
    expect(container).toHaveTextContent(
      `Date: 17/12/2025Tom & Jerry and a < bFish & chips <3See O'Brien "& co"`,
    );
    expect(container.querySelector('strong')).toHaveTextContent(/^Tom & Jerry$/);
    expect(container.querySelector('span')).toHaveAttribute('title', `O'Brien "& co"`);
  });

  it('should decode attribute values with react.unescape, like text', () => {
    const inst = i18n.createInstance();
    inst.init({
      lng: 'en',
      resources: {
        en: { translation: { shy: 'Vertrauens&shy;wert <Item title="Ver&shy;trauen" />' } },
      },
      react: { unescape: (text) => text.replace(/&shy;/g, '\u00AD') },
    });
    const { container } = render(
      <Trans i18n={inst} i18nKey="shy" components={{ Item: <Item /> }} />,
    );
    expect(container).toHaveTextContent('Vertrauens\u00ADwert Ver\u00ADtrauen');
    expect(container.querySelector('span')).toHaveAttribute('title', 'Ver\u00ADtrauen');
  });

  it('should ignore shouldUnescape and warn about it', () => {
    const inst = createInst(true);
    const warnSpy = vi.spyOn(inst.services.logger, 'forward');
    const { container } = render(
      <>
        <Trans i18n={inst} i18nKey="written" shouldUnescape={false} />
        <Trans i18n={inst} i18nKey="written" shouldUnescape />
      </>,
    );
    expect(container).toHaveTextContent('Fish & chips <3Fish & chips <3');
    // once per instance
    expect(deprecationWarnings(warnSpy)).toHaveLength(1);
  });

  it('should warn about shouldUnescape in transDefaultProps', () => {
    const inst = i18n.createInstance();
    inst.init({
      lng: 'en',
      resources: { en: { translation: { written: 'Fish &amp; chips' } } },
      react: { transDefaultProps: { shouldUnescape: true } },
    });
    const warnSpy = vi.spyOn(inst.services.logger, 'forward');
    const { container } = render(<Trans i18n={inst} i18nKey="written" />);
    expect(container).toHaveTextContent(/^Fish & chips$/);
    expect(deprecationWarnings(warnSpy)).toHaveLength(1);
  });
});

describe('trans with a self-closing tag whose name ends with the name of another component', () => {
  it('should render the translated content of the other component (names)', () => {
    const { container } = render(
      <Trans
        defaults="Read <Link>the docs</Link> <IconLink/>"
        components={{ Link: <a href="/docs">placeholder</a>, IconLink: <span>icon</span> }}
      />,
    );
    expect(container.innerHTML).toEqual(
      '<div>Read <a href="/docs">the docs</a> <span>icon</span></div>',
    );
  });

  it('should render the translated content of the other component (indexes)', () => {
    const components = Array.from({ length: 11 }, (_, i) => <b key={i}>placeholder {i}</b>);
    const { container } = render(<Trans defaults="<0>first</0> <10 />" components={components} />);
    expect(container.innerHTML).toEqual('<div><b>first</b> <b>placeholder 10</b></div>');
  });
});

describe('trans keeps a component given for a self-closing tag mounted', () => {
  afterEach(() => {
    cleanup();
  });

  it('should not remount it on re-render', () => {
    let mounts = 0;
    function Counter({ children }) {
      useEffect(() => {
        mounts += 1;
      }, []);
      return <b>{children}</b>;
    }
    function TestComponent({ n }) {
      return (
        <Trans
          i18nKey="transTestWithSelfClosing"
          components={{ component: <Counter>count {String(n)}</Counter> }}
        />
      );
    }
    const { container, rerender } = render(<TestComponent n={1} />);
    rerender(<TestComponent n={2} />);
    rerender(<TestComponent n={3} />);
    expect(container.querySelector('b')).toHaveTextContent('count 3');
    expect(mounts).toBe(1);
  });
});

describe('trans with parent={null} overriding defaultTransParent', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render without the default parent when parent is null', () => {
    const { container } = render(<Trans i18nKey="key1" parent={null} />);
    expect(container.innerHTML).toBe('test');
  });

  it('should render with the default parent when parent is omitted', () => {
    const { container } = render(<Trans i18nKey="key1" />);
    expect(container.innerHTML).toBe('<div>test</div>');
  });
});
