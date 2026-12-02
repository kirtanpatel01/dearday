import { AwsClient } from 'aws4fetch'

function getB2Config() {
  const accessKeyId = process.env.B2_KEY_ID
  const secretAccessKey = process.env.B2_APPLICATION_KEY
  const bucketName = process.env.B2_BUCKET_NAME
  const endpoint = process.env.B2_ENDPOINT
  const region = process.env.B2_REGION ?? 'us-east-005'

  if (!accessKeyId || !secretAccessKey || !bucketName || !endpoint) {
    throw new Error('Missing Backblaze B2 environment variables')
  }

  return {
    accessKeyId,
    secretAccessKey,
    bucketName,
    endpoint: endpoint.replace(/\/+$/, ''),
    region,
  }
}

export function createB2Client() {
  const config = getB2Config()
  const client = new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    service: 's3',
    region: config.region,
  })

  return { client, config }
}

export function getB2ObjectUrl(key: string) {
  const { endpoint, bucketName } = getB2Config()
  const normalizedKey = key.replace(/^\/+/, '')
  return `${endpoint}/${bucketName}/${normalizedKey}`
}
