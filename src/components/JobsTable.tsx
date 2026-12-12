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

const ENGINEERING_KEYWORDS = ['develop', 'engineer'];

// Decides whether a job belongs in the table. Jobs that fail this check are
// never shown, so they must not count toward the company dropdown either.
const isEngineeringJob = (job: Job): boolean => {
  const title = job.title.toLowerCase();

  return ENGINEERING_KEYWORDS.some((keyword) => title.includes(keyword));
};

const JobsTable = ({ jobs, setDismissedJobsFetched }: JobsTableProps): ReactElement | string => {
  const [selectedCompany, setSelectedCompany] = useState<string>('All');

  // Only jobs that actually land in the table, newest first
  const engineeringJobs = useMemo(
    () => jobs
      .filter(isEngineeringJob)
      .sort((a: Job, b: Job) => b.updated.getTime() - a.updated.getTime()),
    [jobs]
  );

  // Built from the jobs that are actually visible, not from the raw list
  const companiesWithJobs = useMemo(() => {
    const names = new Set(engineeringJobs.map((job) => job.companyName));

    return [...names].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [engineeringJobs]);

  const activeCompany = companiesWithJobs.includes(selectedCompany) ? selectedCompany : 'All';

  const visibleJobs = useMemo(() => {
    if (activeCompany === 'All') {
      return engineeringJobs;
    }

    return engineeringJobs.filter((job) => job.companyName === activeCompany);
  }, [engineeringJobs, activeCompany]);

  // Clear a stale selection if that company no longer has anything to show.
  // The 'All' guard keeps this from looping.
  useEffect(() => {
    if (selectedCompany !== 'All' && !companiesWithJobs.includes(selectedCompany)) {
      setSelectedCompany('All');
    }
  }, [selectedCompany, companiesWithJobs]);

  const total = visibleJobs.length;

  const selectCompany = (e: SelectChangeEvent) => {
    if (e?.target?.value) {
      setSelectedCompany(e.target.value);
    }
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
      {visibleJobs.length ? (
        <>
          <h2 className="mt-6 text-2xl text-center font-bold">Engineering Jobs</h2>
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
              {visibleJobs.map((job, index) =>
                <JobRow
                  key={job.id ? `${job.id}-${index}` : index}
                  job={job}
                  setDismissedJobsFetched={setDismissedJobsFetched}
                />
              )}
            </tbody>
          </table>
        </>
      ) : null}
    </>
  );
};

export default JobsTable;