/** Service and region catalog used by the Cmd+K quick-jump palette. */

export type ServiceCategory = '计算' | '存储' | '数据库' | '网络' | '安全' | '分析' | 'AI·ML' | '开发工具' | '应用集成' | '管理' | '迁移' | '物联网' | '媒体' | '其他'

export interface ServiceDef {
  id: string
  label: string
  /** Lowercase abbreviations people type ("sm", "cfn"); an exact hit ranks first. */
  aliases?: string[]
  keywords: string[]
  url: (region: string) => string
  global?: boolean
  category?: ServiceCategory
}

const c = (region: string): string => `https://${region}.console.aws.amazon.com`
const g = 'https://us-east-1.console.aws.amazon.com'
/** `/<slug>/home?region=<r>` plus an optional hash route, the console's usual landing page. */
const home = (slug: string, hash = '') => (r: string): string => `${c(r)}/${slug}/home?region=${r}${hash && `#${hash}`}`
/** `/<path>?region=<r>` for consoles whose landing page is not `/home`. */
const at = (path: string) => (r: string): string => `${c(r)}/${path}?region=${r}`

/**
 * The original catalog. parser.ts labels recents from these path segments, so it stays exactly as it was:
 * entries added for the palette go in MORE_SERVICES and can never change how a visited URL is parsed.
 */
export const PARSER_SERVICES: ServiceDef[] = [
  { id: 's3', label: 'S3', aliases: [], category: '存储', keywords: ['bucket', 'storage'], url: (r) => `${c(r)}/s3/buckets?region=${r}` },
  { id: 'ec2', label: 'EC2', aliases: ['vm'], category: '计算', keywords: ['instance', 'vm', 'server'], url: (r) => `${c(r)}/ec2/home?region=${r}#Instances:` },
  { id: 'lambda', label: 'Lambda', aliases: ['fn', 'faas'], category: '计算', keywords: ['function', 'serverless'], url: (r) => `${c(r)}/lambda/home?region=${r}#/functions` },
  { id: 'dynamodb', label: 'DynamoDB', aliases: ['ddb', 'dynamo'], category: '数据库', keywords: ['table', 'ddb', 'nosql'], url: (r) => `${c(r)}/dynamodbv2/home?region=${r}#tables` },
  { id: 'cloudwatch', label: 'CloudWatch', aliases: ['cw'], category: '管理', keywords: ['metrics', 'alarm', 'cw', 'dashboard'], url: (r) => `${c(r)}/cloudwatch/home?region=${r}` },
  { id: 'cloudwatch-logs', label: 'CloudWatch Logs', aliases: ['cwl', 'logs'], category: '管理', keywords: ['logs', 'log group'], url: (r) => `${c(r)}/cloudwatch/home?region=${r}#logsV2:log-groups` },
  { id: 'cloudformation', label: 'CloudFormation', aliases: ['cfn'], category: '管理', keywords: ['stack', 'cfn'], url: (r) => `${c(r)}/cloudformation/home?region=${r}#/stacks` },
  { id: 'iam', label: 'IAM', aliases: [], category: '安全', keywords: ['role', 'policy', 'user', 'permission'], url: () => `${g}/iam/home#/roles`, global: true },
  { id: 'sqs', label: 'SQS', aliases: [], category: '应用集成', keywords: ['queue'], url: (r) => `${c(r)}/sqs/v3/home?region=${r}#/queues` },
  { id: 'sns', label: 'SNS', aliases: [], category: '应用集成', keywords: ['topic', 'notification'], url: (r) => `${c(r)}/sns/v3/home?region=${r}#/topics` },
  { id: 'ecs', label: 'ECS', aliases: ['fargate'], category: '计算', keywords: ['container', 'fargate', 'cluster', 'task'], url: (r) => `${c(r)}/ecs/v2/clusters?region=${r}` },
  { id: 'eks', label: 'EKS', aliases: ['k8s', 'kube'], category: '计算', keywords: ['kubernetes', 'k8s'], url: (r) => `${c(r)}/eks/clusters?region=${r}` },
  { id: 'ecr', label: 'ECR', aliases: ['docker'], category: '计算', keywords: ['registry', 'docker', 'image', 'repository'], url: (r) => `${c(r)}/ecr/private-registry/repositories?region=${r}` },
  { id: 'rds', label: 'RDS', aliases: ['aurora', 'db'], category: '数据库', keywords: ['database', 'mysql', 'postgres', 'aurora'], url: (r) => `${c(r)}/rds/home?region=${r}#databases:` },
  { id: 'elasticache', label: 'ElastiCache', aliases: ['redis', 'valkey', 'memcached'], category: '数据库', keywords: ['redis', 'memcached', 'cache'], url: (r) => `${c(r)}/elasticache/home?region=${r}` },
  { id: 'vpc', label: 'VPC', aliases: [], category: '网络', keywords: ['network', 'subnet', 'security group'], url: (r) => `${c(r)}/vpcconsole/home?region=${r}#vpcs:` },
  { id: 'security-groups', label: 'Security Groups', aliases: ['sg'], category: '网络', keywords: ['sg', 'firewall', 'ingress', 'egress', 'port', 'vpc'], url: (r) => `${c(r)}/vpcconsole/home?region=${r}#SecurityGroups:` },
  { id: 'route53', label: 'Route 53', aliases: ['r53', 'dns'], category: '网络', keywords: ['dns', 'domain', 'hosted zone'], url: () => `${g}/route53/v2/hostedzones`, global: true },
  { id: 'cloudfront', label: 'CloudFront', aliases: ['cf', 'cdn'], category: '网络', keywords: ['cdn', 'distribution'], url: () => `${g}/cloudfront/v4/home#/distributions`, global: true },
  { id: 'apigateway', label: 'API Gateway', aliases: ['apigw', 'agw', 'api'], category: '网络', keywords: ['api', 'rest', 'http', 'apigw'], url: (r) => `${c(r)}/apigateway/main/apis?region=${r}` },
  { id: 'stepfunctions', label: 'Step Functions', aliases: ['sfn', 'states'], category: '应用集成', keywords: ['state machine', 'workflow', 'sfn'], url: (r) => `${c(r)}/states/home?region=${r}#/statemachines` },
  { id: 'eventbridge', label: 'EventBridge', aliases: ['events', 'cwe'], category: '应用集成', keywords: ['event', 'bus', 'rule', 'cron', 'scheduler'], url: (r) => `${c(r)}/events/home?region=${r}#/eventbuses` },
  { id: 'kms', label: 'KMS', aliases: [], category: '安全', keywords: ['key', 'encryption'], url: (r) => `${c(r)}/kms/home?region=${r}#/kms/keys` },
  { id: 'secretsmanager', label: 'Secrets Manager', aliases: ['sm', 'sec', 'secrets'], category: '安全', keywords: ['secret', 'credential'], url: (r) => `${c(r)}/secretsmanager/listsecrets?region=${r}` },
  { id: 'cloudtrail', label: 'CloudTrail', aliases: ['ct', 'trail'], category: '管理', keywords: ['audit', 'trail', 'event history'], url: (r) => `${c(r)}/cloudtrailv2/home?region=${r}` },
  { id: 'athena', label: 'Athena', aliases: [], category: '分析', keywords: ['query', 'sql'], url: (r) => `${c(r)}/athena/home?region=${r}` },
  { id: 'glue', label: 'Glue', aliases: [], category: '分析', keywords: ['etl', 'crawler', 'catalog'], url: (r) => `${c(r)}/glue/home?region=${r}` },
  { id: 'kinesis', label: 'Kinesis', aliases: ['kds'], category: '分析', keywords: ['stream'], url: (r) => `${c(r)}/kinesis/home?region=${r}#/streams/list` },
  { id: 'msk', label: 'MSK', aliases: ['kafka'], category: '分析', keywords: ['kafka', 'broker', 'topic', 'streaming'], url: (r) => `${c(r)}/msk/home?region=${r}#/home/` },
  { id: 'opensearch', label: 'OpenSearch', aliases: ['es', 'aos', 'elasticsearch'], category: '分析', keywords: ['elasticsearch', 'es', 'search', 'domain', 'aos'], url: (r) => `${c(r)}/aos/home?region=${r}#opensearch/domains` },
  { id: 'opensearch-serverless', label: 'OpenSearch Serverless', aliases: ['aoss'], category: '分析', keywords: ['collection', 'aoss', 'vector', 'serverless search'], url: (r) => `${c(r)}/aos/home?region=${r}#opensearch/collections` },
  { id: 'ssm', label: 'Systems Manager', aliases: ['sm', 'sysmgr'], category: '管理', keywords: ['parameter store', 'ssm', 'session manager'], url: (r) => `${c(r)}/systems-manager/home?region=${r}` },
  { id: 'sagemaker', label: 'SageMaker', aliases: ['sm'], category: 'AI·ML', keywords: ['ml', 'notebook', 'training'], url: (r) => `${c(r)}/sagemaker/home?region=${r}` },
  { id: 'bedrock', label: 'Bedrock', aliases: ['br', 'genai'], category: 'AI·ML', keywords: ['llm', 'genai', 'model', 'ai'], url: (r) => `${c(r)}/bedrock/home?region=${r}` },
  { id: 'codepipeline', label: 'CodePipeline', aliases: ['cp'], category: '开发工具', keywords: ['pipeline', 'cicd', 'deploy'], url: (r) => `${c(r)}/codesuite/codepipeline/pipelines?region=${r}` },
  { id: 'billing', label: 'Billing', aliases: ['bill'], category: '管理', keywords: ['cost', 'bill', 'invoice'], url: () => `${g}/billing/home`, global: true }
]

