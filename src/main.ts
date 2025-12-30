import { App, Duration, Stack, StackProps } from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import * as path from 'path';

export class MyStack extends Stack {
  constructor(scope: Construct, id: string, props: StackProps = {}) {
    super(scope, id, props);

    // Lambda function for getting solar generation
    const generationLambda = new lambdaNodejs.NodejsFunction(this, 'GenerationHandler', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'handler',
      entry: path.join(__dirname, 'app/lambda/generation-handler.ts'),
      timeout: Duration.seconds(30),
      memorySize: 256,
      environment: {
        GOODWE_USERNAME: process.env.GOODWE_USERNAME || '',
        GOODWE_PASSWORD: process.env.GOODWE_PASSWORD || '',
        GOODWE_POWER_STATION_ID: process.env.GOODWE_POWER_STATION_ID || '',
      },
      bundling: {
        externalModules: [],
      },
    });

    // API Gateway REST API
    const api = new apigateway.RestApi(this, 'SemsApi', {
      restApiName: 'SEMS Solar Generation API',
      description: 'API for fetching GoodWe solar generation data',
      deployOptions: {
        stageName: 'prod',
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
      },
    });

    // GET /generation endpoint
    const generationResource = api.root.addResource('generation');
    generationResource.addMethod('GET', new apigateway.LambdaIntegration(generationLambda));
  }
}

// for development, use account/region from cdk cli
const devEnv = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION,
};

const app = new App();

new MyStack(app, 'semsnewdev', { env: devEnv });
// new MyStack(app, 'sems_new-prod', { env: prodEnv });

app.synth();