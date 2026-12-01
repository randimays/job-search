import type {
  AshbyJobApiFormat,
  BambooHrJobApiFormat,
  BreezyJobApiFormat,
  ClearCompanyJobApiFormat,
  DayforceJobApiFormat,
  GemJobsApiFormat,
  GreenhouseJobApiFormat,
  HireHiveJobApiFormat,
  JobviteJobApiFormat,
  KulaJobApiFormat,
  LeverJobApiFormat,
  PaylocityJobApiFormat,
  PinpointJobApiFormat,
  RecruiteeJobApiFormat,
  RipplingJobApiFormat,
  SmartRecruitersJobApiFormat,
  WordpressJobApiFormat,
  WorkableJobApiFormat,
} from '../types/job-api-format';
import type { Job } from '../types';
import {
  isHybridOrOnsite,
  isPotentialJobMatch,
  isUnitedStates,
} from '.';
import {
  ashbyMapper,
  bambooMapper,
  breezyMapper,
  clearCompanyMapper,
  dayforceMapper,
  gemMapper,
  greenhouseMapper,
  hireHiveMapper,
  jobviteMapper,
  kulaMapper,
  leverMapper,
  paylocityMapper,
  pinpointMapper,
  recruiteeMapper,
  ripplingMapper,
  smartRecruitersMapper,
  wordpressMapper,
  workableMapper,
} from './ats-mappers';
import { isCityAndState } from './city-state-checker';

export const uniqueBy = <T>(items: T[], getKey: (item: T) => string): T[] => {
  const seen = new Map<string, T>();

  for (const item of items) {
    const key = getKey(item);

    if (!seen.has(key)) {
      seen.set(key, item);
    }
  }

  return [...seen.values()];
};

export const ashbyHandler = (jobs: AshbyJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => {
      const country = job?.address?.postalAddress?.addressCountry || '';
      const locality = job?.address?.postalAddress?.addressLocality || '';

      return !isHybridOrOnsite(job.workplaceType) && 
        !isCityAndState(job?.location) &&
        (isUnitedStates(job?.location) || 
        isUnitedStates(country) ||
        isUnitedStates(locality));
    })
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title, companyName))
    .map(filteredJob => ashbyMapper(filteredJob, companyName));
};

export const bambooHandler = (jobs: BambooHrJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      !['0', '2'].includes(job.locationType) &&
      isUnitedStates(job?.atsLocation?.country || ''))
    .filter(job => isPotentialJobMatch(job.jobOpeningName, companyName))
    .map(filteredJob => bambooMapper(filteredJob, companyName));
};

export const breezyHandler = (jobs: BreezyJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      job?.location?.is_remote !== false && 
      isUnitedStates(job?.location?.country?.name))
    .filter(job => isPotentialJobMatch(job.name, companyName))
    .map(filteredJob => breezyMapper(filteredJob));
};

export const clearCompanyHandler = (jobs: ClearCompanyJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => {
      const locations = job?.locations ?? [];
      let clearlyNotRemote = locations.length > 0 && 
        locations.every(location => location?.isNationwide === false);

        if (!locations.length) {
          const location = job.location;
          clearlyNotRemote = isHybridOrOnsite(location);
        }

      return !clearlyNotRemote &&
        isUnitedStates(job?.locations?.[0]?.country)
    })
    .filter(job => isPotentialJobMatch(job.positionTitle, companyName))
    .map(filteredJob => clearCompanyMapper(filteredJob, companyName));
};

export const dayforceHandler = (jobs: DayforceJobApiFormat[], companyName: string): Job[] => {
  // Dayforce has some contradiction with IsVirtualLocation and what is in the description, so
  // we have some explicit checking here
  const isRemoteText = (job: DayforceJobApiFormat): boolean =>
    /\bremote\b/i.test(job.Title) ||
    /(position|role|job)\s+(is|can be|may be)\s+(fully\s+)?remote\b/i.test(job?.Description ?? '');

  const postingsWithVirtualRow = new Set(
    jobs.filter(job => job.IsVirtualLocation).map(job => job.ReferenceNumber)
  );

  return jobs
  .filter(job => {
      let country = '';

      if (job?.Country) {
        country = job.Country;
      } else if (job?.CultureCode) {
        const cultureCodeArray = job.CultureCode.split('-');
        const countryFromCC = cultureCodeArray?.[cultureCodeArray.length - 1];

        if (countryFromCC) {
          country = countryFromCC;
        }
      }

      return (job.IsVirtualLocation ||
        (!postingsWithVirtualRow.has(job.ReferenceNumber) && isRemoteText(job))) &&
        isUnitedStates(country)
    })
    .filter(job => isPotentialJobMatch(job.Title, companyName))
    .map(filteredJob => dayforceMapper(filteredJob));
};