/** Palette-only entries: the rest of the console, then sub-pages of the most used services. */
const MORE_SERVICES: ServiceDef[] = [
  // ----- compute & containers
  { id: 'elasticloadbalancing', label: 'Elastic Load Balancing', aliases: ['elb', 'alb', 'nlb', 'lb', 'gwlb'], keywords: ['load balancer', 'listener'], category: '网络', url: home('ec2', 'LoadBalancers:') },
  { id: 'autoscaling', label: 'EC2 Auto Scaling', aliases: ['asg'], keywords: ['auto scaling group', 'scale'], category: '计算', url: home('ec2', 'AutoScalingGroups:') },
  { id: 'elasticbeanstalk', label: 'Elastic Beanstalk', aliases: ['eb', 'beanstalk'], keywords: ['paas', 'environment', 'application'], category: '计算', url: home('elasticbeanstalk', '/environments') },
  { id: 'batch', label: 'Batch', aliases: [], keywords: ['job queue', 'compute environment', 'hpc'], category: '计算', url: home('batch') },
  { id: 'apprunner', label: 'App Runner', aliases: ['ar'], keywords: ['container', 'web service'], category: '计算', url: home('apprunner', '/services') },
  { id: 'imagebuilder', label: 'EC2 Image Builder', aliases: ['ib'], keywords: ['ami', 'pipeline', 'golden image'], category: '计算', url: home('imagebuilder') },
  { id: 'ecr-public', label: 'ECR Public Gallery', aliases: [], keywords: ['public registry', 'docker'], category: '计算', global: true, url: () => `${g}/ecr/public-registry/repositories?region=us-east-1` },
  { id: 'serverlessrepo', label: 'Serverless Application Repository', aliases: ['sar'], keywords: ['sam', 'serverless'], category: '计算', url: home('serverlessrepo') },
  { id: 'outposts', label: 'Outposts', aliases: [], keywords: ['on-premises', 'rack'], category: '计算', url: home('outposts') },
  { id: 'compute-optimizer', label: 'Compute Optimizer', aliases: ['co'], keywords: ['rightsizing', 'recommendation'], category: '管理', url: home('compute-optimizer') },
  // ----- storage
  { id: 'efs', label: 'EFS', aliases: [], keywords: ['elastic file system', 'nfs', 'file system'], category: '存储', url: home('efs', '/file-systems') },
  { id: 'fsx', label: 'FSx', aliases: [], keywords: ['lustre', 'windows file server', 'ontap', 'openzfs', 'file system'], category: '存储', url: home('fsx', 'file-systems') },
  { id: 'glacier', label: 'S3 Glacier', aliases: [], keywords: ['archive', 'vault', 'cold storage'], category: '存储', url: home('glacier') },
  { id: 'backup', label: 'Backup', aliases: [], keywords: ['backup plan', 'vault', 'restore', 'recovery point'], category: '存储', url: home('backup') },
  { id: 'storagegateway', label: 'Storage Gateway', aliases: [], keywords: ['file gateway', 'tape', 'hybrid'], category: '存储', url: home('storagegateway') },
  { id: 'drs', label: 'Elastic Disaster Recovery', aliases: ['drs'], keywords: ['disaster recovery', 'dr', 'failover'], category: '存储', url: home('drs') },
  { id: 'snowfamily', label: 'Snow Family', aliases: ['snowball'], keywords: ['snowcone', 'offline transfer', 'edge'], category: '迁移', url: home('snowfamily') },
  { id: 'transfer', label: 'Transfer Family', aliases: ['sftp'], keywords: ['ftp', 'ftps', 'as2', 'file transfer'], category: '迁移', url: home('transfer') },
  { id: 'datasync', label: 'DataSync', aliases: [], keywords: ['data transfer', 'sync', 'migration'], category: '迁移', url: home('datasync') },
  // ----- database
  { id: 'redshift', label: 'Redshift', aliases: ['rs'], keywords: ['data warehouse', 'dw', 'serverless'], category: '数据库', url: home('redshiftv2') },
  { id: 'docdb', label: 'DocumentDB', aliases: ['docdb'], keywords: ['mongodb', 'document'], category: '数据库', url: home('docdb') },
  { id: 'neptune', label: 'Neptune', aliases: [], keywords: ['graph', 'gremlin', 'sparql'], category: '数据库', url: home('neptune') },
  { id: 'memorydb', label: 'MemoryDB', aliases: [], keywords: ['redis', 'valkey', 'in-memory'], category: '数据库', url: home('memorydb') },
  { id: 'keyspaces', label: 'Keyspaces', aliases: ['mcs'], keywords: ['cassandra', 'cql'], category: '数据库', url: home('keyspaces') },
  { id: 'timestream', label: 'Timestream', aliases: [], keywords: ['time series', 'influxdb'], category: '数据库', url: home('timestream') },
  { id: 'dms', label: 'Database Migration Service', aliases: ['dms'], keywords: ['replication', 'migration task', 'cdc'], category: '迁移', url: home('dms/v2') },
  // ----- networking & content delivery
  { id: 'directconnect', label: 'Direct Connect', aliases: ['dx'], keywords: ['dedicated connection', 'virtual interface', 'hybrid'], category: '网络', url: home('directconnect/v2') },
  { id: 'globalaccelerator', label: 'Global Accelerator', aliases: ['ga'], keywords: ['anycast', 'accelerator'], category: '网络', global: true, url: () => `${c('us-west-2')}/globalaccelerator/home?region=us-west-2` },
  { id: 'cloudmap', label: 'Cloud Map', aliases: [], keywords: ['service discovery', 'namespace'], category: '网络', url: home('cloudmap') },
  { id: 'route53resolver', label: 'Route 53 Resolver', aliases: [], keywords: ['resolver endpoint', 'dns firewall', 'outbound', 'inbound'], category: '网络', url: home('route53resolver') },
  { id: 'networkmanager', label: 'Network Manager', aliases: ['cloud wan'], keywords: ['global network', 'transit gateway network'], category: '网络', global: true, url: () => `${c('us-west-2')}/networkmanager/home?region=us-west-2` },
  { id: 'network-firewall', label: 'Network Firewall', aliases: ['anfw', 'nfw'], keywords: ['firewall policy', 'rule group', 'ids'], category: '安全', url: home('vpcconsole', 'NetworkFirewalls:') },
  { id: 'ipam', label: 'VPC IP Address Manager', aliases: ['ipam'], keywords: ['ip address', 'cidr', 'pool'], category: '网络', url: home('ipam') },
  { id: 'reachability-analyzer', label: 'Reachability Analyzer', aliases: [], keywords: ['network insights', 'path', 'connectivity'], category: '网络', url: home('networkinsights', 'ReachabilityAnalyzer') },
  // ----- security, identity & compliance
  { id: 'sso', label: 'IAM Identity Center', aliases: ['sso', 'idc'], keywords: ['single sign-on', 'permission set', 'aws sso'], category: '安全', url: home('singlesignon') },
  { id: 'organizations', label: 'Organizations', aliases: ['org', 'orgs'], keywords: ['ou', 'scp', 'member account', 'organization'], category: '管理', global: true, url: () => `${g}/organizations/v2/home` },
  { id: 'cognito', label: 'Cognito', aliases: [], keywords: ['user pool', 'identity pool', 'auth', 'login'], category: '安全', url: home('cognito') },
  { id: 'acm', label: 'Certificate Manager', aliases: ['acm', 'cert'], keywords: ['certificate', 'ssl', 'tls'], category: '安全', url: home('acm', '/certificates/list') },
  { id: 'acm-pca', label: 'Private Certificate Authority', aliases: ['pca'], keywords: ['private ca', 'certificate authority'], category: '安全', url: home('acm-pca') },
  { id: 'waf', label: 'WAF & Shield', aliases: ['waf', 'shield'], keywords: ['web acl', 'firewall', 'ddos', 'rule'], category: '安全', url: at('wafv2/homev2') },
  { id: 'fms', label: 'Firewall Manager', aliases: ['fms'], keywords: ['security policy', 'waf policy'], category: '安全', url: at('wafv2/fmsv2/home') },
  { id: 'guardduty', label: 'GuardDuty', aliases: ['gd'], keywords: ['threat detection', 'finding'], category: '安全', url: home('guardduty') },
  { id: 'securityhub', label: 'Security Hub', aliases: ['sh'], keywords: ['finding', 'compliance', 'cspm'], category: '安全', url: home('securityhub') },
  { id: 'inspector', label: 'Inspector', aliases: [], keywords: ['vulnerability', 'cve', 'scan'], category: '安全', url: home('inspector/v2') },
  { id: 'macie', label: 'Macie', aliases: [], keywords: ['pii', 'sensitive data', 'dlp'], category: '安全', url: home('macie') },
  { id: 'detective', label: 'Detective', aliases: [], keywords: ['investigation', 'graph'], category: '安全', url: home('detective') },
  { id: 'access-analyzer', label: 'IAM Access Analyzer', aliases: ['aa'], keywords: ['external access', 'unused access', 'policy validation'], category: '安全', url: home('access-analyzer') },
  { id: 'artifact', label: 'Artifact', aliases: [], keywords: ['compliance report', 'soc', 'agreement'], category: '安全', global: true, url: () => `${g}/artifact/home` },
  { id: 'auditmanager', label: 'Audit Manager', aliases: [], keywords: ['assessment', 'evidence', 'compliance'], category: '安全', url: home('auditmanager') },
  { id: 'directoryservice', label: 'Directory Service', aliases: ['ds', 'ad'], keywords: ['active directory', 'managed ad', 'ldap'], category: '安全', url: home('directoryservicev2') },
  { id: 'cloudhsm', label: 'CloudHSM', aliases: ['hsm'], keywords: ['hardware security module', 'key'], category: '安全', url: home('cloudhsm') },
  { id: 'securitylake', label: 'Security Lake', aliases: [], keywords: ['ocsf', 'log', 'data lake'], category: '安全', url: home('securitylake') },
  { id: 'verifiedpermissions', label: 'Verified Permissions', aliases: ['avp'], keywords: ['cedar', 'authorization', 'policy store'], category: '安全', url: home('verifiedpermissions') },
  { id: 'ram', label: 'Resource Access Manager', aliases: ['ram'], keywords: ['resource share', 'sharing'], category: '安全', url: home('ram') },
  { id: 'signer', label: 'Signer', aliases: [], keywords: ['code signing', 'signing profile'], category: '安全', url: home('signer') },
  { id: 'payment-cryptography', label: 'Payment Cryptography', aliases: [], keywords: ['payment', 'pin', 'hsm'], category: '安全', url: home('payment-cryptography') },
  // ----- analytics
  { id: 'emr', label: 'EMR', aliases: [], keywords: ['spark', 'hadoop', 'hive', 'cluster', 'elastic mapreduce'], category: '分析', url: home('emr') },
  { id: 'firehose', label: 'Data Firehose', aliases: ['kdf'], keywords: ['kinesis firehose', 'delivery stream'], category: '分析', url: home('firehose') },
  { id: 'flink', label: 'Managed Service for Apache Flink', aliases: ['kda'], keywords: ['kinesis analytics', 'flink', 'stream processing'], category: '分析', url: home('flink') },
  { id: 'kinesisvideo', label: 'Kinesis Video Streams', aliases: ['kvs'], keywords: ['video stream', 'webrtc'], category: '媒体', url: home('kinesisvideo') },
  { id: 'lakeformation', label: 'Lake Formation', aliases: ['lf'], keywords: ['data lake', 'permission', 'data catalog'], category: '分析', url: home('lakeformation') },
  { id: 'databrew', label: 'Glue DataBrew', aliases: [], keywords: ['data preparation', 'recipe'], category: '分析', url: home('databrew') },
  { id: 'dataexchange', label: 'Data Exchange', aliases: ['adx'], keywords: ['data product', 'subscription'], category: '分析', url: home('dataexchange') },
  { id: 'datazone', label: 'DataZone', aliases: [], keywords: ['data governance', 'data portal'], category: '分析', url: home('datazone') },
  { id: 'cleanrooms', label: 'Clean Rooms', aliases: [], keywords: ['collaboration', 'privacy'], category: '分析', url: home('cleanrooms') },
  { id: 'entityresolution', label: 'Entity Resolution', aliases: [], keywords: ['matching', 'record linkage'], category: '分析', url: home('entityresolution') },
  { id: 'mwaa', label: 'Managed Workflows for Apache Airflow', aliases: ['mwaa', 'airflow'], keywords: ['dag', 'workflow'], category: '分析', url: home('mwaa') },
  // ----- AI / ML
  { id: 'comprehend', label: 'Comprehend', aliases: [], keywords: ['nlp', 'sentiment', 'entity'], category: 'AI·ML', url: home('comprehend') },
  { id: 'rekognition', label: 'Rekognition', aliases: [], keywords: ['image', 'face', 'vision', 'video analysis'], category: 'AI·ML', url: home('rekognition') },
  { id: 'textract', label: 'Textract', aliases: [], keywords: ['ocr', 'document', 'form'], category: 'AI·ML', url: home('textract') },
  { id: 'transcribe', label: 'Transcribe', aliases: [], keywords: ['speech to text', 'asr'], category: 'AI·ML', url: home('transcribe') },
  { id: 'translate', label: 'Translate', aliases: [], keywords: ['translation', 'language'], category: 'AI·ML', url: home('translate') },
  { id: 'polly', label: 'Polly', aliases: [], keywords: ['text to speech', 'tts', 'voice'], category: 'AI·ML', url: home('polly') },
  { id: 'lex', label: 'Lex', aliases: [], keywords: ['chatbot', 'bot', 'conversational'], category: 'AI·ML', url: home('lexv2') },
  { id: 'kendra', label: 'Kendra', aliases: [], keywords: ['enterprise search', 'index'], category: 'AI·ML', url: home('kendra') },
  { id: 'personalize', label: 'Personalize', aliases: [], keywords: ['recommendation', 'recommender'], category: 'AI·ML', url: home('personalize') },
  { id: 'a2i', label: 'Augmented AI', aliases: ['a2i'], keywords: ['human review', 'human loop'], category: 'AI·ML', url: home('a2i') },
  { id: 'healthlake', label: 'HealthLake', aliases: [], keywords: ['fhir', 'health data'], category: 'AI·ML', url: home('healthlake') },
  { id: 'omics', label: 'HealthOmics', aliases: ['omics'], keywords: ['genomics', 'sequence', 'workflow'], category: 'AI·ML', url: home('omics') },
  { id: 'q', label: 'Amazon Q', aliases: ['q', 'q business'], keywords: ['assistant', 'genai', 'q developer'], category: 'AI·ML', url: home('amazonq') },
  // ----- developer tools
  { id: 'codebuild', label: 'CodeBuild', aliases: ['cb'], keywords: ['build project', 'ci'], category: '开发工具', url: at('codesuite/codebuild/projects') },
  { id: 'codedeploy', label: 'CodeDeploy', aliases: ['cd'], keywords: ['deployment', 'application', 'blue green'], category: '开发工具', url: at('codesuite/codedeploy/applications') },
  { id: 'codecommit', label: 'CodeCommit', aliases: ['cc'], keywords: ['git', 'repository'], category: '开发工具', url: at('codesuite/codecommit/repositories') },
  { id: 'codeartifact', label: 'CodeArtifact', aliases: ['ca'], keywords: ['package', 'npm', 'maven', 'pypi'], category: '开发工具', url: at('codesuite/codeartifact/repositories') },
  { id: 'codeconnections', label: 'CodeConnections', aliases: ['codestar'], keywords: ['github connection', 'codestar connections'], category: '开发工具', url: at('codesuite/settings/connections') },
  { id: 'cloudshell', label: 'CloudShell', aliases: ['shell'], keywords: ['terminal', 'cli'], category: '开发工具', url: home('cloudshell') },
  { id: 'cloud9', label: 'Cloud9', aliases: ['c9'], keywords: ['ide'], category: '开发工具', url: home('cloud9control') },
  { id: 'xray', label: 'X-Ray', aliases: ['xray'], keywords: ['trace', 'tracing', 'service map'], category: '开发工具', url: home('xray') },
  { id: 'amplify', label: 'Amplify', aliases: [], keywords: ['hosting', 'frontend', 'web app'], category: '开发工具', url: home('amplify') },
  { id: 'appsync', label: 'AppSync', aliases: [], keywords: ['graphql', 'api'], category: '应用集成', url: home('appsync') },
  { id: 'devicefarm', label: 'Device Farm', aliases: [], keywords: ['mobile testing', 'browser testing'], category: '开发工具', global: true, url: () => `${c('us-west-2')}/devicefarm/home?region=us-west-2` },
  { id: 'fis', label: 'Fault Injection Service', aliases: ['fis'], keywords: ['chaos', 'experiment'], category: '开发工具', url: home('fis') },
  { id: 'composer', label: 'Infrastructure Composer', aliases: [], keywords: ['diagram', 'template', 'visual'], category: '开发工具', url: home('composer') },
  // ----- application integration
  { id: 'scheduler', label: 'EventBridge Scheduler', aliases: [], keywords: ['schedule', 'cron', 'rate'], category: '应用集成', url: home('scheduler') },
  { id: 'eventbridge-pipes', label: 'EventBridge Pipes', aliases: [], keywords: ['pipe', 'source', 'target'], category: '应用集成', url: home('events', '/pipes') },
  { id: 'mq', label: 'Amazon MQ', aliases: ['mq'], keywords: ['activemq', 'rabbitmq', 'broker'], category: '应用集成', url: home('amazon-mq') },
  { id: 'appflow', label: 'AppFlow', aliases: [], keywords: ['saas integration', 'flow'], category: '应用集成', url: home('appflow') },
  { id: 'ses', label: 'Simple Email Service', aliases: ['ses'], keywords: ['email', 'smtp', 'identity'], category: '应用集成', url: home('ses') },
  { id: 'swf', label: 'Simple Workflow Service', aliases: ['swf'], keywords: ['workflow', 'domain'], category: '应用集成', url: home('swf') },
  { id: 'end-user-messaging', label: 'End User Messaging', aliases: [], keywords: ['sms', 'voice', 'phone number', 'pinpoint'], category: '应用集成', url: home('sms-voice') },
  // ----- management & governance
  { id: 'config', label: 'Config', aliases: [], keywords: ['config rule', 'compliance', 'resource history', 'conformance pack'], category: '管理', url: home('config') },
  { id: 'trustedadvisor', label: 'Trusted Advisor', aliases: ['ta'], keywords: ['check', 'recommendation', 'best practice'], category: '管理', global: true, url: () => `${g}/trustedadvisor/home` },
  { id: 'servicequotas', label: 'Service Quotas', aliases: ['sq', 'quota'], keywords: ['limit', 'quota increase'], category: '管理', url: home('servicequotas') },
  { id: 'support', label: 'Support Center', aliases: ['support'], keywords: ['case', 'ticket', 'support case'], category: '管理', global: true, url: () => 'https://support.console.aws.amazon.com/support/home' },
  { id: 'health', label: 'Health Dashboard', aliases: ['phd'], keywords: ['personal health', 'event', 'outage', 'scheduled change'], category: '管理', global: true, url: () => 'https://health.console.aws.amazon.com/health/home' },
  { id: 'controltower', label: 'Control Tower', aliases: ['ct'], keywords: ['landing zone', 'guardrail', 'control'], category: '管理', url: home('controltower') },
  { id: 'license-manager', label: 'License Manager', aliases: [], keywords: ['license'], category: '管理', url: home('license-manager') },
  { id: 'resource-groups', label: 'Resource Groups', aliases: ['rg'], keywords: ['resource group', 'tag'], category: '管理', url: home('resource-groups') },
  { id: 'tag-editor', label: 'Tag Editor', aliases: [], keywords: ['tag', 'resource search'], category: '管理', url: at('resource-groups/tag-editor/find-resources') },
  { id: 'resource-explorer', label: 'Resource Explorer', aliases: [], keywords: ['resource search', 'index', 'find'], category: '管理', url: home('resource-explorer') },
  { id: 'servicecatalog', label: 'Service Catalog', aliases: ['sc'], keywords: ['portfolio', 'product'], category: '管理', url: home('servicecatalog') },
  { id: 'launchwizard', label: 'Launch Wizard', aliases: [], keywords: ['sap', 'sql server', 'deployment'], category: '管理', url: home('launchwizard') },
  { id: 'grafana', label: 'Managed Grafana', aliases: ['amg'], keywords: ['grafana', 'dashboard', 'workspace'], category: '管理', url: home('grafana') },
  { id: 'prometheus', label: 'Managed Service for Prometheus', aliases: ['amp'], keywords: ['prometheus', 'metrics', 'workspace'], category: '管理', url: home('prometheus') },
  { id: 'resiliencehub', label: 'Resilience Hub', aliases: [], keywords: ['resiliency', 'rto', 'rpo'], category: '管理', url: home('resiliencehub') },
  { id: 'wellarchitected', label: 'Well-Architected Tool', aliases: ['wa'], keywords: ['workload', 'review', 'lens'], category: '管理', url: home('wellarchitected') },
  { id: 'notifications', label: 'User Notifications', aliases: [], keywords: ['notification', 'alert'], category: '管理', url: home('notifications') },
  { id: 'chatbot', label: 'Amazon Q Developer in chat applications', aliases: ['chatbot'], keywords: ['slack', 'teams', 'chat'], category: '管理', global: true, url: () => `${g}/chatbot/home` },
  { id: 'marketplace', label: 'Marketplace', aliases: [], keywords: ['subscription', 'ami', 'saas'], category: '管理', global: true, url: () => `${g}/marketplace/home` },
  // ----- migration & transfer
  { id: 'migrationhub', label: 'Migration Hub', aliases: ['mh'], keywords: ['migration', 'tracking'], category: '迁移', url: home('migrationhub') },
  { id: 'mgn', label: 'Application Migration Service', aliases: ['mgn'], keywords: ['rehost', 'lift and shift', 'replication'], category: '迁移', url: home('mgn') },
  { id: 'discovery', label: 'Application Discovery Service', aliases: ['ads'], keywords: ['server discovery', 'agent'], category: '迁移', url: home('discovery') },
  { id: 'm2', label: 'Mainframe Modernization', aliases: ['m2'], keywords: ['mainframe', 'cobol'], category: '迁移', url: home('m2') },
  // ----- IoT
  { id: 'iot', label: 'IoT Core', aliases: ['iot'], keywords: ['thing', 'mqtt', 'greengrass', 'device defender', 'device management'], category: '物联网', url: home('iot') },
  { id: 'iotsitewise', label: 'IoT SiteWise', aliases: [], keywords: ['industrial', 'asset', 'gateway'], category: '物联网', url: home('iotsitewise') },
  { id: 'iottwinmaker', label: 'IoT TwinMaker', aliases: [], keywords: ['digital twin', 'workspace'], category: '物联网', url: home('iottwinmaker') },
  { id: 'iotfleetwise', label: 'IoT FleetWise', aliases: [], keywords: ['vehicle', 'fleet'], category: '物联网', url: home('iotfleetwise') },
  // ----- media
  { id: 'mediaconvert', label: 'Elemental MediaConvert', aliases: [], keywords: ['transcode', 'video', 'job'], category: '媒体', url: home('mediaconvert') },
  { id: 'medialive', label: 'Elemental MediaLive', aliases: [], keywords: ['live video', 'channel', 'encoding'], category: '媒体', url: home('medialive') },
  { id: 'mediapackage', label: 'Elemental MediaPackage', aliases: [], keywords: ['packaging', 'hls', 'dash'], category: '媒体', url: home('mediapackage') },
  { id: 'mediatailor', label: 'Elemental MediaTailor', aliases: [], keywords: ['ad insertion', 'ssai'], category: '媒体', url: home('mediatailor') },
  { id: 'mediaconnect', label: 'Elemental MediaConnect', aliases: [], keywords: ['live video transport', 'flow'], category: '媒体', url: home('mediaconnect') },
  { id: 'ivs', label: 'Interactive Video Service', aliases: ['ivs'], keywords: ['live streaming', 'channel', 'chat'], category: '媒体', url: home('ivs') },
  { id: 'deadlinecloud', label: 'Deadline Cloud', aliases: [], keywords: ['render farm', 'rendering'], category: '媒体', url: home('deadlinecloud') },
  // ----- end user computing & business applications
  { id: 'workspaces', label: 'WorkSpaces', aliases: [], keywords: ['virtual desktop', 'vdi'], category: '其他', url: home('workspaces') },
  { id: 'appstream2', label: 'AppStream 2.0', aliases: ['appstream'], keywords: ['application streaming', 'fleet', 'stack'], category: '其他', url: home('appstream2') },
  { id: 'workspaces-web', label: 'WorkSpaces Secure Browser', aliases: [], keywords: ['browser', 'web portal'], category: '其他', url: home('workspaces-web') },
  { id: 'connect', label: 'Connect', aliases: [], keywords: ['contact center', 'call center', 'instance'], category: '其他', url: home('connect') },
  { id: 'workmail', label: 'WorkMail', aliases: [], keywords: ['email', 'mailbox', 'organization'], category: '其他', url: home('workmail') },
  { id: 'chime-sdk', label: 'Chime SDK', aliases: ['chime'], keywords: ['meeting', 'voice connector', 'messaging'], category: '其他', url: home('chime-sdk') },
  { id: 'wickr', label: 'Wickr', aliases: [], keywords: ['secure messaging', 'network'], category: '其他', url: home('wickr') },
  // ----- game tech, quantum, blockchain, satellite, location
  { id: 'gamelift', label: 'GameLift', aliases: [], keywords: ['game server', 'fleet', 'matchmaking'], category: '其他', url: home('gamelift') },
  { id: 'braket', label: 'Braket', aliases: [], keywords: ['quantum', 'qpu', 'simulator'], category: '其他', url: home('braket') },
  { id: 'managedblockchain', label: 'Managed Blockchain', aliases: ['amb'], keywords: ['blockchain', 'ethereum', 'hyperledger'], category: '其他', url: home('managedblockchain') },
  { id: 'groundstation', label: 'Ground Station', aliases: [], keywords: ['satellite', 'contact'], category: '其他', url: home('groundstation') },
  { id: 'location', label: 'Location Service', aliases: ['als'], keywords: ['map', 'geofence', 'place', 'route', 'tracker'], category: '其他', url: home('location') },
  { id: 'simspaceweaver', label: 'SimSpace Weaver', aliases: [], keywords: ['simulation', 'spatial'], category: '其他', url: home('simspaceweaver') },

  // ===== sub-pages of the most used services
  // EC2
  { id: 'ec2-dashboard', label: 'EC2 Dashboard', aliases: [], keywords: ['overview', 'resources'], category: '计算', url: home('ec2', 'Home:') },
  { id: 'ec2-launch-templates', label: 'EC2 Launch Templates', aliases: ['lt'], keywords: ['launch template'], category: '计算', url: home('ec2', 'LaunchTemplates:') },
  { id: 'ec2-amis', label: 'EC2 AMIs', aliases: ['ami'], keywords: ['image', 'machine image'], category: '计算', url: home('ec2', 'Images:') },
  { id: 'ec2-volumes', label: 'EC2 Volumes', aliases: ['ebs'], keywords: ['ebs', 'volume', 'disk', 'block storage'], category: '存储', url: home('ec2', 'Volumes:') },
  { id: 'ec2-snapshots', label: 'EC2 Snapshots', aliases: [], keywords: ['ebs snapshot', 'snapshot', 'backup'], category: '存储', url: home('ec2', 'Snapshots:') },
  { id: 'ec2-target-groups', label: 'EC2 Target Groups', aliases: ['tg'], keywords: ['target group', 'elb', 'alb', 'health check'], category: '网络', url: home('ec2', 'TargetGroups:') },
  { id: 'ec2-key-pairs', label: 'EC2 Key Pairs', aliases: ['kp'], keywords: ['ssh key', 'key pair'], category: '计算', url: home('ec2', 'KeyPairs:') },
  { id: 'ec2-elastic-ips', label: 'EC2 Elastic IPs', aliases: ['eip'], keywords: ['elastic ip', 'public ip', 'address'], category: '网络', url: home('ec2', 'Addresses:') },
  { id: 'ec2-network-interfaces', label: 'EC2 Network Interfaces', aliases: ['eni'], keywords: ['eni', 'network interface'], category: '网络', url: home('ec2', 'NIC:') },
  { id: 'ec2-spot-requests', label: 'EC2 Spot Requests', aliases: ['spot'], keywords: ['spot instance', 'spot fleet'], category: '计算', url: home('ec2', 'SpotInstances:') },
  { id: 'ec2-placement-groups', label: 'EC2 Placement Groups', aliases: ['pg'], keywords: ['cluster', 'partition', 'spread'], category: '计算', url: home('ec2', 'PlacementGroups:') },
  { id: 'ec2-capacity-reservations', label: 'EC2 Capacity Reservations', aliases: ['odcr'], keywords: ['capacity reservation', 'reserved capacity'], category: '计算', url: home('ec2', 'CapacityReservations:') },
  { id: 'ec2-dedicated-hosts', label: 'EC2 Dedicated Hosts', aliases: [], keywords: ['dedicated host', 'byol'], category: '计算', url: home('ec2', 'Hosts:') },
  // VPC
  { id: 'vpc-subnets', label: 'VPC Subnets', aliases: [], keywords: ['subnet', 'cidr'], category: '网络', url: home('vpcconsole', 'subnets:') },
  { id: 'vpc-route-tables', label: 'VPC Route Tables', aliases: ['rtb'], keywords: ['route table', 'route'], category: '网络', url: home('vpcconsole', 'RouteTables:') },
  { id: 'vpc-internet-gateways', label: 'VPC Internet Gateways', aliases: ['igw'], keywords: ['internet gateway'], category: '网络', url: home('vpcconsole', 'igws:') },
  { id: 'vpc-nat-gateways', label: 'VPC NAT Gateways', aliases: ['nat', 'natgw'], keywords: ['nat gateway'], category: '网络', url: home('vpcconsole', 'NatGateways:') },
  { id: 'vpc-endpoints', label: 'VPC Endpoints', aliases: ['vpce'], keywords: ['endpoint', 'privatelink', 'interface endpoint', 'gateway endpoint'], category: '网络', url: home('vpcconsole', 'Endpoints:') },
  { id: 'vpc-peering', label: 'VPC Peering Connections', aliases: ['pcx'], keywords: ['peering'], category: '网络', url: home('vpcconsole', 'PeeringConnections:') },
  { id: 'vpc-transit-gateways', label: 'VPC Transit Gateways', aliases: ['tgw'], keywords: ['transit gateway', 'attachment'], category: '网络', url: home('vpcconsole', 'TransitGateways:') },
  { id: 'vpc-network-acls', label: 'VPC Network ACLs', aliases: ['nacl', 'acl'], keywords: ['network acl'], category: '网络', url: home('vpcconsole', 'acls:') },
  { id: 'vpc-vpn-connections', label: 'VPC Site-to-Site VPN', aliases: ['vpn'], keywords: ['vpn connection', 'customer gateway'], category: '网络', url: home('vpcconsole', 'VpnConnections:') },
  { id: 'vpc-prefix-lists', label: 'VPC Managed Prefix Lists', aliases: [], keywords: ['prefix list'], category: '网络', url: home('vpcconsole', 'ManagedPrefixLists:') },
  // IAM
  { id: 'iam-dashboard', label: 'IAM Dashboard', aliases: [], keywords: ['overview'], category: '安全', global: true, url: () => `${g}/iam/home#/home` },
  { id: 'iam-users', label: 'IAM Users', aliases: [], keywords: ['user', 'access key'], category: '安全', global: true, url: () => `${g}/iam/home#/users` },
  { id: 'iam-policies', label: 'IAM Policies', aliases: [], keywords: ['policy', 'permission'], category: '安全', global: true, url: () => `${g}/iam/home#/policies` },
  { id: 'iam-groups', label: 'IAM User Groups', aliases: [], keywords: ['group'], category: '安全', global: true, url: () => `${g}/iam/home#/groups` },
  { id: 'iam-identity-providers', label: 'IAM Identity Providers', aliases: ['idp'], keywords: ['saml', 'oidc', 'identity provider', 'federation'], category: '安全', global: true, url: () => `${g}/iam/home#/identity_providers` },
  // Lambda
  { id: 'lambda-layers', label: 'Lambda Layers', aliases: [], keywords: ['layer', 'dependency'], category: '计算', url: home('lambda', '/layers') },
  // CloudWatch
  { id: 'cloudwatch-alarms', label: 'CloudWatch Alarms', aliases: [], keywords: ['alarm', 'alert'], category: '管理', url: home('cloudwatch', 'alarmsV2:') },
  { id: 'cloudwatch-logs-insights', label: 'CloudWatch Logs Insights', aliases: ['cwli'], keywords: ['log query', 'insights'], category: '管理', url: home('cloudwatch', 'logsV2:logs-insights') },
  { id: 'cloudwatch-dashboards', label: 'CloudWatch Dashboards', aliases: [], keywords: ['dashboard'], category: '管理', url: home('cloudwatch', 'dashboards:') },
  { id: 'cloudwatch-metrics', label: 'CloudWatch Metrics', aliases: [], keywords: ['metric', 'graph'], category: '管理', url: home('cloudwatch', 'metricsV2:') },
  { id: 'cloudwatch-synthetics', label: 'CloudWatch Synthetics Canaries', aliases: [], keywords: ['canary', 'synthetic monitoring'], category: '管理', url: home('cloudwatch', 'synthetics:canary/list') },
  // RDS / DynamoDB
  { id: 'rds-snapshots', label: 'RDS Snapshots', aliases: [], keywords: ['snapshot', 'backup'], category: '数据库', url: home('rds', 'snapshots-list:') },
  { id: 'rds-parameter-groups', label: 'RDS Parameter Groups', aliases: [], keywords: ['parameter group', 'db parameter'], category: '数据库', url: home('rds', 'parameter-groups:') },
  { id: 'rds-subnet-groups', label: 'RDS Subnet Groups', aliases: [], keywords: ['subnet group'], category: '数据库', url: home('rds', 'db-subnet-groups-list:') },
  { id: 'rds-proxies', label: 'RDS Proxies', aliases: [], keywords: ['proxy', 'connection pool'], category: '数据库', url: home('rds', 'proxies:') },
  { id: 'dynamodb-dax', label: 'DynamoDB Accelerator (DAX)', aliases: ['dax'], keywords: ['cache', 'dax cluster'], category: '数据库', url: home('dynamodbv2', 'dax-clusters') },
  // ECS / EKS / CloudFormation
  { id: 'ecs-task-definitions', label: 'ECS Task Definitions', aliases: ['taskdef', 'td'], keywords: ['task definition', 'container definition'], category: '计算', url: at('ecs/v2/task-definitions') },
  { id: 'cloudformation-stacksets', label: 'CloudFormation StackSets', aliases: [], keywords: ['stackset', 'stack set', 'multi-account'], category: '管理', url: home('cloudformation', '/stacksets') },
  // Route 53
  { id: 'route53-health-checks', label: 'Route 53 Health Checks', aliases: [], keywords: ['health check', 'failover'], category: '网络', global: true, url: () => `${g}/route53/healthchecks/home#/` },
  { id: 'route53-domains', label: 'Route 53 Registered Domains', aliases: [], keywords: ['domain', 'registrar'], category: '网络', global: true, url: () => `${g}/route53/domains/home#/` },
  // Systems Manager
  { id: 'ssm-parameter-store', label: 'Parameter Store', aliases: ['ps', 'param'], keywords: ['systems manager', 'parameter', 'config'], category: '管理', url: at('systems-manager/parameters') },
  { id: 'ssm-session-manager', label: 'Session Manager', aliases: [], keywords: ['systems manager', 'session', 'shell', 'ssh'], category: '管理', url: at('systems-manager/session-manager') },
  { id: 'ssm-run-command', label: 'Run Command', aliases: [], keywords: ['systems manager', 'command', 'run'], category: '管理', url: at('systems-manager/run-command') },
  { id: 'ssm-patch-manager', label: 'Patch Manager', aliases: [], keywords: ['systems manager', 'patch', 'baseline'], category: '管理', url: at('systems-manager/patch-manager') },
  { id: 'ssm-fleet-manager', label: 'Fleet Manager', aliases: [], keywords: ['systems manager', 'managed node', 'managed instance'], category: '管理', url: at('systems-manager/fleet-manager/managed-nodes') },
  { id: 'ssm-documents', label: 'Systems Manager Documents', aliases: [], keywords: ['ssm document', 'runbook'], category: '管理', url: at('systems-manager/documents') },
  { id: 'ssm-opscenter', label: 'OpsCenter', aliases: [], keywords: ['systems manager', 'opsitem', 'ops item'], category: '管理', url: at('systems-manager/opsitems') },
  { id: 'ssm-inventory', label: 'Systems Manager Inventory', aliases: [], keywords: ['inventory', 'software'], category: '管理', url: at('systems-manager/inventory') },
  { id: 'ssm-automation', label: 'Systems Manager Automation', aliases: [], keywords: ['automation', 'runbook', 'execution'], category: '管理', url: at('systems-manager/automation/executions') },
  { id: 'ssm-state-manager', label: 'State Manager', aliases: [], keywords: ['systems manager', 'association'], category: '管理', url: at('systems-manager/state-manager') },
  { id: 'ssm-maintenance-windows', label: 'Maintenance Windows', aliases: ['mw'], keywords: ['systems manager', 'maintenance'], category: '管理', url: at('systems-manager/maintenance-windows') },
  { id: 'appconfig', label: 'AppConfig', aliases: [], keywords: ['systems manager', 'feature flag', 'configuration'], category: '管理', url: at('systems-manager/appconfig/applications') },
  // Billing & cost management (global)
  { id: 'billing-bills', label: 'Bills', aliases: [], keywords: ['billing', 'invoice', 'charges'], category: '管理', global: true, url: () => `${g}/billing/home#/bills` },
  { id: 'cost-explorer', label: 'Cost Explorer', aliases: ['ce'], keywords: ['cost', 'spend', 'usage'], category: '管理', global: true, url: () => `${g}/costmanagement/home#/cost-explorer` },
  { id: 'budgets', label: 'Budgets', aliases: [], keywords: ['budget', 'cost alert'], category: '管理', global: true, url: () => `${g}/billing/home#/budgets` },
  { id: 'free-tier', label: 'Free Tier', aliases: [], keywords: ['free tier usage', 'billing'], category: '管理', global: true, url: () => `${g}/billing/home#/freetier` },
  { id: 'cost-anomaly-detection', label: 'Cost Anomaly Detection', aliases: [], keywords: ['anomaly', 'cost monitor'], category: '管理', global: true, url: () => `${g}/costmanagement/home#/anomaly-detection/overview` },
  { id: 'savings-plans', label: 'Savings Plans', aliases: ['sp'], keywords: ['commitment', 'reserved instance', 'ri'], category: '管理', global: true, url: () => `${g}/costmanagement/home#/savings-plans/overview` },
  { id: 'account-settings', label: 'Account Settings', aliases: [], keywords: ['account', 'contact', 'region opt-in', 'close account'], category: '管理', global: true, url: () => `${g}/billing/home#/account` },
  // CloudTrail / Bedrock
  { id: 'cloudtrail-event-history', label: 'CloudTrail Event History', aliases: [], keywords: ['event history', 'api call', 'audit'], category: '管理', url: home('cloudtrailv2', '/events') },
  { id: 'bedrock-agents', label: 'Bedrock Agents', aliases: [], keywords: ['agent', 'llm'], category: 'AI·ML', url: home('bedrock', '/agents') },
  { id: 'bedrock-knowledge-bases', label: 'Bedrock Knowledge Bases', aliases: ['kb'], keywords: ['knowledge base', 'rag'], category: 'AI·ML', url: home('bedrock', '/knowledge-bases') }
]

