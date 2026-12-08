import { describe, expect, it } from 'vitest'
import { SERVICES } from './catalog'
import { initials, rankServices } from './fuzzy'

const top = (q: string, n: number): string[] => rankServices(q, SERVICES).slice(0, n).map((r) => r.service.id)

describe('service ranking', () => {
  it('derives label initials', () => {
    expect(['Systems Manager', 'DynamoDB', 'Route 53', 'EC2', 'CloudWatch Logs', 'Well-Architected Tool'].map(initials)).toEqual(['sm', 'ddb', 'r53', 'ec2', 'cwl', 'wat'])
  })

  it.each([
    ['sm', ['secretsmanager', 'ssm', 'sagemaker', 'ssm-session-manager']],
    ['sg', ['security-groups', 'storagegateway']],
    ['ssm', ['ssm']],
    ['sec', ['secretsmanager']],
    ['cw', ['cloudwatch']],
    ['cwl', ['cloudwatch-logs']],
    ['ddb', ['dynamodb']],
    ['cfn', ['cloudformation']],
    ['r53', ['route53']],
    ['elb', ['elasticloadbalancing']],
    ['iam role', ['iam']],
    ['ec2 inst', ['ec2']],
    ['ec2 vol', ['ec2-volumes']],
    ['lambda', ['lambda']],
    ['parameter', ['ssm-parameter-store']],
    ['k8s', ['eks']]
  ])('%s → %j first', (q, expected) => {
    expect(top(q, expected.length)).toEqual(expected)
  })

  it('ranks exact alias > alias prefix > label prefix > initials > substring > keyword > subsequence', () => {
    let n = 0
    const svc = (label: string, aliases: string[] = [], keywords: string[] = []) => ({ id: `x${n++}`, label, aliases, keywords })
    const pool = [
      svc('Alpha One', [], ['kw tok']), // keyword
      svc('Beta Two', ['tok']), // exact alias
      svc('Gamma Tokens'), // label word prefix
      svc('Tok Delta'), // label prefix
      svc('Epsilon', ['tokyo-thing']), // alias prefix
      svc('Theta Ok Kappa'), // initials "tok"
      svc('Iota xtokx'), // label substring
      svc('Tau Omicron Kite') // initials "tok" too, later in order
    ]
    expect(rankServices('tok', pool).map((r) => r.service.label)).toEqual([
      'Beta Two', 'Epsilon', 'Tok Delta', 'Gamma Tokens', 'Theta Ok Kappa', 'Tau Omicron Kite', 'Iota xtokx', 'Alpha One'
    ])
    expect(rankServices('ahne', [svc('Alpha One')]).map((r) => r.score)).toEqual([100])
    expect(rankServices('zzz', pool)).toEqual([])
  })
})
