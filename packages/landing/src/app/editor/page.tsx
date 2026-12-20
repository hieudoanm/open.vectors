import type { Metadata, NextPage } from 'next';
import SvgEditor from '@/components/editors/svg/SvgEditor';

export const metadata: Metadata = {
  title: 'SVG Editor',
  description:
    'Edit SVG files visually and as code — move shapes, tune paint and geometry, manage layers, and export clean vector markup offline.',
  alternates: { canonical: '/editor/' },
};

const EditorPage: NextPage = () => (
  <main className="bg-base-200/50 min-h-screen">
    <SvgEditor />
  </main>
);

export default EditorPage;