/** Everything the palette can open: the original catalog first (its order is the tie-break, roughly by popularity), then the rest. */
export const SERVICES: ServiceDef[] = [...PARSER_SERVICES, ...MORE_SERVICES]

/** Shown for an empty query when recents do not give enough of the user's own services. */
export const DEFAULT_SERVICE_IDS = ['ec2', 's3', 'lambda', 'cloudwatch', 'iam', 'rds', 'vpc', 'ssm']

export interface RegionDef {
  id: string
  label: string
  keywords: string[]
}

export const REGIONS: RegionDef[] = [
  { id: 'us-east-1', label: 'US East (N. Virginia)', keywords: ['virginia', 'iad', 'use1'] },
  { id: 'us-east-2', label: 'US East (Ohio)', keywords: ['ohio', 'cmh', 'use2'] },
  { id: 'us-west-1', label: 'US West (N. California)', keywords: ['california', 'sfo', 'usw1'] },
  { id: 'us-west-2', label: 'US West (Oregon)', keywords: ['oregon', 'pdx', 'usw2'] },
  { id: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)', keywords: ['tokyo', 'nrt', 'japan'] },
  { id: 'ap-northeast-2', label: 'Asia Pacific (Seoul)', keywords: ['seoul', 'icn', 'korea'] },
  { id: 'ap-southeast-1', label: 'Asia Pacific (Singapore)', keywords: ['singapore', 'sin'] },
  { id: 'ap-southeast-2', label: 'Asia Pacific (Sydney)', keywords: ['sydney', 'syd'] },
  { id: 'ap-south-1', label: 'Asia Pacific (Mumbai)', keywords: ['mumbai', 'bom', 'india'] },
  { id: 'eu-west-1', label: 'Europe (Ireland)', keywords: ['ireland', 'dub', 'euw1'] },
  { id: 'eu-west-2', label: 'Europe (London)', keywords: ['london', 'lhr'] },
  { id: 'eu-central-1', label: 'Europe (Frankfurt)', keywords: ['frankfurt', 'fra'] },
  { id: 'eu-north-1', label: 'Europe (Stockholm)', keywords: ['stockholm'] },
  { id: 'ca-central-1', label: 'Canada (Central)', keywords: ['canada', 'yul'] },
  { id: 'sa-east-1', label: 'South America (São Paulo)', keywords: ['sao paulo', 'gru', 'brazil'] }
]
