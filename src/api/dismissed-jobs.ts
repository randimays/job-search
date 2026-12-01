import axios from 'axios';
import type { AxiosResponse } from 'axios';
import type { DismissedJob } from '../types';

export const getDismissedJobs = async(): Promise<DismissedJob[]> => {
  return axios.get('http://localhost:3000/dismissedJobs')
    .then((response: AxiosResponse): DismissedJob[] => {
      if (!response.data) {
        throw new Error('failed to get dismissed jobs');
      }
      
      return response.data;
    });
};

export const addDismissedJob = async (job: DismissedJob) => {
  axios.post('http://localhost:3000/dismissedJobs', {
    jobId: job.jobId,
    company: job.companyName,
  });
};

