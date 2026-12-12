"use client";

import type { ReactNode } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { jazzNotesTheme as jazzTheme } from './themes/jazz-notes';

export default function MusicTheme({ children }: { children: ReactNode }) {
  return <Theme theme={jazzTheme} mode="dark">{children}</Theme>;
}