export const gemHandler = (jobs: GemJobsApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      job.location_type === 'remote' && 
      isUnitedStates(job.location.name))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title, companyName))
    .map(filteredJob => gemMapper(filteredJob, companyName));
};

export const greenhouseHandler = (jobs: GreenhouseJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      !isHybridOrOnsite(job.location.name) && 
      !isCityAndState(job.location.name) &&
      isUnitedStates(job.location.name))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title, companyName))
    .map(filteredJob => greenhouseMapper(filteredJob));
};

export const hireHiveHandler = (jobs: HireHiveJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      job.location === 'Anywhere' &&
      isUnitedStates(job.country.name))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title, companyName))
    .map(filteredJob => hireHiveMapper(filteredJob, companyName));
};

export const jobviteHandler = (jobs: JobviteJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      (job?.remote_x0020_type !== 'No Remote' &&
        (job?.remote_x0020_type === 'Remote' || !isHybridOrOnsite(job.location))) && 
      isUnitedStates(job.location))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title, companyName))
    .map(filteredJob => jobviteMapper(filteredJob, companyName));
};

export const kulaHandler = (jobs: KulaJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => {
      const places = job.ats_job.offices
        .map(office => office.country || office.name)
        .filter(Boolean);

      return job.ats_job.workplace === 'remote' &&
        (places.length === 0 || places.some(place => isUnitedStates(place)));
    })
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title, companyName))
    .map(filteredJob => kulaMapper(filteredJob, companyName));
};

export const leverHandler = (jobs: LeverJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => {
      let country = '';
  
      if (job.country) {
        country = job.country;
      } else if (job.categories.location) {
        country = job.categories.location
      }

      const hasRemoteLocation = job?.categories?.allLocations?.some(
        location => /remote/i.test(location || '')
      );

      return (!isHybridOrOnsite(job.workplaceType) || hasRemoteLocation) &&
        isUnitedStates(country);
    })
    .filter(remoteJob => isPotentialJobMatch(remoteJob.text, companyName))
    .map(filteredJob => leverMapper(filteredJob, companyName));
};

export const paylocityHandler = (jobs: PaylocityJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      job.IsRemote && 
      isUnitedStates(job.JobLocation.Country))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.JobTitle, companyName))
    .map(filteredJob => paylocityMapper(filteredJob, companyName));
};

export const pinpointHandler = (jobs: PinpointJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      !isHybridOrOnsite(job.workplace_type) && 
      isUnitedStates(job.location.name))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title, companyName))
    .map(filteredJob => pinpointMapper(filteredJob, companyName));
};

export const recruiteeHandler = (jobs: RecruiteeJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      job.remote && 
      isUnitedStates(job.country))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title, companyName))
    .map(filteredJob => recruiteeMapper(filteredJob, companyName));
};

export const ripplingHandler = (jobs: RipplingJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => 
      !isHybridOrOnsite(job.workLocation.label) && 
      !isCityAndState(job.workLocation.label) &&
      isUnitedStates(job.workLocation.label))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.name, companyName))
    // Rippling returns one row per location, which can result in duplicates for the same job
    .filter((job, index, all) => all.findIndex(other => other.uuid === job.uuid) === index)
    .map(filteredJob => ripplingMapper(filteredJob, companyName));
};

export const smartRecruitersHandler = (jobs: SmartRecruitersJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => job.location.remote && isUnitedStates(job.location.fullLocation))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.name, companyName))
    .map(filteredJob => smartRecruitersMapper(filteredJob, companyName));
};

export const wordpressHandler = (jobs: WordpressJobApiFormat[], companyName: string): Job[] => {
  return jobs
    .filter(job => !isHybridOrOnsite(job.workplace_type_details[0]?.name))
    .filter(remoteJob => isPotentialJobMatch(remoteJob.title.rendered, companyName))
    .map(filteredJob => wordpressMapper(filteredJob, companyName));
};

export const workableHandler = (jobs: WorkableJobApiFormat[], companyName: string): Job[] => {
  const candidates = jobs
    .filter(job => job.telecommuting && isUnitedStates(job.country))
    .filter(job => isPotentialJobMatch(job.title, companyName));

  return uniqueBy(candidates, job => job.shortcode)
    .map(job => workableMapper(job, companyName));
};