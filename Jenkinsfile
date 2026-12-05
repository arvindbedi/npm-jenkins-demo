pipeline {
    agent any

    // Needs the "NodeJS" plugin and a tool configured under
    // Manage Jenkins -> Tools -> NodeJS installations (name it: node-20)
    tools {
        nodejs 'node-20'
    }

    parameters {
        string(name: 'BRANCH', defaultValue: 'sonartests', trim: true, description: 'Git branch to build')
    }

    options {
        // The Checkout stage fetches the branch chosen in BRANCH instead
        skipDefaultCheckout()
        timestamps()
        timeout(time: 10, unit: 'MINUTES')
    }

    stages {
        stage('Checkout') {
            steps {
                echo "Building branch: ${params.BRANCH}"
                // Reuses the job's repository URL and credentials
                checkout scmGit(
                    branches: [[name: "refs/heads/${params.BRANCH}"]],
                    userRemoteConfigs: scm.userRemoteConfigs
                )
            }
        }

        stage('Install') {
            steps {
                sh 'node -v && npm -v'
                // Use "npm ci" once package-lock.json is committed (faster, reproducible)
                sh 'npm install'
            }
        }

        stage('Lint') {
            steps {
                sh 'npm run lint'
                // JSON copy of the lint results for SonarQube to import
                // --if-present: some branches do not have this script
                sh 'npm run lint:report --if-present'
            }
        }

        stage('Test') {
            steps {
                sh 'npm run test:ci'
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'reports/junit.xml'
                }
            }
        }
        stage('SonarQube Analysis') {
            environment {
                // Name must match Manage Jenkins -> Tools -> SonarQube Scanner installations
                scannerHome = tool 'sonar-scanner'
            }
            steps {
                // Name must match Manage Jenkins -> System -> SonarQube servers
                withSonarQubeEnv('sonarqube') {
                    sh "${scannerHome}/bin/sonar-scanner"
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }
        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Archive') {
            steps {
                archiveArtifacts artifacts: 'dist/**', fingerprint: true
            }
        }
    }

    post {
        success { echo 'Pipeline succeeded' }
        failure { echo 'Pipeline failed' }
        cleanup { cleanWs() }
    }
}
