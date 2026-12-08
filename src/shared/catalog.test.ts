import { describe, expect, it } from 'vitest'
import { DEFAULT_SERVICE_IDS, PARSER_SERVICES, SERVICES } from './catalog'
import { isConsoleUrl } from './consoleUrl'
import { parseConsolePage } from '../main/parser'

describe('service catalog', () => {
  it('keeps the original 36 entries first and unchanged, which is all the parser sees', () => {
    expect(PARSER_SERVICES.map((s) => `${s.id}=${s.label}`)).toEqual([
      's3=S3', 'ec2=EC2', 'lambda=Lambda', 'dynamodb=DynamoDB', 'cloudwatch=CloudWatch', 'cloudwatch-logs=CloudWatch Logs',
      'cloudformation=CloudFormation', 'iam=IAM', 'sqs=SQS', 'sns=SNS', 'ecs=ECS', 'eks=EKS', 'ecr=ECR', 'rds=RDS',
      'elasticache=ElastiCache', 'vpc=VPC', 'security-groups=Security Groups', 'route53=Route 53', 'cloudfront=CloudFront',
      'apigateway=API Gateway', 'stepfunctions=Step Functions', 'eventbridge=EventBridge', 'kms=KMS', 'secretsmanager=Secrets Manager',
      'cloudtrail=CloudTrail', 'athena=Athena', 'glue=Glue', 'kinesis=Kinesis', 'msk=MSK', 'opensearch=OpenSearch',
      'opensearch-serverless=OpenSearch Serverless', 'ssm=Systems Manager', 'sagemaker=SageMaker', 'bedrock=Bedrock',
      'codepipeline=CodePipeline', 'billing=Billing'
    ])
    expect(SERVICES.slice(0, PARSER_SERVICES.length)).toEqual(PARSER_SERVICES)
  })

  it('labels a palette-only service page by its raw segment, as before the catalog grew', () => {
    expect(parseConsolePage('https://us-east-1.console.aws.amazon.com/backup/home?region=us-east-1')?.serviceLabel).toBe('backup')
    expect(parseConsolePage('https://us-east-1.console.aws.amazon.com/vpcconsole/home?region=us-east-1#subnets:')?.serviceLabel).toBe('VPC')
  })

  it('has 200+ entries with unique ids, labels, lowercase aliases and console URLs', () => {
    expect(SERVICES.length).toBeGreaterThanOrEqual(200)
    expect(new Set(SERVICES.map((s) => s.id)).size).toBe(SERVICES.length)
    for (const s of SERVICES) {
      expect(s.label.trim(), s.id).not.toBe('')
      for (const a of s.aliases ?? []) expect(a, s.id).toBe(a.toLowerCase().trim())
      for (const region of ['us-east-1', 'ap-northeast-1', 'eu-west-1']) {
        const url = s.url(region)
        expect(isConsoleUrl(url), `${s.id}: ${url}`).toBe(true)
        if (!s.global) expect(url, s.id).toContain(region)
      }
    }
    for (const id of DEFAULT_SERVICE_IDS) expect(SERVICES.some((s) => s.id === id), id).toBe(true)
  })
})
