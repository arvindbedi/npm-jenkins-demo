# npm-jenkins-demo

A tiny Node.js project for practising npm builds in Jenkins (the npm equivalent of a Maven project).

## Maven -> npm cheat sheet

| Maven            | npm                         |
|------------------|-----------------------------|
| `pom.xml`        | `package.json`              |
| `mvn dependency:resolve` | `npm install` / `npm ci` |
| `mvn test`       | `npm test`                  |
| `mvn package`    | `npm run build`             |
| `~/.m2`          | `node_modules/`             |
| `target/`        | `dist/`                     |

## Run locally

    npm install
    npm run lint
    npm test
    npm run build
    npm start

## Run SonarQube locally

Generate the reports, then run the scanner (needs Node 20+ and Docker):

    npm run lint:report
    npm run test:ci

    export SONAR_HOST_URL=http://your-sonarqube:9000
    export SONAR_TOKEN=your-token
    docker run --rm --network host -u "$(id -u):$(id -g)" \
      -e SONAR_HOST_URL -e SONAR_TOKEN -e SONAR_USER_HOME=/tmp/.sonar \
      -v "$PWD:$PWD" -w "$PWD" sonarsource/sonar-scanner-cli

The repo is mounted at the same path inside the container so that the file paths in the reports still match.

## Run in Jenkins

1. Install the **NodeJS** plugin (Manage Jenkins -> Plugins).
2. Manage Jenkins -> Tools -> NodeJS installations -> Add, name it `node-20`, pick Node 20+.
3. Push this folder to a Git repo.
4. New Item -> **Pipeline** -> "Pipeline script from SCM" -> your repo URL, script path `Jenkinsfile`.
5. Build Now. Check Test Results and the archived `dist/` artifacts.

### Choosing the branch to build

Use **Build with Parameters** and set `BRANCH` (default: `sonartests`). Jenkins may only offer it after the job has run once.
`BRANCH` selects the code that gets built; the Jenkinsfile itself still comes from the branch configured in the job.
All branches report to the same SonarQube project.

## Things to try

- Break a test in `test/math.test.js` and watch the Test stage fail.
- Add an unused variable to trigger the Lint stage.
- Run `npm install` locally, commit `package-lock.json`, then change `npm install` to `npm ci` in the Jenkinsfile.
- Add a `parameters {}` block, or use a Docker agent (`agent { docker { image 'node:20' } }`) instead of the NodeJS plugin.
- Add `npm audit` as a stage.
