import type { Metadata } from 'next';
import { ClientSalaryCalculatorPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Engineering Salary Calculator & Tech Pay Benchmarks — CareerLift',
  description:
    'Calculate real-world market salaries for software engineers, engineering managers, DevOps, and data scientists across the US and remote.',
};

export default function Page() {
  return <ClientSalaryCalculatorPage />;
}
