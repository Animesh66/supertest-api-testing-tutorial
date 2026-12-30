# API testing with TypeScript and Supertest

Code for the YouTube series "API automation with TypeScript and Supertest" on [Learn with Animesh](https://www.youtube.com/@learn_with_animesh). In 20 lectures you build and test Pine Trail Camps, a small booking API for campsites, from an empty folder to a complete test suite that runs in GitHub Actions.

The `main` branch has the finished project. Every lecture also has its own branch, with the project exactly as it is at the end of that lecture. The branch for lecture 1 has the finished project too, because the course starts with the end.

## Before you start

- Install [Node.js](https://nodejs.org) 22.18 or newer, and Git. Node runs the TypeScript files directly, so there is no build step.
- You need no account and no other service. The database is a file on your own computer, and the weather service is simulated in the tests.

## Get the code of a lecture

```bash
git clone https://github.com/Animesh66/supertest-api-testing-tutorial.git
cd supertest-api-testing-tutorial
git checkout lecture-05-filters-and-pages
npm install
npm test
```

To code along with a lecture, start from the branch of the lecture before it. For example, for lecture 6 start from `lecture-05-filters-and-pages`.

## Commands of the finished project

| Command | What it does |
| --- | --- |
| `npm test` | Runs all API tests |
| `npm run check` | Checks the types |
| `npx vitest run --coverage` | Runs the tests and shows the code coverage |
| `npm run dev` | Starts the API on http://localhost:3000 |
| `npm run smoke` | Runs the smoke tests against a running server |

The three training users are `maya@example.com`, `leo@example.com` (campers) and `rita@example.com` (ranger). The password for all of them is `pine-trail-2027`. It is only for this training project.

## All lectures

| Lecture | Topic | Code |
| --- | --- | --- |
| 1 | API Testing with TypeScript and Supertest: See the Finished Project First | [`lecture-01-introduction`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-01-introduction) |
| 2 | Supertest with Vitest and TypeScript: Project Setup from Zero | [`lecture-02-project-setup`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-02-project-setup) |
| 3 | Your First Supertest Test, Written 4 Ways (One of Them Lies) | [`lecture-03-first-test`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-03-first-test) |
| 4 | Pass or Fail? Supertest Assertions Explained in 8 Rounds | [`lecture-04-assertions`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-04-assertions) |
| 5 | Test Filters, Sorting and Pagination: One Supertest Test, Many Rows | [`lecture-05-filters-and-pages`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-05-filters-and-pages) |
| 6 | Build a POST Endpoint with Tests First (TDD with Supertest) | [`lecture-06-post-with-tests-first`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-06-post-with-tests-first) |
| 7 | I Try to Break My Own API: Negative Tests with Supertest and Zod | [`lecture-07-break-your-api`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-07-break-your-api) |
| 8 | PUT vs PATCH vs DELETE: Test the Whole Life of a Booking | [`lecture-08-life-of-a-booking`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-08-life-of-a-booking) |
| 9 | Green Yesterday, Red Today: Clean Test Data with SQLite and Supertest | [`lecture-09-clean-database`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-09-clean-database) |
| 10 | Clean API Tests: Builders, Helpers and Vitest Fixtures (Before and After) | [`lecture-10-clean-tests`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-10-clean-tests) |
| 11 | Test JWT Login with Supertest: Expired, Changed and Fake Tokens | [`lecture-11-jwt-login`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-11-jwt-login) |
| 12 | Test Cookies and Sessions with Supertest: request.agent Explained | [`lecture-12-cookies-and-agents`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-12-cookies-and-agents) |
| 13 | Test Roles and Permissions: 401 vs 403 and the Most Common API Hole | [`lecture-13-roles-and-permissions`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-13-roles-and-permissions) |
| 14 | Test File Upload and Download with Supertest: 5 Short Recipes | [`lecture-14-file-upload`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-14-file-upload) |
| 15 | All Tests Green, App Broken: API Contract Tests with Zod and OpenAPI | [`lecture-15-api-contract`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-15-api-contract) |
| 16 | Mock External APIs in Node with MSW: Timeouts, 500s and Broken JSON | [`lecture-16-mock-weather-service`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-16-mock-weather-service) |
| 17 | Double Booking! Test Race Conditions and Time with Supertest and Vitest | [`lecture-17-race-conditions`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-17-race-conditions) |
| 18 | Slow API Tests? 4 Experiments That Made Mine Faster, and What Coverage Hides | [`lecture-18-fast-tests`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-18-fast-tests) |
| 19 | Run Supertest Against a Real Server and in GitHub Actions | [`lecture-19-real-server-and-ci`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-19-real-server-and-ci) |
| 20 | Full API Testing Project: Waiting List Feature + 8 Interview Questions | [`lecture-20-complete-project`](https://github.com/Animesh66/supertest-api-testing-tutorial/tree/lecture-20-complete-project) |

## Tools

[Supertest](https://github.com/forwardemail/supertest), [Vitest](https://vitest.dev), [Express](https://expressjs.com), [Zod](https://zod.dev), [Mock Service Worker](https://mswjs.io) and [Ajv](https://ajv.js.org).

Questions? Write a comment under the video of the lecture.
