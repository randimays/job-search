import { useEffect, useMemo, useState } from 'react';
import type { ReactElement } from 'react';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import type { Job } from '../types';
import JobRow from './JobRow';
import { TABLE_CELL_CLASS } from '../constants';

interface JobsTableProps {
  jobs: Job[];
  setDismissedJobsFetched: (fetched: boolean) => void;
}

type JobCategory = 'engineering' | 'design';

interface CategorizedJob {
  job: Job;
  category: JobCategory;
}

const DESIGN_KEYWORDS = ['design'];
const SENIORITY_KEYWORDS = ['lead', 'principal'];
const ENGINEERING_KEYWORDS = ['develop', 'engineer'];

// Decides which table a job belongs in, or null if it belongs in neither.
// Jobs that return null are never shown, so they must not count toward the
// company dropdown either.
const categorizeJob = (job: Job): JobCategory | null => {
  const title = job.title.toLowerCase();
  const isDesign = DESIGN_KEYWORDS.some((keyword) => title.includes(keyword));
  const isSeniority = SENIORITY_KEYWORDS.some((keyword) => title.includes(keyword));
  const isEngineering = ENGINEERING_KEYWORDS.some((keyword) => title.includes(keyword));

  if (isEngineering && isSeniority) {
    return null;
  }

  if (isEngineering) {
    return 'engineering';
  }

  if (isDesign || isSeniority) {
    return 'design';
  }

  return null;
};

const JobsTable = ({ jobs, setDismissedJobsFetched }: JobsTableProps): ReactElement | string => {
  const [selectedCompany, setSelectedCompany] = useState<string>('All');

  // Only jobs that actually land in a table, newest first
  const categorizedJobs = useMemo(() => {
    const sorted = [...jobs].sort((a: Job, b: Job) => b.updated.getTime() - a.updated.getTime());
    const result: CategorizedJob[] = [];

    for (const job of sorted) {
      const category = categorizeJob(job);

      if (category) {
        result.push({ job, category });
      }
    }

    return result;
  }, [jobs]);

  // Built from the jobs that are actually visible, not from the raw list
  const companiesWithJobs = useMemo(() => {
    const names = new Set(categorizedJobs.map(({ job }) => job.companyName));

    return [...names].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [categorizedJobs]);

  const activeCompany = companiesWithJobs.includes(selectedCompany) ? selectedCompany : 'All';

  const visibleJobs = useMemo(() => {
    if (activeCompany === 'All') {
      return categorizedJobs;
    }

    return categorizedJobs.filter(({ job }) => job.companyName === activeCompany);
  }, [categorizedJobs, activeCompany]);

  const engineeringJobs = useMemo(
    () => visibleJobs.filter(({ category }) => category === 'engineering').map(({ job }) => job),
    [visibleJobs]
  );

  const designJobs = useMemo(
    () => visibleJobs.filter(({ category }) => category === 'design').map(({ job }) => job),
    [visibleJobs]
  );

  // Clear a stale selection if that company no longer has anything to show.
  // The 'All' guard keeps this from looping.
  useEffect(() => {
    if (selectedCompany !== 'All' && !companiesWithJobs.includes(selectedCompany)) {
      setSelectedCompany('All');
    }
  }, [selectedCompany, companiesWithJobs]);

  const total = engineeringJobs.length + designJobs.length;

  const selectCompany = (e: SelectChangeEvent) => {
    if (e?.target?.value) {
      setSelectedCompany(e.target.value);
    }
  };

  const tableCreator = (jobsForTable: Job[], type: string) => {
    return (
      <>
        <h2 className="mt-6 text-2xl text-center font-bold">{type} Jobs</h2>
        <table className="table-auto mt-6 border border-gray-400 dark:border-gray-500">
          <thead className="text-sm text-left font-semibold">
            <tr>
              <th className={`p-2 ${TABLE_CELL_CLASS}`}>Last Updated</th>
              <th className={`p-2 ${TABLE_CELL_CLASS}`}>Company Name</th>
              <th className={`p-2 ${TABLE_CELL_CLASS}`}>Title</th>
              <th className={`p-2 ${TABLE_CELL_CLASS}`}>Published</th>
              <th className={`p-2 ${TABLE_CELL_CLASS}`}>Dismiss Job</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {jobsForTable.map((job, index) =>
              <JobRow
                key={job.id ? `${job.id}-${index}` : index}
                job={job}
                setDismissedJobsFetched={setDismissedJobsFetched}
              />
            )}
          </tbody>
        </table>
      </>
    );
  };

  return (
    <>
      <p className="mt-12 mb-6 text-center">You have {total} {total === 1 ? 'job' : 'jobs'} to review.</p>
      {companiesWithJobs.length ? (
        <FormControl fullWidth>
          <InputLabel id="selected-company-label">Select company</InputLabel>
          <Select
            labelId="selected-company-label"
            id="selected-company-input"
            value={activeCompany}
            label="Select company"
            onChange={selectCompany}
          >
            <MenuItem value="All">Select a company to filter</MenuItem>
            {companiesWithJobs.map(company => (
              <MenuItem
                key={company}
                value={company}
              >
                {company}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ) : null}
      {engineeringJobs.length ? tableCreator(engineeringJobs, 'Engineering') : null}
      {designJobs.length ? tableCreator(designJobs, 'Design') : null}
    </>
  );
};

export default JobsTable;