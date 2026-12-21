import { describe, it, vitest, expect, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import i18n from './i18n';
import { useTranslation } from '../src/useTranslation';

vitest.unmock('../src/useTranslation');

// #1957: suspending is what useSuspense: true does; inside a <Suspense> boundary that is the
// intended setup, so nothing is logged (the hook cannot see whether a boundary is above it)
describe('useTranslation suspending inside a Suspense boundary', () => {
  afterEach(() => {
    cleanup();
    vitest.restoreAllMocks();
  });

  it('logs no warning while a namespace loads on demand', async () => {
    vitest.spyOn(console, 'log').mockImplementation(() => {});
    const warn = vitest.spyOn(console, 'warn').mockImplementation(() => {});
    const instance = i18n.createInstance();
    instance
      .use({
        type: 'backend',
        init() {},
        read: (lng, ns, callback) =>
          setTimeout(() => callback(null, { nested: { title: `${ns} title` } }), 10),
      })
      .init({ lng: 'en', fallbackLng: 'en', debug: true });

    function App() {
      const { t } = useTranslation('common', { i18n: instance, keyPrefix: 'nested' });
      return <p>{t('title')}</p>;
    }
    render(
      <Suspense fallback="loading">
        <App />
      </Suspense>,
    );
    expect(screen.getByText('loading')).toBeInTheDocument();
    expect(await screen.findByText('common title')).toBeInTheDocument();

    // no react-i18next warning at all, whatever its code
    expect(warn.mock.calls.filter((args) => String(args[0]).includes('react-i18next'))).toEqual([]);
  });
});
