# Job Search (WIP as of 10/14/26)

This application uses Typescript, Tailwind, React, Zustand, MaterialUI, Zod, Node and Vite to produce an application for viewing jobs relevant to my skill set and interests.

I used AI to help me with parts of the code and troubleshooting, but this code is largely written by me! I wanted to sharpen my skills and write the code myself so I could learn how to use these technologies the old-fashioned way.

The app works by consuming a single three-column spreadsheet called `jobBoards.csv` in its `data` folder. The contents of the spreadsheet are described below in **Requirements**. Each row in the spreadsheet represents an individual call to a public jobs API for an ATS such as Greenhouse or Ashby. Once all of the jobs for a company are retrieved, it then takes your custom keywords and filters down to only jobs you might be interested in. Then, you have the option to "dismiss" a job that doesn't fit your interest, skill set, or one that you've already applied to.

This application does not use AI to modify your resume or cover letter, evaluate a fit against your skills, or automatically apply for you. It is simply an aggregate job fetcher that can filter down by your specific keywords.

This application also attempts to filter down to remote jobs only, but for some jobs, we can't tell if it's remote without pulling down the full details or deeply analyzing fields other than just the job title or the location. Sometimes you just have to go through the post and weed them out manually.

## Requirements

- A spreadsheet called `jobBoards.csv` in the `data` folder with data in three columns (do **NOT** add a row for column titles):
  1. The job provider (e.g. "Greenhouse")
  2. The company identifier used in the GET call to Greenhouse to retrieve jobs for the company (e.g. `capitaltg`)
  3. The name of the company
- Node v24+
- npm

See `data/jobBoards-example.csv` for an example of formatting. See **Supported ATS Platforms** and **ATS Platforms Not Supported** for guidance on which ATS platforms can be added to your spreadsheet.

## How to run/use this project

1. Pull down the code for the project from Github
2. Confirm that you have version 24 or later of Node installed, and a recent version of NPM
3. Run `npm install` within the `job-search` directory
4. Create the necessary spreadsheet as per the **Requirements** section above and add a `data > jobBoards.csv` spreadsheet of your own
5. Review the `src/constants` files for keywords (`domain-role-exclusions.ts`, `eng-ignore-types.ts` and `index.ts`) and add your `ROLE_MATCHERS`, which are keywords pertaining to job titles you'd like to see in your matches
6. Next, add the components for `ROLE_EXCLUSIONS`, which are keywords pertaining to job titles you'd like to filter out of your matches
7. Run `npm run dev` to spin up the local web server
8. Run `npm run start:db` to spin up the json-server (for dismissing jobs)
9. Navigate to `http://localhost:5173` in your browser

## Acceptance Criteria (also WIP)

- [x] Show a view that filters out all irrelevant jobs (based on my keywords and preferences)
- [x] For each job, give me the option to dismiss it as not a match, and never show the job again
- [x] Companies that do not have any matching jobs have a blank/empty state and do not error out
- [x] Job-specific display and interactivity
  - [x] Title
  - [x] Company
  - [x] First published (if available; fallback: yesterday's date)
  - [x] Last updated (if available; fallback: yesterday's date)
  - [x] Link to the job posting
  - [x] Button to dismiss the job
- [ ] If a job is older than a month, flag it as "Old post"
- [x] Dropdown to filter jobs by company
- [ ] Implement caching so subsequent page reloads do not re-call any APIs (data should live for 24 hours, how long does browser keep them around for?)
- [x] Display a section for omitted job titles so I can evaluate whether my keywords are filtering as expected
- [x] Display a loading state when the jobs are fetching
- [ ] Implement a dark mode
- [ ] Add filters, search for homepage
- [x] Refine the remote/virtual filters for each ATS to filter out other countries
- [ ] Configure linting rules
- [ ] Fix all the `any` types
- [ ] Make links out of the omitted jobs so if anything comes up in there that I'm interested in, I can go directly to it
- [x] Troubleshoot the Paylocity listings, they don't all fire even after retries, or come back blank
- [x] Make sure that if there are no jobs to show, the table header doesn't show

## Supported ATS Platforms

- Ashby
- BambooHR (referred to as Bamboo)
- BreezyHR (referred to as Breezy)
- ClearCompany
- Dayforce
- Gem
- Greenhouse
- HireHive
- Jobvite
- Kula
- Lever
- Paylocity
- PinpointHQ (referred to as Pinpoint)
- Recruitee
- Rippling
- SmartRecruiters
- Wordpress
- Workable

## ATS Platforms Not Supported

These platforms are not supported for a variety of reasons, such as:

1. They do not have a public API to fetch jobs
2. There is a public API available, but security on their pages prevents automatic fetching without browser verification

- ADP
- Dover
- Gusto
- HireBridge
- ICIMS
- iSolvedHire
- JazzHR
- Paycor
- SparkHire / CoMeet Careers
- TrakStar
- TriNet Hire
- Ultipro
- Workday
