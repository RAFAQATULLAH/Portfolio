'use client';
import { SegmentError } from '@/components/site/RouteFallbacks';
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <SegmentError reset={reset} />; }
