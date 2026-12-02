import { LAB_IDS, LabGameId } from '../../curriculumData';
import LabRunnerClient from './LabRunnerClient';

export function generateStaticParams() {
  return LAB_IDS.map((labId) => ({ labId }));
}

export default async function LabPage({ params }: { params: Promise<{ labId: string }> }) {
  const { labId } = await params;
  const validId: LabGameId = (LAB_IDS as string[]).includes(labId) ? (labId as LabGameId) : 'compound';
  return <LabRunnerClient labId={validId} />;
}
