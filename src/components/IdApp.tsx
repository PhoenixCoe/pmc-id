'use client';
import { useEffect } from 'react';
import { Choose, Create, Going, Off, Reset, SignIn } from './auth';
import { Dashboard, TABS } from './dashboard';
import { IdProvider, useHash, useId_ } from './state';
import { whenToolkit } from './toolkit';
import { fixOldHash, navigate, pathToKey } from '@/lib/route';
import { readHandoff } from '@/lib/supabase';

function Screen() {
  const { status, me, handoff, back, go, signOut } = useId_();
  const h = useHash();
  useEffect(() => { fixOldHash(); }, []);
  /* Every PMC app starts at the account chooser. An app that opens the sign in card itself is sent to the chooser first, unless it already knows which account (a hint). */
  useEffect(() => { const ask = readHandoff(); if (ask && !ask.hint && pathToKey(location.pathname) === 'signin') navigate('choose', true); }, []);
  useEffect(() => { if (new URLSearchParams(location.search).get('add') === '1') go('add'); }, [go]);
  const isTab = TABS.some((t) => t[0] === h);
  const m = /^create-([1-6])$/.exec(h);
  const inn = status === 'in' && !!me;
  /* The front page is always the account chooser: signed in or not, with accounts remembered or none. It is the one screen that has
     Sign in and Create a PMC ID side by side, so nobody can end up on a screen with no way to make an account. */
  const front = h === '' || h === 'choose';
  /* An app is waiting for this sign in: a signed in person is asked which account, then sent back. */
  const asked = !!handoff || (!!back && (h === 'choose' || h === 'signin' || h === 'going'));
  const waiting = inn && asked && (h === '' || h === 'choose' || h === 'going' || h === 'signin');

  useEffect(() => whenToolkit(() => { window.PmcAccount!.close(); window.PmcBy!.close?.(); }), [h]);
  useEffect(() => {
    if (status === 'loading') return;
    if (h === 'add') void signOut('signin');                       // "Add account" in the account menu
    else if (h === 'profile') go('info');                          // an app's picture button
    else if (inn && !isTab && !waiting && !front) go('home');
  }, [status, inn, isTab, waiting, front, h, go, signOut]);

  if (status === 'loading') return null;
  if (status === 'off') return <Off />;
  if (h === 'going' && (handoff || back)) return <Going />;
  if (inn) {
    if (waiting || front) return <Choose />;
    return <Dashboard tab={isTab ? h : 'home'} />;
  }
  /* Signed out. */
  if (m) return <Create key={m[1]} n={+m[1]} />;
  if (h === 'reset') return <Reset />;
  if (h === 'signin' || h === 'add') return <SignIn />;
  return <Choose />;
}

export function IdApp() {
  return <IdProvider><Screen /></IdProvider>;
}
