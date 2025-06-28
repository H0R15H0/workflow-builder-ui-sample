"use client"

import { BarChart3 } from "lucide-react"
import { BaseNode } from "./base-node"

export function AggregatingNode({ data }) {
  return (
    <BaseNode data={data} type="aggregating" icon={<BarChart3 className="w-4 h-4" />} color="bg-purple-500">
      <div>
        <div>Group by: {data.groupBy?.length || 0} fields</div>
        <div>Aggregations: {data.aggregations?.length || 0}</div>
      </div>
    </BaseNode>
  )
}
