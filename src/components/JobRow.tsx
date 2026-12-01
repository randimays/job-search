import type { ReactElement } from 'react';
import type { Job } from '../types';
import { formatDate } from '../utils';
import { TABLE_CELL_CLASS } from '../constants';
import { addDismissedJob } from '../api/dismissed-jobs';

interface JobRowProps {
  job: Job;
  setDismissedJobsFetched: (fetched: boolean) => void;
}

const JobRow = ({ job, setDismissedJobsFetched }: JobRowProps): ReactElement | null => {
  const {
    companyName,
    id,
    published,
    title,
    updated,
    url
  } = job;

  if (!companyName || !title) {
    return null;
  }

  const dismissJob = () => {
    addDismissedJob({
      companyName,
      jobId: id
    });

    setDismissedJobsFetched(false);
  };

  return (
    <tr>
      <td className={`p-1 ${TABLE_CELL_CLASS}`}>{formatDate(updated)}</td>
      <td className={`p-1 ${TABLE_CELL_CLASS}`}>{companyName}</td>
      {url ? 
        <td className={`p-1 ${TABLE_CELL_CLASS}`}>
          <a
            href={url}
            rel="noopener noreferrer"
            target="_blank"
          >
            {title}
          </a>
        </td> :
        <td className={`p-1 ${TABLE_CELL_CLASS}`}>{title}</td>
      }
      <td className={`p-1 ${TABLE_CELL_CLASS}`}>{formatDate(published)}</td>
      <td className={`p-1 ${TABLE_CELL_CLASS}`}>
        <button
          className="p-1 mr-2 cursor-pointer border rounded-md"
          onClick={dismissJob}
        >Dismiss</button>
      </td>
    </tr>
  );
};

export default JobRow;