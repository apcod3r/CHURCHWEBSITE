/** The fields the server keeps for itself are not sent back when saving. */
export function withoutRecordInfo(values: Record<string, unknown>) {
  const rest = { ...values }
  for (const key of ['id', 'created_at', 'updated_at']) delete rest[key]
  return rest
}
